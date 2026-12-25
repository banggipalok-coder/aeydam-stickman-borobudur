// 2D cartoon-stickman renderer for transparent cards inside the 3D world.
// Character language: oversized white round head, expressive black eyes/brows,
// tiny nose or none, compact coloured shirt, thin stick limbs, cartoon gloves.
// Canvas design space: 600x1000; feet remain near y=965 for the existing card API.
const STICK_INK = '#171316';
const STICK_WHITE = '#fffefa';
const STICK_PALETTE = {
  legion: '#b83232', old: '#8d929a', toga: '#e9e1d2', civA: '#347dc3',
  civB: '#d8a33b', civC: '#5b9a55', workA: '#9b6745', workB: '#477f83'
};
const stickPath = (g, pts, width, color = STICK_INK, fill = null) => {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = width; g.strokeStyle = color;
  if (fill) { g.closePath(); g.fillStyle = fill; g.fill(); }
  g.stroke();
};
const rounded = (g, x, y, w, h, r, fill, stroke = STICK_INK, sw = 12) => {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = sw; g.strokeStyle = stroke; g.stroke();
};
function drawEye(g, x, y, look, scale = 1) {
  g.fillStyle = '#050505'; g.beginPath(); g.ellipse(x + look * 5, y, 17 * scale, 25 * scale, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look * 5 - 5, y - 9, 5 * scale, 0, Math.PI * 2); g.fill();
}
function drawFace(g, expr, look = 0, blink = false) {
  const lx = 238, rx = 362, eyeY = 258;
  if (expr === 'angry' || expr === 'stern' || expr === 'stubborn') {
    stickPath(g, [[207, 207], [250, 220]], 11); stickPath(g, [[350, 220], [393, 207]], 11);
  } else if (expr === 'sad' || expr === 'nervous') {
    stickPath(g, [[207, 220], [244, 207]], 9); stickPath(g, [[356, 207], [393, 220]], 9);
  } else {
    stickPath(g, [[208, 210], [235, 201], [258, 204]], 9);
    stickPath(g, [[342, 204], [365, 201], [392, 210]], 9);
  }
  if (blink || expr === 'sleep' || expr === 'snore') {
    stickPath(g, [[215, eyeY], [259, eyeY]], 10); stickPath(g, [[341, eyeY], [385, eyeY]], 10);
  } else {
    const s = expr === 'shock' ? 1.13 : 1;
    drawEye(g, lx, eyeY, look, s); drawEye(g, rx, eyeY, look, s);
  }
  // Nose intentionally omitted/minimal, matching the supplied character sheet.
  g.strokeStyle = STICK_INK; g.fillStyle = '#160d0d'; g.lineWidth = 10;
  g.beginPath();
  if (expr === 'shock') { g.ellipse(300, 345, 25, 37, 0, 0, Math.PI * 2); g.fill(); }
  else if (expr === 'laugh' || expr === 'grin' || expr === 'happy') {
    g.moveTo(245, 337); g.quadraticCurveTo(300, 397, 355, 337); g.quadraticCurveTo(300, 420, 245, 337); g.fill();
    g.fillStyle = '#e87970'; g.beginPath(); g.ellipse(300, 379, 25, 12, 0, 0, Math.PI); g.fill();
  } else if (expr === 'sad') {
    g.moveTo(250, 370); g.quadraticCurveTo(300, 325, 350, 370); g.stroke();
  } else if (expr === 'angry' || expr === 'stern' || expr === 'stubborn') {
    g.moveTo(260, 365); g.lineTo(340, 365); g.stroke();
  } else if (expr === 'nervous') {
    g.moveTo(270, 363); g.quadraticCurveTo(300, 345, 330, 363); g.stroke();
  } else {
    g.moveTo(245, 340); g.quadraticCurveTo(300, 390, 355, 340); g.stroke();
  }
}
function drawGlove(g, x, y, angle = 0, pose = 'open') {
  g.save(); g.translate(x, y); g.rotate(angle);
  g.fillStyle = STICK_WHITE; g.strokeStyle = STICK_INK; g.lineWidth = 9;
  // palm
  g.beginPath(); g.ellipse(0, 0, 25, 29, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  if (pose === 'fist') {
    for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * 11, -12, 8, Math.PI, 0); g.stroke(); }
  } else if (pose === 'point') {
    stickPath(g, [[8, -10], [18, -35], [48, -48]], 10);
    stickPath(g, [[-12, -18], [-25, -28], [-31, -12]], 9);
    stickPath(g, [[-17, 0], [-29, 12], [-18, 22]], 9);
  } else {
    // Four simple cartoon fingers, separated enough to read at phone size.
    stickPath(g, [[-15, -13], [-23, -34], [-19, -43]], 9);
    stickPath(g, [[-5, -19], [-8, -43], [-2, -50]], 9);
    stickPath(g, [[7, -18], [12, -40], [19, -43]], 9);
    stickPath(g, [[17, -9], [31, -24], [38, -22]], 9);
    stickPath(g, [[-17, 8], [-29, 18], [-24, 29]], 9);
  }
  g.restore();
}
const ARM_POSES = {
  hang: [[70, 90], [86, 230]], point: [[90, 30], [185, 0]],
  up: [[55, -75], [62, -190]], wave: [[75, -45], [105, -155]],
  hip: [[100, 90], [55, 205]], belly: [[80, 125], [22, 170]],
  temple: [[75, 15], [72, -75]], lift: [[55, -70], [20, -180]],
  reach: [[105, -20], [185, -75]], cheek: [[65, 0], [70, -35]],
  thumb: [[90, 55], [130, 20]], spear: [[55, 80], [65, 155]],
  shield: [[45, 100], [25, 185]], cross: [[-50, 85], [75, 95]]
};
function drawArm(g, side, pose, shoulderY, bob, amt = 1, wide = 105) {
  const baseX = 300 + side * wide, baseY = shoulderY + bob;
  const p = ARM_POSES[pose] || ARM_POSES.hang, h = ARM_POSES.hang;
  const mix = (a, b) => a + (b - a) * amt;
  const pts = [[baseX, baseY],
    [baseX + side * mix(h[0][0], p[0][0]), baseY + mix(h[0][1], p[0][1])],
    [baseX + side * mix(h[1][0], p[1][0]), baseY + mix(h[1][1], p[1][1])]];
  stickPath(g, pts, 17);
  const handPose = pose === 'point' ? 'point' : (pose === 'shield' || pose === 'spear' ? 'fist' : 'open');
  drawGlove(g, pts[2][0], pts[2][1], pose === 'up' || pose === 'wave' ? -0.35 : 0, handPose);
}
function drawCap(g, style = 'backward', color = '#d83d43') {
  g.save(); g.fillStyle = color; g.strokeStyle = STICK_INK; g.lineWidth = 13;
  g.beginPath(); g.arc(300, 175, 158, Math.PI, Math.PI * 2); g.lineTo(458, 178); g.quadraticCurveTo(300, 222, 142, 178); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f5f4ef'; g.beginPath(); g.ellipse(300, 130, 48, 36, 0, Math.PI, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = color; rounded(g, 252, 151, 96, 27, 10, color, STICK_INK, 8);
  if (style === 'backward') { g.beginPath(); g.moveTo(145, 174); g.quadraticCurveTo(75, 215, 30, 203); g.quadraticCurveTo(88, 190, 145, 155); g.fill(); g.stroke(); }
  g.restore();
}
function drawHair(g) {
  g.fillStyle = '#d7d4cd'; g.strokeStyle = STICK_INK; g.lineWidth = 9;
  g.beginPath(); g.arc(185, 155, 48, Math.PI, Math.PI * 1.8); g.arc(415, 155, 48, Math.PI * 1.2, Math.PI * 2); g.fill(); g.stroke();
}

