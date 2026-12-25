import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { mergeGeometries } from './utils/BufferGeometryUtils.js';
// CC0 photo textures (Poly Haven) + Kenney GLB trees, loaded before ready
const _tl = new THREE.TextureLoader();
const photoTex = async (name, rx = 1, ry = 1) => { const t = await _tl.loadAsync('assets/tex/' + name + '.jpg');
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
const [texStone, texGrass, texDirt, texMoss, texLeaves, texBark, texForest, texMossWall] = await Promise.all([
  photoTex('japanese_stone_wall'), photoTex('leafy_grass', 30, 30), photoTex('park_dirt', 8, 8), photoTex('mossy_rock'),
  photoTex('forest_leaves_03', 2, 2), photoTex('bark_brown_02', 1, 3), photoTex('forest_floor', 10, 10), photoTex('mossy_stone_wall')]);

const _q = new URLSearchParams(location.search); const W = +(_q.get('w') || 1080), H = Math.round(W * 16 / 9);
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([72,72,72,255, 138,138,138,255, 196,196,196,255, 255,255,255,255]); const t = new THREE.DataTexture(d, 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0.0, envMapIntensity: 0.5, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: toon({ map: texMossWall, color: '#efe6d2' }), relief: texM(P.relief(41), 3, 1), relief2: texM(P.relief(77), 3, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: toon({ map: texGrass, color: '#9fce72' }), dirt: toon({ map: texDirt, color: '#d9bd8f' }), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ map: texBark, color: '#8a6844' }), cypress: toon({ map: texLeaves, color: '#4f8f42' }), pine: toon({ map: texLeaves, color: '#6fae4e' }), bush: toon({ map: texLeaves, color: '#86bd5c' }),
  hill: toon({ map: texLeaves, color: '#5f9a48' }), hillFar: toon({ map: texLeaves, color: '#6fa855' }), mount: toon({ color: '#5d84a0' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
// alpha leaf-cluster texture: hundreds of leaf ellipses, used on crossed foliage cards
const leafCardTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const r = P.rng(4242); const greens = ['#2e6b34','#3f8140','#57984a','#6fae4e','#478c3a','#86bd5c'];
  for (let i = 0; i < 1500; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.6) * 228;
    const x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d * 0.92, s = 8 + r() * 17;
    g.save(); g.translate(x, y); g.rotate(r() * Math.PI); g.fillStyle = greens[(r() * 6) | 0];
    g.globalAlpha = 0.82 + r() * 0.18; g.beginPath(); g.ellipse(0, 0, s, s * 0.42, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.35; g.strokeStyle = '#1e4d24'; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; })();
// photo foliage: Poly Haven CC0 forest_leaves_03 colour + procedural alpha mask (leaf-shaped holes)
const leafAlphaTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); const r = P.rng(4242);
  for (let i = 0; i < 1500; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.6) * 228;
    const x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d * 0.92, ss = 8 + r() * 17;
    g.save(); g.translate(x, y); g.rotate(r() * Math.PI); g.fillStyle = '#fff';
    g.beginPath(); g.ellipse(0, 0, ss, ss * 0.42, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; })();
