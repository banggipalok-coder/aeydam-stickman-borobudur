// "Candi Raksasa yang Hilang di Bawah Tanah" — timed to voiceover-final.wav (66.27 s, 30 fps, 1988 frames)
export const FPS = 30, TOTAL = 1988, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 160, light: 'day' },
  { id: 'build', a: 161, b: 377, light: 'day' },
  { id: 'relief', a: 378, b: 599, light: 'day' },
  { id: 'abandon', a: 600, b: 741, light: 'golden' },
  { id: 'ash', a: 742, b: 942, light: 'golden' },
  { id: 'locals', a: 943, b: 1090, light: 'day' },
  { id: 'raffles', a: 1091, b: 1330, light: 'day' },
  { id: 'dig', a: 1331, b: 1421, light: 'day' },
  { id: 'reveal', a: 1422, b: 1588, light: 'day' },
  { id: 'unesco', a: 1589, b: 1799, light: 'day' },
  { id: 'twist', a: 1800, b: 1987, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

export const LIGHTS = {
  day: { az: 128, el: 52, sky: '#a9cdf0', ground: '#5d7038', hemi: 1.25, sun: '#ffeecb', sunI: 4.4, fog: '#8fc3e8', fogNear: 80, fogFar: 520,
    skyTop: '#185aa8', skyHor: '#7fc0ea', sat: 1.28, sunDisc: '#fff6d8', sunSize: 0.0028, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 24 },
  golden: { az: 20, el: 14, sky: '#9a90c8', ground: '#6a4c40', hemi: 0.72, sun: '#ffc98f', sunI: 3.0, fog: '#cf9a68', fogNear: 46, fogFar: 420,
    skyTop: '#46549c', skyHor: '#e8a868', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.04, gain: '#fff6ea', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 24 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// Temple centre at origin; characters foreground z ~ 14-20, camera z > 20 looking -z.
const CAMS = {
  hook: [ // face close-up -> CUT low-angle wide, dolly push-in + orbit
    { f: 0, pos: [0.15, 2.32, 19.3], look: [-0.35, 2.18, 15.2], fov: 38 },
    { f: 53, pos: [-0.05, 2.26, 18.9], look: [-0.35, 2.18, 15.2], fov: 38 },
    { f: 54, pos: [3.1, 1.3, 23.8], look: [-0.35, 2.35, 9], fov: 45 },
    { f: 118, pos: [1.7, 1.7, 22.8], look: [-0.35, 2.35, 9], fov: 44 },
    { f: 160, pos: [1.1, 1.95, 22.3], look: [-0.3, 2.35, 9], fov: 43 },
  ],
  build: [ // low tracking beside lanes -> CUT aerial orbit -> CUT low push-in foreman
    { f: 161, pos: [1.5, 3.2, 28.8], look: [-1.05, 2.3, 8], fov: 52 },
    { f: 205, pos: [-1.0, 3.5, 28.0], look: [-0.7, 2.4, 8], fov: 52 },
    { f: 206, pos: [-6.2, 9.6, 28.5], look: [-1.1, 2.0, 2], fov: 47 },
    { f: 292, pos: [5.4, 8.8, 27.5], look: [-1.3, 2.4, 2], fov: 46 },
    { f: 293, pos: [1.0, 3.7, 28.9], look: [-1.1, 2.9, 8], fov: 52 },
    { f: 377, pos: [0.2, 3.3, 27.9], look: [-1.2, 3.1, 8], fov: 51 },
  ],
  relief: [ // arc tracking the stair climb -> CUT crane aerial -> CUT push-in platform
    { f: 378, pos: [-1.6, 2.1, 25.6], look: [0, 2.1, 13.8], fov: 47 },
    { f: 462, pos: [1.5, 2.4, 22.8], look: [-0.2, 2.5, 13], fov: 45 },
    { f: 463, pos: [-4.0, 5.6, 25.2], look: [0.3, 2.7, 5], fov: 45, roll: -2 },
    { f: 545, pos: [4.2, 6.2, 25.6], look: [0.3, 3.1, 5], fov: 44, roll: 2 },
    { f: 546, pos: [0.3, 2.8, 21.5], look: [0.05, 3.05, 12.6], fov: 41 },
    { f: 599, pos: [0.15, 2.95, 20.8], look: [0.05, 3.1, 12.6], fov: 40, roll: -2 },
  ],
  abandon: [
    { f: 600, pos: [6.2, 3.0, 21.5], look: [0, 3, 5], fov: 42 },
    { f: 741, pos: [8.5, 3.4, 22], look: [1.5, 3, 5], fov: 41 },
  ],
  ash: [
    { f: 742, pos: [-9, 6.5, 26], look: [0, 4.4, 0], fov: 44 },
    { f: 942, pos: [-8.4, 6.2, 25.5], look: [0, 4.2, 0], fov: 43 },
  ],
  locals: [
    { f: 943, pos: [1.2, 2.2, 23.5], look: [0.1, 1.7, 15], fov: 40 },
    { f: 1090, pos: [0.9, 2.3, 24], look: [0, 1.9, 14], fov: 39 },
  ],
  raffles: [
    { f: 1091, pos: [-2.6, 2.1, 21.5], look: [-0.6, 1.6, 15], fov: 38 },
    { f: 1230, pos: [2, 3.4, 27], look: [0, 2.4, 10], fov: 44 },
    { f: 1330, pos: [2.4, 3.6, 27.5], look: [0, 2.6, 8], fov: 43 },
  ],
  dig: [
    { f: 1331, pos: [9.5, 5.4, 24], look: [0, 3.8, 2], fov: 44 },
    { f: 1421, pos: [7.6, 4.8, 21.5], look: [0, 3.8, 2], fov: 42 },
  ],
  reveal: [
    { f: 1422, pos: [4.8, 3.6, 21], look: [0, 4, 2], fov: 42 },
    { f: 1588, pos: [3.2, 4.4, 19], look: [0, 4.4, 1], fov: 41, roll: -3 },
  ],
  unesco: [
    { f: 1589, pos: [-9.5, 5.8, 24.5], look: [0, 4.4, 1], fov: 44 },
    { f: 1703, pos: [-7.6, 5.2, 22], look: [0, 4.4, 1], fov: 42 },
    { f: 1799, pos: [-7.2, 5.4, 22.5], look: [0, 4.4, 1], fov: 41 },
  ],
  twist: [
    { f: 1800, pos: [4, 3.8, 20.5], look: [0, 4.2, 2], fov: 42 },
    { f: 1916, pos: [8, 6.4, 28], look: [0, 4.6, 1], fov: 44 },
    { f: 1987, pos: [8.4, 6.6, 28.5], look: [0, 4.6, 1], fov: 43, roll: 2 },
  ],
};
const KICKS = [{ f: 1512, a: 0.04 }, { f: 1800, a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id]; let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
    const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  const dr = f * 0.021;
  c.pos = [c.pos[0] + Math.sin(dr) * 0.18, c.pos[1] + Math.sin(dr * 0.7 + 1) * 0.16, c.pos[2] + Math.cos(dr * 0.55) * 0.42];
  c.look = [c.look[0] + Math.sin(dr * 0.8 + 2) * 0.12, c.look[1] + Math.cos(dr * 0.6) * 0.11, c.look[2]];
  c.roll = (c.roll || 0) + Math.sin(dr * 0.9) * 1.1;
  c.flash = (f >= 161 && f < 166) ? (1 - (f - 161) / 6) * 0.7 : (f >= 1091 && f < 1096) ? (1 - (f - 1091) / 6) * 0.7 : 0;
  c.shadowAt = [0, 0, 6];
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (['hook', 'locals', 'raffles'].includes(S.id)) return { focus: dist(C.pos, [0.2, 2.2, 14.5]), cinf: 6 };
  if (S.id === 'relief') return { focus: dist(C.pos, [0, 2.4, 13.5]), cinf: 4.5 };
  if (S.id === 'build') return { focus: dist(C.pos, [-0.5, 2, 13]), cinf: 3 };
  return { focus: dist(C.pos, [0, 5, 0]), cinf: 4 };
};

// world state: build 0..1 terraces rise; bury 0..1 mound+forest cover; dig reveals
export const worldAt = (f) => {
  const S = shotAt(f);
  let build = 1, bury = 1, ash = 0, trees = 1;
  switch (S.id) {
    case 'hook': build = 1; bury = 1; break;
    case 'build': build = 0.10 + 0.90 * smooth(ramp(f, 168, 362)); bury = 0; trees = 0.25; break;
    case 'relief': build = 1; bury = 0; trees = 0.25; break;
    case 'abandon': build = 1; bury = 0.12 * ramp(f, 647, 741); trees = 0.35; break;
    case 'ash': build = 1; bury = smooth(ramp(f, 756, 931)); ash = f < 848 ? ramp(f, 742, 790) : 1 - ramp(f, 848, 931); trees = 0.35 + 0.65 * ramp(f, 802, 942); break;
    case 'locals': bury = 1; break;
    case 'raffles': bury = 1; break;
    case 'dig': bury = 1 - 0.7 * smooth(ramp(f, 1336, 1421)); trees = 1 - 0.7 * ramp(f, 1331, 1406); break;
    case 'reveal': bury = 0.3 * (1 - smooth(ramp(f, 1422, 1556))); trees = 0.3; break;
    case 'unesco': bury = 0; trees = 0.3; build = f < 1694 ? 1 - 0.45 * smooth(ramp(f, 1604, 1694)) : 0.55 + 0.45 * smooth(ramp(f, 1694, 1792)); break;
    case 'twist': bury = 0; trees = 0.3; break;
  }
  return { build, bury, ash, trees, helmet: null, stairs: ['relief', 'unesco', 'twist'].includes(S.id) };
};

const blinkAt = (f, seed) => { const per = 82 + (seed * 29) % 47, ph = (f + seed * 37) % per;
  return ph < 6 ? q(Math.sin(ph / 6 * Math.PI), 2) : 0; }; // smooth lid, ~every 3-4 s
// expression schedule [[frame, expr], ...] -> blended opts (9-frame transition, no pop)
const exprAt = (f, sched, trans = 10) => {
  let cur = sched[0][1], from = cur, t = 1;
  for (let i = 1; i < sched.length; i++) if (f >= sched[i][0]) {
    from = sched[i - 1][1]; cur = sched[i][1]; t = clamp((f - sched[i][0]) / trans);
  }
  return { expr: cur, exprFrom: from, exprT: q(t * t * (3 - 2 * t), 3) };
};
// pupil gaze: base direction + small saccade steps that glide (alive, not staring)
const gaze = (f, seed, bx, by = 0) => {
  const seg = Math.floor(f / 41), fr = (f % 41) / 41;
  const rnd = (k) => { const x = Math.sin((k + seed * 13.7) * 127.1) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  const m = fr < 0.14 ? fr / 0.14 : 1, e = m * m * (3 - 2 * m);
  return { lookX: q(bx + (rnd(seg - 1) + (rnd(seg) - rnd(seg - 1)) * e) * 0.22, 2),
           lookY: q(by + (rnd(seg + 50) * 0.14), 2) };
};
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.stickmanFront(p, { ...o, role: who }), x: pos[0], y: pos[1], z: pos[2], ground: pos[1], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
// --- animation language: anticipation -> overshoot -> settle, never linear ---
const backOut = (t, k = 1.9) => { t = clamp(t) - 1; return t * t * ((k + 1) * t + k) + 1; };
const anticip = (t) => { t = clamp(t); return t < 0.22 ? -0.16 * Math.sin(t / 0.22 * Math.PI) : backOut((t - 0.22) / 0.78); };
const pulse = (f, start, dur = 16) => anticip((f - start) / dur);           // gesture lands 0-3f before its word
const springSq = (f, start, amp = 0.07) => { const t = (f - start) / 30; return t < 0 ? 0 : q(amp * Math.exp(-5.5 * t) * Math.cos(t * 22), 3); };
const gestAt = (f, period, seed = 0) => { const t = ((f + seed * 11) % period) / period; return q(t < 0.3 ? backOut(t / 0.3) : t < 0.72 ? 1 : 1 - smooth((t - 0.72) / 0.28), 3); };
const idle = (f, seed) => q(Math.sin(f * 0.13 + seed * 2.1) * 0.014 + Math.abs(Math.sin(f * 0.065 + seed)) * 0.010, 3);
const breathe = (f, seed) => q(Math.sin(f * 0.11 + seed * 1.7) * 0.012, 3); // squash breathing

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  const hero = (o, pos, extra = {}) => out.push(R(T, 'civA', { seed: 5, color: '#1f7a6d', blink: blinkAt(f, 5), bob: idle(f, 1), squash: breathe(f, 1), ...o }, pos, { tint, ...extra }));
  const worker = (seed, color, o, pos, extra = {}) => out.push(R(T, 'workA', { seed, color, blink: blinkAt(f, seed), bob: idle(f, seed), squash: breathe(f, seed), ...o }, pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': {
      // f0 hook image: hero LARGE foreground, shock+point at buried mound.
      // Reactions land just before words: hilang~81, terkubur~89, bukit~132.
      const cheek = f >= 78 && f < 104;
      hero({
        ...exprAt(f, [[0, 'shock'], [46, 'suspicious'], [78, 'shock'], [106, 'calm'], [130, 'smug']]),
        ...gaze(f, 5, f < 54 ? 0.15 : f < 106 ? 0.55 : 0.05, f < 106 ? -0.1 : 0),
        R: cheek ? 'cheek' : 'point', L: cheek ? 'cheek' : f < 54 ? 'hip' : (f >= 128 ? 'wave' : 'hang'),
        gest: cheek ? q(pulse(f, 76, 14), 3) : q(Math.max(pulse(f, -4, 18), f >= 128 ? gestAt(f, 44, 1) : 1), 3),
        wavePh: q((f % 30) / 30, 2),
        tilt: q(Math.sin(f * 0.09) * 3 + (cheek ? -2.5 : 1.5), 1),
        headTilt: q(Math.sin(f * 0.11 + 1) * 4.5 + (cheek ? 3 : -2), 1),
        squash: q(breathe(f, 1) + springSq(f, 0, 0.06) + springSq(f, 78, 0.08), 3),
        bob: q(idle(f, 1) + Math.abs(Math.sin(f * 0.16)) * 0.008, 3),
      }, [-0.35, 0, 15.2], { s: 0.92 });
      break;
    }
    case 'build': {
      // carriers haul blocks toward temple, return empty swinging arms: cause -> tiers rise
      for (let i = 0; i < 3; i++) {
        const cyc = ((f - 161 + [0, 82, 152][i]) % 216) / 216;
        const go = cyc < 0.5, t = go ? cyc * 2 : (cyc - 0.5) * 2;
        const lane = [-1.75, 0, 1.75][i], z = 16.8 - (go ? t : 1 - t) * 6.0;
        const travelled = go ? t * 6.0 : 6.0 + t * 6.0;
        worker(11 + i, ['#b8642f', '#7a4a8c', '#477f83'][i],
          { ...exprAt(f, go ? [[0, i === 1 ? 'tired' : 'annoyed']] : [[0, 'grin']]),
            ...gaze(f, 11 + i, lane < 0 ? 0.35 : -0.35, go ? 0.25 : -0.05),
            step: q((travelled / 1.24 + i * 0.37) % 1, 3), facing: lane < 0 ? 1 : -1,
            L: go ? 'lift' : 'hang', R: go ? 'lift' : 'hang', gest: go ? 1 : 0.9,
            carry: go, carryTilt: q(Math.sin(f * 0.32 + i * 2) * 4.5, 1),
            tilt: q(Math.sin(f * 0.30 + i) * 3.2, 1), headTilt: q(Math.sin(f * 0.21 + i * 2) * 4, 1),
            bob: q(Math.abs(Math.sin((travelled / 1.24) * Math.PI * 2)) * 0.013, 3),
            squash: q(breathe(f, i) - Math.abs(Math.sin((travelled / 1.24) * Math.PI * 2)) * 0.028, 3) },
          [lane, 0, z], { s: 0.9 });
      }
      // foreman foreground-left directs; celebrates on "tanpa semen sama sekali" (~310-362)
      const celeb = f >= 346;
      worker(14, '#347dc3', {
        ...exprAt(f, [[161, 'suspicious'], [300, 'angry'], [346, 'laugh']]),
        ...gaze(f, 14, 0.55, celeb ? -0.15 : 0.05),
        R: celeb ? 'up' : 'point', L: celeb ? 'up' : 'hip',
        gest: celeb ? q(pulse(f, 344, 16), 3) : gestAt(f, 46, 3),
        tilt: q(Math.sin(f * 0.10) * 3, 1), headTilt: q(Math.sin(f * 0.13) * 5, 1),
        squash: q(breathe(f, 4) + springSq(f, 346, 0.08), 3),
        bob: q(idle(f, 4) + (celeb ? Math.abs(Math.sin(f * 0.22)) * 0.02 : 0), 3),
      }, [-2.95, 0, 16.3], { s: 1.0 });
      break;
    }
    case 'relief': {
      // hero + warga climb the foreground stone staircase tread by tread;
      // feet Y = tread top under them (never floating), blob shadow on tread.
      // Stair: 11 treads, h 0.12, depth 0.34, front edge z=16.7, platform y=1.32 z<12.96.
      const treadY = (z) => z >= 16.7 ? 0 : z < 12.96 ? 1.32
        : (Math.min(10, Math.floor((16.7 - z) / 0.34)) + 1) * 0.12;
      const climbH = smooth(ramp(f, 386, 505)), climbW = smooth(ramp(f, 394, 518));
      const hz = 16.95 - climbH * 4.5, wz = 17.55 - climbW * 4.2;   // hero -> platform, warga one tread behind
      const point = f >= 474 && f < 520, celeb = f >= 520;
      const walkingH = f > 386 && f < 505, walkingW = f > 394 && f < 518;
      hero({
        ...exprAt(f, [[378, 'calm'], [474, 'shock'], [520, 'laugh']]),
        ...gaze(f, 5, point ? 0.6 : celeb ? 0.05 : -0.2, point ? -0.3 : 0.15),
        R: celeb ? 'wave' : point ? 'point' : 'hang', L: celeb ? 'up' : 'hang',
        gest: celeb ? q(Math.max(pulse(f, 518, 16), gestAt(f, 48, 2)), 3) : point ? q(pulse(f, 472, 14), 3) : 0.9,
        wavePh: q((f % 28) / 28, 2),
        step: walkingH ? q(((16.95 - hz) / 1.24) % 1, 3) : 0,
        tilt: q(Math.sin(f * 0.10 + 1) * 2.4 + (walkingH ? 2.5 : 0), 1), headTilt: q(Math.sin(f * 0.12) * 4, 1),
        squash: q(breathe(f, 1) + springSq(f, 520, 0.07) - (walkingH ? Math.abs(Math.sin(((16.95 - hz) / 1.24) * Math.PI * 2)) * 0.025 : 0), 3),
        bob: q(idle(f, 1) * 0.5 + (celeb ? Math.abs(Math.sin(f * 0.20)) * 0.012 : 0), 3),
      }, [-0.95 + climbH * 0.1, treadY(hz), hz], { s: 1.0 });
      out.push(R(T, 'civB', {
        seed: 23, color: '#d8a33b',
        ...exprAt(f, [[378, 'calm'], [474, 'shock'], [500, 'dizzy'], [520, 'laugh']]),
        ...gaze(f, 23, f >= 474 && !celeb ? -0.5 : 0.1, celeb ? -0.1 : 0.2),
        R: celeb ? 'wave' : f >= 474 ? 'cheek' : 'hang', L: f >= 474 && !celeb ? 'cheek' : 'hang',
        gest: q(Math.max(pulse(f, 472, 14), celeb ? gestAt(f, 52, 5) : 0.9), 3),
        wavePh: q(((f + 9) % 30) / 30, 2), blink: blinkAt(f, 23),
        step: walkingW ? q(((17.55 - wz) / 1.18) % 1, 3) : 0,
        tilt: q(Math.sin(f * 0.09 + 3) * 2.4 + (walkingW ? 2.5 : 0), 1), headTilt: q(Math.sin(f * 0.11 + 2) * 4, 1),
        bob: q(idle(f, 6) * 0.5, 3),
        squash: q(breathe(f, 6) - (walkingW ? Math.abs(Math.sin(((17.55 - wz) / 1.18) * Math.PI * 2)) * 0.025 : 0), 3),
      }, [1.05 - climbW * 0.1, treadY(wz), wz], { tint, s: 0.95 }));
      break;
    }
    case 'abandon': {
      for (let i = 0; i < 3; i++) {
        const x = -2.5 + i * 2.2 + (f - 600) * 0.045;
        out.push(R(T, 'civB', { seed: 20 + i, color: ['#d8a33b', '#5b9a55', '#b83232'][i], expr: 'sad', step: q(((f + i * 7) % 24) / 24, 3), facing: 1, blink: blinkAt(f, 20 + i), bob: idle(f, i), squash: breathe(f, i) }, [x, 0, 16.5 - i * 1.2], { tint }));
      }
      break;
    }
    case 'locals':
      worker(31, '#5b9a55', { expr: 'nervous', R: 'point', look: -0.5, gest: gestAt(f, 50, 1), headTilt: q(Math.sin(f * 0.12) * 4, 1) }, [-0.9, 0, 15]);
      worker(32, '#d8a33b', { expr: f > 1019 ? 'shock' : 'neutral', L: 'temple', R: 'hang', look: -0.4, gest: gestAt(f, 56, 4) }, [1.1, 0, 15.4]);
      break;
    case 'raffles': {
      out.push(R(T, 'civC', { seed: 41, color: '#24365e', expr: 'stern', R: 'point', L: 'hip', look: 0.4, blink: blinkAt(f, 41), bob: idle(f, 4), squash: breathe(f, 4), gest: gestAt(f, 54, 2), headTilt: q(Math.sin(f * 0.1) * 3.5, 1), tilt: q(Math.sin(f * 0.08) * 2, 1) }, [-0.6, 0, 15], { tint, s: 0.95 }));
      if (f > 1227) for (let i = 0; i < 4; i++) {
        const x = -8 + i * 2.4 + Math.min(1, (f - 1227) / 121) * 4;
        worker(50 + i, ['#b8642f', '#477f83', '#7a4a8c', '#5b9a55'][i], { expr: 'neutral', step: q(((f + i * 6) % 24) / 24, 3), facing: 1 }, [x, 0, 15 - (i % 2)]);
      }
      break;
    }
    case 'dig': {
      for (let i = 0; i < 4; i++) {
        const chop = q(Math.sin(f * 0.35 + i * 1.7), 2);
        worker(60 + i, ['#b8642f', '#477f83', '#d8a33b', '#5b9a55'][i],
          { expr: 'stern', L: chop > 0 ? 'lift' : 'reach', R: chop > 0 ? 'reach' : 'lift', gest: q(0.55 + Math.abs(chop) * 0.55, 3), tilt: q(chop * 10, 1), headTilt: q(chop * 5, 1), facing: i % 2 ? -1 : 1, squash: q(breathe(f, i) - Math.abs(chop) * 0.03, 3) },
          [-5.4 + i * 3.6, 0, 15 - (i % 2) * 1.5]);
      }
      break;
    }
    case 'reveal':
      worker(71, '#b8642f', { expr: 'shock', L: 'cheek', R: 'cheek', blink: 0, gest: q(pulse(f, 1420, 16), 3), squash: q(breathe(f, 7) + springSq(f, 1422, 0.08), 3) }, [-2.4, 0, 15.4], { s: 0.95 });
      worker(72, '#477f83', { expr: 'shock', R: 'point', blink: 0, gest: q(pulse(f, 1424, 16), 3) }, [2.0, 0, 15.8], { s: 0.95 });
      break;
    case 'unesco': {
      for (let i = 0; i < 4; i++) {
        const lift = q(Math.sin(f * 0.22 + i * 1.9), 2);
        worker(80 + i, ['#347dc3', '#b8642f', '#477f83', '#d8a33b'][i],
          { expr: 'neutral', L: 'lift', R: 'lift', gest: q(0.7 + Math.abs(lift) * 0.4, 3), bob: q(Math.abs(lift) * 0.015, 3), facing: i % 2 ? -1 : 1 },
          [-6 + i * 4.0, 0, 15.2 - (i % 2) * 1.6]);
      }
      break;
    }
    case 'twist':
      hero({ expr: 'laugh', L: 'up', R: 'wave', wavePh: q((f % 28) / 28, 2), gest: gestAt(f, 52, 1), bob: q(Math.abs(Math.sin(f * 0.12)) * 0.02, 3) }, [0.4, 0, 15], { s: 0.95 });
      break;
  }
  return out;
};

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  for (let i = 0; i < 48; i++) { // drifting leaves / dust motes, always alive
    const t = ((f * 0.004) + i / 30) % 1;
    out.push(FX('leaf' + i % 3, (p) => T.fxLeaf(p, i % 2 ? '#7fae4c' : '#c9b458'),
      [-9 + (i % 10) * 2 + Math.sin(f * 0.05 + i * 2.1) * 1.1, 7.5 - t * 6.8, 5 + (i % 4) * 1.9], 0.17,
      { roll: q(t * 9 + i, 1), alpha: 0.7 }));
  }
  if (['dig', 'reveal', 'build', 'unesco'].includes(S.id)) {
    for (let i = 0; i < 8; i++) {
      const t = q(((f + i * 13) % 46) / 46, 2);
      out.push(FX('puff' + t, (p) => T.fxDust(p, t, '#dcc9a4'), [-6.3 + i * 1.8, 0.16, 10.1 - (i % 2) * 0.7], 0.34, { alpha: 0.30 }));
    }
  }
  if (S.id === 'ash') { // falling ash
    for (let i = 0; i < 14; i++) {
      const t = ((f * 0.008) + i / 14) % 1;
      out.push(FX('ash' + i % 3, (p) => T.fxLeaf(p, '#b8b4ac'), [-10 + i * 1.6 + Math.sin(i * 2.7 + f * 0.05) * 0.8, 13 - t * 13, 4 + (i % 4) * 2], 0.1, { roll: q(t * 6 + i, 1), alpha: 0.8 }));
    }
  }
  if (S.id === 'dig') { // dust puffs at digging
    for (let i = 0; i < 4; i++) {
      const t = q(((f + i * 17) % 40) / 40, 2);
      out.push(FX('dust' + t, (p) => T.fxDust(p, t, '#d8c8a8'), [-5.4 + i * 3.6 + 0.9, 0.15, 16 - (i % 2) * 1.5], 0.8));
    }
  }
  if (S.id === 'reveal' && f > 1512 && f < 1588) {
    const t = q((f - 1512) / 76, 2);
    out.push(FX('dustR' + t, (p) => T.fxDust(p, t, '#e8dcc0'), [0, 3, 8], 6));
  }
  return out;
};
