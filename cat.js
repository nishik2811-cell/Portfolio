// ---------------------------------------------------------------------------
// The portfolio's cat mascot, a canvas character that lives on the six
// .platform ledges inside the one persistent, viewport-fixed #world layer
// (see index.html / styles.css). The world stays framing the screen edges
// while the portfolio's sections scroll and zoom through the middle; the
// cat wanders and jumps between its ledges entirely on its own, decoupled
// from scroll position.
//
// Behavioral foundation is adapted from desksprite
// (github.com/welltilln/desksprite, MIT): a small state machine (idle/sit
// → walk → jump → land, looping on a randomized timer), reduced-motion and
// resize handling, and the general shape of "one instance owns its own
// closured state and a single draw() call repaints it" all follow its
// engine design. What's NOT reused is its renderer: desksprite draws a
// hand-authored palette+ASCII pixel grid, which is a great fit for its own
// small 56px desk pet, but doesn't hold up at this portfolio's much larger,
// rotating/squashing size (a blown-up hand-pixelled grid turns chunky and
// loses the "clean, cute" silhouette the design calls for). So the cat here
// is drawn instead as simple canvas vector shapes (arcs/paths), the same
// "clean 2D, slightly pixel-inspired" brief, just scalable and smooth
// through a jump arc instead of frame-swapped.
//
// No continuous loop at rest: everything is a one-off draw triggered by a
// state change (blink, look, walk step, jump tick, scene change), scheduled
// with setTimeout/rAF only while something is actually moving.
// ---------------------------------------------------------------------------

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Matches the exact gate script.js's own custom-cursor system uses, a
  // stricter "(hover: hover) and (pointer: fine)" check disagreed with it
  // on some hybrid touch+mouse devices, which silently left the cat's
  // look/walk-toward-cursor behavior off while everything else still ran.
  const canLook = window.matchMedia("(pointer: fine)").matches;
  const isCompact = window.matchMedia("(max-width: 640px)").matches;

  // Design-space canvas the cat is drawn into every frame; CSS then scales
  // this down to the actual on-page size (see .cat in styles.css), so the
  // art stays crisp at any responsive size instead of needing per-breakpoint
  // frames.
  const W = 220;
  const H = 180;
  // Spare room around the 220x180 drawing so a swinging or curled tail
  // isn't clipped at the canvas edge. CSS scales the canvas back up by the
  // same ratio (see .cat in styles.css), so the cat stays the same size and
  // position, and all the layout maths here still works in the old box.
  const PAD = 20;

  // Warm, light palette, chosen to read clearly against the midnight-blue
  // world rather than blending into it.
  const FUR = "#f4ecda"; // warm ivory
  const FUR_SHADE = "#d9d3e0"; // pale cool-gray, belly/haunch shading
  const ACCENT = "#c3b7dc"; // lavender-gray, ears/tail tip/paw pads
  const EYE = "#8fd8ff"; // icy blue
  const NOSE = "#c9a0c2"; // muted lavender-rose
  const COLLAR = "#b8a6f2"; // lavender

  // Front-facing, symmetric sitting cat, matches the reference posture:
  // upright triangular ears, round centered eyes, whiskers both sides,
  // front paws together, tail curling around from one side to the front.
  // Used for idle/sit/sleep, where there's no direction of travel to face.
  // A cat's vertical slit pupil, drawn over the iris. s.pupil is its
  // half-width: narrow when relaxed, round and wide when hunting or excited.
  function drawPupil(ctx, ex, ey, s, irisH) {
    ctx.fillStyle = "#1f2a3d";
    ctx.beginPath();
    ctx.ellipse(ex + s.lookX * 0.2, ey + s.lookY * 0.2, s.pupil, irisH - 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The tail as a chain of short segments from the base (at the current
  // origin). Each segment turns a little (turnDeg over the whole tail) plus
  // a wave that travels from base to tip and grows toward the tip, so it
  // moves like a real tail rather than swinging as one stiff piece. It
  // tapers, with the lavender tip on the last quarter.
  function drawTail(ctx, startDeg, turnDeg, n, segLen, wave, time, width = 15) {
    let x = 0;
    let y = 0;
    let a = (startDeg * Math.PI) / 180;
    const pts = [[0, 0]];
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      a += ((turnDeg / n) * Math.PI) / 180 + (Math.sin(time * 2.1 - i * 0.55) * wave * k * Math.PI) / 180;
      x += Math.cos(a) * segLen;
      y += Math.sin(a) * segLen;
      pts.push([x, y]);
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      ctx.strokeStyle = k > 0.75 ? ACCENT : FUR;
      ctx.lineWidth = width * (1 - 0.4 * k);
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
  }

  // ---- helpers for the smooth silhouette ----
  function fillPath(ctx, color, build) {
    ctx.fillStyle = color;
    ctx.beginPath();
    build();
    ctx.fill();
  }

  function shade(ctx, alpha, build) {
    ctx.save();
    ctx.globalAlpha = alpha;
    fillPath(ctx, FUR_SHADE, build);
    ctx.restore();
  }

  // Sitting cat, facing you: the original round, big-eyed sitting cat.
  function drawFront(ctx, s) {
    const cx = 110;

    // tail, curls from the body's right side around to the front paws
    ctx.save();
    ctx.translate(148, 132);
    ctx.rotate(((s.tailAngle * 0.4) * Math.PI) / 180);
    drawTail(ctx, 38, 185 + s.tailCurl * 0.5, 10, 10, s.tailWave, s.time);
    ctx.restore();

    // body, haunches + chest/shoulders as two stacked ellipses
    ctx.fillStyle = FUR;
    ctx.beginPath();
    ctx.ellipse(cx, 128, 50, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx, 94, 36, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = FUR_SHADE;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(cx, 150, 38, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // front paws, together, or, while grooming, one lifted toward the face
    const pawPos = (ox) => {
      if (s.grooming && ox === 15) return { x: cx + 6, y: 120, rot: -0.5 };
      return { x: cx + ox, y: 166, rot: 0 };
    };
    ctx.fillStyle = FUR;
    [-15, 15].forEach((ox) => {
      const p = pawPos(ox);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 13, 15, p.rot, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = ACCENT;
    ctx.globalAlpha = 0.5;
    [-15, 15].forEach((ox) => {
      const p = pawPos(ox);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + (p.rot ? 6 : 8), 8, 5, p.rot, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // collar
    ctx.strokeStyle = COLLAR;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, 90, 26, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = COLLAR;
    ctx.beginPath();
    ctx.arc(cx, 114, 5, 0, Math.PI * 2);
    ctx.fill();

    // head, centered
    const headY = 56 + s.headBob;
    ctx.fillStyle = FUR;
    ctx.beginPath();
    ctx.ellipse(cx, headY, 40, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    // ears, symmetric, upright
    const earShift = s.earFlat ? 4 : 0;
    ctx.fillStyle = FUR;
    ctx.beginPath();
    const tw = s.earTwitch || 0;
    ctx.moveTo(cx - 34, headY - 16 + earShift);
    ctx.lineTo(cx - 24 - 7 * tw, headY - 58 + earShift * 0.5 + 9 * tw);
    ctx.lineTo(cx - 2, headY - 20 + earShift);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 34, headY - 16 + earShift);
    ctx.lineTo(cx + 24, headY - 58 + earShift * 0.5);
    ctx.lineTo(cx + 2, headY - 20 + earShift);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = ACCENT;
    ctx.beginPath();
    ctx.moveTo(cx - 27, headY - 22 + earShift);
    ctx.lineTo(cx - 21 - 6 * tw, headY - 46 + earShift * 0.5 + 8 * tw);
    ctx.lineTo(cx - 9, headY - 24 + earShift);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 27, headY - 22 + earShift);
    ctx.lineTo(cx + 21, headY - 46 + earShift * 0.5);
    ctx.lineTo(cx + 9, headY - 24 + earShift);
    ctx.closePath();
    ctx.fill();

    // cheek shading
    ctx.fillStyle = FUR_SHADE;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.ellipse(cx, headY + 16, 30, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // eyes, symmetric, centered
    const eyeY = headY - 2;
    [-15, 15].forEach((ox) => {
      const ex = cx + ox + s.lookX;
      const ey = eyeY + s.lookY;
      if (s.blink) {
        ctx.strokeStyle = "#5c5470";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        if (s.happy) {
          // content, upturned "^" eyes while being petted
          ctx.moveTo(ex - 6, ey + 2);
          ctx.quadraticCurveTo(ex, ey - 5, ex + 6, ey + 2);
        } else {
          ctx.moveTo(ex - 6, ey);
          ctx.lineTo(ex + 6, ey);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = EYE;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 7, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        drawPupil(ctx, ex, ey, s, 8.5);
        ctx.fillStyle = "#eaf8ff";
        ctx.beginPath();
        ctx.arc(ex + 2, ey - 2.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // nose + simple cat-mouth curve
    ctx.fillStyle = NOSE;
    ctx.beginPath();
    ctx.moveTo(cx, headY + 10);
    ctx.lineTo(cx - 4, headY + 15);
    ctx.lineTo(cx + 4, headY + 15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(92, 84, 112, 0.6)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, headY + 15);
    ctx.quadraticCurveTo(cx - 6, headY + 21, cx - 11, headY + 17);
    ctx.moveTo(cx, headY + 15);
    ctx.quadraticCurveTo(cx + 6, headY + 21, cx + 11, headY + 17);
    ctx.stroke();

    // whiskers, both sides
    ctx.strokeStyle = "rgba(244, 236, 218, 0.8)";
    ctx.lineWidth = 1.2;
    [-1, 1].forEach((side) => {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + side * 20, headY + 12 + i * 5);
        ctx.lineTo(cx + side * 42, headY + 8 + i * 8);
        ctx.stroke();
      }
    });

    if (s.sleeping) {
      const bob = Math.sin(performance.now() / 480) * 3;
      ctx.fillStyle = "rgba(210, 220, 255, 0.8)";
      ctx.font = "700 16px 'Space Grotesk', sans-serif";
      ctx.fillText("z", cx + 34, headY - 34 + bob);
      ctx.font = "700 11px 'Space Grotesk', sans-serif";
      ctx.fillText("z", cx + 46, headY - 22 + bob * 0.7);
    }
  }

  // Side-profile cat, used for walk/crouch/jump, where a direction of
  // travel (s.dir, flipped via the outer ctx.scale in draw()) matters.
  // One leg, as a tapered stroke through its joints, ending in a paw.
  function drawLimb(ctx, pts, near, w0, w1) {
    const color = near ? FUR : FUR_SHADE;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let i = 1; i < pts.length; i++) {
      ctx.lineWidth = w0 + (w1 - w0) * (i / (pts.length - 1));
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
    const p = pts[pts.length - 1];
    fillPath(ctx, color, () => ctx.ellipse(p[0] + 2, p[1], 7, 4.5, 0, 0, Math.PI * 2));
  }

  // The four legs for this frame. A walk is a diagonal gait: the near back
  // and far front legs move together, then the other pair. A paw lifts while
  // it swings forward and stays planted while the body passes over it. Back
  // legs bend at the knee (forward) and the hock (backward), like a cat's.
  function sideLegs(s) {
    const raise = s.raise || 0;
    const amt = s.walkAmt || 0;
    const defs = [
      { x: 70, ph: Math.PI, near: false, back: true },
      { x: 142, ph: 0, near: false, back: false },
      { x: 80, ph: 0, near: true, back: true },
      { x: 152, ph: Math.PI, near: true, back: false },
    ];
    return defs.map((l) => {
      const a = (s.walkPhase || 0) + l.ph;
      const swing = Math.sin(a) * 15 * amt;
      const lift = Math.max(0, Math.cos(a)) * 7 * amt;
      const staticX = l.back ? 0 : l.near ? s.legFrontB : s.legFrontA;
      const staticY = l.back ? s.legBackY : s.legFrontDip;
      const pawX = l.x + swing + staticX * 0.6;
      const pawY = 160 + staticY - lift;
      if (l.back) {
        const hip = [l.x - 2 + swing * 0.15, 124 - raise + s.bodyDipY * 0.5];
        const knee = [hip[0] + 11, hip[1] + 15];
        const hock = [pawX - 6, pawY - 13];
        return { near: l.near, back: true, pts: [hip, knee, hock, [pawX, pawY]] };
      }
      const shoulder = [l.x + swing * 0.15, 126 - raise + s.bodyDipY];
      const elbow = [shoulder[0] - 2, shoulder[1] + 12];
      const wrist = [pawX - 1, pawY - 8];
      return { near: l.near, back: false, pts: [shoulder, elbow, wrist, [pawX, pawY]] };
    });
  }

  // Side view, used for walk/crouch/jump (s.dir flips it in draw()): a long,
  // smooth body with a gently curved back, a small head on a neck, slim legs
  // and a long tail.
  function drawSide(ctx, s) {
    // 15% larger, from the ground under its feet, so the slim walking cat
    // stands about as tall as the round sitting one and doesn't seem to
    // shrink when it gets up.
    ctx.save();
    ctx.translate(110, 160);
    ctx.scale(1.15, 1.15);
    ctx.translate(-110, -160);
    drawSideBody(ctx, s);
    ctx.restore();
  }

  function drawSideBody(ctx, s) {
    const r = s.raise || 0;
    const dip = s.bodyDipY || 0;
    const legs = sideLegs(s);
    const tw = s.earTwitch || 0;

    // tail, from the base of the spine
    ctx.save();
    ctx.translate(58, 108 - r);
    ctx.rotate((s.tailAngle * Math.PI) / 180);
    drawTail(ctx, 205, 100 + s.tailCurl, 10, 8, s.tailWave, s.time, 10);
    ctx.restore();

    // far legs, a shade darker, behind the body
    legs.filter((l) => !l.near).forEach((l) => drawLimb(ctx, l.pts, false, l.back ? 10 : 9, 7));

    // body: rump, a gently curved back rising to the shoulders, the neck,
    // the chest and a tucked-up belly, as one smooth outline
    fillPath(ctx, FUR, () => {
      ctx.moveTo(54, 106 - r);
      ctx.bezierCurveTo(70, 97 - r, 94, 99 - r + dip * 0.4, 114, 100 - r + dip * 0.6);
      ctx.bezierCurveTo(132, 101 - r + dip, 146, 97 - r + dip, 156, 92 - r + dip);
      ctx.bezierCurveTo(162, 89 - r + dip, 168, 88 - r + dip, 172, 90 - r + dip);
      ctx.lineTo(178, 110 - r + dip);
      ctx.bezierCurveTo(172, 118 - r + dip, 166, 126 - r + dip, 162, 132 - r + dip);
      ctx.bezierCurveTo(158, 139 - r + dip, 150, 142 - r + dip, 138, 141 - r + dip);
      ctx.bezierCurveTo(122, 141 - r + dip * 0.6, 104, 137 - r + dip * 0.4, 92, 138 - r);
      ctx.bezierCurveTo(80, 139 - r, 68, 142 - r, 60, 138 - r);
      ctx.bezierCurveTo(44, 132 - r, 42, 114 - r, 54, 106 - r);
      ctx.closePath();
    });
    // thigh and belly shading for shape
    // soft belly shading, for a rounded body rather than a flat cut-out
    shade(ctx, 0.35, () => {
      ctx.moveTo(84, 136 - r);
      ctx.bezierCurveTo(104, 140 - r + dip * 0.5, 130, 142 - r + dip, 150, 138 - r + dip);
      ctx.bezierCurveTo(130, 135 - r + dip, 106, 133 - r, 84, 136 - r);
      ctx.closePath();
    });

    // near legs, in front of the body
    legs.filter((l) => l.near).forEach((l) => drawLimb(ctx, l.pts, true, l.back ? 11 : 10, 7.5));

    // collar round the neck
    ctx.strokeStyle = COLLAR;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(160, 92 - r + dip);
    ctx.quadraticCurveTo(167, 104 - r + dip, 177, 104 - r + dip);
    ctx.stroke();
    fillPath(ctx, COLLAR, () => ctx.arc(173, 109 - r + dip, 3.4, 0, Math.PI * 2));

    // head, in profile: crown, forehead sloping to a short nose, chin, jaw
    const hx = 8;
    const hy = 14 + s.headBob - r + dip;
    const earShift = s.earFlat ? 6 : 0;
    // far ear, behind
    fillPath(ctx, FUR_SHADE, () => {
      ctx.moveTo(hx + 153, hy + 68 + earShift);
      ctx.lineTo(hx + 150 - 4 * tw, hy + 46 + earShift * 0.6 + 6 * tw);
      ctx.lineTo(hx + 162, hy + 61 + earShift);
      ctx.closePath();
    });
    fillPath(ctx, FUR, () => {
      ctx.moveTo(hx + 152, hy + 74);
      ctx.bezierCurveTo(hx + 154, hy + 61, hx + 169, hy + 56, hx + 180, hy + 61);
      ctx.bezierCurveTo(hx + 185, hy + 64, hx + 188, hy + 69, hx + 191, hy + 75);
      ctx.bezierCurveTo(hx + 193, hy + 78, hx + 192, hy + 82, hx + 189, hy + 83);
      ctx.bezierCurveTo(hx + 188, hy + 87, hx + 184, hy + 90, hx + 178, hy + 90);
      ctx.bezierCurveTo(hx + 170, hy + 92, hx + 160, hy + 90, hx + 155, hy + 85);
      ctx.bezierCurveTo(hx + 150, hy + 82, hx + 150, hy + 78, hx + 152, hy + 74);
      ctx.closePath();
    });
    // near ear, upright, set back on the crown
    fillPath(ctx, FUR, () => {
      ctx.moveTo(hx + 158, hy + 64 + earShift);
      ctx.lineTo(hx + 161, hy + 41 + earShift * 0.6);
      ctx.lineTo(hx + 172, hy + 59 + earShift);
      ctx.closePath();
    });
    fillPath(ctx, ACCENT, () => {
      ctx.moveTo(hx + 161, hy + 61 + earShift);
      ctx.lineTo(hx + 162, hy + 47 + earShift * 0.6);
      ctx.lineTo(hx + 168, hy + 59 + earShift);
      ctx.closePath();
    });
    shade(ctx, 0.3, () => ctx.ellipse(hx + 171, hy + 83, 12, 6, -0.1, 0, Math.PI * 2)); // cheek

    // eye: almond, looking ahead
    const ex = hx + 179;
    const ey = hy + 70;
    if (s.blink) {
      ctx.strokeStyle = "#5c5470";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - 4, ey + 1);
      ctx.quadraticCurveTo(ex, ey + (s.happy ? -3 : 2), ex + 4, ey);
      ctx.stroke();
    } else {
      fillPath(ctx, EYE, () => ctx.ellipse(ex, ey, 4, 4.6, -0.25, 0, Math.PI * 2));
      fillPath(ctx, "#1f2a3d", () => ctx.ellipse(ex + 1, ey, Math.max(0.8, s.pupil * 0.45), 3.8, -0.25, 0, Math.PI * 2));
      fillPath(ctx, "#eaf8ff", () => ctx.arc(ex + 1.8, ey - 1.8, 1, 0, Math.PI * 2));
    }

    // nose, mouth and whiskers
    fillPath(ctx, NOSE, () => {
      ctx.moveTo(hx + 190, hy + 75);
      ctx.lineTo(hx + 193, hy + 78);
      ctx.lineTo(hx + 189, hy + 79);
      ctx.closePath();
    });
    ctx.strokeStyle = "rgba(92, 84, 112, 0.6)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(hx + 189, hy + 83);
    ctx.quadraticCurveTo(hx + 186, hy + 86, hx + 181, hy + 85);
    ctx.stroke();
    ctx.strokeStyle = "rgba(244, 236, 218, 0.85)";
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(hx + 184, hy + 81 + i * 2);
      ctx.quadraticCurveTo(hx + 193, hy + 78 + i * 4, hx + 201, hy + 77 + i * 6);
      ctx.stroke();
    }

    if (s.sleeping) {
      const bob = Math.sin(performance.now() / 480) * 3;
      ctx.fillStyle = "rgba(210, 220, 255, 0.8)";
      ctx.font = "700 15px 'Space Grotesk', sans-serif";
      ctx.fillText("z", hx + 178, hy + 46 + bob);
    }
  }

  // Shared outer transform (direction flip, squash/stretch, tilt, lift)
  // around whichever posture is being drawn this frame. Mirroring a
  // symmetric front-facing drawing via s.dir is a no-op visually, so this
  // wrapper doesn't need its own front/side branch.
  function draw(ctx, s) {
    ctx.clearRect(0, 0, W + PAD * 2, H + PAD * 2);
    ctx.save();
    ctx.translate(PAD, PAD);
    ctx.translate(W / 2, H / 2 + s.lift);
    ctx.rotate((s.tilt * Math.PI) / 180);
    ctx.scale(s.dir * s.squashX, s.squashY);
    ctx.translate(-W / 2, -H / 2 - s.lift);
    if (s.front) drawFront(ctx, s);
    else drawSide(ctx, s);
    ctx.restore();
  }

  function init() {
    const worldEl = document.getElementById("world");
    if (!worldEl) return;

    const canvas = document.createElement("canvas");
    canvas.className = "cat";
    canvas.width = W + PAD * 2;
    canvas.height = H + PAD * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let platformEl = null;
    let dir = 1;
    let blink = false;
    let lookX = 0;
    let lookY = 0;
    let running = false; // a longer walk gets a quicker leg cycle, the RUN posture
    let pose = "idle"; // idle | sit | sleep | walk | crouch | jump | pet
    let localTimer = null;
    let blinkTimerId = null;
    let glanceTimerId = null;
    let cursorCooldownUntil = 0;
    let lastCursorCheck = 0;
    let hovered = false; // pointer is over the cat
    let earTwitch = 0; // 1 for a moment when an ear flicks
    let tailFlick = 0; // 1 for a moment when the tail tip flicks
    let wiggle = false; // the hip wiggle before a pounce
    const hint = document.createElement("span");
    hint.className = "cat-hint";
    hint.textContent = canLook ? "Click the cat to pet it" : "Tap the cat to pet it";
    hint.setAttribute("aria-hidden", "true");
    let hintSeen = false;
    try { hintSeen = localStorage.getItem("catPetted") === "1"; } catch {}
    function placeHint() {
      if (hintSeen || !hint.isConnected) return;
      const left = (parseFloat(canvas.style.left) || 0) + canvas.offsetWidth / 2;
      const top = parseFloat(canvas.style.top) || 0;
      // Above the cat, or under its paws when the nav leaves no room above.
      const below = top - 40 < navBottom();
      hint.style.transform = below
        ? `translate(${left}px, ${top + canvas.offsetHeight + 14}px) translate(-50%, 0)`
        : `translate(${left}px, ${top}px) translate(-50%, -100%)`;
    }
    let petTimer = null;
    let lastHeartAt = 0;

    const CROUCH_MS = 220;
    const WALK_NOTICE_RANGE = 240; // cursor this close to the cat → may walk toward it

    function clamp(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }

    // Walking pace: about 55px a second, matched to the stride below so the
    // paws step rather than skate. (It used to cover ~400px/s on a slow leg
    // cycle, which read as sliding and far too fast.)
    function walkDuration(dist) {
      return clamp(Math.abs(dist) / 0.055, 450, 4000);
    }

    function busy() {
      return (
        pose === "walk" || pose === "crouch" || pose === "jump" ||
        pose === "stretch" || pose === "groom" || pose === "pet"
      );
    }

    // Bottom edge of the fixed nav bar: a ledge high enough that the cat
    // standing on it would poke up behind the nav gets skipped, or its
    // head is cut off.
    function navBottom() {
      const nav = document.querySelector(".nav");
      return nav ? nav.getBoundingClientRect().bottom : 0;
    }
    function catHeight() {
      // Before the canvas is in the page, use the CSS size: clamp(64px, 9vw, 100px).
      return canvas.offsetHeight || clamp(window.innerWidth * 0.09, 64, 100);
    }
    function visiblePlatforms() {
      const shown = Array.from(worldEl.querySelectorAll(".platform")).filter((p) => p.offsetParent !== null);
      const limit = navBottom() + 4;
      const clear = shown.filter((p) => p.offsetTop - catHeight() * 0.72 >= limit);
      return clear.length ? clear : shown;
    }

    // Posture parameters that should ease toward their target rather than
    // snap the instant `pose` changes, everything a transition might
    // touch (tail, ears-via-earFlat is boolean so excluded, legs, body
    // dip/lift, squash/stretch, look direction, and, importantly, dir).
    // dir eases too rather than snapping: turning to face the other way
    // now passes through a thin sliver (scaleX toward 0) before mirroring
    // out the other side, like a real 2D flip, instead of instantly
    // mirroring the whole drawing on one frame while everything else was
    // still mid-ease, that combination was the actual "glitchy" snap.
    // Only genuine booleans/enums (front, blink, sleeping, grooming,
    // earFlat) pass straight through, since there's nothing to ease there.
    const SMOOTH_KEYS = [
      "dir", "lookX", "lookY", "squashX", "squashY", "tilt", "lift", "headBob",
      "tailAngle", "tailCurl", "legBackY", "legBackX", "legFrontA",
      "legFrontB", "legFrontDip", "bodyDipY", "pupil", "earTwitch",
      "raise", "walkAmt", "tailWave",
    ];
    const current = {};
    SMOOTH_KEYS.forEach((k) => (current[k] = 0));
    current.dir = 1;
    current.pupil = 1.8;
    let lastRenderTime = performance.now();
    let walkPhase = 0; // radians; advances only while walking

    // Pure: today's desired posture, given the current pose/time. render()
    // (below) is the only thing that reads this, it's what gets eased
    // toward, never drawn directly, so a pose switch never shows as a snap.
    function computeTarget(t) {
      const legWalk = pose === "walk";
      const legSpeed = running ? 15 : 9;
      return {
        dir,
        lookX,
        lookY,
        front: pose === "idle" || pose === "sit" || pose === "sleep" || pose === "groom" || pose === "pet",
        blink: blink || pose === "sleep" || pose === "pet",
        happy: pose === "pet",
        sleeping: pose === "sleep",
        grooming: pose === "groom",
        squashX: pose === "crouch" ? 1.04 : 1,
        // Breathing: a slow, slight rise and fall instead of a head bob.
        squashY:
          pose === "crouch" ? 0.93
          : pose === "idle" || pose === "sit" ? 1 + Math.sin(t * 1.4) * 0.012
          : pose === "sleep" ? 1 + Math.sin(t * 0.9) * 0.02
          : 1,
        // Slit pupils: wide when hunting (crouched or mid-jump) or watching
        // the cursor up close, narrow and relaxed otherwise.
        pupil: pose === "crouch" || pose === "jump" ? 4.8 : hovered ? 3.6 : 1.8,
        earTwitch,
        // A slight head-and-shoulders lean toward wherever it's looking.
        tilt:
          pose === "idle" || pose === "sit" ? lookX * 1.8
          // Stalking: nose and shoulders down, rear up, before the pounce.
          : pose === "crouch" ? dir * 7 + (wiggle ? Math.sin(t * 26) * 1.6 : 0)
          : 0,
        // A small vertical bob synced to the walk cycle (paws "contacting"
        // the ground twice per stride) on top of the sleep-only lift and a
        // slightly bigger, slower one while being pet (a content little
        // nuzzle rather than a walking bounce).
        lift: pose === "sleep" ? 6 : pose === "pet" ? Math.sin(t * 3) * 2.2 : 0,
        // Walking: body held up on straight legs, a small rise and fall twice
        // per stride (each pair of paws pushing off).
        raise: legWalk ? 3 + Math.sin(walkPhase * 2) * 1 : 0,
        walkAmt: legWalk ? 1 : 0,
        // How much the tail ripples: lazy at rest, a swish when you're on
        // it or petting it, a steady sway on a walk, barely asleep.
        tailWave:
          pose === "pet" ? 6
          : (pose === "idle" || pose === "sit") && hovered ? 7
          : pose === "idle" || pose === "sit" ? 3
          : pose === "walk" ? 4
          : pose === "crouch" ? (wiggle ? 5 : 2)
          : pose === "sleep" ? 1.2
          : 1.5,
        earFlat: pose === "crouch",
        headBob:
          pose === "idle" || pose === "sit"
            ? Math.sin(t * 1.3) * 0.4
            : pose === "sleep"
            ? Math.sin(t * 0.8) * 1
            : pose === "pet"
            ? Math.sin(t * 3) * 1.6
            : 0,
        tailAngle:
          pose === "walk"
            ? 6 + Math.sin(walkPhase) * (running ? 8 : 5)
            : pose === "jump"
            ? -18
            : pose === "crouch"
            ? -6 + (wiggle ? Math.sin(t * 26) * 10 : 0)
            : pose === "sit"
            ? 8 + (hovered ? Math.sin(t * 4) * 9 : 0) + tailFlick * 16
            : pose === "sleep"
            ? 20
            : pose === "stretch"
            ? -55
            : pose === "pet"
            ? 10 + Math.sin(t * 5) * 12
            : pose === "idle"
            ? (hovered ? Math.sin(t * 4) * 9 : Math.sin(t * 0.9) * 3) + tailFlick * 16
            : 0,
        tailCurl: pose === "sit" || pose === "sleep" || pose === "pet" ? 14 : 0,
        legBackY: pose === "jump" ? -18 : pose === "crouch" ? 6 : pose === "stretch" ? -20 : 0,
        // Both back legs swing opposite the near front paw during a walk,
        // a real alternating (diagonal-pair) gait rather than just the
        // front paws moving.
        legBackX: 0,
        legFrontA: pose === "jump"
          ? -10
          : pose === "crouch"
          ? 4
          : pose === "stretch"
          ? 30
          : 0,
        legFrontB: pose === "jump"
          ? -14
          : pose === "crouch"
          ? 4
          : pose === "stretch"
          ? 34
          : 0,
        // (the crouch tilt tips the front paws down and the back paws up;
        // these keep them on the ground)
        legFrontDip: pose === "stretch" ? 12 : pose === "crouch" ? -5 : 0,
        bodyDipY: pose === "stretch" ? 9 : 0,
      };
    }

    // The one place that actually draws. Every call, whether from a timer,
    // a pointer event, or the continuous loop below, eases `current`
    // toward computeTarget()'s posture using real elapsed time (delta-time,
    // not frame count), so calling it at an odd moment never shows as a
    // jump cut. render.override (jump's per-phase posture) still wins
    // outright where it's set, layered on after the ease.
    function render() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastRenderTime) / 1000);
      lastRenderTime = now;
      if (pose === "walk") walkPhase += dt * 13;
      const target = computeTarget(now / 1000);
      // Reduced motion never gets a follow-up frame to finish easing on
      // (the continuous loop below is never started), so it snaps outright
      // rather than freezing mid-ease.
      const factor = prefersReducedMotion ? 1 : 1 - Math.exp(-11 * dt);
      SMOOTH_KEYS.forEach((k) => {
        current[k] += (target[k] - current[k]) * factor;
      });
      current.front = target.front;
      current.blink = target.blink;
      current.happy = target.happy;
      current.walkPhase = walkPhase;
      current.time = now / 1000;
      current.sleeping = target.sleeping;
      current.grooming = target.grooming;
      current.earFlat = target.earFlat;
      draw(ctx, Object.assign({}, current, render.override || {}));
      placeHint();
    }
    render.override = null;

    // Keeps render() running at display refresh rate for as long as the
    // page allows animation at all, idle breathing/tail-sway are
    // themselves continuous waves, so there's no "settled" point to stop
    // at the way a one-off transition would have. Reduced motion never
    // starts this; every render() call it does make (state changes still
    // trigger a few) is a plain snap-to-target, one frame, no loop.
    function loop() {
      render();
      requestAnimationFrame(loop);
    }

    function placeOn(platform) {
      const w = canvas.offsetWidth || 90;
      const h = canvas.offsetHeight || 74;
      // Centered over the platform, but never pushed past the true
      // viewport edge, some ledges (the short stepping-stones) are
      // narrower than the cat itself, and centering alone would hang it
      // off-screen on those.
      const centered = platform.offsetLeft + platform.offsetWidth / 2 - w / 2;
      const left = clamp(centered, 4, window.innerWidth - w - 4);
      const top = platform.offsetTop - h + h * 0.28;
      canvas.style.left = `${left}px`;
      canvas.style.top = `${top}px`;
    }

    function spawnDust(x, y) {
      if (prefersReducedMotion) return;
      const count = 3;
      for (let i = 0; i < count; i++) {
        const d = document.createElement("span");
        d.className = "cat-dust";
        d.style.left = `${x + (Math.random() - 0.5) * 20}px`;
        d.style.top = `${y}px`;
        d.style.setProperty("--dx", `${(Math.random() - 0.5) * 30}px`);
        worldEl.appendChild(d);
        setTimeout(() => d.remove(), 500);
      }
    }

    function spawnHeart() {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastHeartAt < 320) return;
      lastHeartAt = now;
      const h = document.createElement("span");
      h.className = "cat-heart";
      h.textContent = "\u2665";
      const x = (parseFloat(canvas.style.left) || 0) + canvas.offsetWidth * (0.35 + Math.random() * 0.3);
      h.style.left = `${x}px`;
      h.style.top = `${(parseFloat(canvas.style.top) || 0) + canvas.offsetHeight * 0.1}px`;
      h.style.setProperty("--dx", `${(Math.random() - 0.5) * 24}px`);
      worldEl.appendChild(h);
      setTimeout(() => h.remove(), 1100);
    }

    function scheduleTwitch() {
      if (prefersReducedMotion) return;
      setTimeout(() => {
        if (pose === "idle" || pose === "sit" || pose === "sleep") {
          if (Math.random() < 0.55) {
            earTwitch = 1;
            setTimeout(() => (earTwitch = 0), 140);
          } else if (pose !== "sleep") {
            tailFlick = 1;
            setTimeout(() => (tailFlick = 0), 260);
          }
        }
        scheduleTwitch();
      }, 2500 + Math.random() * 4500);
    }

    // The slow blink, how cats say they're comfortable with you.
    function slowBlink() {
      if (prefersReducedMotion || busy() || blink) return;
      blink = true;
      render();
      setTimeout(() => { blink = false; render(); }, 650);
    }

    function scheduleBlink() {
      if (prefersReducedMotion) return;
      clearTimeout(blinkTimerId);
      blinkTimerId = setTimeout(() => {
        blink = true;
        if (pose !== "jump") render();
        setTimeout(() => {
          blink = false;
          if (pose !== "jump") render();
          scheduleBlink();
        }, 130);
      }, 2400 + Math.random() * 2800);
    }

    function scheduleGlance() {
      if (prefersReducedMotion || canLook) return; // desktop uses live cursor-look instead
      clearTimeout(glanceTimerId);
      glanceTimerId = setTimeout(() => {
        if (pose === "idle" || pose === "sit") {
          lookX = (Math.random() - 0.5) * 6;
          lookY = (Math.random() - 0.5) * 3;
          render();
          setTimeout(() => {
            lookX = 0;
            lookY = 0;
            render();
          }, 500);
        }
        scheduleGlance();
      }, 3500 + Math.random() * 4000);
    }

    // ---- walk to an explicit x (px, relative to worldEl), decelerating in ----
    function walkTo(targetLeft, duration, onDone) {
      const startLeft = parseFloat(canvas.style.left) || 0;
      if (Math.abs(targetLeft - startLeft) < 4) {
        onDone && onDone();
        return;
      }
      dir = targetLeft >= startLeft ? 1 : -1;
      running = false; // one steady walking gait; see walkDuration()
      pose = "walk";
      render();
      // The grass underfoot sways gently while it's actually being walked
      // on (see .platform.is-active in styles.css), cleared as soon as
      // the walk phase ends, whether that leads into a jump or just idle.
      if (platformEl) platformEl.classList.add("is-active");
      const start = performance.now();
      const walkId = (walkTo.id = (walkTo.id || 0) + 1);
      // Mostly an even pace, with a soft start and stop (a plain ease-out
      // set off at twice the average speed, a lurch), moved every frame.
      function step(now) {
        if (walkTo.id !== walkId) return; // a newer walk took over
        const t = Math.min(1, (now - start) / duration);
        const eased = 0.7 * t + 0.3 * (0.5 - Math.cos(Math.PI * t) / 2);
        canvas.style.left = `${startLeft + (targetLeft - startLeft) * eased}px`;
        if (t >= 1) {
          if (platformEl) platformEl.classList.remove("is-active");
          onDone && onDone();
          return;
        }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    // ---- the full, watchable jump sequence: walk to the platform's edge,
    // pause/crouch, spring into a real parabolic arc, land with a bounce.
    // Duration and arc height scale with the actual distance, so a short
    // hop reads as a hop and a rare cross-world jump reads as a bigger,
    // still-readable leap rather than a teleport. ----
    function goTo(target) {
      if (busy() || !target || !platformEl) return;
      const cur = platformEl;
      const catW = canvas.offsetWidth;
      const curLeft = parseFloat(canvas.style.left) || 0;
      const targetCenterLeft = target.offsetLeft + target.offsetWidth / 2 - catW / 2;
      const goingRight = targetCenterLeft >= curLeft;
      const margin = 8;
      const curLeftBound = cur.offsetLeft + margin;
      const curRightBound = Math.max(curLeftBound, cur.offsetLeft + cur.offsetWidth - catW - margin);
      let edgeLeft = goingRight ? Math.min(curRightBound, targetCenterLeft) : Math.max(curLeftBound, targetCenterLeft);
      edgeLeft = clamp(edgeLeft, curLeftBound, curRightBound);
      const walkDist = Math.abs(edgeLeft - curLeft);

      function ready() {
        // "Look toward destination" is folded into the crouch hold itself
        // (eyes already committed to the jump direction from the moment
        // it starts, held the whole time) rather than a separate beat,
        // idle/sit/groom are drawn front-facing while crouch/jump use the
        // side rig, so inserting a standalone look pose here would mean
        // an extra front→side flip on top of the one crouch already is.
        dir = goingRight ? 1 : -1;
        lookX = dir * 4;
        lookY = -1;
        pose = "crouch";
        render();
        // A quick hip wiggle while crouched, then the pounce.
        wiggle = !prefersReducedMotion;
        setTimeout(() => {
          wiggle = false;
          launchJump(edgeLeft, target, targetCenterLeft, dir);
        }, CROUCH_MS + 140 + (wiggle ? 420 : 0));
      }

      if (walkDist > 4) {
        walkTo(edgeLeft, walkDuration(walkDist), ready);
      } else {
        ready();
      }
    }

    function launchJump(fromLeft, target, toLeft, jumpDir) {
      pose = "jump";
      dir = jumpDir;
      platformEl = target;
      const fromTop = parseFloat(canvas.style.top) || 0;
      const h = canvas.offsetHeight || 74;
      const toTop = target.offsetTop - h + h * 0.28;
      const dist = Math.hypot(toLeft - fromLeft, toTop - fromTop);
      const duration = clamp(450 + dist * 0.6, 750, 1400);
      const arc = clamp(40 + dist * 0.09, 46, 130);
      const start = performance.now();

      // Five readable phases rather than one continuous formula, matches
      // a real jump's own beats: compressed takeoff, extending ascent, a
      // stretched-out peak with legs tucked, front paws reaching forward
      // as it descends, then gathering for landing. Each phase interpolates
      // its own start/end values (lerp helper below) so there's no seam
      // between them.
      function lerp(a, b, k) {
        return a + (b - a) * k;
      }

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const x = fromLeft + (toLeft - fromLeft) * t;
        const y = fromTop + (toTop - fromTop) * t - Math.sin(t * Math.PI) * arc;
        canvas.style.left = `${x}px`;
        canvas.style.top = `${y}px`;

        let squashX, squashY, legBackY, legFrontA, legFrontB, tailAngle;
        if (t < 0.12) {
          // takeoff, compressed, hind legs still pushing off the ground
          const k = t / 0.12;
          squashX = lerp(1.16, 1.06, k);
          squashY = lerp(0.8, 0.9, k);
          legBackY = lerp(4, -10, k);
          legFrontA = lerp(-2, -8, k);
          legFrontB = lerp(-4, -10, k);
          tailAngle = jumpDir * lerp(-4, -16, k);
        } else if (t < 0.42) {
          // ascending, body extending, legs tucking up underneath
          const k = (t - 0.12) / 0.3;
          squashX = lerp(1.06, 0.97, k);
          squashY = lerp(0.9, 1.04, k);
          legBackY = lerp(-10, -20, k);
          legFrontA = lerp(-8, -15, k);
          legFrontB = lerp(-10, -17, k);
          tailAngle = jumpDir * lerp(-16, -24, k);
        } else if (t < 0.55) {
          // peak, stretched and light, everything tucked
          squashX = 0.97;
          squashY = 1.05;
          legBackY = -20;
          legFrontA = -15;
          legFrontB = -17;
          tailAngle = jumpDir * -25;
        } else if (t < 0.88) {
          // descending, front paws reach forward to meet the ground
          const k = (t - 0.55) / 0.33;
          squashX = lerp(0.97, 1.05, k);
          squashY = lerp(1.05, 0.9, k);
          legBackY = lerp(-20, -6, k);
          legFrontA = lerp(-15, 10, k);
          legFrontB = lerp(-17, 12, k);
          tailAngle = jumpDir * lerp(-25, -12, k);
        } else {
          // final approach, gathering for contact
          const k = (t - 0.88) / 0.12;
          squashX = lerp(1.05, 1.1, k);
          squashY = lerp(0.9, 0.85, k);
          legBackY = lerp(-6, 2, k);
          legFrontA = lerp(10, 6, k);
          legFrontB = lerp(12, 6, k);
          tailAngle = jumpDir * lerp(-12, -8, k);
        }

        render.override = {
          tilt: jumpDir * (6 + Math.sin(t * Math.PI) * 9),
          squashX,
          squashY,
          legBackY,
          legFrontA,
          legFrontB,
          tailAngle,
          earFlat: t < 0.5,
        };
        // No render() call here, the continuous loop (started once in
        // start()) is already running every frame and will pick up this
        // override on its own very next tick. Calling render() from both
        // this rAF chain and that one was drawing the same frame twice
        // with two independently-computed delta-times, which is the kind
        // of redundant double-update that reads as a subtle stutter.
        if (t < 1) {
          requestAnimationFrame(tick);
        } else {
          land(x, y, h, target);
        }
      }
      requestAnimationFrame(tick);
    }

    function land(x, y, h, target) {
      // Two beats, not one static squash: front paws contact and compress
      // hard, hind legs follow a moment later as it settles, then release
      // into a small recovery bounce before returning to idle/sit.
      render.override = { squashX: 1.2, squashY: 0.76, tilt: 0, legFrontA: 6, legFrontB: 6, legBackY: 4, tailAngle: dir * -4 };
      render();
      spawnDust(x + canvas.offsetWidth / 2, y + h);
      target.classList.remove("is-landed");
      void target.offsetWidth;
      target.classList.add("is-landed");
      setTimeout(() => target.classList.remove("is-landed"), 420);
      setTimeout(() => {
        render.override = { squashX: 0.95, squashY: 1.04, legBackY: -3, tailAngle: dir * 3 };
        render();
      }, 110);
      setTimeout(() => {
        render.override = null;
        const r = Math.random();
        pose = r < 0.12 ? "sleep" : r < 0.45 ? "sit" : "idle";
        render();
        scheduleLocal();
      }, 260);
    }

    // Weighted toward nearby platforms so the cat mostly hops locally, but
    // an occasional farther/cross-side jump can still be picked, never
    // forced, never impossible.
    function pickWeighted(candidates, fromLeft) {
      const weights = candidates.map((p) => 1 / (Math.abs(p.offsetLeft + p.offsetWidth / 2 - fromLeft) + 60));
      const total = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * total;
      for (let i = 0; i < candidates.length; i++) {
        r -= weights[i];
        if (r <= 0) return candidates[i];
      }
      return candidates[candidates.length - 1];
    }

    // The farthest candidate, deliberately picked on a regular schedule
    // (see the callers below) so a full left↔right crossing is something
    // that actually happens, not just a rare long tail of pickWeighted.
    function pickFarthest(candidates, fromLeft) {
      let best = candidates[0];
      let bestD = -1;
      candidates.forEach((p) => {
        const d = Math.abs(p.offsetLeft + p.offsetWidth / 2 - fromLeft);
        if (d > bestD) {
          bestD = d;
          best = p;
        }
      });
      return best;
    }

    // Remembers the last few landed-on platforms so picks are steered away
    // from them, over a handful of jumps the cat actually visits every
    // ledge in the world instead of a random weighting quietly favoring
    // the same two or three forever.
    let recentlyVisited = [];
    function pickJumpTarget(candidates, fromLeft) {
      let pool = candidates.filter((p) => !recentlyVisited.includes(p));
      if (!pool.length) pool = candidates;
      const target = Math.random() < 0.4 ? pickFarthest(pool, fromLeft) : pickWeighted(pool, fromLeft);
      recentlyVisited.push(target);
      if (recentlyVisited.length > 4) recentlyVisited.shift();
      return target;
    }

    // ---- while the page is still: potter around on the CURRENT platform
    // only (a short walk, a sit, a doze), never a cross-platform jump.
    // Jumping is scroll's job (see tryScrollJump below), so the cat is
    // never fully static, but doesn't wander off on its own between
    // scrolls either. ----
    function localActivity() {
      // Stays put (no wandering off or jumping away) while the cursor rests on it.
      if (busy() || document.hidden || hovered) {
        scheduleLocal();
        return;
      }
      const r = Math.random();
      if (r < 0.12) {
        // jump to another ledge on its own, not just when the page scrolls
        const others = visiblePlatforms().filter((p) => p !== platformEl);
        if (others.length) {
          const curLeft = parseFloat(canvas.style.left) || 0;
          goTo(pickJumpTarget(others, curLeft));
          return;
        }
        pose = "idle";
        render();
        scheduleLocal();
      } else if (r < 0.5 && platformEl) {
        const catW = canvas.offsetWidth;
        const margin = 8;
        const minL = platformEl.offsetLeft + margin;
        const maxL = Math.max(minL, platformEl.offsetLeft + platformEl.offsetWidth - catW - margin);
        const target = minL + Math.random() * (maxL - minL);
        walkTo(target, walkDuration(target - (parseFloat(canvas.style.left) || 0)), () => {
          pose = Math.random() < 0.3 ? "sit" : "idle";
          render();
          scheduleLocal();
        });
      } else if (r < 0.68) {
        pose = "sit";
        render();
        scheduleLocal();
      } else if (r < 0.78) {
        pose = "sleep";
        render();
        scheduleLocal();
      } else if (r < 0.88) {
        // a stretch, held briefly, then back to idle
        pose = "stretch";
        render();
        setTimeout(() => {
          pose = "idle";
          render();
          scheduleLocal();
        }, 750);
      } else if (r < 0.96) {
        // a quick grooming pause
        pose = "groom";
        render();
        setTimeout(() => {
          pose = "idle";
          render();
          scheduleLocal();
        }, 1100);
      } else {
        pose = "idle";
        render();
        scheduleLocal();
      }
    }

    function scheduleLocal() {
      clearTimeout(localTimer);
      const min = isCompact ? 5000 : 4500;
      const max = isCompact ? 10000 : 9000;
      localTimer = setTimeout(localActivity, min + Math.random() * (max - min));
    }

    // ---- scrolling is the jump trigger: rate-limited (so one continuous
    // scroll gesture doesn't fire a dozen jumps), but not probabilistic,
    // the first scroll after the cooldown clears always jumps. ----
    let lastScrollJump = 0;
    function tryScrollJump() {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (busy() || now - lastScrollJump < 4000) return;
      const others = visiblePlatforms().filter((p) => p !== platformEl);
      if (!others.length) return;
      lastScrollJump = now;
      const curLeft = parseFloat(canvas.style.left) || 0;
      goTo(pickJumpTarget(others, curLeft));
    }

    // Placed once at startup, the world is one persistent layer now, not
    // remounted per section, so there is nothing to re-enter on scroll.
    function start() {
      const platforms = visiblePlatforms();
      if (!platforms.length) return;
      platformEl = platforms[Math.floor(Math.random() * platforms.length)];
      worldEl.appendChild(canvas);
      placeOn(platformEl);
      canvas.style.opacity = "1";
      if (!hintSeen) {
        worldEl.appendChild(hint);
        placeHint();
        setTimeout(() => hint.classList.add("is-shown"), 1800);
      }
      if (prefersReducedMotion) {
        render();
        return;
      }
      lastRenderTime = performance.now();
      loop();
      scheduleLocal();
      window.addEventListener("scroll", tryScrollJump, { passive: true });
    }

    // Click to pet, a deliberate, content reaction (eyes close, tail
    // curls and gives a happy little wag) rather than the old startled
    // bounce-on-any-approach. Only a real click triggers it now; getting
    // near no longer does anything by itself beyond the look below.
    // Stroking (moving the cursor back and forth over it) pets it too, and
    // petting again while it's already content just keeps it going.
    let lastPetAt = 0;
    function pet() {
      if (prefersReducedMotion || (busy() && pose !== "pet")) return;
      const now = Date.now();
      const first = pose !== "pet";
      if (first && now - lastPetAt < 500) return; // a rapid double-click is one pet, not two
      lastPetAt = now;
      if (first) {
        canvas.classList.remove("is-poked");
        void canvas.offsetWidth;
        canvas.classList.add("is-poked");
        setTimeout(() => canvas.classList.remove("is-poked"), 320);
      }
      pose = "pet";
      spawnHeart();
      if (!hintSeen) {
        hintSeen = true;
        hint.classList.remove("is-shown");
        setTimeout(() => hint.remove(), 400);
        try { localStorage.setItem("catPetted", "1"); } catch {}
      }
      render();
      clearTimeout(petTimer);
      petTimer = setTimeout(() => {
        pose = "idle";
        render();
        scheduleLocal();
      }, 1100);
    }
    // The cat's layer sits behind the page (z-index -1), so full-width
    // sections above it receive the pointer, not the canvas. Hit-test by
    // position instead: inside the cat's box, and not on a link, button or
    // form field that happens to overlap it.
    const INTERACTIVE = "a, button, input, textarea, select, label, [role='button'], .project, .chat";
    function isOverCat(e) {
      if (!canvas.isConnected || canvas.style.opacity !== "1") return false;
      const r = canvas.getBoundingClientRect();
      const inBox = e.clientX >= r.left + r.width * 0.15 && e.clientX <= r.right - r.width * 0.15 &&
        e.clientY >= r.top + r.height * 0.1 && e.clientY <= r.bottom - r.height * 0.05;
      return inBox && !(e.target instanceof Element && e.target.closest(INTERACTIVE));
    }
    window.addEventListener("pointerdown", (e) => { if (isOverCat(e)) pet(); }, { passive: true });

    // ---- cursor awareness (mouse/trackpad only) ----
    // LOOK: the eyes follow the cursor, more strongly the farther away it is
    //   (so it doesn't go cross-eyed when you're right on top of it), with a
    //   slight lean; they drift back to centre when the cursor stops or leaves.
    // HOVER: the tail swishes, and the site cursor shows "Pet".
    // STROKE: moving back and forth over the cat pets it.
    // WAKE: moving around near a sleeping cat wakes it up.
    // VISIT: now and then, if the cursor lingers near its ledge, it walks
    //   over and stops beside it, never a continuous chase.
    if (canLook && !prefersReducedMotion) {
      let gazeReset = null;
      let stroke = 0;
      let strokeAt = 0;
      let nearSleep = 0;

      function lookAtCentre() {
        lookX = 0;
        lookY = 0;
        render();
      }

      function setHovered(on) {
        if (on === hovered) return;
        hovered = on;
        if (!on) stroke = 0;
        if (on) setTimeout(() => { if (hovered) slowBlink(); }, 900);
        // Lets the site cursor (script.js) switch to its "Pet" cue.
        document.documentElement.classList.toggle("is-over-cat", on);
        window.dispatchEvent(new Event("cathover"));
      }
      document.addEventListener("mouseleave", () => { setHovered(false); lookAtCentre(); pendingLedge = null; });

      // LEDGE: rest the cursor on another ledge and the cat jumps over to it.
      let pendingLedge = null;
      let ledgeTimer = null;
      let lastX = 0; // latest cursor x, for walking to it on the cat's own ledge
      function ledgeUnder(e) {
        if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return null;
        // The ledge strip plus the space above it where the cat would stand.
        const standH = canvas.getBoundingClientRect().height || catHeight();
        return visiblePlatforms().find((p) => {
          const b = p.getBoundingClientRect();
          return e.clientX >= b.left - 6 && e.clientX <= b.right + 6 && e.clientY >= b.top - standH && e.clientY <= b.bottom + 6;
        }) || null;
      }
      function jumpWhenReady(ledge) {
        clearTimeout(ledgeTimer);
        ledgeTimer = setTimeout(() => {
          if (pendingLedge !== ledge) return;
          if (busy()) { jumpWhenReady(ledge); return; } // finish the current move first
          pendingLedge = null;
          if (ledge !== platformEl) {
            goTo(ledge);
            return;
          }
          // Its own ledge: walk over beside the cursor.
          const catW = canvas.offsetWidth;
          const worldRect = worldEl.getBoundingClientRect();
          const here = parseFloat(canvas.style.left) || 0;
          const side = lastX - worldRect.left > here + catW / 2 ? -1 : 1;
          const targetLeft = clamp(
            lastX - worldRect.left - catW / 2 + side * catW * 0.6,
            ledge.offsetLeft + 8,
            Math.max(ledge.offsetLeft + 8, ledge.offsetLeft + ledge.offsetWidth - catW - 8)
          );
          if (Math.abs(targetLeft - here) < catW * 0.3) return;
          walkTo(targetLeft, walkDuration(targetLeft - here), () => {
            pose = "sit";
            render();
            scheduleLocal();
          });
        }, 280);
      }

      window.addEventListener(
        "pointermove",
        (e) => {
          if (!platformEl) return;
          const r = canvas.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const dist = Math.hypot(dx, dy) || 1;

          setHovered(isOverCat(e));

          lastX = e.clientX;
          const ledge = hovered ? null : ledgeUnder(e);
          if (ledge !== pendingLedge) {
            pendingLedge = ledge;
            if (ledge) jumpWhenReady(ledge);
            else clearTimeout(ledgeTimer);
          }
          if (hovered) {
            const t = performance.now();
            if (t - strokeAt > 600) stroke = 0;
            strokeAt = t;
            stroke += Math.abs(e.movementX) + Math.abs(e.movementY);
            if (stroke > 160) {
              stroke = 0;
              pet();
            }
          }

          if (!busy()) {
            // Cats turn the head and keep the eyes fairly centred: a small
            // eye shift (plus the head tilt below), and only for a cursor
            // that's reasonably close; otherwise it looks back at you.
            const reach = dist < 520 ? 1 - Math.exp(-dist / 160) : 0;
            lookX = clamp((dx / dist) * 3 * reach, -2.5, 2.5);
            lookY = clamp((dy / dist) * 2 * reach, -1.6, 1.6);
            render();
            clearTimeout(gazeReset);
            gazeReset = setTimeout(lookAtCentre, 2500);
          }

          // A sleeping cat wakes if you keep moving around close to it.
          if (pose === "sleep") {
            nearSleep = dist < 150 ? nearSleep + Math.abs(e.movementX) + Math.abs(e.movementY) : 0;
            if (nearSleep > 260) {
              nearSleep = 0;
              pose = "sit";
              blink = true;
              render();
              setTimeout(() => { blink = false; render(); }, 160);
              scheduleLocal();
            }
            return;
          }

          const now = performance.now();
          if (now - lastCursorCheck < 280) return;
          lastCursorCheck = now;
          if (busy() || hovered || now < cursorCooldownUntil) return;
          if (pose !== "idle" && pose !== "sit") return;
          // Only for a cursor roughly level with its ledge, close but not on it.
          if (Math.abs(dy) > 140 || Math.abs(dx) > WALK_NOTICE_RANGE || Math.abs(dx) < r.width * 0.7) return;
          if (Math.random() > 0.35) return;

          const worldRect = worldEl.getBoundingClientRect();
          const catW = canvas.offsetWidth;
          const margin = 10;
          // Stop beside the cursor, on the side it came from.
          const side = dx > 0 ? -1 : 1;
          const targetLeft = clamp(
            e.clientX - worldRect.left - catW / 2 + side * catW * 0.6,
            platformEl.offsetLeft + margin,
            platformEl.offsetLeft + platformEl.offsetWidth - catW - margin
          );
          cursorCooldownUntil = now + 4000 + Math.random() * 3000;
          walkTo(targetLeft, walkDuration(targetLeft - (parseFloat(canvas.style.left) || 0)), () => {
            pose = "sit";
            render();
            scheduleLocal();
          });
        },
        { passive: true }
      );
    }

    window.addEventListener(
      "resize",
      () => {
        if (platformEl && !busy()) placeOn(platformEl);
      },
      { passive: true }
    );

    scheduleBlink();
    scheduleGlance();
    scheduleTwitch();
    start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