const leafPhotoTex = texLeaves.clone(); leafPhotoTex.repeat.set(1.6, 1.6); leafPhotoTex.needsUpdate = true;
const leafCardMat = new THREE.MeshStandardMaterial({ map: leafPhotoTex, alphaMap: leafAlphaTex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.95, emissive: '#2f5a26', emissiveIntensity: 0.62 });
const leafCardMat2 = new THREE.MeshStandardMaterial({ map: leafPhotoTex, alphaMap: leafAlphaTex, alphaTest: 0.42, side: THREE.DoubleSide, color: '#e6f5c2', roughness: 0.95, emissive: '#3a6b2c', emissiveIntensity: 0.66 });
M.banner = new THREE.MeshStandardMaterial({ map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshStandardMaterial({ map: helmetIn, side: THREE.BackSide, roughness: 0.85 });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .38));
      c = mix(c, hor*1.06+vec3(.10,.05,0.), (1.-smoothstep(0.,.16,h))*.55); // warm band hugging horizon
      if(vP.y<0.) c = mix(hor, vec3(.16,.34,.30), clamp(-vP.y*3.,0.,1.)); // land haze below horizon, never white
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 12;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
// ground plain
const ground = add(new THREE.PlaneGeometry(1600, 1600), M.grass, 0, -0.02, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;
const path = add(new THREE.PlaneGeometry(3.4, 24), toon({ map: texStone, color: '#c9b48c' }), 0, 0.01, 13, world, { cast: false }); path.material.map = texStone.clone(); path.material.map.repeat.set(2, 14); path.material.map.needsUpdate = true;
path.rotation.x = -Math.PI / 2;
{ const r=P.rng(1234); // patchwork rice fields stretching to the real horizon (no blank band)
  const cols=['#5da244','#a9c94e','#3f8a3c','#7fb84a','#4c9a52','#c2cf58','#69b7c9','#8fbf3f'];
  for(let i=0;i<170;i++){ const w=30+r()*46,d=22+r()*36;
    const side=i%5===4; // every 5th field flanks the temple so side/aerial views stay filled
    const x=side?(r()>0.5?1:-1)*(34+r()*140):(r()-0.5)*700;
    const z=side?-6-r()*110:-36-r()*340;
    const f=add(new THREE.PlaneGeometry(w,d),toon({map:texGrass,color:cols[i%8]}),x,0.005+i*0.0004,z,world,{cast:false});
    f.rotation.x=-Math.PI/2; f.rotation.z=(r()-0.5)*0.14; }
}
// Layered volcanoes + ridge line: manual atmospheric colours, fog off so depth reads blue->green, never white
const atmo = (c) => { const mt = toon({ color: c }); mt.fog = false; return mt; };
const smokePuffs = [];
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const r = P.rng(8181);
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.pow(r(), 0.7) * 78, rr = 34 + r() * 58;
    const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * 0.72;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(255,255,255,0.20)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const volcano = (x, z, r, h, body, peak) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  // displaced cone: radial ridges + gullies, vertex-colour vegetation->rock->ash, photo leaf texture
  const geo = new THREE.ConeGeometry(r, h, 96, 26, false);
  const pos = geo.attributes.position, cols = new Float32Array(pos.count * 3);
  const cBody = new THREE.Color(body), cPeak = new THREE.Color(peak);
  const cVeg = new THREE.Color('#5d9a58'), cVeg2 = new THREE.Color('#86b96a'), cRock = new THREE.Color('#8d8a80'), tmpC = new THREE.Color();
  const seed = Math.abs(x * 3.1 + z);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    const t = (py + h / 2) / h, ang = Math.atan2(pz, px), rad = Math.hypot(px, pz);
    const ridge = Math.sin(ang * 9 + seed) * 0.55 + Math.sin(ang * 17 + seed * 2) * 0.34 + Math.sin(ang * 29 + t * 7) * 0.18;
    const disp = 1 + ridge * 0.075 * (1 - t * 0.55) + Math.sin(t * 22 + ang * 5) * 0.012;
    if (rad > 0.01) { pos.setX(i, px * disp); pos.setZ(i, pz * disp); }
    pos.setY(i, py + Math.sin(ang * 13 + seed) * (1 - t) * 1.1);
    const vegK = Math.max(0, 1 - t * 1.55);
    tmpC.copy(cBody).lerp(cVeg, vegK * 0.72);
    tmpC.lerp(cVeg2, vegK * Math.max(0, ridge) * 0.5);
    tmpC.lerp(cRock, Math.max(0, t - 0.55) * 1.1 * (0.45 + Math.max(0, -ridge) * 0.7));
    tmpC.lerp(cPeak, Math.max(0, t - 0.82) * 4.2);
    cols.set([tmpC.r, tmpC.g, tmpC.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const mMat = new THREE.MeshStandardMaterial({ map: texLeaves, vertexColors: true, roughness: 1, emissive: '#2c4638', emissiveIntensity: 0.55 }); mMat.fog = false;
  add(geo, mMat, 0, h / 2 - 2, 0, g, { cast: false });
  // living crater smoke: soft sprites rising, expanding, drifting, fading (animated in worldState)
  for (let i = 0; i < 9; i++) {
    const sm = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: '#eef3f8', transparent: true, opacity: 0.3, depthWrite: false, fog: false }));
    sm.position.set(0, h + 1, 0); sm.userData = { ndSkip: true, baseX: 0, baseY: h + 1, ph: i / 9, h };
    sm.renderOrder = 2; g.add(sm); smokePuffs.push(sm);
  }
  return g;
};
volcano(-78, -185, 82, 66, '#7fa8c0', '#b8cfdd');   // Merapi, far left
volcano(88, -205, 92, 58, '#8fb4cc', '#c2d6e4');    // Sumbing-like, far right, paler = farther
volcano(6, -265, 120, 52, '#9dbfd6', '#cbdfec');    // farthest ridge volcano centre
{ const r = P.rng(2027); // continuous ridge line across the whole horizon
  for (let i = 0; i < 15; i++) {
    const x = -300 + i * 43 + (r() - 0.5) * 18, z = -215 - r() * 70, rr = 52 + r() * 42, hh = 20 + r() * 22;
    const hill = add(new THREE.SphereGeometry(rr, 26, 14), (() => { const mt = new THREE.MeshStandardMaterial({ map: texLeaves, color: i % 2 ? '#7fae8a' : '#6d9a76', roughness: 1 }); mt.fog = false; return mt; })(), x, -rr * 0.60, z, world, { cast: false });
    hill.scale.y = hh / rr;
  }
  for (const [x, z, rr, hh] of [[-105, -95, 55, 30], [108, -88, 58, 33], [-150, -40, 48, 24], [152, -34, 50, 26]]) { // near green shoulders
    const hill = add(new THREE.SphereGeometry(rr, 28, 16), (() => { const mt = new THREE.MeshStandardMaterial({ map: texLeaves, color: '#5d9a5c', roughness: 1 }); mt.fog = false; return mt; })(), x, -rr * 0.58, z, world, { cast: false });
    hill.scale.y = hh / rr;
  }
}
// Borobudur: stepped square terraces + bell stupas + main stupa
const temple = new THREE.Group(); temple.position.z = -11; temple.scale.setScalar(0.98); world.add(temple);
// stepped foundation apron: temple sits ON ground, never floating
for (let i = 0; i < 3; i++) {
  const w = 38 - i * 2.6;
  add(tbox(w, 0.42, w, 2.4), M.stone, 0, 0.21 + i * 0.4, -11, world);
}
const aoStrip = add(new THREE.PlaneGeometry(42, 42), new THREE.MeshBasicMaterial({ color: '#1c2416', transparent: true, opacity: 0.34, depthWrite: false }), 0, 0.03, -11, world, { cast: false });
aoStrip.rotation.x = -Math.PI / 2; aoStrip.userData.ndSkip = true; aoStrip.renderOrder = 1;
const terraces = [];
const stoneDark = toon({ map: texStone, color: '#e2d4b4' });
const tierMats=[M.stone,stoneDark,toon({map:texMossWall,color:'#f0e2c2'}),toon({map:texStone,color:'#fff6e2'}),toon({map:texMossWall,color:'#e6d6ae'}),stoneDark];
for (let i = 0; i < 6; i++) {
  const w = 30 - i * 3.6, h = 1.5;
  const t = add(tbox(w, h, w, 2.2), tierMats[i], 0, h / 2 + i * h, 0, temple);
  t.userData.baseY = t.position.y; t.userData.i = i; terraces.push(t);
  // balustrade rim
  const rim = add(tbox(w + 0.24, 0.55, w + 0.24, 2.2), stoneDark, 0, h + i * h + 0.2, 0, temple);
  rim.userData.baseY = rim.position.y; rim.userData.i = i; terraces.push(rim);
}
// front staircase
for (let i = 0; i < 9; i++) {
  const st = add(tbox(4.2, 0.55, 1.1, 1.4), M.stone, 0, 0.28 + i * 0.95, 16.4 - i * 0.95, temple);
  st.userData.baseY = st.position.y; st.userData.i = Math.floor(i / 2); terraces.push(st);
}
// bell stupas on upper terraces (lathe-ish: cone + sphere, diamond holes suggested by dark dots skipped)
for (let i = 0; i < 3; i++) { // circular upper terraces: stupas sit on stone
  const disc = add(new THREE.CylinderGeometry(5.9 - i * 1.2, 6.25 - i * 1.2, 1.05, 28), i % 2 ? M.stone : stoneDark, 0, 9.5 + i, 0, temple);
  disc.userData.baseY = disc.position.y; disc.userData.i = 6.1; disc.userData.disc = true; terraces.push(disc);
}
const stupas = [];
const stupaGeo = new THREE.LatheGeometry(
  [[0.02, 0], [0.85, 0], [0.95, 0.25], [0.8, 0.9], [0.45, 1.35], [0.16, 1.55], [0.16, 1.95], [0.02, 2.15]]
    .map(([x, y]) => new THREE.Vector2(x, y)), 14);
