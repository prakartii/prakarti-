# Prakarti Dubey, portfolio

An engineering portfolio, dark by default with a light theme: internships first, then projects, each with code cards, rotatable 3D scenes and a small demo on made-up sample data (`src/toys.js`). The 3D models are written in Blender Python (`blender/`), lit and baked in Cycles, and drawn with Three.js. Scrolling uses Lenis, animation uses GSAP.

```sh
npm install
npm run dev
```

Rebuild the 3D rooms (needs `pip install bpy opencv-python-headless`):

```sh
cd blender && python bake.py roof trace rewind proofloop traceopt logrotator agentgit studio office
sh pack.sh
```
