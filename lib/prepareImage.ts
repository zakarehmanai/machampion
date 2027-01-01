/**
 * Downscale and re-encode an image in the browser before it is uploaded.
 *
 * Product photos come off a phone at 3–8MB and 4000px wide. Nothing on the
 * site displays a belt wider than ~1600px, so the rest is pure waste — waste
 * we used to pay for twice: once storing it, once every time Vercel resized it
 * on the fly.
 *
 * Doing it here means the file in Blob is already the file we serve, so the
 * image optimizer is not needed at all. That is what stops the 402.
 *
 * Runs in the browser only (canvas). Never import this from server code.
 */

const MAX_EDGE = 1600;
const QUALITY = 0.82;
/** Below this, re-encoding usually makes the file bigger, not smaller. */
const SKIP_UNDER_BYTES = 300 * 1024;

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      // from-image so a portrait phone photo is not rotated on its side.
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      /* fall through to the <img> path */
    }
  }

  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('decode failed'));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

const encode = (canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/**
 * JPEG has no transparency, so a transparent pixel would encode as black.
 * Flatten onto white first. Only used on the fallback path below.
 */
function flattenOnWhite(source: HTMLCanvasElement): HTMLCanvasElement {
  const flat = document.createElement('canvas');
  flat.width = source.width;
  flat.height = source.height;
  const ctx = flat.getContext('2d');
  if (!ctx) return source;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, flat.width, flat.height);
  ctx.drawImage(source, 0, 0);
  return flat;
}

/**
 * WebP where the browser can make it, otherwise JPEG.
 *
 * Safari before 17 cannot encode WebP. It does not fail — it quietly hands
 * back a PNG, which for a photo or screenshot is usually LARGER than the
 * original, so nothing got smaller on older iPhones. JPEG encodes everywhere.
 */
async function encodeForWeb(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  const webp = await encode(canvas, 'image/webp', quality);
  return webp?.type === 'image/webp' ? webp : encode(flattenOnWhite(canvas), 'image/jpeg', quality);
}

/** Named and typed from what was actually produced, never assumed. */
const asFile = (blob: Blob, originalName: string): File =>
  new File([blob], originalName.replace(/\.[^.]+$/, '') + (blob.type === 'image/jpeg' ? '.jpg' : '.webp'), {
    type: blob.type || 'image/webp',
  });

interface PrepareOptions {
  /**
   * Longest edge in pixels. Defaults to 1600, the widest a belt photo is ever
   * shown. Payment screenshots pass more, because a transaction ID has to stay
   * legible to whoever checks it.
   */
  maxEdge?: number;
}

/**
 * Returns a web-ready WebP (JPEG where the browser cannot encode WebP), or the
 * original file when shrinking it would not help. Never throws — a failure
 * here must not block the upload, because a large photo on the site beats no
 * photo on the site.
 */
export async function prepareImageForUpload(
  file: File,
  { maxEdge = MAX_EDGE }: PrepareOptions = {}
): Promise<File> {
  // SVG has no pixels to resample, and animated GIF would lose its frames.
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return file;
  if (file.size < SKIP_UNDER_BYTES) return file;

  try {
    const source = await loadBitmap(file);
    const width = 'naturalWidth' in source ? source.naturalWidth : source.width;
    const height = 'naturalHeight' in source ? source.naturalHeight : source.height;
    if (!width || !height) return file;

    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const targetW = Math.round(width * scale);
    const targetH = Math.round(height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source as CanvasImageSource, 0, 0, targetW, targetH);

    if ('close' in source) source.close();

    const blob = await encodeForWeb(canvas, QUALITY);

    // Some encoders make small or already-compressed images larger. Keep
    // whichever is actually smaller rather than assuming we improved it.
    if (!blob || blob.size >= file.size) return file;

    return asFile(blob, file.name);
  } catch {
    return file;
  }
}

/** Shape and size of the picture on a product card. Same as scripts/build-thumbs.mjs. */
const CARD = { width: 640, height: 480, quality: 0.6 };

/**
 * The size of a photo, and a small copy of it cropped the way product cards
 * crop it. Without the copy, every card showing the belt downloads the
 * full-size photo. Null when this browser cannot read the picture.
 */
export async function makeCardCopy(
  file: File
): Promise<{ width: number; height: number; card: File } | null> {
  try {
    const source = (await loadBitmap(file)) as ImageBitmap;
    const width = (source as unknown as HTMLImageElement).naturalWidth || source.width;
    const height = (source as unknown as HTMLImageElement).naturalHeight || source.height;

    const canvas = document.createElement('canvas');
    canvas.width = CARD.width;
    canvas.height = CARD.height;
    const ctx = canvas.getContext('2d');
    if (!width || !height || !ctx) return null;

    // Fill the card and cut off whatever sticks out, keeping the middle.
    const scale = Math.max(CARD.width / width, CARD.height / height);
    const w = width * scale;
    const h = height * scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source, (CARD.width - w) / 2, (CARD.height - h) / 2, w, h);

    const blob = await encodeForWeb(canvas, CARD.quality);
    return blob && { width, height, card: asFile(blob, file.name) };
  } catch {
    return null;
  }
}