for (let ring = 0; ring < 3; ring++) {
  const rad = 4.95 - ring * 1.15, n = 12 - ring * 3, y = 10.02 + ring * 1.0;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + ring * 0.4;
    if (Math.abs(Math.sin(a)) < 0.24 && Math.cos(a) > 0.9) continue; // keep stair view open
    const s = add(stupaGeo, M.stone, Math.sin(a) * rad, y, Math.cos(a) * rad, temple);
    s.userData.baseY = y; s.userData.i = 6; stupas.push(s);
  }
}
const mainStupa = add(stupaGeo, stoneDark, 0, 12.02, 0, temple);
mainStupa.scale.setScalar(2.15); mainStupa.userData.baseY = 12.02; mainStupa.userData.i = 6; stupas.push(mainStupa);
// Buddha statues flanking stair base (simple seated silhouettes)
const statues = [];
for (const sx of [-3.4, 3.4]) {
  const g = new THREE.Group(); g.position.set(sx, 0, 15.6); temple.add(g);
  add(tbox(1.5, 0.5, 1.5, 1), stoneDark, 0, 0.25, 0, g);
  const body = add(new THREE.ConeGeometry(0.62, 1.25, 10), M.stone, 0, 1.1, 0, g);
  add(new THREE.SphereGeometry(0.34, 12, 10), M.stone, 0, 1.95, 0, g);
  g.userData.i = 6; statues.push(g);
}
// loose stone blocks (build shot)
const blocks = [];
{ // ordered block stacks in rows beside the lanes (x=+-3.4/0 stay clear), graded heights
  const stacks = [[-7.8, 16.9, 3], [-7.8, 13.9, 2], [-7.8, 10.9, 3], [7.8, 16.9, 2], [7.8, 13.9, 3], [7.8, 10.9, 2],
                  [-5.6, 9.4, 2], [5.6, 9.4, 3], [-9.6, 15.4, 2], [9.6, 15.4, 2]];
  let bi = 0;
  for (const [px, pz, n] of stacks) for (let i = 0; i < n; i++) {
    const b = add(tbox(1.3, 0.72, 0.95, 1), bi % 2 ? M.stone : stoneDark,
      px + (i % 2 ? 0.18 : -0.18), 0.36 + Math.floor(i / 2) * 0.74, pz, world);
    b.rotation.y = (i % 2 ? 0.05 : -0.04); blocks.push(b); bi++;
  }
}
// relief panels along terrace fronts (carved stone texture)
for (let i = 0; i < 4; i++) {
  const w = 30 - i * 3.6;
  const rp = add(tbox(w - 1.2, 1.28, 0.22, 3.4), i % 2 ? M.relief2 : M.relief, 0, 0.82 + i * 1.5, w / 2 + 0.06, temple);
  rp.userData.baseY = rp.position.y; rp.userData.i = i; rp.userData.prop = true; terraces.push(rp);
}
{ const r=P.rng(909); // moss/vine patches + flower offerings: relief not monotone
  for(let i=0;i<0;i++){ const tier=i%4,w=30-tier*3.6;
    const p=add(new THREE.SphereGeometry(0.3+r()*0.4,9,7),[M.bush,M.pine,M.cypress][i%3],(r()-0.5)*(w-3),0.4+tier*1.5+r()*0.5,w/2+0.16,temple);
    p.scale.set(1.9,0.42,0.3); p.userData.baseY=p.position.y; p.userData.i=tier; p.userData.prop=true; terraces.push(p); }
  for(const [x,z] of [[-4.9,18.1],[4.9,18.1],[-6.9,12.9],[6.9,12.9]]){
    add(new THREE.CylinderGeometry(0.62,0.42,0.5,10),M.bronze,x,0.25,z,world);
    for(let i=0;i<9;i++){ const fl=add(new THREE.SphereGeometry(0.13,8,6),toon({color:['#f6c945','#e85d75','#ffffff','#f08a2e'][i%4]}),x+(r()-0.5)*0.8,0.58+r()*0.16,z+(r()-0.5)*0.8,world); fl.scale.y=0.65; }
  }
  for(const sx of []){ // parasol removed rev9: cone umbrella read as weird object
    add(new THREE.CylinderGeometry(0.07,0.09,4.6,7),M.trunk,sx,2.3,12.4,world);
    const um=add(new THREE.ConeGeometry(2.15,0.75,12),toon({map:P.tex(P.planks(21)),color:'#e8c97a'}),sx,4.75,12.4,world); um.scale.y=0.8;
    add(new THREE.SphereGeometry(0.18,8,6),M.bronze,sx,5.25,12.4,world);
  }
}
{ const r = P.rng(5150); // moss + grass strips on terrace tops/edges (aerial view not blank)
  for (let i = 0; i < 6; i++) { const w = 30 - i * 3.6;
    for (let k = 0; k < 9; k++) {
      const side = k % 4, t = (r() - 0.5) * (w - 3);
      const x = side < 2 ? t : (side === 2 ? -w / 2 + 0.8 : w / 2 - 0.8);
      const z = side < 2 ? (side === 0 ? w / 2 - 0.8 : -w / 2 + 0.8) : t;
      const p = add(new THREE.SphereGeometry(0.34 + r() * 0.5, 9, 7), [M.bush, M.pine][k % 2], x, 1.5 + i * 1.5 + 0.04, z, temple);
      p.scale.set(1.7, 0.26, 1.0); p.userData.baseY = p.position.y; p.userData.i = i; p.userData.prop=true; terraces.push(p);
    } }
}
{ const r = P.rng(2468); // build materials scattered on terrace tops
  for (let i = 0; i < 5; i++) { const w = 30 - i * 3.6;
    for (let k = 0; k < 7; k++) {
      const gx = -w / 2 + 2.2 + (k % 3) * 1.45, gz = (k < 3 ? w / 2 - 1.6 : -w / 2 + 1.6);
      const b = add(tbox(1.2, 0.7, 0.9, 1), k % 2 ? M.stone : stoneDark, gx, 1.5 + i * 1.5 + 0.36 + (k === 6 ? 0.72 : 0), gz, temple);
      if (k === 6) b.position.x = -w / 2 + 2.2 + 1.45; b.rotation.y = 0; b.userData.baseY = b.position.y; b.userData.i = i; b.userData.prop=true; terraces.push(b);
    } }
}
{ // structured temple detail: relief panel dividers, corner stupas, stair balustrades
  for (let i = 0; i < 4; i++) { const w = 30 - i * 3.6;
    for (let k = -3; k <= 3; k++) { if (!k) continue;
      const div = add(tbox(0.34, 1.34, 0.3, 1), stoneDark, k * (w / 7.4), 0.82 + i * 1.5, w / 2 + 0.1, temple);
      div.userData.baseY = div.position.y; div.userData.i = i; div.userData.prop=true; terraces.push(div);
    }
    const cap = add(tbox(w - 0.8, 0.22, 0.34, 2), stoneDark, 0, 1.56 + i * 1.5, w / 2 + 0.08, temple);
    cap.userData.baseY = cap.position.y; cap.userData.i = i; cap.userData.prop=true; terraces.push(cap);
  }
  for (let i = 0; i < 6; i++) { const w = 30 - i * 3.6, y = 1.5 + i * 1.5;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const cs = add(stupaGeo, i % 2 ? stoneDark : M.stone, sx * (w / 2 - 0.85), y, sz * (w / 2 - 0.85), temple);
      cs.userData.baseY = y; cs.userData.i = 6; cs.userData.bs = 0.52; stupas.push(cs);
    }
  }
  for (const sx of [-2.45, 2.45]) { // STEPPED balustrade: stone wall blocks follow each stair tread, grounded, never one leaning slab
    for (let i = 0; i < 9; i++) {
      const top = 0.555 + i * 0.95, zc = 16.4 - i * 0.95; // tread top of front staircase step i
      const wall = add(tbox(0.55, 0.95, 1.02, 1.4), M.stone, sx, top + 0.32, zc, temple); // base embedded in tread
      wall.userData.baseY = wall.position.y; wall.userData.i = Math.floor(i / 2); wall.userData.prop = true; terraces.push(wall);
      const cap = add(tbox(0.72, 0.16, 1.1, 1.4), stoneDark, sx, top + 0.87, zc, temple); // flat cap per step
      cap.userData.baseY = cap.position.y; cap.userData.i = Math.floor(i / 2); cap.userData.prop = true; terraces.push(cap);
    }
    const fin = add(stupaGeo, M.stone, sx, 0.55, 16.9, temple);
    fin.userData.baseY = 0.55; fin.userData.i = 6; fin.userData.bs = 0.62; stupas.push(fin);
  }
}
// foreground stone staircase + viewing platform (relief shot; feet land on treads)
// 11 treads h0.12 depth0.34 front z=16.7, platform y1.32. Hidden in build/hook eras.
const stairGroup = new THREE.Group(); world.add(stairGroup);
{
  for (let i = 0; i < 11; i++) {
    const top = (i + 1) * 0.12, zc = 16.7 - 0.17 - i * 0.34;
    add(tbox(5.2, top, 0.36, 1.6), i % 2 ? stoneDark : M.stone, 0, top / 2, zc, stairGroup);
  }
  add(tbox(5.2, 1.14, 1.5, 1.6), M.stone, 0, 0.57, 12.25, stairGroup);            // platform body
  add(tbox(5.7, 0.18, 1.9, 1.6), stoneDark, 0, 1.23, 12.25, stairGroup);          // cap top = 1.32 = feet level
  for (const sx of [-2.85, 2.85]) {                                                // STEPPED side walls, grounded per tread (no leaning slab)
    for (let i = 0; i < 11; i++) {
      const top = (i + 1) * 0.12 + 0.4, zc = 16.7 - 0.17 - i * 0.34;
      add(tbox(0.5, top, 0.38, 1.4), M.stone, sx, top / 2, zc, stairGroup);
      add(tbox(0.64, 0.1, 0.42, 1.4), stoneDark, sx, top + 0.05, zc, stairGroup);
    }
    add(tbox(0.5, 1.72, 1.5, 1.4), M.stone, sx, 0.86, 12.25, stairGroup);           // platform side wall, grounded
    add(tbox(0.64, 0.1, 1.6, 1.4), stoneDark, sx, 1.77, 12.25, stairGroup);
    const fin = add(stupaGeo, M.stone, sx, 0, 17.15, stairGroup); fin.scale.setScalar(0.66);
    const fin2 = add(stupaGeo, stoneDark, sx, 1.32, 11.75, stairGroup); fin2.scale.setScalar(0.55);
  }
  for (const sx of [-2.05, 2.05]) {                                                // offering bowls on platform corners
    add(new THREE.CylinderGeometry(0.4, 0.28, 0.34, 10), M.bronze, sx, 1.49, 12.15, stairGroup);
    for (let i = 0; i < 7; i++)
      add(new THREE.SphereGeometry(0.1, 8, 6), toon({ color: ['#e8d9a0', '#c98a7a', '#f2ead8'][i % 3] }),
        sx + Math.cos(i * 2.4) * 0.22, 1.7, 12.15 + Math.sin(i * 2.4) * 0.22, stairGroup);
  }
  // aligned slab path rows leading to the stair foot (clear of actors x=+-1)
  for (let i = 0; i < 5; i++) for (const sx of [-1.95, 1.95]) {
    const sl = add(tbox(1.15, 0.1, 1.5, 1.2), i % 2 ? M.stone : stoneDark, sx, 0.05, 18.1 + i * 1.75, stairGroup);
    sl.rotation.y = (i % 2 ? 0.02 : -0.02);
  }
}
// stone plaza + slab path (fills empty foreground)
const plaza = add(new THREE.PlaneGeometry(36, 21), toon({ map: texStone, color: '#bfae8e' }), 0, 0.015, 6, world, { cast: false }); plaza.material.map = texStone.clone(); plaza.material.map.repeat.set(20, 13); plaza.material.map.needsUpdate = true;
plaza.rotation.x = -Math.PI / 2;
{ const r = P.rng(20251225); // plaza broken up: raised slab courses, grass seams, pebbles, inlaid strips
  const slabGeo = tbox(1.72, 0.09, 1.72, 1.1);
  const slabInst = new THREE.InstancedMesh(slabGeo, toon({ map: texStone, color: '#d8c9a4' }), 260);
  const m4 = new THREE.Matrix4(); let si = 0;
  for (let ix = -9; ix <= 9 && si < 260; ix++) for (let iz = 0; iz < 11 && si < 260; iz++) {
    const x = ix * 1.86 + (iz % 2 ? 0.45 : -0.1), z = -2.5 + iz * 1.86;
    if (Math.abs(x) < 3.4 && z > 8) continue; // actor lanes stay clear/flat
    m4.makeRotationY((r() - 0.5) * 0.035); m4.setPosition(x, 0.045 + r() * 0.018, z);
    slabInst.setMatrixAt(si++, m4);
  }
  slabInst.count = si; slabInst.receiveShadow = true; slabInst.castShadow = false; world.add(slabInst);
  const seamGeo = new THREE.ConeGeometry(0.05, 0.11, 4); seamGeo.translate(0, 0.05, 0); // low tufts, not spikes
  const seamInst = new THREE.InstancedMesh(seamGeo, new THREE.MeshStandardMaterial({ color: '#3d7a2c', roughness: 0.95 }), 1400);
  for (let i = 0; i < 1400; i++) {
    const onX = r() > 0.5;
    const x = onX ? (Math.round((r() * 34 - 17) / 1.86) * 1.86 + 0.93) : r() * 34 - 17;
    const z = onX ? r() * 19 - 3 : (Math.round((r() * 19 - 3) / 1.86) * 1.86 - 2.5 + 0.93);
    m4.makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4));
    m4.setPosition(x, 0.03, z); const sc = 0.4 + r() * 0.5; m4.scale(new THREE.Vector3(sc, sc * 0.7, sc));
    seamInst.setMatrixAt(i, m4);
  }
  seamInst.castShadow = false; seamInst.receiveShadow = true; world.add(seamInst);
  for (const sx of [-4.6, 4.6]) { // inlaid dark strips guiding eye to temple, supported flat on plaza
    const strip = add(tbox(0.5, 0.07, 19, 1.2), stoneDark, sx, 0.055, 6.5, world, { cast: false });
    strip.receiveShadow = true;
  }
  for (let i = 0; i < 46; i++) { // pebbles grounded on plaza edges
    const side = r() > 0.5 ? 1 : -1, px = side * (4.2 + r() * 12.5), pz = -2 + r() * 19;
    const peb = add(new THREE.DodecahedronGeometry(0.09 + r() * 0.14), stoneDark, px, 0.07, pz, world, { cast: false });
    peb.rotation.set(r() * 3, r() * 3, r() * 3); peb.scale.y = 0.55;
  }
}
{ const r = P.rng(101);
  // side garden clusters: bush trio + rocks at base, mirrored, graded by depth
  for (const side of [-1, 1]) for (const [cz, sc] of [[21, 1.25], [16.5, 1.0], [11.5, 0.85], [6.5, 0.7], [1.5, 0.6]]) {
    const cx = side * (11.2 + (21 - cz) * 0.14);
    const b = add(new THREE.SphereGeometry(sc, 11, 9), M.bush, cx, sc * 0.6, cz, world); b.scale.y = 0.75;
    const b2 = add(new THREE.SphereGeometry(sc * 0.66, 10, 8), M.cypress, cx - side * sc * 1.05, sc * 0.42, cz + 0.8, world); b2.scale.y = 0.72;
    const b3 = add(new THREE.SphereGeometry(sc * 0.5, 9, 7), M.pine, cx + side * sc * 0.9, sc * 0.34, cz - 0.7, world); b3.scale.y = 0.7;
    const rock = add(new THREE.DodecahedronGeometry(sc * 0.45), stoneDark, cx - side * sc * 0.7, sc * 0.26, cz + 1.5, world);
    rock.rotation.set(0.25, cz, 0.15); rock.position.y *= 0.72;
  }
  for (let i = 0; i < 0; i++) { // path slabs
    const sl = add(tbox(1.9, 0.12, 1.25, 1.2), i % 2 ? M.stone : stoneDark, (r() - 0.5) * 0.7, 0.045, 8 + i * 2.2, world);
    sl.rotation.y = (r() - 0.5) * 0.16;
  }
}
// grass blades foreground (instanced, reference-style detail)
{ const blade = new THREE.ConeGeometry(0.055, 0.3, 4); blade.translate(0, 0.14, 0);
  for (const [col, seed, n] of [['#2f6d24', 201, 2600], ['#4f9438', 202, 2200], ['#7cb84e', 203, 1400]]) {
    const gm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 });
    const inst = new THREE.InstancedMesh(blade, gm, n); const m4 = new THREE.Matrix4(), r = P.rng(seed);
    for (let i = 0; i < n; i++) { const side = r() > 0.5 ? 1 : -1;
      const z = 1 + r() * 19.5; let x = side * (2.8 + r() * 13);
      if (z < 18 && Math.abs(x) < 10.5) x = side * (10.5 + r() * 6); // not on stone plaza
      if (z >= 16.5 && Math.abs(x) < 8) x = side * (8 + r() * 7);   // not in camera corridor
      m4.makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.35, r() * 3, (r() - 0.5) * 0.35));
      m4.setPosition(x, 0, z);
      const sc = (0.8 + r() * 1.1) * (z > 18 ? 1.15 : 1); m4.scale(new THREE.Vector3(sc, sc, sc)); inst.setMatrixAt(i, m4); }
    inst.castShadow = false; inst.receiveShadow = true; world.add(inst);
  }
  // flower dots in the grass
  const fn = 240, fpos = new Float32Array(fn * 3), fcol = new Float32Array(fn * 3), fr = P.rng(204);
  const palette = [[1, 0.85, 0.3], [1, 1, 1], [0.95, 0.45, 0.55], [0.75, 0.6, 1]];
  for (let i = 0; i < fn; i++) { const side = fr() > 0.5 ? 1 : -1;
    fpos.set([side * (11.5 + fr() * 7), 0.3 + fr() * 0.28, 0 + fr() * 25], i * 3);
    fcol.set(palette[i % 4], i * 3); }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  fg.setAttribute('color', new THREE.BufferAttribute(fcol, 3));
  const flowers = new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, depthWrite: false }));
  flowers.userData.ndSkip = true; world.add(flowers); }
