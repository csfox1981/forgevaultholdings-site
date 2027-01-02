#!/bin/sh
# Stage the two self-hosted cuts and their player for independent Worker builds.
set -eu
cd "$(dirname "$0")/../.."
for shape in wide portrait; do
  cp "build/send2note-mix-$shape.mp4" "site/promo/$shape.mp4"
done
cp site/promo/* SendToNote/public/promo/
node --input-type=module <<'NODE'
import {statSync, writeFileSync} from 'node:fs';
const sizes = {};
for (const layout of ['wide', 'portrait']) {
  const path = '/promo/' + layout + '.mp4';
  sizes[path] = statSync('site' + path).size;
}
writeFileSync('build/phase11f/sizes.json', JSON.stringify(sizes, null, 2) + '\n');
NODE
