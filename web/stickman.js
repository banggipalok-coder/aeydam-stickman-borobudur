// AEYDAM original cast — Ricks-style anatomy (revisi 3, 2026-12-25).
// Huge round white head (~38% of height, thick ink), SHORT trapezoid torso with
// costume per role, small sleeve caps fused to torso, THIN black two-segment arms
// emerging under the caps, small white circle hands, thin legs with shoes.
// No thick coloured sleeves, no thick trousers, no blush/chibi sparkle eyes.
// Canvas design space 600x1000, feet near y=965 (card API unchanged).
const SINK = '#171316';
const SWHITE = '#fffefa';
const PALETTE = {
  legion: '#b83232', old: '#8d929a', toga: '#e9e1d2', civA: '#1f7a6d',
  civB: '#d8a33b', civC: '#24365e', workA: '#b8642f', workB: '#477f83',
};
const line = (g, pts, w, color = SINK) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = color; g.stroke();
};
const shape = (g, pts, fill, sw = 12) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fillStyle = fill; g.fill();
  if (sw) { g.lineWidth = sw; g.strokeStyle = SINK; g.lineJoin = 'round'; g.stroke(); }
};
const ell = (g, x, y, rx, ry, fill, sw = 0, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (sw) { g.lineWidth = sw; g.strokeStyle = SINK; g.stroke(); }
};
const srrect = (g, x, y, w, h, r, fill, sw = 11) => {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill();
  if (sw) { g.lineWidth = sw; g.strokeStyle = SINK; g.stroke(); }
};

