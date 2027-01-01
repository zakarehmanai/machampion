import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** The icon an iPhone uses when somebody adds the shop to their home screen. iOS rounds the corners itself. */
export default function AppleIcon() {
  const mark = readFileSync(join(process.cwd(), 'public/logo.png')).toString('base64');
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f7f4ef',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a PNG, not a web page */}
        <img src={`data:image/png;base64,${mark}`} width={148} height={148} alt="" />
      </div>
    ),
    size
  );
}
