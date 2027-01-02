// Run with Node and librsvg on a Mac with Georgia and Avenir Next.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const asset = name => new URL('../../SendToNote/public/' + name, import.meta.url);
const artwork = readFileSync(new URL('library-art.png', import.meta.url)).toString('base64');
const logo = readFileSync(asset('send2note.svg'), 'utf8');
const icon = readFileSync(asset('bookmark-icon.svg'), 'utf8');

const layout = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <linearGradient id="paper">
      <stop stop-color="#14191c"/><stop offset=".475" stop-color="#101b1c"/><stop offset="1" stop-color="#071112"/>
    </linearGradient>
    <linearGradient id="edge">
      <stop stop-color="#101b1c"/><stop offset="1" stop-color="#101b1c" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="shadow"><stop stop-opacity=".8"/><stop offset="1" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#paper)"/>
  <image x="570" width="630" height="630" xlink:href="data:image/png;base64,${artwork}"/>
  <rect x="570" width="105" height="630" fill="url(#edge)"/>
  <g transform="translate(79 90) scale(.62)">${logo}</g>
  <g font-family="Georgia" font-size="104" letter-spacing="-5">
    <text x="73" y="301" fill="#f7f3e9">Where did I</text>
    <text x="74" y="411" font-style="italic" fill="#74d9c8">see that?</text>
  </g>
  <text x="80" y="525" font-family="Avenir Next" font-size="30" font-weight="500" fill="#d5e2de">Ask your library. Find the source.</text>
  <ellipse cx="1036" cy="448" rx="106" ry="100" fill="url(#shadow)"/>
  <g transform="translate(981 376) scale(1.07)">${icon}</g>
</svg>`;
const png = execFileSync('rsvg-convert', [], { input: layout, maxBuffer: 4*1024*1024 });
writeFileSync(asset('img/send2note-share-v1.png'), png);
