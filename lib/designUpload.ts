import 'server-only';
import { randomBytes } from 'node:crypto';
import { put } from '@vercel/blob';
import { MAX_DESIGN_BYTES } from './customOrder';
import { isPdf, sniffImageType } from './imageSniff';

/** A refusal the customer can act on, as opposed to storage being unavailable. */
export class DesignError extends Error {}

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf',
};

/**
 * An SVG is a text file that can carry scripts. Most logos are sent as one, so
 * we accept them, but only when the content really is a drawing and has nothing
 * in it that could run when somebody opens it.
 */
function isSvg(bytes: Uint8Array): boolean {
  const text = new TextDecoder().decode(bytes);
  const body = text
    .replace(/^\uFEFF/, '')
    .replace(/<\?xml[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^[>]*(?:\[[\s\S]*?\])?\s*>/gi, '')
    .trimStart();
  if (!/^<svg[\s>]/i.test(body)) return false;
  if (/<(?:script|foreignObject|iframe|embed|object)\b|\son\w+\s*=|javascript:/i.test(text)) {
    throw new DesignError('That SVG contains code, so we cannot accept it. Please save it as a PDF or PNG.');
  }
  return true;
}

/** What the file really is, going by its bytes and not by its name. */
function designType(bytes: Uint8Array): string | null {
  if (isPdf(bytes)) return 'application/pdf';
  return sniffImageType(bytes) ?? (isSvg(bytes) ? 'image/svg+xml' : null);
}

/**
 * Checks a customer's artwork. Returns a function that stores it and gives back
 * its address, so a bad file is refused before the request is saved and a good
 * one is not stored for a request that fails.
 */
export async function checkDesign(file: File): Promise<() => Promise<string>> {
  if (file.size > MAX_DESIGN_BYTES) {
    throw new DesignError('That file is over 4 MB. Send your request without it, then send us the file on WhatsApp.');
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = designType(bytes);
  if (!type) throw new DesignError('We cannot open that file. Please use a JPG, PNG, SVG or PDF.');

  return async () => {
    const blob = await put(
      `custom-designs/${randomBytes(16).toString('hex')}.${EXTENSIONS[type]}`,
      Buffer.from(bytes),
      { access: 'public', contentType: type, addRandomSuffix: false }
    );
    return blob.url;
  };
}
