#!/bin/sh
# Compress baked floors into public/floors
cd "$(dirname "$0")"
for f in out/*.glb; do n=$(basename "$f" .glb); ../node_modules/.bin/gltfpack -i "$f" -o "../public/floors/$n.glb" -cc -kn -kv -vtf -vpf; cp "out/$n.webp" ../public/floors/; done
