# Prakarti Dubey, portfolio

A pastel 3D building for the headline projects, with plain sections for everything else. Models are written in Blender Python (`blender/`), lit and baked in Cycles, and shown with Three.js. Scroll motion uses Lenis, animation uses GSAP, and every project has a small interactive demo (`src/toys.js`) with made-up sample data.

```sh
npm install
npm run dev
```

Rebuild the floors (needs `pip install bpy opencv-python-headless`):

```sh
cd blender && python bake.py roof trace rewind
sh pack.sh
```
