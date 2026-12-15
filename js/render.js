/* Everything drawn on the canvases. The world is projected into a simple 3D view
   (same camera as Sunset Paws). */
const Render = (() => {
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const radar = document.getElementById('radar'), rx = radar.getContext('2d');
  const CAM_BACK = 8, CAM_H = 3.2, FOCAL = 1011, W = 360;
  let H = 700, horizon = 150, scale = 1, offX = 0, back = null;

  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    scale = Math.min(r.width / W, r.height / 620);
    offX = (r.width - W * scale) / 2;
    H = r.height / scale;
    horizon = H * 0.77 - FOCAL * (CAM_H - Physics.BALL_R) / CAM_BACK;
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, 0);
    back = null;
  }

  const project = (x, y, z) => {
    const s = FOCAL / (z + CAM_BACK);
    return { x: W / 2 + x * s, y: horizon + (CAM_H - y) * s, s };
  };
  const unprojectGoal = (sx, sy) => {
    const s = FOCAL / (Physics.GOAL_Z + CAM_BACK);
    return { x: (sx - W / 2) / s, y: CAM_H - (sy - horizon) / s };
  };
  const toLogical = (px, py) => {
    const r = canvas.getBoundingClientRect();
    return { x: (px - r.left - offX) / scale, y: (py - r.top) / scale };
  };

  /* ---------- small helpers ---------- */
  function ellipse(c, x, y, a, b, fill, rot = 0) {
    c.beginPath(); c.ellipse(x, y, a, b, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
  }
  function line(points, width, color) {
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  const rand = i => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };

  /* ---------- background (drawn once, then reused) ---------- */
  function makeBackground() {
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d');
    g.setTransform(ctx.getTransform());
    const left = -offX / scale - 2, width = W - left * 2;
    const roof = horizon + 40;                       // back edge of the stadium floor

    /* red doomsday sky */
    const sky = g.createLinearGradient(0, 0, 0, roof);
    sky.addColorStop(0, '#1a0b1f'); sky.addColorStop(.5, '#5a1426'); sky.addColorStop(.8, '#c2402f'); sky.addColorStop(1, '#ff8a4a');
    g.fillStyle = sky; g.fillRect(left, 0, width, roof);
    for (let i = 0; i < 30; i++) ellipse(g, left + rand(i) * width, rand(i + 50) * horizon * .55, 1, 1, 'rgba(255,170,100,.7)');
    ellipse(g, 270, horizon - 15, 66, 66, 'rgba(255,90,60,.22)');
    ellipse(g, 270, horizon - 15, 42, 42, '#ff6a45');
    /* floating rubble */
    [[70, horizon - 95, 15], [205, horizon - 125, 9], [315, horizon - 70, 11]].forEach(([x, y, r]) => {
      ellipse(g, x, y, r * 1.3, r, '#2c1722'); ellipse(g, x - r * .2, y - r * .3, r * .8, r * .4, '#4a2a38');
    });
    /* ruined skyline: two layers of jagged buildings */
    [['#3a1826', 75, 0], ['#241020', 50, 100]].forEach(([color, tall, seed]) => {
      for (let x = left, i = seed; x < left + width; i++) {
        const bw = 26 + rand(i) * 30, bh = 18 + rand(i + 7) * tall, top = roof - bh - 14;
        g.fillStyle = color; g.beginPath();
        g.moveTo(x, roof); g.lineTo(x, top + rand(i + 1) * 10); g.lineTo(x + bw * .45, top - rand(i + 2) * 9);
        g.lineTo(x + bw, top + rand(i + 3) * 12); g.lineTo(x + bw, roof); g.fill();
        g.fillStyle = 'rgba(255,140,70,.55)';
        for (let k = 0; k < 3; k++) if (rand(i * 9 + k) > .5) g.fillRect(x + 5 + k * 9, top + 18 + rand(i + k) * 20, 3, 4);
        x += bw + 3;
      }
    });
    /* broken back wall */
    g.fillStyle = '#4a2630'; g.fillRect(left, roof - 16, width, 22);
    g.fillStyle = '#6a3a44'; g.fillRect(left, roof - 20, width, 6);
    /* ash floor */
    const floor = g.createLinearGradient(0, roof, 0, H);
    floor.addColorStop(0, '#2c4538'); floor.addColorStop(1, '#456a56');
    g.fillStyle = floor; g.fillRect(left, roof + 6, width, H - roof);
    for (let z = -4; z < 20; z += 4) {
      const a = project(0, 0, z).y, b = project(0, 0, z + 2).y;
      g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(left, b, width, a - b);
    }
    /* pitch lines */
    g.strokeStyle = 'rgba(255,244,227,.7)'; g.lineWidth = 2;
    const path = pts => { g.beginPath(); pts.forEach(([x, z], i) => { const p = project(x, 0, z); i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }); g.stroke(); };
    path([[-9, 16], [9, 16]]);
    path([[-5.5, 16], [-5.5, 11], [5.5, 11], [5.5, 16]]);
    /* penalty spot under the ball */
    const spot = project(0, 0, 0);
    ellipse(g, spot.x, spot.y + 6, 24, 8, 'rgba(255,244,227,.55)');
    /* cracks in the ground */
    g.strokeStyle = 'rgba(15,6,12,.5)'; g.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      let p = project((rand(i + 300) - .5) * 9, 0, 2 + rand(i + 310) * 8);
      g.beginPath(); g.moveTo(p.x, p.y);
      for (let k = 0; k < 4; k++) g.lineTo(p.x += (rand(i * 7 + k) - .5) * 26, p.y += 3 + rand(i * 5 + k) * 5);
      g.stroke();
    }
    return c;
  }

  function goal(shake) {
    const P = Physics, half = P.GOAL_W / 2, z = P.GOAL_Z;
    const at = (x, y, d = 0) => project(x, y, z + d);
    const wob = () => shake ? (Math.random() - .5) * shake * 8 : 0;
    for (let x = -half; x <= half + .01; x += P.GOAL_W / 18) {
      const a = at(x, P.GOAL_H), b = at(x * .96, 0, 1.6);
      line([a, { x: (a.x + b.x) / 2 + wob(), y: (a.y + b.y) / 2 - 8 + wob() }, b], .7, 'rgba(255,244,227,.4)');
    }
    for (let y = .3; y < P.GOAL_H; y += .33)
      line([at(-half, y, .6), { x: W / 2 + wob(), y: at(0, y, .9).y + wob() }, at(half, y, .6)], .7, 'rgba(255,244,227,.4)');
    line([at(-half, 0), at(-half, P.GOAL_H), at(half, P.GOAL_H), at(half, 0)], 5, '#fff4e3');
  }

  /* Lord Vorn, the keeper: a horned knight in dark crimson armour. k = {x, y}, dive = -1..1 */
  function vorn(k, dive, mood) {
    const base = project(k.x, 0, Physics.GOAL_Z - .2), s = base.s / 42;
    const lift = Math.abs(dive) * (k.y - .8) * base.s;
    ellipse(ctx, base.x, base.y, 20 * s, 4 * s, 'rgba(10,0,10,.35)');
    ctx.save();
    ctx.translate(base.x, base.y - 26 * s - lift);
    ctx.rotate(dive * 1.05);
    ctx.scale(s, s);
    ctx.lineCap = 'round';
    const limb = (x1, y1, x2, y2, w) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, y1 + 4, x2, y2); ctx.lineWidth = w; ctx.strokeStyle = '#3b3b4a'; ctx.stroke(); };
    const up = mood === 'sad' ? 16 : -20;                                             // arms up, or down when he conceded
    limb(-12, 0, -25, up, 8); limb(12, 0, 25, up, 8);
    ellipse(ctx, -26, up - 1, 7.5, 7.5, '#c23b3b'); ellipse(ctx, 26, up - 1, 7.5, 7.5, '#c23b3b'); // red gauntlets
    ellipse(ctx, 0, 6, 16, 18, '#3b3b4a');                                             // body armour
    ellipse(ctx, 0, 6, 9, 12, '#5a2630');
    ellipse(ctx, -9, 26, 7, 4, '#22222c'); ellipse(ctx, 9, 26, 7, 4, '#22222c');       // boots
    ellipse(ctx, -15, -5, 7, 5, '#c23b3b'); ellipse(ctx, 15, -5, 7, 5, '#c23b3b');     // shoulder plates
    ctx.fillStyle = '#c23b3b';                                                         // horns
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(d * 9, -26); ctx.lineTo(d * 20, -42); ctx.lineTo(d * 14, -22); ctx.fill(); });
    ellipse(ctx, 0, -16, 15, 15, '#4a4a5c');                                           // helmet
    ctx.fillStyle = '#ffb02e'; ctx.fillRect(-9, -19, 18, 4.5);                         // glowing visor
    ctx.fillStyle = '#22222c'; ctx.fillRect(-1, -19, 2, 4.5);
    ctx.strokeStyle = '#22222c'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(5, -8); ctx.stroke();
    ctx.restore();
  }

  /* Floating obstacles in the goal */
  function obstacle(o, time) {
    const p = project(o.x, o.y, Physics.GOAL_Z), r = o.r * p.s;
    if (o.kind === 'rift') {
      ellipse(ctx, p.x, p.y, r * 1.12, r * 1.2, 'rgba(150,70,255,.3)');
      ellipse(ctx, p.x, p.y, r * .85, r, '#2a0f4a');
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r * .85, r, 0, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#b07bff'; ctx.stroke();
    } else {
      ellipse(ctx, p.x, p.y, r, r, 'rgba(79,195,255,.28)');
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#4fc3ff'; ctx.stroke();
      ellipse(ctx, p.x, p.y, r * .28, r * .28, '#c8efff');
      for (let i = 0; i < 3; i++) { const a = time * 2 + i * 2.09; ellipse(ctx, p.x + Math.cos(a) * r * .6, p.y + Math.sin(a) * r * .6, r * .08, r * .08, '#c8efff'); }
    }
  }

  function ball(b, spin, color) {
    const p = project(b.x, b.y, b.z), g = project(b.x, 0, b.z), r = Physics.BALL_R * p.s;
    ellipse(ctx, g.x, g.y + 2, r, r * .3, 'rgba(10,0,10,.35)');
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(spin);
    ellipse(ctx, 0, 0, r, r, '#fff4e3');
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
    ellipse(ctx, 0, 0, r * .34, r * .34, color);
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; ellipse(ctx, Math.cos(a) * r * .95, Math.sin(a) * r * .95, r * .3, r * .3, '#3a2a3f'); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.strokeStyle = '#1d1424'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }

  /* Dotted preview of the whole flight, plus a marker where it ends */
  function preview(aim, wind) {
    for (let i = 2; i <= 22; i++) {
      const b = Physics.ballAt(aim, wind, i / 22), p = project(b.x, b.y, b.z);
      ellipse(ctx, p.x, p.y, 3.4 - i * .07, 3.4 - i * .07, `rgba(255,244,227,${.95 - i * .015})`);
    }
    const e = Physics.ballAt(aim, wind, 1), p = project(e.x, e.y, e.z);
    const off = Math.abs(e.x) > Physics.GOAL_W / 2 || e.y > Physics.GOAL_H;
    const color = off ? '#ff4d3d' : '#ffffff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.stroke();
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => line([{ x: p.x + dx * 5, y: p.y + dy * 5 }, { x: p.x + dx * 14, y: p.y + dy * 14 }], 2, color));
  }

  /* Badge of the hero taking this kick (bottom-left) */
  function badge(hero) {
    const x = 36, y = H - 100;
    ellipse(ctx, x, y, 27, 27, hero.color);
    ellipse(ctx, x, y, 23, 23, '#1d1424');
    ellipse(ctx, x, y + 2, 16, 14, hero.color);                                       // mask
    ellipse(ctx, x - 6, y, 4.5, 2.6, '#fff', .35); ellipse(ctx, x + 6, y, 4.5, 2.6, '#fff', -.35);
    ctx.fillStyle = '#fff4e3'; ctx.font = '800 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(hero.name.split(' ')[0].toUpperCase(), x, y + 40);
  }

  function draw(state) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!back) { ctx.restore(); back = makeBackground(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); }
    ctx.drawImage(back, 0, 0); ctx.restore();
    const { time, keeper, shot, hero } = state;
    goal(state.shake);
    vorn(keeper, keeper.dive, keeper.mood);
    state.obs.forEach(o => obstacle(o, time));
    ball(state.ball, state.spin, hero.color);
    if (!shot && state.aim) preview(state.aim, state.wind);
    if (!shot && state.ready && !state.aim) {
      const p = project(0, Physics.BALL_R, 0), pulse = (time * .8) % 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, 34 + pulse * 12, 0, 7); ctx.strokeStyle = `rgba(255,244,227,${1 - pulse})`; ctx.lineWidth = 2.5; ctx.stroke();
    }
    if (state.swipe && state.swipe.length > 1) line(state.swipe, 6, 'rgba(255,244,227,.45)');
    state.bits.forEach(c => { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = c.color; ctx.fillRect(-4, -2, 8, 4); ctx.restore(); });
    if (state.playing) badge(hero);
  }

  /* Top-down radar for laptop players */
  function drawRadar(state) {
    if (!radar.offsetParent) return;
    const X = x => 120 + x * 22, Z = z => 296 - z * 16.5, P = Physics;
    rx.clearRect(0, 0, 240, 320);
    rx.strokeStyle = 'rgba(125,255,158,.22)'; rx.lineWidth = 1;
    [60, 120, 180, 240].forEach(r => { rx.beginPath(); rx.arc(X(0), Z(0), r, Math.PI, 0); rx.stroke(); });
    rx.strokeStyle = '#fff4e3'; rx.lineWidth = 3;
    rx.beginPath(); rx.moveTo(X(-3.5), Z(16) - 10); rx.lineTo(X(-3.5), Z(16)); rx.moveTo(X(3.5), Z(16) - 10); rx.lineTo(X(3.5), Z(16)); rx.stroke();
    state.obs.forEach(o => ellipse(rx, X(o.x), Z(P.GOAL_Z) + 8, o.r * 22, 4, o.kind === 'rift' ? '#b07bff' : '#4fc3ff'));
    ellipse(rx, X(state.keeper.x), Z(15.6), 10, 7, '#5ec286');
    if (state.aim && !state.shot) {
      rx.beginPath();
      for (let i = 0; i <= 30; i++) { const b = P.ballAt(state.aim, state.wind, i / 30); i ? rx.lineTo(X(b.x), Z(b.z)) : rx.moveTo(X(b.x), Z(b.z)); }
      rx.setLineDash([5, 4]); rx.strokeStyle = '#ffcf4d'; rx.lineWidth = 2; rx.stroke(); rx.setLineDash([]);
    }
    ellipse(rx, X(state.ball.x), Z(state.ball.z), 6, 6, state.hero.color);
    if (state.wind) { rx.fillStyle = '#7dff9e'; rx.font = 'bold 12px sans-serif'; rx.fillText(`wind ${state.wind > 0 ? '→' : '←'} ${Math.abs(state.wind).toFixed(1)}`, 10, 18); }
  }

  return { resize, draw, drawRadar, project, unprojectGoal, toLogical };
})();
