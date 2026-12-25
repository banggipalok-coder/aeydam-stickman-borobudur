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

// ---- face: BIG simple expression, black oval eyes, thick brows, clear mouth ----
function drawFace(g, expr, look = 0, blink = false) {
  const lx = 236 + look * 9, rx = 364 + look * 9, eyeY = 252;
  g.lineCap = 'round';
  if (expr === 'angry' || expr === 'stern' || expr === 'stubborn' || expr === 'annoyed' || expr === 'suspicious') {
    line(g, [[192, 186], [266, 222]], 16); line(g, [[408, 186], [334, 222]], 16);
  } else if (expr === 'smug') {
    line(g, [[200, 196], [266, 188]], 12); line(g, [[400, 196], [334, 188]], 12);
  } else if (expr === 'tired') {
    line(g, [[202, 206], [264, 214]], 11); line(g, [[398, 206], [336, 214]], 11);
  } else if (expr === 'sad' || expr === 'nervous') {
    line(g, [[200, 214], [258, 192]], 12); line(g, [[400, 214], [342, 192]], 12);
  } else if (expr === 'shock') {
    line(g, [[202, 188], [264, 180]], 12); line(g, [[398, 188], [336, 180]], 12);
  } else {
    line(g, [[200, 202], [234, 190], [266, 196]], 12);
    line(g, [[400, 202], [366, 190], [334, 196]], 12);
  }
  if (expr === 'smug') { // sunglasses, cocky grin below
    g.fillStyle = '#14100f';
    for (const ex of [lx, rx]) { g.beginPath(); g.roundRect(ex - 52, eyeY - 34, 104, 62, 26); g.fill(); }
    line(g, [[lx + 48, eyeY - 18], [rx - 48, eyeY - 18]], 13);
    line(g, [[lx - 50, eyeY - 22], [lx - 92, eyeY - 34]], 11); line(g, [[rx + 50, eyeY - 22], [rx + 92, eyeY - 34]], 11);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 9;
    for (const ex of [lx, rx]) { g.beginPath(); g.moveTo(ex - 30, eyeY + 16); g.lineTo(ex + 6, eyeY - 22); g.stroke(); }
  } else if (expr === 'dizzy') { // spiral eyes
    for (const ex of [lx, rx]) { g.strokeStyle = SINK; g.lineWidth = 9; g.beginPath();
      for (let a = 0; a < Math.PI * 5.2; a += 0.35) { const rr = 3 + a * 4.6, px = ex + Math.cos(a) * rr, py = eyeY + Math.sin(a) * rr * 0.82;
        a === 0 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); }
  } else if (blink || expr === 'sleep' || expr === 'snore') {
    line(g, [[208, eyeY], [264, eyeY]], 12); line(g, [[336, eyeY], [392, eyeY]], 12);
  } else if (expr === 'suspicious' || expr === 'annoyed') { // squint slits, side glance
    for (const ex of [lx, rx]) { ell(g, ex, eyeY, 30, 11, '#fff', 9); ell(g, ex + look * 14 + 8, eyeY, 10, 10, '#0a0a0a'); }
  } else if (expr === 'tired') { // half-closed heavy lids + bags
    for (const ex of [lx, rx]) { ell(g, ex, eyeY + 8, 24, 20, '#0a0a0a');
      g.fillStyle = SWHITE; g.fillRect(ex - 30, eyeY - 34, 60, 30);
      line(g, [[ex - 30, eyeY - 4], [ex + 30, eyeY - 4]], 11);
      g.strokeStyle = 'rgba(23,19,22,.45)'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(ex - 24, eyeY + 38); g.quadraticCurveTo(ex, eyeY + 50, ex + 24, eyeY + 38); g.stroke(); }
  } else {
    const s = expr === 'shock' ? 1.3 : 1;
    for (const ex of [lx, rx]) {
      if (expr === 'angry') { // glowing eyes
        const gr = g.createRadialGradient(ex, eyeY, 2, ex, eyeY, 52);
        gr.addColorStop(0, 'rgba(255,90,40,.95)'); gr.addColorStop(0.45, 'rgba(255,60,30,.45)'); gr.addColorStop(1, 'rgba(255,60,30,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(ex, eyeY, 52, 0, 7); g.fill();
        ell(g, ex, eyeY, 17, 27, '#ff5a28'); ell(g, ex, eyeY, 7, 15, '#fff2c8');
      } else {
        ell(g, ex, eyeY, 21 * s, 32 * s, '#0a0a0a');
        ell(g, ex - 6, eyeY - 11, 4.5, 4.5, '#fff');
      }
    }
  }
  g.strokeStyle = SINK; g.fillStyle = '#2a1214'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath();
  if (expr === 'shock') { g.ellipse(300, 342, 28, 42, 0, 0, Math.PI * 2); g.fill(); }
  else if (expr === 'laugh' || expr === 'grin' || expr === 'happy') {
    g.moveTo(238, 330); g.quadraticCurveTo(300, 398, 362, 330); g.quadraticCurveTo(300, 424, 238, 330); g.fill();
    g.fillStyle = '#fff'; g.fillRect(252, 334, 96, 17); // teeth band
    g.fillStyle = '#d96a5e'; g.beginPath(); g.ellipse(300, 384, 30, 13, 0, 0, Math.PI); g.fill();
  } else if (expr === 'sad') { g.moveTo(248, 372); g.quadraticCurveTo(300, 322, 352, 372); g.stroke(); }
  else if (expr === 'angry' || expr === 'stern' || expr === 'stubborn') {
    // gritted teeth: determined worker / stern Raffles
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(258, 338, 84, 30, 8); g.fill(); g.stroke();
    line(g, [[286, 338], [286, 368]], 6); line(g, [[314, 338], [314, 368]], 6);
  } else if (expr === 'nervous') { g.moveTo(264, 362); g.quadraticCurveTo(282, 346, 300, 362); g.quadraticCurveTo(318, 378, 336, 362); g.stroke(); }
  else if (expr === 'annoyed' || expr === 'suspicious') { g.moveTo(252, 356); g.lineTo(348, 350); g.stroke(); }
  else if (expr === 'smug') { g.moveTo(240, 338); g.quadraticCurveTo(316, 396, 366, 326); g.stroke();
    line(g, [[348, 330], [366, 326]], 11); }
  else if (expr === 'dizzy') { g.moveTo(256, 360); g.quadraticCurveTo(278, 338, 300, 360); g.quadraticCurveTo(322, 382, 344, 360); g.stroke(); }
  else if (expr === 'tired') { g.ellipse(300, 356, 20, 26, 0, 0, Math.PI * 2); g.fill(); }
  else if (expr === 'calm') { g.moveTo(258, 340); g.quadraticCurveTo(300, 374, 342, 340); g.stroke(); }
  else { g.moveTo(242, 334); g.quadraticCurveTo(300, 392, 358, 334); g.stroke(); }
}

// ---- arms: thin black lines, elbow bend, small white circle hand ----
const ARM = { // [elbow, hand] offsets from shoulder, x multiplied by side
  hang: [[58, 98], [76, 218]], point: [[88, 8], [182, -38]],
  up: [[70, -88], [94, -218]], wave: [[90, -58], [108, -208]],
  hip: [[108, 82], [46, 178]], belly: [[82, 112], [8, 168]],
  temple: [[98, -8], [58, -152]], lift: [[96, -152], [56, -316]],
  reach: [[98, -24], [190, -72]], cheek: [[84, 58], [50, -108]],
  thumb: [[88, 46], [140, 2]], spear: [[60, 86], [70, 168]],
  shield: [[52, 104], [30, 192]], cross: [[-30, 92], [78, 108]],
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
  ell(g, x, y, 27, 27, SWHITE, 10);
  if (pose === 'point' || pose === 'reach') {
    line(g, [[x + side * 14, y - 8], [x + side * 58, y - 26]], 13);
    line(g, [[x - side * 8, y - 20], [x - side * 26, y - 34]], 10);
  } else if (pose === 'thumb') {
    line(g, [[x + side * 6, y - 20], [x + side * 10, y - 52]], 13);
  } else if (pose === 'shield' || pose === 'spear' || pose === 'lift') {
    line(g, [[x - 16, y - 8], [x + 16, y - 8]], 7); line(g, [[x - 16, y + 6], [x + 16, y + 6]], 7);
  } else { // open: three short fingers
    line(g, [[x - 14, y - 20], [x - 20, y - 44]], 10);
    line(g, [[x, y - 25], [x, y - 50]], 10);
    line(g, [[x + 14, y - 20], [x + 22, y - 42]], 10);
  }
}

// ---- role geometry ----
const ROLE = {
  civA: { head: [185, 176], headY: 214, shW: 96, hemW: 80, hemY: 662 },   // hero
  workA: { head: [196, 164], headY: 222, shW: 122, hemW: 108, hemY: 678 }, // stocky worker
  civB: { head: [170, 182], headY: 218, shW: 88, hemW: 74, hemY: 692 },    // warga kebaya
  civC: { head: [164, 186], headY: 226, shW: 84, hemW: 66, hemY: 722 },    // slim Raffles coat
};
const roleOf = (o) => ROLE[o] ? o : 'civA';

function torsoPath(g, R, bob) {
  g.beginPath();
  g.moveTo(300 - R.shW, 402 + bob);
  g.quadraticCurveTo(300, 378 + bob, 300 + R.shW, 402 + bob);      // shoulder line under head
  g.lineTo(300 + R.hemW, R.hemY + bob);
  g.quadraticCurveTo(300, R.hemY + 22 + bob, 300 - R.hemW, R.hemY + bob);
  g.closePath();
}
function drawTorso(g, role, shirt, bob) {
  const R = ROLE[role];
  torsoPath(g, R, bob); g.fillStyle = shirt; g.fill();
  g.save(); torsoPath(g, R, bob); g.clip();
  // soft cel shade on one side + hem band: costume depth, still flat
  g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(300 + R.hemW * 0.35, 380 + bob, R.shW, R.hemY - 360);
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(300 - R.shW, 380 + bob, 26, R.hemY - 360);
  if (role === 'civA') { // red sash diagonal + gold trim (hero)
    g.strokeStyle = '#c22f2f'; g.lineWidth = 34; g.beginPath();
    g.moveTo(300 - R.shW + 6, 428 + bob); g.lineTo(300 + R.hemW - 4, R.hemY - 6 + bob); g.stroke();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 7; g.beginPath();
    g.moveTo(300 - R.shW, R.hemY - 26 + bob); g.lineTo(300 + R.shW, R.hemY - 26 + bob); g.stroke();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 8; g.beginPath(); // collar V
    g.moveTo(262, 398 + bob); g.lineTo(300, 452 + bob); g.lineTo(338, 398 + bob); g.stroke();
  } else if (role === 'workA') { // chest strap + belt + sarung stripes at hem
    g.strokeStyle = '#5d3a1e'; g.lineWidth = 22; g.beginPath();
    g.moveTo(300 - R.shW, R.hemY - 58 + bob); g.lineTo(300 + R.shW, R.hemY - 58 + bob); g.stroke();
    g.fillStyle = '#7a2e3f'; g.fillRect(300 - R.shW, R.hemY - 44 + bob, R.shW * 2, 60);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 6;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(300 - R.shW, R.hemY - 30 + i * 16 + bob); g.lineTo(300 + R.shW, R.hemY - 30 + i * 16 + bob); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 8; g.beginPath(); // open collar
    g.moveTo(258, 400 + bob); g.lineTo(300, 470 + bob); g.lineTo(342, 400 + bob); g.stroke();
  } else if (role === 'civB') { // kebaya V gold + brooch + batik skirt band
    g.strokeStyle = '#f2c14e'; g.lineWidth = 9; g.beginPath();
    g.moveTo(252, 402 + bob); g.lineTo(300, 548 + bob); g.lineTo(348, 402 + bob); g.stroke();
    ell(g, 300, 478 + bob, 15, 15, '#c22f2f', 6);
    g.fillStyle = '#7a2e3f'; g.fillRect(300 - R.shW, R.hemY - 66 + bob, R.shW * 2, 80);
    g.fillStyle = '#f2c14e';
    for (let i = 0; i < 5; i++) ell(g, 238 + i * 32, R.hemY - 28 + bob, 7, 7, '#f2c14e');
  } else if (role === 'civC') { // cravat + gold buttons + coat centre line
    shape(g, [[266, 394 + bob], [334, 394 + bob], [300, 512 + bob]], '#f5efe0', 8);
    line(g, [[300, 512 + bob], [300, R.hemY + bob]], 7, 'rgba(0,0,0,0.4)');
    for (let i = 0; i < 3; i++) ell(g, 300, 548 + i * 52 + bob, 10, 10, '#f2c14e', 5);
  }
  g.restore();
  torsoPath(g, R, bob); g.lineWidth = 13; g.strokeStyle = SINK; g.lineJoin = 'round'; g.stroke();
  // sleeve caps: small, fused to torso, covering the arm joint (menyatu)
  for (const side of [-1, 1]) {
    shape(g, [
      [300 + side * (R.shW - 22), 398 + bob],
      [300 + side * (R.shW + 34), 428 + bob],
      [300 + side * (R.shW + 24), 502 + bob],
      [300 + side * (R.shW - 30), 488 + bob],
    ], shirt, 12);
    line(g, [[300 + side * (R.shW + 24), 502 + bob], [300 + side * (R.shW - 30), 488 + bob]], 8, 'rgba(0,0,0,0.35)');
  }
}

// ---- head identity (drawn inside head group, follows headTilt) ----
function drawHeadIdentity(g, role, bob) {
  if (role === 'civA') { // centre-part hair + red ikat kepala + tail + gold earring
    g.fillStyle = '#191411'; g.strokeStyle = SINK; g.lineWidth = 10;
    g.beginPath(); g.ellipse(300, 214 + bob, 185, 176, 0, Math.PI * 1.03, Math.PI * 1.97);
    g.quadraticCurveTo(372, 118 + bob, 302, 142 + bob);
    g.quadraticCurveTo(232, 118 + bob, 118, 200 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = SWHITE; g.beginPath(); g.moveTo(300, 44 + bob); g.lineTo(272, 148 + bob); g.lineTo(328, 148 + bob); g.closePath(); g.fill();
    g.strokeStyle = '#c22f2f'; g.lineWidth = 30; g.lineCap = 'round';
    g.beginPath(); g.moveTo(132, 196 + bob); g.quadraticCurveTo(300, 140 + bob, 468, 196 + bob); g.stroke();
    g.lineWidth = 17; g.beginPath(); g.moveTo(462, 200 + bob);
    g.quadraticCurveTo(522, 286 + bob, 492, 386 + bob); g.stroke();
    ell(g, 470, 318 + bob, 13, 13, '#f2c14e', 6);
  } else if (role === 'workA') { // brick-red ikat + knot + thick moustache
    g.fillStyle = '#8a3b2e'; g.strokeStyle = SINK; g.lineWidth = 10;
    g.beginPath(); g.ellipse(300, 222 + bob, 196, 164, 0, Math.PI * 1.04, Math.PI * 1.96);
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
    g.beginPath(); g.ellipse(300, 218 + bob, 170, 182, 0, Math.PI * 1.05, Math.PI * 1.95);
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
    ell(g, 138, 400 + bob, 34, 190, '#241a14', 10, 0.1);
    ell(g, 462, 400 + bob, 34, 190, '#241a14', 10, -0.1);
  }

  // legs: thin black, alternating walk with knee lift, simple shoes
  const hipY = R.hemY - 6 + bob * 0.55;
  const ph = step * Math.PI * 2;
  const leg = (side) => {
    const s = walking ? Math.sin(ph + (side < 0 ? 0 : Math.PI)) : 0;
    const lift = walking ? Math.max(0, Math.cos(ph + (side < 0 ? 0 : Math.PI))) * 42 : 0;
    const hip = [300 + side * 44, hipY];
    const foot = [300 + side * 60 + s * 52, 948 - lift];
    const knee = [(hip[0] + foot[0]) / 2 + side * 8 + s * 14, (hip[1] + foot[1]) / 2 - lift * 0.35];
    line(g, [hip, knee, foot], 15);
    ell(g, foot[0] + 18, foot[1] + 8, 44, 17, role === 'civC' ? '#17130f' : '#4a3220', 9);
  };
  leg(-1); leg(1);

  // arms first (torso + sleeve caps cover the shoulder joint = fused)
  const shoulderY = 448 + bob;
  const swingL = (opts.armSwing || 0) + (walking && L === 'hang' ? Math.sin(ph) * 26 : 0);
  const swingR = -(opts.armSwing || 0) + (walking && Rr === 'hang' ? -Math.sin(ph) * 26 : 0);
  const aL = armPoints(-1, L, [300 - (R.shW - 14), shoulderY], gest, swingL, opts.wavePh);
  const aR = armPoints(1, Rr, [300 + (R.shW - 14), shoulderY], gest, swingR, opts.wavePh);
  line(g, [[300 - (R.shW - 14), shoulderY], aL.elbow, aL.hand], 14);
  line(g, [[300 + (R.shW - 14), shoulderY], aR.elbow, aR.hand], 14);

  drawTorso(g, role, shirt, bob);

  // neck shadow under huge head
  ell(g, 300, 402 + bob, 62, 20, 'rgba(0,0,0,0.18)');

  // head group follows headTilt (identity + face + head move together)
  g.save();
  g.translate(300, 392 + bob); g.rotate((opts.headTilt || 0) * Math.PI / 180);
  g.translate(-300 + (opts.headTilt || 0) * 1.2, -392 - bob);
  ell(g, 300, R.headY + bob, R.head[0], R.head[1], opts.headColor || SWHITE, 16);
  drawHeadIdentity(g, role, bob);
  g.save(); g.translate(0, bob); drawFace(g, expr, look, !!opts.blink); g.restore();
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