/** Draw a 2D cartoon-stickman on a transparent card; opts preserve the old story API.
 * opts: expr, blink, look, facing, seed, L/R arm pose, tilt, headTilt, bob, step,
 * role/outfitKey, color, hat/capStyle, headColor, gloves, shirtShape.
 */

function drawIdentity(g, role, bob) {
  // Original AEYDAM cast identity: hero centre-part hair + gold trim + red sash;
  // workers ikat kepala; villagers bun; Raffles cap + cravat + coat buttons.
  if (role === 'civA') {
    g.fillStyle = '#191411'; g.strokeStyle = STICK_INK; g.lineWidth = 10;
    g.beginPath(); g.arc(300, 218 + bob, 168, Math.PI * 1.02, Math.PI * 1.98);
    g.quadraticCurveTo(368, 128 + bob, 302, 150 + bob);
    g.quadraticCurveTo(236, 128 + bob, 132, 218 + bob); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(238, 470 + bob); g.lineTo(362, 470 + bob); g.stroke();
    g.strokeStyle = '#c22f2f'; g.lineWidth = 26;
    g.beginPath(); g.moveTo(252, 430 + bob); g.lineTo(352, 640 + bob); g.stroke();
    g.fillStyle = '#f2c14e'; g.strokeStyle = STICK_INK; g.lineWidth = 6;
    g.beginPath(); g.arc(448, 300 + bob, 13, 0, 7); g.fill(); g.stroke();
    // spiky centre-part fringe + red headband tails: hero silhouette
    g.fillStyle = '#191411';
    for (const [x, y, x2, y2] of [[180,150,150,60],[245,118,232,28],[312,112,330,24],[378,128,420,48]]) {
      g.beginPath(); g.moveTo(x-34, y+bob); g.lineTo(x2, y2+bob); g.lineTo(x+36, y+bob); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = '#c22f2f'; g.lineWidth = 16;
    g.beginPath(); g.moveTo(150, 205 + bob); g.quadraticCurveTo(300, 150 + bob, 450, 205 + bob); g.stroke();
    g.lineWidth = 13; g.beginPath(); g.moveTo(448, 205 + bob); g.quadraticCurveTo(505, 280 + bob, 478, 360 + bob); g.stroke();
  } else if (role === 'workA') {
    g.fillStyle = '#8a3b2e'; g.strokeStyle = STICK_INK; g.lineWidth = 10;
    g.beginPath(); g.arc(300, 222 + bob, 168, Math.PI * 1.04, Math.PI * 1.96);
    g.quadraticCurveTo(300, 150 + bob, 134, 222 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f2c14e';
    for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(190 + i * 37, 128 + bob + Math.abs(i - 3) * 7, 7, 0, 7); g.fill(); }
    g.fillStyle = '#8a3b2e'; g.strokeStyle = STICK_INK;
    g.beginPath(); g.ellipse(452, 150 + bob, 34, 20, 0.6, 0, 7); g.fill(); g.stroke();
    // thick moustache + beard shadow: worker silhouette
    g.fillStyle = '#2a1c12'; g.beginPath(); g.ellipse(300, 372 + bob, 62, 17, 0, 0, Math.PI); g.fill();
    g.strokeStyle = '#5d3a1e'; g.lineWidth = 20;
    g.beginPath(); g.moveTo(248, 660 + bob); g.lineTo(354, 660 + bob); g.stroke();
  } else if (role === 'civB') {
    g.fillStyle = '#241a14'; g.strokeStyle = STICK_INK; g.lineWidth = 10;
    g.beginPath(); g.arc(300, 222 + bob, 168, Math.PI * 1.05, Math.PI * 1.95);
    g.quadraticCurveTo(300, 158 + bob, 136, 222 + bob); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(300, 52 + bob, 42, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(300, 52 + bob, 12, 0, 7); g.fill();
    // jasmine flower cluster on bun + long side hair
    g.fillStyle = '#fff6e8'; g.strokeStyle = STICK_INK; g.lineWidth = 5;
    for (const [x,y] of [[348,38],[372,58],[344,72]]) { g.beginPath(); g.arc(x, y+bob, 15, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#241a14'; g.beginPath(); g.ellipse(148, 330 + bob, 30, 120, 0.12, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(452, 330 + bob, 30, 120, -0.12, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#f2c14e'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(252, 420 + bob); g.lineTo(300, 560 + bob); g.lineTo(348, 420 + bob); g.stroke();
  } else if (role === 'civC') {
    g.fillStyle = '#f5efe0'; g.strokeStyle = STICK_INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(268, 400 + bob); g.lineTo(332, 400 + bob); g.lineTo(300, 500 + bob); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f2c14e';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(300, 540 + i * 55 + bob, 10, 0, 7); g.fill(); g.stroke(); }
    // tall top hat + monocle + curled moustache: Raffles silhouette
    g.fillStyle = '#1d2a47'; g.strokeStyle = STICK_INK; g.lineWidth = 11;
    rounded(g, 212, -58 + bob, 176, 190, 14, '#1d2a47', STICK_INK, 11);
    g.beginPath(); g.ellipse(300, 140 + bob, 205, 34, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#c22f2f'; g.fillRect(212, 92 + bob, 176, 34);
    g.strokeStyle = '#f2c14e'; g.lineWidth = 7;
    g.beginPath(); g.arc(362, 258 + bob, 46, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(398, 292 + bob); g.quadraticCurveTo(440, 380 + bob, 415, 470 + bob); g.stroke();
    g.fillStyle = '#3a2a1a';
    g.beginPath(); g.ellipse(262, 366 + bob, 44, 14, -0.35, 0, 7); g.fill();
    g.beginPath(); g.ellipse(338, 366 + bob, 44, 14, 0.35, 0, 7); g.fill();
  }
}
export const stickmanFront = (p, opts = {}) => {
  const g = p.g; const role = opts.role || opts.outfitKey || 'civA';
  const shirt = opts.color || STICK_PALETTE[role] || '#347dc3';
  const expr = opts.expr || 'neutral', look = opts.look || 0;
  const bob = (opts.bob || 0) * 1000, step = opts.step || 0;
  const L = opts.L || 'hang', R = opts.R || 'hang';
  const tilt = (opts.tilt || 0) * Math.PI / 180;
  const facing = opts.facing === -1 ? -1 : 1;
  g.save(); g.translate(300, 0); g.scale(facing, 1); g.translate(-300, 0);
  g.translate(300, 0); g.rotate(tilt); g.translate(-300, 0);

  // Legs: thin, clean stick limbs with simple flat shoes.
  const hipY = 700 + bob;
  const swing = Math.sin(step * Math.PI * 2) * (step ? 30 : 0);
  stickPath(g, [[265, hipY], [245 - swing, 825 + bob], [225 - swing, 955]], 18);
  stickPath(g, [[335, hipY], [355 + swing, 825 + bob], [375 + swing, 955]], 18);
  stickPath(g, [[225 - swing, 955], [270 - swing, 955]], 18);
  stickPath(g, [[375 + swing, 955], [420 + swing, 955]], 18);

  // Arms are thin articulated lines; white cartoon hands make gestures legible.
  const wide = role === 'workA' ? 128 : role === 'civC' ? 92 : 105;
  drawArm(g, -1, L, 440, bob, opts.gest ?? 1, wide); drawArm(g, 1, R, 440, bob, opts.gest ?? 1, wide);

  // Compact coloured shirt with short sleeves and a softly rounded hem.
  g.fillStyle = shirt; g.strokeStyle = STICK_INK; g.lineWidth = 13;
  const bw = role === 'workA' ? 78 : role === 'civB' ? 62 : role === 'civC' ? 52 : 58; // torso half-width: stocky worker, slim Raffles
  const hemY = role === 'civB' ? 800 : role === 'civC' ? 770 : 700; // kebaya skirt / long coat
  const hemW = role === 'civB' ? 105 : bw + 8;
  g.beginPath(); g.moveTo(300 - bw - 28, 420 + bob); g.lineTo(300 - bw + 2, 390 + bob); g.lineTo(300 + bw - 2, 390 + bob);
  g.lineTo(300 + bw + 28, 420 + bob); g.lineTo(300 + bw + 52, 495 + bob); g.lineTo(300 + bw + 14, 515 + bob);
  g.lineTo(300 + hemW, hemY + bob); g.quadraticCurveTo(300, hemY + 18 + bob, 300 - hemW, hemY + bob);
  g.lineTo(300 - bw - 14, 515 + bob); g.lineTo(300 - bw - 52, 495 + bob); g.closePath(); g.fill(); g.stroke();
  if (role === 'workA') { // sarung stripes
    g.save(); g.clip(); g.strokeStyle = '#5d3a1e'; g.lineWidth = 12;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(215, 600 + i * 30 + bob); g.lineTo(385, 600 + i * 30 + bob); g.stroke(); }
    g.restore(); }
  // Shirt collar and restrained sleeve seams.
  g.strokeStyle = '#173c68'; g.lineWidth = 8; g.beginPath(); g.moveTo(270, 405 + bob); g.quadraticCurveTo(300, 435 + bob, 330, 405 + bob); g.stroke();

  // Large white head: intentionally oversized, with flat 2D finish and bold ink.
  const headX = 300 + (opts.headTilt || 0) * 1.5, headY = 220 + bob;
  g.fillStyle = opts.headColor || STICK_WHITE; g.strokeStyle = STICK_INK; g.lineWidth = 15;
  const hr = role === 'workA' ? [178, 152] : role === 'civB' ? [150, 162] : role === 'civC' ? [148, 178] : [162, 170];
  g.beginPath(); g.ellipse(headX, headY, hr[0], hr[1], 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = 'rgba(240,150,130,0.35)'; // cheek blush, alive face
  g.beginPath(); g.ellipse(196, 322 + bob, 30, 17, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(404, 322 + bob, 30, 17, 0, 0, 7); g.fill();
  drawIdentity(g, role, bob);
  g.save(); g.translate(0, bob);
  drawFace(g, expr, look, !!opts.blink);

  // Optional accessories distinguish the cast without changing the base anatomy.
  if (opts.hat || opts.cap || opts.capStyle) drawCap(g, opts.capStyle || 'backward', opts.hatColor || '#d83d43');
  else if (role === 'old') drawHair(g);
  if (opts.glasses || role === 'old') {
    g.strokeStyle = STICK_INK; g.lineWidth = 8; g.beginPath();
    g.ellipse(238, 258, 35, 39, 0, 0, Math.PI * 2); g.ellipse(362, 258, 35, 39, 0, 0, Math.PI * 2);
    g.moveTo(273, 258); g.lineTo(327, 258); g.stroke();
  }
  if (opts.carry) { // stone block carried overhead, wobbles with bob
    g.save(); g.translate(300, 108 + bob * 0.6); g.rotate((opts.carryTilt || 0) * Math.PI / 180);
    rounded(g, -128, -78, 256, 128, 12, '#8d8578', STICK_INK, 13);
    g.strokeStyle = '#5d574c'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-128, -18); g.lineTo(128, -18); g.moveTo(-30, -78); g.lineTo(-30, -18); g.moveTo(55, -18); g.lineTo(55, 50); g.stroke();
    g.restore(); }
  g.restore();
  g.restore();
};