// props: baskets, shovels, rope coils, torches, scaffolding
const props = new THREE.Group(); world.add(props);
const basket = (x, z) => { const b = add(new THREE.CylinderGeometry(0.55, 0.38, 0.75, 10, 1, true), texM(P.planks(15), 2, 1), x, 0.38, z, props);
  add(new THREE.TorusGeometry(0.55, 0.06, 6, 16), M.wood, x, 0.76, z, props).rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(0.42, 8, 6), texM(P.dirt(33), 2, 1), x, 0.72, z, props).scale.y = 0.55; };
const shovel = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.rotation.z = 0.16; g.position.y = -0.12; // blade buried, handle supported by soil props.add(g);
  add(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6), M.wood, 0, 0.85, 0, g);
  add(box(0.42, 0.55, 0.06), M.iron, 0, 0.05, 0, g); };
const torch = (x, z) => { add(new THREE.CylinderGeometry(0.07, 0.09, 2.3, 7), M.trunk, x, 1.15, z, props);
  const fl = add(new THREE.ConeGeometry(0.3, 0.85, 8), new THREE.MeshBasicMaterial({ color: '#ff9a2e' }), x, 2.7, z, props, { cast: false });
  fl.userData.ndSkip = true;
  const core = add(new THREE.ConeGeometry(0.16, 0.55, 8), new THREE.MeshBasicMaterial({ color: '#ffd94d' }), x, 2.66, z, props, { cast: false });
  core.userData.ndSkip = true; };
