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

  // The tail as a chain of short segments from the base (at the current
  // origin). Each segment turns a little (turnDeg over the whole tail) plus
  // a wave that travels from base to tip and grows toward the tip, so it
  // ripples like a real tail rather than swinging as one stiff piece. It
  // tapers, with the lavender tip on the last quarter.
  // tipCurl (degrees) bends only the last third, so the tip can lift and
  // hook over on its own while the rest of the tail lies still.
  // lag (degrees) bends the tail more and more toward the tip, so when the
  // body moves the tip trails behind it like a real tail's weight.
  function drawTail(ctx, startDeg, turnDeg, n, segLen, wave, time, width = 15, speed = 2.1, tipCurl = 0, lag = 0) {
    let x = 0;
    let y = 0;
    let a = (startDeg * Math.PI) / 180;
    const pts = [[0, 0]];
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      a += ((turnDeg / n) * Math.PI) / 180 + (Math.sin(time * speed - i * 0.6) * wave * k * Math.PI) / 180;
      if (k > 0.66) a += (tipCurl / (n / 3) * Math.PI) / 180;
      a += ((lag * 2 * k) / n * Math.PI) / 180;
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

  // The cat's head, shared by both views so it is always the same cat.
  // turn 0 faces you; turn 1 is a three-quarter view toward +x (the way it
  // walks), with the face slid forward and the far eye and ear narrower.
  function drawHead(ctx, cx, headY, s, turn) {
    if (turn < 0) {
      // turned the other way: the same drawing, mirrored about the head
      ctx.save();
      ctx.translate(cx * 2, 0);
      ctx.scale(-1, 1);
      drawHead(ctx, cx, headY, Object.assign({}, s, { lookX: -s.lookX }), -turn);
      ctx.restore();
      return;
    }
    turn = Math.min(1, turn);
    fillPath(ctx, FUR, () => ctx.ellipse(cx, headY, 40, 36, 0, 0, Math.PI * 2));

    // ears, upright; while turned, both slide forward and the far one narrows
    const earShift = s.earFlat ? 4 : 0;
    const tw = s.earTwitch || 0;
    const fx = cx + 9 * turn; // far (left) ear
    const nx = cx + 4 * turn; // near (right) ear
    const farW = 1 - 0.3 * turn;
    fillPath(ctx, FUR, () => {
      ctx.moveTo(fx - 34 * farW, headY - 16 + earShift);
      ctx.lineTo(fx - 24 * farW - 7 * tw, headY - 58 + earShift * 0.5 + 9 * tw);
      ctx.lineTo(fx - 2, headY - 20 + earShift);
      ctx.closePath();
    });
    fillPath(ctx, FUR, () => {
      ctx.moveTo(nx + 34, headY - 16 + earShift);
      ctx.lineTo(nx + 24, headY - 58 + earShift * 0.5);
      ctx.lineTo(nx + 2, headY - 20 + earShift);
      ctx.closePath();
    });
    fillPath(ctx, ACCENT, () => {
      ctx.moveTo(fx - 27 * farW, headY - 22 + earShift);
      ctx.lineTo(fx - 21 * farW - 6 * tw, headY - 46 + earShift * 0.5 + 8 * tw);
      ctx.lineTo(fx - 9, headY - 24 + earShift);
      ctx.closePath();
    });
    fillPath(ctx, ACCENT, () => {
      ctx.moveTo(nx + 27, headY - 22 + earShift);
      ctx.lineTo(nx + 21, headY - 46 + earShift * 0.5);
      ctx.lineTo(nx + 9, headY - 24 + earShift);
      ctx.closePath();
    });

    // cheek shading
    shade(ctx, 0.35, () => ctx.ellipse(cx + 10 * turn, headY + 16, 30 - 4 * turn, 14, 0, 0, Math.PI * 2));

    // eyes
    const eyeY = headY - 2;
    [
      { ox: -15 + 11 * turn, w: 7 * (1 - 0.3 * turn) },
      { ox: 15 + 11 * turn, w: 7 },
    ].forEach(({ ox, w }) => {
      const ex = cx + ox + s.lookX;
      const ey = eyeY + s.lookY;
      if (s.blink) {
        ctx.strokeStyle = "#5c5470";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        if (s.happy) {
          // content, upturned "^" eyes while being petted
          ctx.moveTo(ex - w + 1, ey + 2);
          ctx.quadraticCurveTo(ex, ey - 5, ex + w - 1, ey + 2);
        } else {
          ctx.moveTo(ex - w + 1, ey);
          ctx.lineTo(ex + w - 1, ey);
        }
        ctx.stroke();
      } else {
        fillPath(ctx, EYE, () => ctx.ellipse(ex, ey, w, 8.5, 0, 0, Math.PI * 2));
        fillPath(ctx, "#1f2a3d", () =>
          ctx.ellipse(ex + s.lookX * 0.2 + 1.5 * turn, ey + s.lookY * 0.2, Math.min(s.pupil, w - 1), 7, 0, 0, Math.PI * 2)
        );
        fillPath(ctx, "#eaf8ff", () => ctx.arc(ex + 2, ey - 2.5, 2, 0, Math.PI * 2));
      }
    });

    // nose + simple cat-mouth curve
    const mx = cx + 13 * turn;
    fillPath(ctx, NOSE, () => {
      ctx.moveTo(mx, headY + 10);
      ctx.lineTo(mx - 4, headY + 15);
      ctx.lineTo(mx + 4, headY + 15);
      ctx.closePath();
    });
    ctx.strokeStyle = "rgba(92, 84, 112, 0.6)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(mx, headY + 15);
    ctx.quadraticCurveTo(mx - 6, headY + 21, mx - 11 + 3 * turn, headY + 17);
    ctx.moveTo(mx, headY + 15);
    ctx.quadraticCurveTo(mx + 6, headY + 21, mx + 11, headY + 17);
    ctx.stroke();

    if (s.tongue > 0.05) {
      fillPath(ctx, "#e993b4", () => ctx.ellipse(mx + 1, headY + 19 + 4 * s.tongue, 4, 2 + 5 * s.tongue, 0, 0, Math.PI * 2));
    }

    // whiskers, both sides (the far ones shorter while turned)
    ctx.strokeStyle = "rgba(244, 236, 218, 0.8)";
    ctx.lineWidth = 1.2;
    [-1, 1].forEach((side) => {
      const len = side < 0 ? 22 - 10 * turn : 22 + 4 * turn;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(mx + side * 20, headY + 12 + i * 5);
        ctx.lineTo(mx + side * (20 + len), headY + 8 + i * 8);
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

  // The welcome screen poses the same mascot on its back.
  window.portfolioCatArt = Object.freeze({ drawHead, FUR, FUR_SHADE, ACCENT, COLLAR });

  // Sitting cat, facing you: the original round, big-eyed sitting cat.
  function drawFront(ctx, s, turn) {
    const cx = 110;

    // tail, lying out along the ground from behind the haunch; only the
    // tip lifts and curls now and then
    ctx.save();
    ctx.translate(136, 150);
    ctx.rotate(((s.tailAngle * 0.5 + s.tailSwing * 0.15) * Math.PI) / 180);
    drawTail(ctx, 48, -58, 13, 7.5, s.tailWave, s.tailTime, 15, 1.7, s.tipCurl, -s.tailSwing * 0.5);
    ctx.restore();

    // body, haunches + chest/shoulders as two stacked ellipses
    fillPath(ctx, FUR, () => ctx.ellipse(cx, 128, 50, 40, 0, 0, Math.PI * 2));
    fillPath(ctx, FUR, () => ctx.ellipse(cx, 94, 36, 34, 0, 0, Math.PI * 2));
    shade(ctx, 0.5, () => ctx.ellipse(cx, 150, 38, 16, 0, 0, Math.PI * 2));

    // front paws, together (the right one is drawn separately while it's
    // up for grooming)
    const headY = 56 + s.headBob;
    const groom = s.grooming ? groomPaw(cx, headY, s.groomT) : null;
    const pawPos = (ox) => ({ x: cx + ox, y: 166, rot: 0 });
    const paws = groom ? [-15] : [-15, 15];
    paws.forEach((ox) => {
      const p = pawPos(ox);
      fillPath(ctx, FUR, () => ctx.ellipse(p.x, p.y, 13, 15, p.rot, 0, Math.PI * 2));
    });
    ctx.globalAlpha = 0.5;
    paws.forEach((ox) => {
      const p = pawPos(ox);
      fillPath(ctx, ACCENT, () => ctx.ellipse(p.x, p.y + (p.rot ? 6 : 8), 8, 5, p.rot, 0, Math.PI * 2));
    });
    ctx.globalAlpha = 1;

    // collar
    ctx.strokeStyle = COLLAR;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, 90, 26, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    fillPath(ctx, COLLAR, () => ctx.arc(cx, 114, 5, 0, Math.PI * 2));

    // head, which can bow (headTilt) and turn to look around (headLook)
    ctx.save();
    ctx.translate(cx, headY + 30);
    ctx.rotate(((s.headTilt || 0) * Math.PI) / 180);
    ctx.translate(-cx, -headY - 30);
    // the tongue darts out in time with the paw while licking
    const ph = groom ? groomPhase(s.groomT) : null;
    const tongue = ph && ph.name === "lick" ? Math.max(0, Math.sin(ph.k * Math.PI * 6 + 1.2)) : 0;
    drawHead(ctx, cx, headY, Object.assign({}, s, { tongue }), turn + (s.headLook || 0));
    ctx.restore();

    // the grooming paw, in front of the face
    if (groom) {
      // The same right front leg, lifting: it starts exactly as the resting
      // paw, then rises from where the leg leaves the body, bending at the
      // elbow, to the mouth and face, and comes back down to the same spot.
      const lift = Math.max(0, Math.min(1, (166 - groom.y) / 90));
      const base = [cx + 15, 150];
      const elbow = [
        (base[0] + groom.x) / 2 + 9 * lift,
        (base[1] + groom.y) / 2 + 4 * lift,
      ];
      const pw = 13 - 3 * lift;
      const ph = 15 - 4 * lift;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      [["#ddd5e6", 18, 1.5, lift], [FUR, 15, 0, 1]].forEach(([c, w, grow, alpha]) => {
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(base[0], base[1]);
        ctx.quadraticCurveTo(elbow[0], elbow[1], groom.x, groom.y);
        ctx.stroke();
        fillPath(ctx, c, () => ctx.ellipse(groom.x, groom.y, pw + grow, ph + grow, -0.3 * lift, 0, Math.PI * 2));
      });
      ctx.globalAlpha = 0.5;
      fillPath(ctx, ACCENT, () =>
        ctx.ellipse(groom.x - 3 * lift, groom.y + 8 * (1 - lift) - lift, 8 - 2.5 * lift, 5 - 1.5 * lift, -0.9 * lift, 0, Math.PI * 2)
      );
      ctx.globalAlpha = 1;
    }
  }

  // Grooming, as a cat does it: lift a paw to the mouth, lick it a few
  // times, wipe it up over the cheek and ear twice, put it back down.
  const GROOM_S = 3.8;
  function groomPhase(g) {
    if (g < 0.6) return { name: "up", k: g / 0.6 };
    if (g < 2.0) return { name: "lick", k: (g - 0.6) / 1.4 };
    if (g < 3.2) return { name: "wipe", k: (g - 2.0) / 1.2 };
    return { name: "down", k: Math.min(1, (g - 3.2) / 0.6) };
  }
  function groomPaw(cx, headY, g) {
    const ease = (k) => 0.5 - Math.cos(Math.PI * k) / 2;
    const rest = { x: cx + 15, y: 166 };
    const mouth = { x: cx + 16, y: headY + 38 };
    const ph = groomPhase(g);
    const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
    if (ph.name === "up") return mix(rest, mouth, ease(ph.k));
    if (ph.name === "lick") return { x: mouth.x, y: mouth.y + Math.sin(ph.k * Math.PI * 6) * 3 };
    if (ph.name === "wipe") {
      const w = Math.sin(((ph.k * 2) % 1) * Math.PI); // two strokes up and back
      // brushes up the side of the face, over the cheek, not across the eye
      return { x: mouth.x + 20 * w, y: mouth.y - 22 * w };
    }
    return mix(mouth, rest, ease(ph.k));
  }

  // Standing cat, walking toward +x (s.dir flips it in draw()): the same
  // cat as the sitting one, round head, big eyes, collar and all, on a
  // plump body with short legs. Used for walking, crouching, the leap and
  // the stretch.
  const GROUND = 175; // paw centres when standing
  // How far the body stands above its resting height (legs stay short).
  const LEG_UP = 0;
  function sideLegs(s) {
    const r = (s.raise || 0) + LEG_UP;
    const amt = s.walkAmt || 0;
    const reach = s.reach || 0; // front legs stretched forward (the leap)
    const kick = s.kick || 0; // back legs pushed out behind (the leap)
    const tuck = s.tuck || 0; // all four pulled up under the body
    const fore = s.fore || 0; // front paws slid forward along the ground (stretch)
    // Diagonal gait: near back + far front step together, then the others.
    return [
      { x: 64, ph: Math.PI, near: false, back: true },
      { x: 134, ph: 0, near: false, back: false },
      { x: 78, ph: 0, near: true, back: true },
      { x: 148, ph: Math.PI, near: true, back: false },
    ].map((l) => {
      const a = (s.walkPhase || 0) + l.ph;
      const swing = Math.sin(a) * 10 * amt;
      const lift = Math.max(0, Math.cos(a)) * 6 * amt;
      const top = [l.x + swing * 0.2, 150 - r];
      const paw = l.back
        ? [l.x + swing - kick * 28 + tuck * 12, GROUND - lift - kick * 12 - tuck * 16]
        : [l.x + swing + reach * 28 + fore * 26 - tuck * 4, GROUND - lift - reach * 18 - tuck * 16];
      return { ...l, top, paw };
    });
  }

  function drawLeg(ctx, l) {
    const color = l.near ? FUR : FUR_SHADE;
    const [x0, y0] = l.top;
    const [x1, y1] = l.paw;
    // a slight bend: the back leg's knee sits forward, the front leg's elbow back
    const bend = l.back ? 6 : -3;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    // thick, chunky legs to match the plump body
    ctx.lineWidth = l.near ? 23 : 21;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1 - 3);
    ctx.stroke();
    fillPath(ctx, color, () => ctx.ellipse(x1 + 2, y1, 13.5, 8, 0, 0, Math.PI * 2));
  }

  function drawSide(ctx, s, turn) {
    const r = (s.raise || 0) + LEG_UP;
    const legs = sideLegs(s);

    // tail, carried low behind, rippling, the tip lifting
    ctx.save();
    ctx.translate(45, 116 - r);
    ctx.rotate(((s.tailAngle + s.tailSwing * 0.35) * Math.PI) / 180);
    // (side view: a positive tipCurl lifts the tip; tailSwing is the tail's
    // own momentum, see render())
    // A relaxed cat's tail: it drops down from the rump, curves back, and
    // the tip sweeps up again at the end.
    drawTail(ctx, 122, 72 + s.tailCurl, 12, 6, s.tailWave, s.tailTime, 14, 2.2, -s.tipCurl, s.tailSwing);
    ctx.restore();

    // far legs, a shade darker, behind the body
    legs.filter((l) => !l.near).forEach((l) => drawLeg(ctx, l));

    // body: one smooth, plump outline, but shaped like a cat rather than a
    // tube: rounded hips, a gentle dip behind slightly raised shoulders, a
    // deep chest and a belly that tucks up a little toward the hind legs
    fillPath(ctx, FUR, () => {
      ctx.moveTo(39, 127 - r);
      ctx.bezierCurveTo(39, 105 - r, 54, 93 - r, 74, 93 - r);
      ctx.bezierCurveTo(92, 93 - r, 106, 96 - r, 120, 95 - r);
      ctx.bezierCurveTo(132, 94 - r, 142, 90 - r, 152, 90 - r);
      ctx.bezierCurveTo(168, 91 - r, 174, 106 - r, 173, 124 - r);
      ctx.bezierCurveTo(172, 144 - r, 162, 158 - r, 145, 160 - r);
      ctx.bezierCurveTo(128, 162 - r, 112, 158 - r, 98, 157 - r);
      ctx.bezierCurveTo(86, 156 - r, 76, 161 - r, 63, 161 - r);
      ctx.bezierCurveTo(47, 160 - r, 39, 147 - r, 39, 127 - r);
      ctx.closePath();
    });
    shade(ctx, 0.4, () => ctx.ellipse(128, 154 - r, 30, 6, 0, 0, Math.PI * 2)); // under the belly
    shade(ctx, 0.25, () => ctx.ellipse(72, 130 - r, 24, 22, 0, 0, Math.PI * 2)); // haunch

    // near legs, in front of the body
    legs.filter((l) => l.near).forEach((l) => drawLeg(ctx, l));

    // collar and bell, at the neck below the head
    ctx.strokeStyle = COLLAR;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(150, 96 - r, 26, 0.2 * Math.PI, 0.75 * Math.PI);
    ctx.stroke();
    fillPath(ctx, COLLAR, () => ctx.arc(156, 124 - r, 5, 0, Math.PI * 2));

    drawHead(ctx, 158, 88 - r + s.headBob, s, turn);
  }

  // Shared outer transform (direction flip, squash/stretch, tilt, lift)
  // around whichever view is being drawn this frame. s.frontness goes
  // 1 (facing you) to 0 (side view): halfway the cat is drawn narrowest and
  // the views swap, with the head turning throughout, so it turns rather
  // than switching drawings in one frame.
  function draw(ctx, s) {
    ctx.clearRect(0, 0, W + PAD * 2, H + PAD * 2);
    ctx.save();
    ctx.translate(PAD, PAD);
    ctx.translate(W / 2, H / 2 + s.lift);
    ctx.rotate((s.tilt * Math.PI) / 180);
    const f = s.frontness;
    const turnSquash = 0.62 + 0.38 * Math.abs(2 * f - 1);
    ctx.scale(s.dir * s.squashX * turnSquash, s.squashY);
    ctx.translate(-W / 2, -H / 2 - s.lift);
    if (f >= 0.5) drawFront(ctx, s, 1 - f);
    else drawSide(ctx, s, 1 - f);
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
    let tailFlick = 0; // 1 while the tail tip lifts and curls
    let headLook = 0; // slow look-around: -1..1, which way the head is turned
    let groomStart = 0;
    let wiggle = false; // the hip wiggle before a pounce
    let lastPointer = null; // latest pointermove, to re-check hover when the cat moves
    const hint = document.createElement("span");
    hint.className = "cat-hint";
    hint.textContent = canLook ? "Click the cat to pet it" : "Tap the cat to pet it";
    hint.setAttribute("aria-hidden", "true");
    // Shown on every visit until the cat is petted, then hidden for the rest
    // of that visit (sessionStorage, not localStorage: a hint hidden forever
    // after one pet left returning visitors wondering where it went).
    let hintSeen = false;
    try { hintSeen = sessionStorage.getItem("catPetted") === "1"; } catch {}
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
      "tailAngle", "tailCurl", "reach", "kick", "tuck", "fore",
      "pupil", "earTwitch", "raise", "walkAmt", "tailWave",
      "headLook", "headTilt", "tipCurl",
    ];
    // Most of the body eases quickly; the head and tail ease slowly, so
    // they turn and curl in long, soft movements rather than snapping.
    const EASE_RATE = { headLook: 2.2, headTilt: 3.5, tipCurl: 3, tailAngle: 4, lookX: 6, lookY: 6 };
    const current = {};
    SMOOTH_KEYS.forEach((k) => (current[k] = 0));
    current.dir = 1;
    current.pupil = 1.8;
    current.frontness = 1; // 1 facing you, 0 side view; turns at a steady pace
    const TURN_S = 0.34; // seconds for a full turn between the two views
    let lastRenderTime = performance.now();
    let walkPhase = 0; // radians; advances only while walking
    // The tail's momentum: a springy swing driven by how the cat actually
    // moves on screen. It lags when the cat sets off, swings past and
    // settles when it stops, drags down on the way up a leap and lifts on
    // the way down. tailTime runs faster the faster the cat moves, so a
    // walk sends quicker ripples down it.
    let lastPX = null;
    let lastPY = null;
    let velX = 0;
    let velY = 0;
    let tailSwing = 0;
    let tailSwingV = 0;
    let tailTime = 0;

    // Pure: today's desired posture, given the current pose/time. render()
    // (below) is the only thing that reads this, it's what gets eased
    // toward, never drawn directly, so a pose switch never shows as a snap.
    function computeTarget(t) {
      const legWalk = pose === "walk";
      const groomG = pose === "groom" ? t - groomStart : 0;
      const groomStep = pose === "groom" ? groomPhase(groomG).name : "";
      const resting = pose === "idle" || pose === "sit";
      return {
        dir,
        lookX,
        lookY,
        groomT: groomG,
        // looking around: slow head turns, plus a little toward the cursor
        headLook: resting ? headLook + lookX * 0.08 : pose === "groom" ? 0.25 : 0,
        // bowing to the paw while licking, deeper while washing the face
        headTilt: groomStep === "lick" ? 9 : groomStep === "wipe" ? 15 : groomStep === "up" ? 5 : 0,
        // the tail tip: resting with a slight lift, curling up into a hook
        // when it flicks; on the move it trails with the tip up a little
        tipCurl:
          pose === "walk" ? -22
          : pose === "crouch" ? (wiggle ? -45 : -5)
          : pose === "sleep" ? -10
          : tailFlick ? -150 : -30,
        front: pose === "idle" || pose === "sit" || pose === "sleep" || pose === "groom" || pose === "pet",
        blink: blink || pose === "sleep" || pose === "pet" || groomStep === "lick" || groomStep === "wipe",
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
          pose === "idle" || pose === "sit" ? lookX * 0.8
          // Stalking: nose and shoulders down, rear up, before the pounce.
          : pose === "crouch" ? dir * 7 + (wiggle ? Math.sin(t * 26) * 1.6 : 0)
          // Stretch: front paws forward, chest down, rear up.
          : pose === "stretch" ? dir * 9
          : 0,
        // A small vertical bob synced to the walk cycle (paws "contacting"
        // the ground twice per stride) on top of the sleep-only lift and a
        // slightly bigger, slower one while being pet (a content little
        // nuzzle rather than a walking bounce).
        lift: pose === "sleep" ? 6 : pose === "pet" ? Math.sin(t * 3) * 2.2 : 0,
        // Walking: body held up on straight legs, a small rise and fall twice
        // per stride (each pair of paws pushing off).
        raise: legWalk ? 2 + Math.sin(walkPhase * 2) * 1.2 : pose === "crouch" ? -7 : 0,
        walkAmt: legWalk ? 1 : 0,
        // How much the tail ripples: lazy at rest, a swish when you're on
        // it or petting it, a steady sway on a walk, barely asleep.
        tailWave:
          pose === "pet" ? 8
          : (pose === "idle" || pose === "sit") && hovered ? 9
          : pose === "idle" || pose === "sit" ? 6
          : pose === "walk" ? 9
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
            ? Math.sin(walkPhase - 0.8) * 7
            : pose === "jump"
            ? 0
            : pose === "crouch"
            ? -8 + (wiggle ? Math.sin(t * 26) * 10 : 0)
            : pose === "sit"
            ? Math.sin(t * 0.7) * 3
            : pose === "sleep"
            ? 20
            : pose === "stretch"
            ? 55
            : pose === "pet"
            ? 10 + Math.sin(t * 5) * 12
            : pose === "idle"
            ? Math.sin(t * 0.7) * 3
            : 0,
        tailCurl: 0,
        // Leg poses for the leap (set per frame by launchJump) and the stretch.
        reach: 0,
        kick: 0,
        tuck: 0,
        fore: pose === "stretch" ? 1 : 0,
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
      // ~0.7s per stride: with a 10px paw swing, planted paws keep pace with
      // the ground at the walking speed (see walkDuration) instead of skating.
      if (pose === "walk") walkPhase += dt * 9;
      const target = computeTarget(now / 1000);
      // Reduced motion never gets a follow-up frame to finish easing on
      // (the continuous loop below is never started), so it snaps outright
      // rather than freezing mid-ease.
      const factor = prefersReducedMotion ? 1 : 1 - Math.exp(-11 * dt);
      SMOOTH_KEYS.forEach((k) => {
        const rate = EASE_RATE[k];
        const f = rate && !prefersReducedMotion ? 1 - Math.exp(-rate * dt) : factor;
        current[k] += (target[k] - current[k]) * f;
      });
      const fTarget = target.front ? 1 : 0;
      const turnStep = prefersReducedMotion ? 1 : dt / TURN_S;
      current.frontness += clamp(fTarget - current.frontness, -turnStep, turnStep);
      current.blink = target.blink;
      current.happy = target.happy;
      current.walkPhase = walkPhase;
      current.time = now / 1000;
      const px = parseFloat(canvas.style.left) || 0;
      const py = parseFloat(canvas.style.top) || 0;
      if (lastPX !== null && dt > 0 && !prefersReducedMotion) {
        const vx = clamp((px - lastPX) / dt, -600, 600);
        const vy = clamp((py - lastPY) / dt, -900, 900);
        const k = 1 - Math.exp(-12 * dt);
        const nvx = velX + (vx - velX) * k;
        const forwardAccel = clamp(((nvx - velX) / dt) * dir, -1500, 1500);
        velX = nvx;
        velY += (vy - velY) * k;
        // rising: the tail drags down; falling: it lifts; speeding up: it
        // trails; slowing down: it swings forward
        const target = clamp(velY * 0.08 - forwardAccel * 0.05, -38, 38);
        tailSwingV += ((target - tailSwing) * 60 - tailSwingV * 7) * dt;
        tailSwing += tailSwingV * dt;
        tailTime += dt * (1 + Math.min(2, Math.abs(velX) / 35));
      } else {
        tailTime += dt;
      }
      lastPX = px;
      lastPY = py;
      current.tailSwing = tailSwing;
      current.tailTime = tailTime;
      current.sleeping = target.sleeping;
      current.grooming = target.grooming;
      current.groomT = target.groomT;
      current.earFlat = target.earFlat;
      // The jump's per-frame posture wins outright, and is kept, so easing
      // carries on from where it left off instead of snapping back.
      if (render.override) Object.assign(current, render.override);
      draw(ctx, current);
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
          if (Math.random() < 0.35) {
            earTwitch = 1;
            setTimeout(() => (earTwitch = 0), 140);
          } else if (pose !== "sleep") {
            // the tip lifts, curls over and slowly lays back down
            tailFlick = 1;
            setTimeout(() => (tailFlick = 0), 900 + Math.random() * 700);
          }
        }
        scheduleTwitch();
      }, 1600 + Math.random() * 3000);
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
      if (prefersReducedMotion) return;
      clearTimeout(glanceTimerId);
      glanceTimerId = setTimeout(() => {
        // Turn the head slowly to one side, hold, and turn back, unless
        // you're right there being looked at.
        if ((pose === "idle" || pose === "sit") && !hovered) {
          headLook = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.35);
          setTimeout(() => (headLook = 0), 1600 + Math.random() * 1800);
        }
        scheduleGlance();
      }, 3000 + Math.random() * 4000);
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
      // If it was facing you, it turns to the side before it sets off.
      const start = performance.now() + current.frontness * TURN_S * 1000;
      const walkId = (walkTo.id = (walkTo.id || 0) + 1);
      // Mostly an even pace, with a soft start and stop (a plain ease-out
      // set off at twice the average speed, a lurch), moved every frame.
      function step(now) {
        if (walkTo.id !== walkId) return; // a newer walk took over
        const t = clamp((now - start) / duration, 0, 1);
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

        // A real leap: hind legs push off and stay stretched out behind,
        // front legs reach forward, the body stretches long and rises nose
        // first, then the front paws reach down and the hind legs come
        // forward to land.
        let squashX, squashY, reach, kick, tuck;
        if (t < 0.15) {
          // push-off
          const k = t / 0.15;
          squashX = lerp(1.02, 1.14, k);
          squashY = lerp(0.9, 0.94, k);
          kick = lerp(0.3, 1, k);
          reach = lerp(0.2, 0.9, k);
          tuck = 0;
        } else if (t < 0.55) {
          // flying, fully stretched
          const k = (t - 0.15) / 0.4;
          squashX = 1.14;
          squashY = 0.94;
          kick = 1;
          reach = lerp(0.9, 1, k);
          tuck = 0;
        } else if (t < 0.85) {
          // coming down: hind legs swing forward, front paws reach for the ledge
          const k = (t - 0.55) / 0.3;
          squashX = lerp(1.14, 1.03, k);
          squashY = lerp(0.94, 1, k);
          kick = lerp(1, 0.05, k);
          reach = lerp(1, 0.5, k);
          tuck = lerp(0, 0.55, k);
        } else {
          // gathering for contact
          const k = (t - 0.85) / 0.15;
          squashX = lerp(1.03, 1.06, k);
          squashY = lerp(1, 0.92, k);
          kick = 0;
          reach = lerp(0.5, 0.15, k);
          tuck = lerp(0.55, 0.15, k);
        }

        render.override = {
          // The body follows its own flight path: steeply nose-up leaping to
          // a higher ledge, nose-down dropping to a lower one, flatter on a
          // long level jump.
          tilt: jumpDir * clamp((Math.atan2(
            (toTop - fromTop) - Math.PI * arc * Math.cos(Math.PI * t),
            Math.max(60, Math.abs(toLeft - fromLeft))
          ) * 180) / Math.PI * 0.7, -38, 38),
          squashX,
          squashY,
          reach,
          kick,
          tuck,
          raise: 0,
          walkAmt: 0,
          // tail streams out straight behind, then lifts as it lands
          // streams out straight behind in the air
          tailAngle: lerp(40, 46, t),
          tailCurl: lerp(-62, -44, t),
          tipCurl: lerp(0, -30, t),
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
      render.override = { squashX: 1.16, squashY: 0.8, tilt: 0, reach: 0, kick: 0, tuck: 0.2, tailAngle: 4 };
      render();
      spawnDust(x + canvas.offsetWidth / 2, y + h);
      target.classList.remove("is-landed");
      void target.offsetWidth;
      target.classList.add("is-landed");
      setTimeout(() => target.classList.remove("is-landed"), 420);
      setTimeout(() => {
        render.override = { squashX: 0.96, squashY: 1.03, tuck: 0, tailAngle: 8 };
        render();
      }, 110);
      setTimeout(() => {
        render.override = null;
        const r = Math.random();
        pose = r < 0.12 ? "sleep" : r < 0.45 ? "sit" : "idle";
        render();
        scheduleLocal();
        if (scrollQueued) {
          scrollQueued = false;
          setTimeout(tryScrollJump, 300);
        }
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
      // The cat may have walked out from under a cursor that hasn't moved
      // since, which would otherwise leave it "hovered" and idle forever.
      if (hovered && lastPointer && !isOverCat(lastPointer)) {
        hovered = false;
        document.documentElement.classList.remove("is-over-cat");
        window.dispatchEvent(new Event("cathover"));
      }
      if (busy() || document.hidden || hovered) {
        scheduleLocal();
        return;
      }
      const r = Math.random();
      if (r < 0.2) {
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
      } else if (r < 0.45 && platformEl) {
        const catW = canvas.offsetWidth;
        const margin = 8;
        const minL = platformEl.offsetLeft + margin;
        const maxL = Math.max(minL, platformEl.offsetLeft + platformEl.offsetWidth - catW - margin);
        const target = minL + Math.random() * (maxL - minL);
        localWalking = true;
        walkTo(target, walkDuration(target - (parseFloat(canvas.style.left) || 0)), () => {
          localWalking = false;
          pose = Math.random() < 0.3 ? "sit" : "idle";
          render();
          scheduleLocal();
        });
      } else if (r < 0.55) {
        pose = "sit";
        render();
        scheduleLocal();
      } else if (r < 0.68) {
        pose = "sleep";
        render();
        scheduleLocal();
      } else if (r < 0.75) {
        // a stretch, held briefly, then back to idle
        pose = "stretch";
        render();
        activityTimer = setTimeout(() => {
          pose = "idle";
          render();
          scheduleLocal();
        }, 750);
      } else if (r < 0.93) {
        // a grooming session: lick a paw, wash the face
        pose = "groom";
        groomStart = performance.now() / 1000;
        render();
        activityTimer = setTimeout(() => {
          pose = "idle";
          render();
          scheduleLocal();
        }, GROOM_S * 1000);
      } else {
        pose = "idle";
        render();
        scheduleLocal();
      }
    }

    function scheduleLocal() {
      clearTimeout(localTimer);
      const min = isCompact ? 3000 : 2000;
      const max = isCompact ? 6000 : 4500;
      localTimer = setTimeout(localActivity, min + Math.random() * (max - min));
    }

    // ---- scrolling is the jump trigger: rate-limited (so one continuous
    // scroll gesture doesn't fire a dozen jumps), but not probabilistic,
    // the first scroll after the cooldown clears always jumps. ----
    let lastScrollJump = 0;
    let localWalking = false; // a stroll on its own ledge, which a scroll may cut short
    let activityTimer = null; // ends a groom or stretch
    let scrollQueued = false; // scrolled mid-jump: jump again once landed
    function tryScrollJump() {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (now - lastScrollJump < 1500) return;
      // A stroll, a wash or a stretch gives way to the scroll at once; a
      // jump already under way finishes first, then the next one follows.
      const interruptible = pose === "groom" || pose === "stretch" || (pose === "walk" && localWalking);
      if (busy() && !interruptible) {
        if (pose === "walk" || pose === "crouch" || pose === "jump") scrollQueued = true;
        return;
      }
      const others = visiblePlatforms().filter((p) => p !== platformEl);
      if (!others.length) return;
      if (interruptible) {
        clearTimeout(activityTimer);
        walkTo.id = (walkTo.id || 0) + 1; // stops the stroll where it is
        localWalking = false;
        if (platformEl) platformEl.classList.remove("is-active");
        pose = "idle";
      }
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
      // Mid-jump it's in the air, so it can't stop for you then.
      if (prefersReducedMotion || pose === "crouch" || pose === "jump") return;
      const now = Date.now();
      if (pose !== "pet" && now - lastPetAt < 500) return; // a rapid double-click is one pet, not two
      // Walking, stretching or washing: it stops right where it is to be
      // petted (any planned jump at the end of the walk is dropped).
      if (pose === "walk" || pose === "stretch" || pose === "groom") {
        walkTo.id = (walkTo.id || 0) + 1;
        localWalking = false;
        clearTimeout(activityTimer);
        if (platformEl) platformEl.classList.remove("is-active");
        pose = "idle";
      }
      if (busy() && pose !== "pet") return;
      const first = pose !== "pet";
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
        try { sessionStorage.setItem("catPetted", "1"); } catch {}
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
        }, 450);
      }

      window.addEventListener(
        "pointermove",
        (e) => {
          if (!platformEl) return;
          const r = canvas.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const dist = Math.hypot(dx, dy) || 1;

          lastPointer = e;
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