// ---- face: LIVING eyes (white sclera, pupil+highlight, blink, gaze) and
// parametric expressions that BLEND smoothly (exprFrom -> expr over exprT),
// never pop. Brows/mouth/eyelids all interpolate from the same parameter set.
const SFACE = {
  calm:       { browY: 0,   browAng: -0.15, eyeOpen: 1.0,  pupil: 1.0,  curve: 0.55, open: 0.05, mouthW: 46, teeth: 0, tongue: 0 },
  neutral:    { browY: 2,   browAng: 0,     eyeOpen: 1.0,  pupil: 1.0,  curve: 0.28, open: 0.04, mouthW: 44, teeth: 0, tongue: 0 },
  grin:       { browY: -4,  browAng: -0.2,  eyeOpen: 0.92, pupil: 1.0,  curve: 0.9,  open: 0.5,  mouthW: 62, teeth: 1, tongue: 0 },
  happy:      { browY: -6,  browAng: -0.25, eyeOpen: 0.9,  pupil: 1.05, curve: 0.95, open: 0.55, mouthW: 64, teeth: 1, tongue: 0.4 },
  laugh:      { browY: -8,  browAng: -0.3,  eyeOpen: 0.72, pupil: 1.0,  curve: 1.0,  open: 0.92, mouthW: 68, teeth: 1, tongue: 1 },
  shock:      { browY: -22, browAng: -0.45, eyeOpen: 1.38, pupil: 0.78, curve: 0,    open: 0.95, mouthW: 37, teeth: 0, tongue: 0.3 },
  suspicious: { browY: 10,  browAng: 0.75,  eyeOpen: 0.4,  pupil: 0.9,  curve: -0.12, open: 0.02, mouthW: 48, teeth: 0, tongue: 0 },
  annoyed:    { browY: 12,  browAng: 0.95,  eyeOpen: 0.46, pupil: 0.85, curve: -0.3, open: 0.02, mouthW: 46, teeth: 0, tongue: 0 },
  angry:      { browY: 14,  browAng: 1.25,  eyeOpen: 0.82, pupil: 0.78, curve: -0.35, open: 0.22, mouthW: 46, teeth: 1, tongue: 0, glow: 1 },
  stern:      { browY: 12,  browAng: 1.05,  eyeOpen: 0.78, pupil: 0.85, curve: -0.3, open: 0.16, mouthW: 44, teeth: 1, tongue: 0 },
  stubborn:   { browY: 12,  browAng: 1.1,   eyeOpen: 0.72, pupil: 0.85, curve: -0.35, open: 0.14, mouthW: 44, teeth: 1, tongue: 0 },
  sad:        { browY: -4,  browAng: -0.85, eyeOpen: 0.8,  pupil: 1.05, curve: -0.9, open: 0.05, mouthW: 46, teeth: 0, tongue: 0 },
  nervous:    { browY: -8,  browAng: -0.55, eyeOpen: 1.12, pupil: 0.8,  curve: -0.05, open: 0.14, mouthW: 38, teeth: 1, tongue: 0 },
  dizzy:      { browY: -6,  browAng: -0.4,  eyeOpen: 1.0,  pupil: 0.9,  curve: 0,    open: 0.12, mouthW: 46, teeth: 0, tongue: 0, spiral: 1 },
  smug:       { browY: -2,  browAng: 0.1,   eyeOpen: 0.85, pupil: 0.95, curve: 0.85, open: 0.06, mouthW: 60, teeth: 0, tongue: 0, glasses: 1, asym: 1 },
  tired:      { browY: 12,  browAng: -0.1,  eyeOpen: 0.34, pupil: 0.9,  curve: -0.05, open: 0.5, mouthW: 24, teeth: 0, tongue: 0, bags: 1 },
  sleep:      { browY: 6,   browAng: -0.2,  eyeOpen: 0.02, pupil: 1.0,  curve: 0.3,  open: 0.05, mouthW: 40, teeth: 0, tongue: 0 },
  snore:      { browY: 6,   browAng: -0.2,  eyeOpen: 0.02, pupil: 1.0,  curve: 0,    open: 0.7,  mouthW: 30, teeth: 0, tongue: 0 },
};
const faceParams = (expr, from, t) => {
  const B = SFACE[expr] || SFACE.neutral, A = SFACE[from] || B, out = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)]))
    out[k] = (A[k] || 0) + ((B[k] || 0) - (A[k] || 0)) * t;
  return out;
};
function drawFace(g, expr, look = 0, blink = 0, opts = {}) {
  const P = faceParams(expr, opts.exprFrom, opts.exprT ?? 1);
  const lookX = Math.max(-1, Math.min(1, opts.lookX ?? look));
  const lookY = Math.max(-1, Math.min(1, opts.lookY || 0));
  const eyeY = 232, lx = 252, rx = 348;
  g.lineCap = 'round';
  // brows: thick, angled by emotion, raised/lowered
  for (const side of [-1, 1]) {
    const cx = side < 0 ? lx : rx, by = 196 + P.browY;
    const inner = [cx - side * 25, by + P.browAng * 16];
    const outer = [cx + side * 28, by - P.browAng * 5 - 3];
    const mid = [cx + side * 4, by - 9 - Math.max(0, -P.browAng) * 6];
    line(g, [outer, mid, inner], 10);
  }
  const open = Math.max(0.02, P.eyeOpen * (1 - Math.min(1, blink)));
  if (P.glasses > 0.03) { // smug sunglasses fade/slide in with the blend
    g.save(); g.globalAlpha = Math.min(1, P.glasses);
    g.translate(0, (1 - P.glasses) * -26);
    g.fillStyle = '#14100f';
    for (const ex of [lx, rx]) { g.beginPath(); g.roundRect(ex - 42, eyeY - 27, 84, 50, 20); g.fill(); }
    line(g, [[lx + 50, eyeY - 18], [rx - 50, eyeY - 18]], 13);
    line(g, [[lx - 52, eyeY - 22], [lx - 94, eyeY - 36]], 11); line(g, [[rx + 52, eyeY - 22], [rx + 94, eyeY - 36]], 11);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 9;
    for (const ex of [lx, rx]) { g.beginPath(); g.moveTo(ex - 32, eyeY + 16); g.lineTo(ex + 4, eyeY - 24); g.stroke(); }
    g.restore();
  } else if (P.spiral > 0.5) {
    for (const ex of [lx, rx]) { g.strokeStyle = SINK; g.lineWidth = 9; g.beginPath();
      for (let a = 0; a < Math.PI * 5.2; a += 0.35) { const rr = 3 + a * 4.8, px = ex + Math.cos(a) * rr, py = eyeY + Math.sin(a) * rr * 0.85;
        a === 0 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
  } else {
    for (const ex of [lx, rx]) {
      const ry = 27 * open, rw = 20;
      if (open < 0.14) { // closed / blink: soft downward curve, not a dead slit
        g.strokeStyle = SINK; g.lineWidth = 11; g.beginPath();
        g.moveTo(ex - 32, eyeY - 4); g.quadraticCurveTo(ex, eyeY + 14, ex + 32, eyeY - 4); g.stroke();
        continue;
      }
      ell(g, ex, eyeY, rw, ry, 'rgba(255,255,255,0.92)', 0);                       // living white sclera
      g.save(); g.beginPath(); g.ellipse(ex, eyeY, rw - 4, ry - 4, 0, 0, Math.PI * 2); g.clip();
      const px = ex + lookX * 8, py = eyeY + lookY * 7 + (1 - open) * 4;
      ell(g, px, py, 10.5 * P.pupil, 14 * P.pupil, '#17120e');        // iris/pupil follows gaze
      ell(g, px - 3.5, py - 5, 3.4, 3.4, '#ffffff');                  // key highlight = alive
      ell(g, px + 3.5, py + 5, 1.6, 1.6, 'rgba(255,255,255,.9)');    // secondary glint
      if (P.glow > 0.03) { g.globalAlpha = P.glow * 0.55; ell(g, px, py, 15, 18, '#ff5a28'); g.globalAlpha = 1;
        ell(g, px, py, 6, 10, '#fff2c8'); }
      g.restore();
      // upper eyelid crease following openness
      g.strokeStyle = SINK; g.lineWidth = 5; g.beginPath();
      g.ellipse(ex, eyeY, rw + 1, ry + 1, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      if (P.bags > 0.03) { g.strokeStyle = `rgba(23,19,22,${0.45 * P.bags})`; g.lineWidth = 6;
        g.beginPath(); g.moveTo(ex - 24, eyeY + ry + 12); g.quadraticCurveTo(ex, eyeY + ry + 24, ex + 24, eyeY + ry + 12); g.stroke(); }
    }
  }
  // mouth: parametric curve/open/width, blends with expression
  const my = 302, mw = P.mouthW * 0.78, curve = P.curve, mo = P.open;
  const asym = (P.asym || 0) * 16;
  g.strokeStyle = SINK; g.fillStyle = '#4a1620'; g.lineWidth = 8; g.lineCap = 'round';
  if (mo > 0.24) {
    const depth = 18 + mo * 62, topDip = curve * 16;
    g.beginPath();
    g.moveTo(300 - mw, my - curve * 8 + asym * 0.3);
    g.quadraticCurveTo(300, my + topDip, 300 + mw, my - curve * 8 - asym * 0.3);
    g.quadraticCurveTo(300, my + depth + curve * 22, 300 - mw, my - curve * 8 + asym * 0.3);
    g.closePath(); g.fill(); g.stroke();
    if (P.teeth > 0.3) { g.save(); g.clip(); g.fillStyle = '#ffffff';
      g.fillRect(300 - mw, my - 16, mw * 2, 15 + mo * 10); g.restore(); }
    if (P.tongue > 0.3) { g.save(); g.clip(); g.fillStyle = '#d96a5e';
      g.beginPath(); g.ellipse(300, my + depth * 0.82, mw * 0.45, 13, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  } else {
    g.beginPath();
    g.moveTo(300 - mw, my - curve * 10 + asym * 0.4);
    g.quadraticCurveTo(300, my + curve * 44, 300 + mw, my - curve * 10 - asym * 0.4);
    g.stroke();
    if (curve > 0.5) { // smile cheek ticks
      line(g, [[300 - mw - 4, my - 12], [300 - mw + 8, my - 2]], 8);
      line(g, [[300 + mw + 4, my - 12 - asym * 0.4], [300 + mw - 8, my - 2 - asym * 0.4]], 8);
    }
  }
}

// ---- arms: thin black lines, elbow bend, small white circle hand ----
const ARM = { // [elbow, hand] offsets from shoulder, x multiplied by side
  hang: [[58, 132], [72, 292]], point: [[82, 8], [188, -38]],
  up: [[70, -104], [92, -282]], wave: [[86, -76], [106, -268]],
  hip: [[104, 102], [42, 224]], belly: [[78, 142], [6, 214]],
  temple: [[92, -8], [52, -178]], lift: [[82, -170], [48, -338]],
  reach: [[90, -24], [190, -70]], cheek: [[80, 74], [46, -132]],
  thumb: [[74, 58], [126, 8]], spear: [[50, 104], [58, 214]],
  shield: [[44, 128], [24, 238]], cross: [[-24, 112], [66, 132]],
};
function armPoints(side, pose, shoulder, amt, swingDeg = 0, wavePh = 0) {
  const p = ARM[pose] || ARM.hang, h = ARM.hang;
  const a = Math.max(-0.18, Math.min(1.2, amt));
  const mix = (u, v) => u + (v - u) * a;
  let elbow = [shoulder[0] + side * mix(h[0][0], p[0][0]), shoulder[1] + mix(h[0][1], p[0][1])];
  let hand = [shoulder[0] + side * mix(h[1][0], p[1][0]), shoulder[1] + mix(h[1][1], p[1][1])];
  if (pose === 'wave' && wavePh) hand[0] += Math.sin(wavePh * Math.PI * 2) * 26 * a;
  if (swingDeg) { // rotate elbow+hand around shoulder (walk swing / gesture arc)
    const t = swingDeg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    const rot = ([x, y]) => { const dx = x - shoulder[0], dy = y - shoulder[1]; return [shoulder[0] + dx * c - dy * s, shoulder[1] + dx * s + dy * c]; };
    elbow = rot(elbow); hand = rot(hand);
  }
  return { elbow, hand };
}
function drawHand(g, x, y, side, pose) {
  ell(g, x, y, 18, 18, SWHITE, 7);
  if (pose === 'point' || pose === 'reach') {
    line(g, [[x + side * 8, y - 5], [x + side * 38, y - 18]], 8);
    line(g, [[x - side * 5, y - 12], [x - side * 16, y - 22]], 7);
  } else if (pose === 'thumb') {
    line(g, [[x + side * 4, y - 12], [x + side * 7, y - 36]], 8);
  } else if (pose === 'shield' || pose === 'spear' || pose === 'lift') {
    line(g, [[x - 10, y - 5], [x + 10, y - 5]], 5); line(g, [[x - 10, y + 4], [x + 10, y + 4]], 5);
  } else { // open: three short fingers
    line(g, [[x - 8, y - 12], [x - 12, y - 28]], 7);
    line(g, [[x, y - 15], [x, y - 32]], 7);
    line(g, [[x + 8, y - 12], [x + 13, y - 27]], 7);
  }
}

// ---- role geometry ----
const ROLE = {
  civA: { head: [154, 142], headY: 196, shW: 82, hemW: 62, hemY: 648 },   // hero
  workA: { head: [162, 136], headY: 202, shW: 102, hemW: 82, hemY: 652 }, // stocky worker
  civB: { head: [146, 148], headY: 198, shW: 76, hemW: 60, hemY: 664 },    // warga kebaya
  civC: { head: [142, 150], headY: 204, shW: 74, hemW: 54, hemY: 680 },    // slim Raffles coat
};
const roleOf = (o) => ROLE[o] ? o : 'civA';

function torsoPath(g, R, bob) {
  g.beginPath();
  g.moveTo(300 - R.shW, 356 + bob);
  g.quadraticCurveTo(300, 334 + bob, 300 + R.shW, 356 + bob);      // shoulder line under head
  g.lineTo(300 + R.hemW, R.hemY + bob);
  g.quadraticCurveTo(300, R.hemY + 22 + bob, 300 - R.hemW, R.hemY + bob);
  g.closePath();
}
function drawTorso(g, role, shirt, bob) {
  const R = ROLE[role];
  torsoPath(g, R, bob); g.fillStyle = shirt; g.fill();
  g.save(); torsoPath(g, R, bob); g.clip();
  // soft cel shade on one side + hem band: costume depth, still flat
  g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(300 + R.hemW * 0.35, 340 + bob, R.shW, R.hemY - 320);
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(300 - R.shW, 340 + bob, 18, R.hemY - 320);
  if (role === 'civA') { // red sash diagonal + gold trim (hero)
    g.strokeStyle = '#c22f2f'; g.lineWidth = 34; g.beginPath();
    g.moveTo(300 - R.shW + 6, 386 + bob); g.lineTo(300 + R.hemW - 4, R.hemY - 6 + bob); g.stroke();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 7; g.beginPath();
    g.moveTo(300 - R.shW, R.hemY - 26 + bob); g.lineTo(300 + R.shW, R.hemY - 26 + bob); g.stroke();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 8; g.beginPath(); // collar V
    g.moveTo(270, 354 + bob); g.lineTo(300, 410 + bob); g.lineTo(330, 354 + bob); g.stroke();
  } else if (role === 'workA') { // chest strap + belt + sarung stripes at hem
    g.strokeStyle = '#5d3a1e'; g.lineWidth = 22; g.beginPath();
    g.moveTo(300 - R.shW, R.hemY - 58 + bob); g.lineTo(300 + R.shW, R.hemY - 58 + bob); g.stroke();
    g.fillStyle = '#7a2e3f'; g.fillRect(300 - R.shW, R.hemY - 44 + bob, R.shW * 2, 60);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 6;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(300 - R.shW, R.hemY - 30 + i * 16 + bob); g.lineTo(300 + R.shW, R.hemY - 30 + i * 16 + bob); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 8; g.beginPath(); // open collar
    g.moveTo(264, 356 + bob); g.lineTo(300, 430 + bob); g.lineTo(336, 356 + bob); g.stroke();
  } else if (role === 'civB') { // kebaya V gold + brooch + batik skirt band
    g.strokeStyle = '#f2c14e'; g.lineWidth = 9; g.beginPath();
    g.moveTo(262, 356 + bob); g.lineTo(300, 560 + bob); g.lineTo(338, 356 + bob); g.stroke();
    ell(g, 300, 486 + bob, 12, 12, '#c22f2f', 5);
    g.fillStyle = '#7a2e3f'; g.fillRect(300 - R.shW, R.hemY - 66 + bob, R.shW * 2, 80);
    g.fillStyle = '#f2c14e';
    for (let i = 0; i < 5; i++) ell(g, 238 + i * 32, R.hemY - 28 + bob, 7, 7, '#f2c14e');
  } else if (role === 'civC') { // cravat + gold buttons + coat centre line
    shape(g, [[270, 350 + bob], [330, 350 + bob], [300, 486 + bob]], '#f5efe0', 7);
    line(g, [[300, 486 + bob], [300, R.hemY + bob]], 6, 'rgba(0,0,0,0.4)');
    for (let i = 0; i < 3; i++) ell(g, 300, 528 + i * 56 + bob, 8, 8, '#f2c14e', 4);
  }
  g.restore();
  torsoPath(g, R, bob); g.lineWidth = 10; g.strokeStyle = SINK; g.lineJoin = 'round'; g.stroke();
  // sleeve caps: small, fused to torso, covering the arm joint (menyatu)
  for (const side of [-1, 1]) {
    shape(g, [
      [300 + side * (R.shW - 18), 350 + bob],
      [300 + side * (R.shW + 22), 372 + bob],
      [300 + side * (R.shW + 10), 430 + bob],
      [300 + side * (R.shW - 20), 424 + bob],
    ], shirt, 9);
    line(g, [[300 + side * (R.shW + 10), 430 + bob], [300 + side * (R.shW - 34), 500 + bob]], 8, 'rgba(0,0,0,0.35)');
  }
}

// ---- head identity (drawn inside head group, follows headTilt) ----
function drawHeadIdentity(g, role, bob) {
  if (role === 'civA') { // centre-part hair + red ikat kepala + tail + gold earring
    g.fillStyle = '#191411'; g.strokeStyle = SINK; g.lineWidth = 10;
    g.beginPath(); g.ellipse(300, 212 + bob, 192, 178, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(372, 118 + bob, 302, 142 + bob);
    g.quadraticCurveTo(232, 118 + bob, 118, 200 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = SWHITE; g.beginPath(); g.moveTo(300, 44 + bob); g.lineTo(272, 148 + bob); g.lineTo(328, 148 + bob); g.closePath(); g.fill();
    g.strokeStyle = '#c22f2f'; g.lineWidth = 30; g.lineCap = 'round';
    g.beginPath(); g.moveTo(124, 196 + bob); g.quadraticCurveTo(300, 138 + bob, 476, 196 + bob); g.stroke();
    g.lineWidth = 17; g.beginPath(); g.moveTo(470, 200 + bob);
    g.quadraticCurveTo(522, 286 + bob, 492, 386 + bob); g.stroke();
    ell(g, 484, 318 + bob, 13, 13, '#f2c14e', 6);
  } else if (role === 'workA') { // brick-red ikat + knot + thick moustache
    g.fillStyle = '#8a3b2e'; g.strokeStyle = SINK; g.lineWidth = 10;
    g.beginPath(); g.ellipse(300, 220 + bob, 202, 166, 0, Math.PI * 1.04, Math.PI * 1.96);
    g.quadraticCurveTo(300, 132 + bob, 108, 214 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f2c14e';
    for (let i = 0; i < 7; i++) ell(g, 176 + i * 42, 128 + bob + Math.abs(i - 3) * 8, 8, 8, '#f2c14e');
    ell(g, 486, 150 + bob, 38, 22, '#8a3b2e', 10, 0.6);
    g.fillStyle = '#2a1c12';
    g.beginPath(); g.ellipse(300, 380 + bob, 76, 19, 0, 0, Math.PI); g.fill();
    g.beginPath(); g.ellipse(236, 374 + bob, 34, 13, -0.4, 0, 7); g.fill();
    g.beginPath(); g.ellipse(364, 374 + bob, 34, 13, 0.4, 0, 7); g.fill();
  } else if (role === 'civB') { // sanggul + jasmine + hair cap
    g.fillStyle = '#241a14'; g.strokeStyle = SINK; g.lineWidth = 10;
    g.beginPath(); g.ellipse(300, 216 + bob, 176, 184, 0, Math.PI * 1.05, Math.PI * 1.95);
    g.quadraticCurveTo(300, 132 + bob, 134, 210 + bob); g.closePath(); g.fill(); g.stroke();
    ell(g, 300, 44 + bob, 46, 42, '#241a14', 10);
    ell(g, 300, 44 + bob, 13, 13, '#f2c14e', 5);
    for (const [x, y] of [[352, 26], [380, 50], [350, 70], [326, 16]])
      ell(g, x, y + bob, 16, 16, '#fff6e8', 5);
  } else if (role === 'civC') { // tall navy top hat + monocle + curled moustache
    srrect(g, 208, 8 + bob, 184, 128, 14, '#1d2a47', 12);
    g.fillStyle = '#c22f2f'; g.fillRect(208, 96 + bob, 184, 34);
    ell(g, 300, 142 + bob, 212, 34, '#1d2a47', 12);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 8;
    g.beginPath(); g.arc(364, 252 + bob, 50, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(402, 290 + bob); g.quadraticCurveTo(448, 392 + bob, 420, 486 + bob); g.stroke();
    g.fillStyle = '#3a2a1a';
    g.beginPath(); g.ellipse(256, 358 + bob, 48, 15, -0.38, 0, 7); g.fill();
    g.beginPath(); g.ellipse(344, 358 + bob, 48, 15, 0.38, 0, 7); g.fill();
  }
}
function drawCap(g, style = 'backward', color = '#d83d43') {
  g.fillStyle = color; g.strokeStyle = SINK; g.lineWidth = 12;
  g.beginPath(); g.arc(300, 190, 172, Math.PI, Math.PI * 2);
  g.quadraticCurveTo(300, 232, 128, 190); g.closePath(); g.fill(); g.stroke();
  if (style === 'backward') { g.beginPath(); g.moveTo(140, 186); g.quadraticCurveTo(66, 228, 26, 214); g.quadraticCurveTo(84, 198, 140, 166); g.fill(); g.stroke(); }
  else { g.beginPath(); g.ellipse(430, 196, 74, 20, 0.12, 0, 7); g.fill(); g.stroke(); }
}

/** opts: expr, blink, look, facing, L/R pose, gest (0..1+, overshoot ok),
 *  tilt (body deg), headTilt (deg), bob (card fraction), step (walk phase 0..1),
 *  squash (-.08..0.1), armSwing (deg), wavePh, role, color, hat/cap, carry. */
export const stickmanFront = (p, opts = {}) => {
  const g = p.g;
  const role = roleOf(opts.role || opts.outfitKey || 'civA');
  const R = ROLE[role];
  const shirt = opts.color || PALETTE[role];
  const expr = opts.expr || 'neutral', look = opts.look || 0;
  const bob = (opts.bob || 0) * 1000;
  const step = opts.step || 0, walking = !!opts.step;
  const L = opts.L || 'hang', Rr = opts.R || 'hang';
  const gest = opts.gest ?? 1;
  const facing = opts.facing === -1 ? -1 : 1;
  const squash = opts.squash || 0;

  g.save();
  g.translate(300, 965); g.scale(facing * (1 - squash * 0.55), 1 + squash); g.translate(-300, -965);
  g.translate(300, 640); g.rotate((opts.tilt || 0) * Math.PI / 180); g.translate(-300, -640);

  // warga long hair behind everything
  if (role === 'civB') {
    ell(g, 158, 390 + bob, 27, 185, '#241a14', 8, 0.08);
    ell(g, 442, 390 + bob, 27, 185, '#241a14', 8, -0.08);
  }

  // legs: thin black, alternating walk with knee lift, simple shoes
  const hipY = R.hemY - 6 + bob * 0.55;
  const ph = step * Math.PI * 2;
  const leg = (side) => {
    const s = walking ? Math.sin(ph + (side < 0 ? 0 : Math.PI)) : 0;
    const lift = walking ? Math.max(0, Math.cos(ph + (side < 0 ? 0 : Math.PI))) * 50 : 0;
    const hip = [300 + side * 34, hipY];
    const foot = [300 + side * 44 + s * 64, 946 - lift];
    const knee = [(hip[0] + foot[0]) / 2 + side * 10 + s * 16, (hip[1] + foot[1]) / 2 - lift * 0.4];
    line(g, [hip, knee, foot], 10);
    // shoe: sole sits exactly on the card ground line (y=965) when planted
    ell(g, foot[0] + 11, foot[1] + 9, 29, 12, role === 'civC' ? '#17130f' : '#4a3220', 7, -lift * 0.004);
    if (lift < 4) line(g, [[foot[0] - 16, 963], [foot[0] + 40, 963]], 5, 'rgba(23,19,22,0.55)');
  };
  leg(-1); leg(1);

  // arms first (torso + sleeve caps cover the shoulder joint = fused)
  const shoulderY = 398 + bob;
  const swingL = (opts.armSwing || 0) + (walking && L === 'hang' ? Math.sin(ph) * 26 : 0);
  const swingR = -(opts.armSwing || 0) + (walking && Rr === 'hang' ? -Math.sin(ph) * 26 : 0);
  const aL = armPoints(-1, L, [300 - (R.shW - 10), shoulderY], gest, swingL, opts.wavePh);
  const aR = armPoints(1, Rr, [300 + (R.shW - 10), shoulderY], gest, swingR, opts.wavePh);
  line(g, [[300 - (R.shW - 10), shoulderY], aL.elbow, aL.hand], 10);
  line(g, [[300 + (R.shW - 10), shoulderY], aR.elbow, aR.hand], 10);

  drawTorso(g, role, shirt, bob);

  // neck shadow under huge head
  ell(g, 300, 356 + bob, 48, 15, 'rgba(0,0,0,0.18)');

  // head group follows headTilt (identity + face + head move together)
  g.save();
  g.translate(300, 344 + bob); g.rotate((opts.headTilt || 0) * Math.PI / 180);
  g.translate(-300 + (opts.headTilt || 0) * 1.2, -344 - bob);
  ell(g, 300, R.headY + bob, R.head[0], R.head[1], opts.headColor || SWHITE, 12);
  g.save(); g.translate(300, R.headY + bob); g.scale(R.head[0] / 190, R.head[1] / 176); g.translate(-300, -212 - bob);
  drawHeadIdentity(g, role, bob); g.restore();
  g.save(); g.translate(0, bob); drawFace(g, expr, look, opts.blink || 0, opts); g.restore();
  if ((opts.hat || opts.cap || opts.capStyle) && role !== 'civC')
    drawCap(g, opts.capStyle || 'backward', opts.hatColor || '#d83d43');
  g.restore();

  // carried stone block overhead (hands grip its sides)
  if (opts.carry) {
    g.save(); g.translate(300, 66 + bob * 0.7); g.rotate((opts.carryTilt || 0) * Math.PI / 180);
    srrect(g, -138, -62, 276, 118, 12, '#8d8578', 13);
    g.strokeStyle = '#5d574c'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-138, -4); g.lineTo(138, -4);
    g.moveTo(-36, -62); g.lineTo(-36, -4); g.moveTo(58, -4); g.lineTo(58, 56); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(-138, -62, 276, 26);
    g.restore();
  }

  // hands last, always connected to arm ends
  drawHand(g, aL.hand[0], aL.hand[1], -1, L);
  drawHand(g, aR.hand[0], aR.hand[1], 1, Rr);
  g.restore();
};