basket(-6.6, 17.8); basket(6.6, 16.6); basket(-6.9, 12.4);
shovel(6.1, 17.9, 0.6); shovel(-7.4, 14.2, -0.8); shovel(7.2, 12.2, 1.9);
for (const [x, z] of [[-6.2, 19.2], [6.2, 19.2]]) {
  const rope = add(new THREE.TorusGeometry(0.55, 0.14, 7, 20), toon({ color: '#b99a62' }), x, 0.14, z, props);
  rope.rotation.x = Math.PI / 2;
}
// torches removed rev9: flames in daylight read as floating cones
{ // foreground framing: symmetric bush+rock clusters, big-near small-far
  const clusters = [[-5.4, 20.2, 1.05], [5.4, 20.2, 1.05], [-6.6, 17.4, 0.8], [6.6, 17.4, 0.8], [-8.2, 14.6, 0.62], [8.2, 14.6, 0.62]];
  clusters.forEach(([x, z, sc], ci) => {
    const b = add(new THREE.SphereGeometry(sc, 11, 9), ci % 2 ? M.bush : M.pine, x, sc * 0.62, z, props); b.scale.y = 0.78;
    const b2 = add(new THREE.SphereGeometry(sc * 0.62, 10, 8), ci % 2 ? M.pine : M.cypress, x + (x < 0 ? -sc * 0.95 : sc * 0.95), sc * 0.4, z + 0.35, props); b2.scale.y = 0.75;
    const rock = add(new THREE.DodecahedronGeometry(sc * 0.42), stoneDark, x + (x < 0 ? sc * 0.9 : -sc * 0.9), sc * 0.24, z + 0.55, props);
    rock.rotation.set(0.3, ci * 1.3, 0.12); rock.position.y *= 0.7;
  });
}
basket(8.3, 18.4); basket(-8.3, 19.2); shovel(-8.0, 16.8, 2.4); shovel(8.6, 14.8, -1.7);
{ // neat block stacks flanking the work yard (cause/effect, aligned courses)
  let pi = 0;
  for (const [px, pz] of [[-9.8, 18.6], [9.8, 18.6], [-9.8, 9.2], [9.8, 9.2]]) {
    for (let i = 0; i < 6; i++) {
      const b = add(tbox(1.25, 0.72, 0.92, 1), pi % 2 ? M.stone : stoneDark,
        px + (i % 2 ? 0.66 : -0.66), 0.36 + Math.floor(i / 2) * 0.74, pz, props);
      b.rotation.y = i % 2 ? 0.04 : -0.03; pi++;
    }
  } }
{ // bamboo scaffolding against temple front, both sides
  for (const [sx, ry] of [[-10.5, 0.35], [10.5, -0.35]]) {
  const sc = new THREE.Group(); sc.position.set(sx, 0, 6); sc.rotation.y = ry; props.add(sc);
  for (const px of [-2.2, 0, 2.2]) for (const pz of [-0.8, 0.8])
    add(new THREE.CylinderGeometry(0.09, 0.09, 7.5, 6), toon({ color: '#c2a15c' }), px, 3.75, pz, sc);
  for (const py of [2.4, 4.8, 7.2]) {
    add(tbox(5.2, 0.16, 2.1, 1.4), M.plank, 0, py, 0, sc);
    const rail = add(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 6), toon({ color: '#c2a15c' }), 0, py + 0.9, 0.8, sc);
    rail.rotation.z = Math.PI / 2;
    for (const bx of [-1.1, 1.1]) { const brace = add(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 6), toon({ color: '#a8884e' }), bx, py - 1.1, 0.8, sc); brace.rotation.z = bx < 0 ? 0.72 : -0.72; }
    for (const px of [-2.2, 0, 2.2]) add(new THREE.TorusGeometry(0.14, 0.045, 6, 12), toon({ color: '#8a6f42' }), px, py, 0.8, sc).rotation.x = Math.PI / 2;
  }
  }
}
// burial mound: dirt/grass dome covering temple
const moundTex = texGrass.clone(); moundTex.repeat.set(9, 6); moundTex.needsUpdate = true;
const moundLeafTex = texGrass.clone(); moundLeafTex.repeat.set(11,8); moundLeafTex.needsUpdate=true;
const moundFloorTex = texForest.clone(); moundFloorTex.repeat.set(7, 5); moundFloorTex.needsUpdate = true;
const moundMat = toon({ map: moundLeafTex, color: '#8fc95e' });
const mound = add(new THREE.SphereGeometry(20, 28, 18), moundMat, 0, -4, -12, world);
mound.scale.set(1.05, 0.78, 1.05);
const moundDirt = add(new THREE.SphereGeometry(18.5, 24, 14), texM(P.dirt(31), 8, 4), 0, -5.5, -11, world);
moundDirt.scale.set(1, 0.72, 1);
const moundDetail = new THREE.Group(); world.add(moundDetail);
{ const r = P.rng(401); // mound detail in CLUSTERS along contour bands, graded near-big far-small
  const greens = [M.bush, M.pine, M.cypress];
  const moundY = (d) => Math.max(0.25, -4 + 0.78 * Math.sqrt(Math.max(0, 400 - d * d)) - 0.55);
  let ci = 0;
  for (const bandD of [16.5, 13.5, 10.5, 7.5, 5]) {           // contour bands up the slope
    const nCl = bandD > 12 ? 9 : 7, sc = 0.55 + bandD * 0.045; // nearer band = bigger items
    for (let c = 0; c < nCl; c++) {
      const a = -1.05 + (c / (nCl - 1)) * 2.1 + (r() - 0.5) * 0.12, d = bandD + (r() - 0.5) * 1.4;
      const cx = Math.sin(a) * d, cz = Math.cos(a) * d - 12, cy = moundY(d);
      const kind = ci % 4; ci++;
      if (kind === 0) { // rock cluster: 3 graded stones
        for (let k = 0; k < 3; k++) {
          const rock = add(new THREE.DodecahedronGeometry(sc * (0.75 - k * 0.18)), stoneDark,
            cx + (k - 1) * sc * 0.95, cy + sc * 0.2, cz + (k % 2) * sc * 0.5, moundDetail);
          rock.rotation.set(k * 0.35, c * 1.1 + k, 0.15); rock.position.y -= sc * 0.12;
        }
      } else if (kind === 1) { // dirt patch with stones at its edge
        const patch = add(new THREE.SphereGeometry(sc * 1.5, 9, 7), texM(P.dirt(60 + ci), 2, 1), cx, cy - 0.1, cz, moundDetail);
        patch.scale.set(1.4, 0.4, 1);
        const rock = add(new THREE.DodecahedronGeometry(sc * 0.4), stoneDark, cx + sc * 1.5, cy + sc * 0.12, cz + sc * 0.4, moundDetail);
        rock.rotation.set(0.2, c, 0.1);
      } else { // bush cluster: big centre + two satellites
        const b = add(new THREE.SphereGeometry(sc * 0.95, 10, 8), greens[ci % 3], cx, cy + sc * 0.34, cz, moundDetail);
        b.scale.set(1.45, 0.62, 1.1);
        for (const sgn of [-1, 1]) {
          const b2 = add(new THREE.SphereGeometry(sc * 0.55, 9, 7), greens[(ci + 1) % 3],
            cx + sgn * sc * 1.25, cy + sc * 0.2, cz + sc * 0.35, moundDetail);
          b2.scale.set(1.3, 0.58, 1);
        }
      }
    }
  }
}
{ // mound contour terraces + switchback dirt path + exposed stupa hint (story prop)
  for(let i=0;i<0;i++){ const rr=17.5-i*2.6, yy=0.7+i*1.55; // torus contour rings removed rev9
    const ring=add(new THREE.TorusGeometry(rr,0.34,7,42), i%2?M.bush:M.pine,0,yy,-12,moundDetail);
    ring.rotation.x=Math.PI/2; ring.scale.set(1.05,1.05,0.55); }
  const r=P.rng(777);
  for(let i=0;i<0;i++){ const t=i/25, a=-0.95+t*1.9, d=18.5-t*10.5; // switchback slabs removed rev9: floating plates on slope
    const x=Math.sin(a)*d, z=Math.cos(a)*d-12, y=Math.max(0.35,-4+0.78*Math.sqrt(Math.max(0,400-d*d))-0.35);
    const slab=add(tbox(1.7,0.16,1.05,1), i%2?M.dirt:stoneDark,x,y,z,moundDetail); slab.rotation.y=-a; }
  const hint=add(stupaGeo,M.stone,6.8,4.4,-1.5,moundDetail); hint.scale.setScalar(1.15); hint.rotation.z=0; hint.position.y=3.9; // upright, base buried in mound slope
  for(let i=0;i<70;i++){ const a=(r()-0.5)*2.4,d=5+r()*14,x=Math.sin(a)*d,z=Math.cos(a)*d-12;
    const y=Math.max(0.3,-4+0.78*Math.sqrt(Math.max(0,400-d*d))-0.5);
    const b=add(new THREE.SphereGeometry(0.34+r()*0.45,10,8),[M.bush,M.pine][i%2],x,y+0.18,z,moundDetail); b.scale.set(1.35,0.55,1); }
}
{ const r = P.rng(60606); // mound dressing: grass tufts, fallen logs, outcrops, vine cards break the slope
  const tuft = new THREE.ConeGeometry(0.16, 0.85, 5); tuft.translate(0, 0.4, 0);
  const inst = new THREE.InstancedMesh(tuft, new THREE.MeshStandardMaterial({ color: '#3f7d2e', roughness: 0.95 }), 900);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 900; i++) { const a = (r() - 0.5) * 2.4, d = 4 + r() * 14.5;
    const x = Math.sin(a) * d, z = Math.cos(a) * d - 12;
    const y = Math.max(0.2, -4 + 0.78 * Math.sqrt(Math.max(0, 400 - d * d)) - 0.6);
    m4.makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.45, r() * 3, (r() - 0.5) * 0.45));
    m4.setPosition(x, y, z); const sc = 0.8 + r() * 1.5; m4.scale(new THREE.Vector3(sc, sc, sc));
    inst.setMatrixAt(i, m4); }
  inst.castShadow = false; inst.receiveShadow = true; moundDetail.add(inst);
  for (let i = 0; i < 14; i++) { const a = (r() - 0.5) * 2.1, d = 7 + r() * 10;
    const x = Math.sin(a) * d, z = Math.cos(a) * d - 12;
    const y = Math.max(0.35, -4 + 0.78 * Math.sqrt(Math.max(0, 400 - d * d)) - 0.45);
    const log = add(new THREE.CylinderGeometry(0.22, 0.3, 3.2 + r() * 2, 8), M.trunk, x, y, z, moundDetail);
    log.rotation.order = 'YXZ'; log.rotation.y = r() * Math.PI; log.rotation.z = Math.PI / 2 + (r() - 0.5) * 0.07; log.position.y -= 0.14; }
  for (let i = 0; i < 46; i++) { const a = (r() - 0.5) * 2.3, d = 5 + r() * 13;
    const x = Math.sin(a) * d, z = Math.cos(a) * d - 12;
    const y = Math.max(0.4, -4 + 0.78 * Math.sqrt(Math.max(0, 400 - d * d)) - 0.4);
    const card = add(new THREE.PlaneGeometry(1.5 + r() * 1.1, 1.3 + r() * 0.9), i % 3 ? leafCardMat : leafCardMat2, x, y + 0.35, z, moundDetail, { cast: false });
    card.rotation.set(-1.05 + (r() - 0.5) * 0.35, (r() - 0.5) * 0.7, (r() - 0.5) * 0.4); }
}
// tropical trees (palm-ish: trunk + frond cones) on mound + surroundings
const trees = [];
const tree = (x, y, z, s, onMound) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); world.add(g);
  const buckets = new Map();
  const put = (geo, mat, px, py, pz, rx_ = 0, rz_ = 0, sy = 1) => {
    const m4 = new THREE.Matrix4().compose(
      new THREE.Vector3(px, py, pz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx_, 0, rz_)),
      new THREE.Vector3(1, sy, 1));
    geo.applyMatrix4(m4);
    if (!buckets.has(mat)) buckets.set(mat, []);
    buckets.get(mat).push(geo);
  };
  put(new THREE.CylinderGeometry(0.15, 0.3, 3.6, 8), M.trunk, 0, 1.8, 0, 0, 0.08);
  for (let i = 0; i < 3; i++)
    put(new THREE.CylinderGeometry(0.05, 0.1, 1.7, 6), M.trunk, Math.cos(i * 2.1) * 0.55, 3.3, Math.sin(i * 2.1) * 0.55, Math.sin(i * 2.1) * 0.8, -Math.cos(i * 2.1) * 0.8);
  for (let i = 0; i < 6; i++)
    put(new THREE.ConeGeometry(0.32, 2.6, 5), i % 2 ? M.pine : M.cypress, Math.cos(i * 1.05) * 1.0, 3.7, Math.sin(i * 1.05) * 1.0, Math.sin(i * 1.05) * 1.15, -Math.cos(i * 1.05) * 1.15);
  const canopy = [M.bush, M.pine, M.cypress];
  for (let k = 0; k < 3; k++) // small dark core for volume/shadow mass
    put(new THREE.SphereGeometry(0.62 - k * 0.1, 9, 7), canopy[k % 3], 0.2 + Math.cos(k * 2.1) * 0.3, 3.5 + k * 0.34, Math.sin(k * 2.1) * 0.3, 0, 0, 0.82);
  const lr = P.rng(900 + ((x * 13 + z * 7) | 0)); // layered alpha foliage cards = leafy, not balls
  for (let k = 0; k < 15; k++) {
    const a = lr() * Math.PI * 2, d = 0.25 + lr() * 0.95, yy = 3.15 + lr() * 1.5, sc = 1.5 + lr() * 1.25;
    const geo = new THREE.PlaneGeometry(sc, sc * 0.92);
    const m4 = new THREE.Matrix4().compose(
      new THREE.Vector3(0.2 + Math.cos(a) * d, yy, Math.sin(a) * d),
      new THREE.Quaternion().setFromEuler(new THREE.Euler((lr() - 0.5) * 0.9, lr() * Math.PI, (lr() - 0.5) * 0.7)),
      new THREE.Vector3(1, 1, 1));
    geo.applyMatrix4(m4);
    const mat = k % 3 === 0 ? leafCardMat2 : leafCardMat;
    if (!buckets.has(mat)) buckets.set(mat, []);
    buckets.get(mat).push(geo);
  }
  for (const [mat, geos] of buckets) {
    const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
    mesh.castShadow = !(mat === leafCardMat || mat === leafCardMat2); mesh.receiveShadow = true; g.add(mesh);
  }
  g.userData = { baseS: s, onMound, baseY: y };
  trees.push(g); return g;
};
{ const r = P.rng(53);
  for (let i = 0; i < 34; i++) { // on mound
    const a = r() * Math.PI * 2, d = 3 + r() * 13;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    const y = Math.max(0.4, -4 + 0.78 * Math.sqrt(Math.max(0, 19 * 19 - d * d)) - 1.2);
    tree(x, y, z - 12, 0.9 + r() * 0.8, true);
  }
  for (let i = 0; i < 58; i++) { // surroundings
    const a = r() * Math.PI * 2, d = 26 + r() * 55;
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (z > 12 && Math.abs(x) < 12) continue;
    tree(x, 0, z, 0.9 + r() * 0.9, false);
  }
}
{ const r = P.rng(501); // forest ring: horizon never empty
  for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 40 + r() * 34;
    const x = Math.cos(a) * d, z = Math.sin(a) * d - 6;
    if (z > 16 && Math.abs(x) < 18) continue;
    tree(x, 0, z, 1.5 + r() * 1.3, false); }
  for (const [x, z, rr, hh] of [[-68, -62, 42, 24], [66, -58, 46, 27], [0, -95, 60, 30]]) {
    const hill = add(new THREE.SphereGeometry(rr, 20, 12), M.hillFar, x, -rr * 0.58, z, world, { cast: false });
    hill.scale.y = hh / rr;
  }
}
{ const r = P.rng(31337); // distant forest band: instanced canopy filling midground to horizon
  const geo = new THREE.SphereGeometry(1, 8, 6);
  for (const [col, seed, n] of [['#2e6b34', 1, 260], ['#3f8140', 2, 240], ['#57984a', 3, 200]]) {
    const inst = new THREE.InstancedMesh(geo, toon({ map: texLeaves, color: col }), n);
    const m4 = new THREE.Matrix4(), rr = P.rng(seed * 977);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (rr() - 0.5) * 2.5, d = 62 + rr() * 115;
      const x = Math.cos(a) * d, z = Math.sin(a) * d - 8, sc = 3.2 + rr() * 4.6;
      m4.makeRotationY(rr() * 3); m4.setPosition(x, sc * 0.52, z); m4.scale(new THREE.Vector3(sc, sc * 0.78, sc));
      inst.setMatrixAt(i, m4);
    }
    inst.castShadow = false; inst.receiveShadow = false; world.add(inst);
  }
}
{ const r = P.rng(777001); // instanced foliage cards over distant forest = leafy horizon texture
  const inst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.92), leafCardMat, 650);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 650; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.5, d = 58 + r() * 120;
    const x = Math.cos(a) * d, z = Math.sin(a) * d - 8, sc = 5 + r() * 7;
    m4.makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.5, (r() - 0.5) * 0.9, 0));
    m4.setPosition(x, sc * 0.42, z); m4.scale(new THREE.Vector3(sc, sc, sc));
    inst.setMatrixAt(i, m4);
  }
  inst.castShadow = false; inst.receiveShadow = false; world.add(inst);
}
tree(-11.5, 0, 20.5, 2.3, false); tree(12, 0, 19.5, 2.1, false); // foreground frame edges
tree(-14, 0, 10, 1.9, false); tree(14.5, 0, 9, 2.0, false);
// distant birds (animated in worldState)
const birds = [];
for (let i = 0; i < 7; i++) {
  const b = new THREE.Group();
  const wm = new THREE.MeshBasicMaterial({ color: '#2c3444', side: THREE.DoubleSide, fog: false });
  const w1 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), wm); w1.position.x = -0.75;
  const w2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), wm); w2.position.x = 0.75;
  const p1 = new THREE.Group(), p2 = new THREE.Group(); p1.add(w1); p2.add(w2); b.add(p1, p2);
  b.userData = { p1, p2, seed: i * 1.37 }; b.traverse((o) => { o.userData.ndSkip = true; });
  scene.add(b); birds.push(b);
}
// Kenney CC0 GLB trees flanking foreground (detail silhouettes)
try {
  const gl = new GLTFLoader();
  const [tp, tb] = await Promise.all([gl.loadAsync('assets/models/tree_plateau.glb'), gl.loadAsync('assets/models/tree_blocks.glb')]);
  const spots = [[-13, 14, 5.2, tp], [13.5, 12, 4.6, tb], [-16, 2, 6, tb], [16, 0, 5.6, tp], [-11, 22, 3.8, tb], [12, 23, 4.2, tp]];
  for (const [x, z, sc, src] of spots) {
    const m = src.scene.clone(true); m.position.set(x, 0, z); m.scale.setScalar(sc); m.rotation.y = x * 0.7;
    m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    world.add(m);
  }
} catch (e) { console.log('GLB trees skipped', e.message); }
// clouds: layered soft volumetric puffs (radial-gradient sprites), drifting, shaded undersides
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 15; i++) {
    const grp = new THREE.Group();
    const a = -Math.PI / 2 + (r() - 0.5) * 2.7, d = 240 + r() * 190;
    grp.position.set(Math.cos(a) * d, 78 + r() * 105, Math.sin(a) * d);
    const base = 26 + r() * 30, puffs = 7 + ((r() * 5) | 0);
    for (let k = 0; k < puffs; k++) {
      const under = k % 3 === 2;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: under ? '#c9d9ea' : '#ffffff',
        transparent: true, opacity: under ? 0.3 : 0.42, depthWrite: false, fog: false }));
      const px = (k / (puffs - 1) - 0.5) * base * 1.55, py = Math.sin(k * 2.3 + i) * base * 0.10 - (under ? base * 0.10 : 0);
      sp.position.set(px, py, (r() - 0.5) * 8);
      sp.scale.set(base * (0.75 + r() * 0.55), base * (0.42 + r() * 0.24), 1);
      sp.userData.ndSkip = true; sp.renderOrder = -1; grp.add(sp);
    }
    grp.userData = { ndSkip: true, baseX: grp.position.x, drift: 0.008 + r() * 0.014, ph: r() * 9 };
    scene.add(grp); clouds.push(grp);
  } }

// god-ray shafts (additive translucent planes, no ink)
const rays = new THREE.Group(); scene.add(rays);
for (let i = 0; i < 5; i++) {
  const ray = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 34),
    new THREE.MeshBasicMaterial({ color: '#fff3cf', transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  ray.position.set(-14 + i * 7, 15, -6 - i * 2); ray.rotation.z = 0.42; ray.rotation.y = 0.3;
  ray.userData.ndSkip = true; ray.renderOrder = 3; rays.add(ray);
}
// floating dust motes
{ const n = 260, pos = new Float32Array(n * 3), r = P.rng(7);
  for (let i = 0; i < n; i++) { pos[i * 3] = -22 + r() * 44; pos[i * 3 + 1] = r() * 15; pos[i * 3 + 2] = -18 + r() * 38; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff6da', size: 0.09, transparent: true, opacity: 0.55, depthWrite: false }));
  motes.userData.ndSkip = true; scene.add(motes); }
// ---------- helmet prop (3D) ----------
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
{
  const inGeo = new THREE.SphereGeometry(0.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const uv = inGeo.attributes.uv, pos = inGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 - pos.getX(i) / 2.1, 0.5 - pos.getZ(i) / 2.1);
  add(inGeo, M.helmIn, 0, 0, 0, helmet);
  add(new THREE.SphereGeometry(1.0, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.helmOut, 0, 0, 0, helmet);
  const band = add(new THREE.TorusGeometry(1.0, 0.07, 8, 48), toon({ color: '#a88a4a' }), 0, 0.02, 0, helmet); band.rotation.x = Math.PI / 2;
  const crest = add(new THREE.CylinderGeometry(1.3, 1.3, 0.22, 32, 1, false, 0, Math.PI), toon({ color: '#8d4b3f' }), 0, 0.95, 0, helmet);
  crest.rotation.z = Math.PI / 2; crest.rotation.y = Math.PI / 2; crest.scale.set(1, 1, 0.6);
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 3.35; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('12,10,8', 0.88));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<8;i++){ float a = float(i)*.785398; float k = 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<24;i++){ float fi = float(i); float r = sqrt((fi+.5)/24.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  const { build, bury, trees: treeK } = S;
  stairGroup.visible = !!S.stairs;
  for (const t of terraces) { // tier-by-tier: each level rises only after the one below
    const k = Math.min(1, Math.max(0, build * 7.5 - t.userData.i * 1.05));
    const e = k * k * (3 - 2 * k);
    if (t.userData.prop) { t.visible = k > 0.96; t.scale.y = 1; t.position.y = t.userData.baseY; continue; } // props only on finished tier, never floating
    if (t.userData.disc) { t.scale.setScalar(Math.max(0.02, e)); t.visible = k > 0.25; continue; }
    t.scale.y = Math.max(0.02, e);
    t.position.y = (t.userData.baseY - 0.75) + 0.75 * e + (t.userData.i > 0 ? 0 : 0);
    t.visible = k > 0.02;
  }
  for (const s of stupas) { // stupas last, pop with overshoot settle
    const k = Math.min(1, Math.max(0, build * 7.5 - 6.2));
    const e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
    s.scale.setScalar(Math.max(0.02, (s === mainStupa ? 2.15 : (s.userData.bs || 0.92)) * e));
    s.visible = k > 0.02;
  }
  for (const g of statues) g.visible = false; // cone+sphere statues removed rev9
  for (const b of blocks) b.visible = build < 0.98 && bury < 0.3;
  // mound rises/sinks with bury
  mound.visible = moundDirt.visible = bury > 0.02;
  moundDetail.visible = bury > 0.35; moundDetail.position.y = -(1 - bury) * 10;
  mound.position.y = -4 - (1 - bury) * 13;
  moundDirt.position.y = -5.5 - (1 - bury) * 13;
  mound.scale.y = 0.78 * (0.35 + 0.65 * bury);
  moundDirt.scale.y = 0.72 * (0.35 + 0.65 * bury);
  trees.forEach((g, i) => {
    const k = g.userData.onMound ? treeK * bury : Math.max(0.35, treeK);
    g.visible = k > 0.03;
    g.scale.setScalar(g.userData.baseS * (0.25 + 0.75 * k));
    g.rotation.z = Math.sin(f * 0.045 + i * 1.31) * 0.016; // canopy sway, alive
    if (g.userData.onMound) g.position.y = g.userData.baseY - (1 - bury) * 10;
  });
  for (const sm of smokePuffs) { // crater smoke rises, expands, drifts, fades
    const t = ((f * 0.0016) + sm.userData.ph) % 1;
    sm.position.set(sm.userData.baseX + t * 26, sm.userData.baseY + t * 17, Math.sin(t * 5 + sm.userData.ph * 9) * 2.2);
    const sc = 7 + t * 30; sm.scale.set(sc * 1.35, sc * 0.72, 1);
    sm.material.opacity = 0.34 * Math.sin(Math.min(1, t * 1.15) * Math.PI);
  }
  for (const c of clouds) c.position.x = c.userData.baseX + Math.sin(f * c.userData.drift * 0.12 + c.userData.ph) * 14; // slow drift
  for (const b of birds) { // slow circling flock, wings flap
    const t = f * 0.0035 + b.userData.seed;
    b.position.set(Math.sin(t) * 46 - 6, 24 + Math.sin(t * 2.3) * 3.5, -52 + Math.cos(t) * 26);
    b.rotation.y = -t + Math.PI / 2;
    const flap = Math.sin(f * 0.42 + b.userData.seed * 7) * 0.75;
    b.userData.p1.rotation.z = flap; b.userData.p2.rotation.z = -flap;
  }
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? a.y) + 0.025, a.z);
      c.blob.scale.set(1.3 * s, 0.82 * s, 1); c.blob.material.opacity = 0.92; c.blob.renderOrder = 2; }
  });
}

const helmetState = (h) => {
  helmet.visible = !!h; if (!h) return;
  helmet.position.set(h.x, h.y, h.z); helmet.rotation.set(h.rx || 0, h.ry || 0, h.rz || 0); helmet.scale.setScalar(h.s || 0.17);
};

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (o.isSprite || o.isPoints) { if (on) { o.userData.vis0 = o.visible; o.visible = false; } else if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } return; }
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  rays.rotation.y = Math.sin(f * 0.004) * 0.05; rays.children.forEach((r, i) => { r.material.opacity = 0.006 + 0.007 * (0.5 + 0.5 * Math.sin(f * 0.03 + i * 1.7)); });
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 0.8; // thinner ink, closer to semi-realistic reference inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
