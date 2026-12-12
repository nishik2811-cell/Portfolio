// ---------------------------------------------------------------------------
// The landing screen: the site's cat resting on its back over the
// night sky, with a playful line and an Enter button. Entering wakes
// the cat, which turns, crouches and springs toward the viewer before
// dropping out of view to reveal the portfolio.
//
// Shown once per browser session, and skipped for links straight to a
// section (#projects ...). The inline script in index.html's <head> adds
// html.intro-active before first paint so the site never flashes first.
// ---------------------------------------------------------------------------

(function () {
  "use strict";

  const root = document.documentElement;
  const intro = document.getElementById("intro");
  if (!intro || !root.classList.contains("intro-active")) {
    if (intro) intro.remove();
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = intro.querySelector(".intro__cat");
  const button = intro.querySelector(".intro__enter");
  const ctx = canvas.getContext("2d");

  const { drawHead, FUR, FUR_SHADE, ACCENT, COLLAR } = window.portfolioCatArt;
  const SIZE = 480;
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = SIZE * scale;
  canvas.height = SIZE * scale;

  let leaving = false;
  let idleAngle = 0;
  let dropDistance = 0;
  let enteredAt = 0;
  let resolution = scale;
  const tau = 2 * Math.PI;

  function restBody(t) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Tail: a tapering chain from behind the rump, rising and curling
    // outward. A wave runs from base to tip (bigger toward the tip), so it
    // ripples like a real tail instead of swinging as one stiff piece.
    // Drawn before the body, so the body covers its base.
    const n = 18;
    const tail = [[118, 74]];
    let a = -1.2; // leaves the rump heading up
    // How fast the body is rocking right now: the tail trails behind it
    // (follow-through), so it swings with the rock instead of on its own.
    const rockVel = leaving ? 0 : 0.099 * Math.cos(t * 0.9) + 0.084 * Math.cos(t * 2.1);
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      // Curls back over toward the head at the tip, like a question mark.
      // On top: a quicker ripple running base → tip and a slow lazy swish,
      // both growing toward the tip, plus the trailing follow-through.
      const ripple = Math.sin(t * 2.8 - i * 0.55) * 0.075;
      const swish = Math.sin(t * 1.1 - i * 0.22) * 0.055;
      a -= 0.02 + 0.12 * k * k - (ripple + swish) * k - rockVel * 0.35 * k;
      const [x, y] = tail[i - 1];
      tail.push([x + Math.cos(a) * 7.2, y + Math.sin(a) * 7.2]);
    }
    const tailPass = (extra, colorAt) => {
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        ctx.strokeStyle = colorAt(k);
        ctx.lineWidth = 24 - 13 * k + extra;
        ctx.beginPath();
        ctx.moveTo(tail[i - 1][0], tail[i - 1][1]);
        ctx.lineTo(tail[i][0], tail[i][1]);
        ctx.stroke();
      }
    };
    tailPass(3, () => FUR_SHADE); // a soft edge so it reads on the night sky
    tailPass(0, (k) => (k > 0.78 ? ACCENT : FUR));
    // Trace the paws as part of the silhouette. Along the bottom the
    // flank becomes the far hind leg; the small notch separates it from
    // the tail. The near hind paw continues the inner edge of the belly.
    ctx.beginPath();
    ctx.moveTo(-157, 20);
    ctx.bezierCurveTo(-160, 40, -166, 51, -159, 68);
    ctx.bezierCurveTo(-154, 81, -147, 97, -138, 108);
    ctx.quadraticCurveTo(-134, 114, -128, 114);
    ctx.bezierCurveTo(-92, 161, -16, 192, 59, 171);
    ctx.bezierCurveTo(103, 160, 139, 133, 163, 102);
    ctx.bezierCurveTo(171, 90, 156, 76, 146, 88);
    ctx.quadraticCurveTo(130, 109, 110, 123);
    ctx.lineTo(106, 110);
    ctx.bezierCurveTo(130, 94, 134, 66, 117, 52);
    ctx.quadraticCurveTo(109, 49, 103, 60);
    ctx.bezierCurveTo(83, 95, 55, 105, 21, 103);
    ctx.bezierCurveTo(-27, 104, -63, 83, -81, 48);
    ctx.quadraticCurveTo(-90, 31, -91, 19);
    ctx.closePath();
    ctx.fillStyle = FUR; // one even colour, the same as the head
    ctx.fill();


    // Only the folds inside the silhouette need drawing. Leave the
    // shoulder and hip ends open so the fur flows into each leg.
    ctx.strokeStyle = "#b6aacd"; // the fold lines, a little deeper so they read
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    // Far forepaw: the chest already supplies its outside edge.
    ctx.save();
    ctx.translate(0, 6);
    ctx.moveTo(-159, 48);
    ctx.bezierCurveTo(-157, 35, -143, 36, -140, 49);
    ctx.quadraticCurveTo(-135, 68, -120, 88);
    ctx.bezierCurveTo(-112, 100, -120, 109, -128, 107);
    ctx.stroke();
    // Near forepaw folds over the chest, with its shoulder under the collar.
    ctx.beginPath();
    ctx.moveTo(-82, 43);
    ctx.bezierCurveTo(-93, 28, -113, 30, -111, 50);
    ctx.bezierCurveTo(-110, 67, -95, 88, -83, 99);
    ctx.bezierCurveTo(-73, 109, -57, 98, -67, 86);
    ctx.quadraticCurveTo(-82, 69, -88, 55);
    ctx.stroke();
    // Near and far hind paws each expose one inside edge above the hip.
    ctx.beginPath();
    ctx.moveTo(117, 46);
    ctx.bezierCurveTo(128, 49, 125, 59, 119, 68);
    ctx.quadraticCurveTo(96, 103, 57, 119);
    ctx.moveTo(110, 117);
    ctx.quadraticCurveTo(94, 131, 70, 141);
    ctx.stroke();
    ctx.restore();

  }

  function face(t, turn, load, reach) {
    ctx.save();
    ctx.rotate(-.12 * (1 - turn));
    const size = .96 + .24 * turn;
    ctx.scale(size, size);
    // Collar: a band round the neck, drawn before the head so only the part
    // below the chin shows, with the bell hanging at the middle, the same
    // way the sitting cat wears it.
    ctx.strokeStyle = COLLAR;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 14, 28, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = COLLAR;
    ctx.beginPath();
    ctx.arc(0, 46, 5.5, 0, tau);
    ctx.fill();
    drawHead(ctx, 0, 0, {
      lookX: 1 - turn, lookY: 0, pupil: 3.2 + load, earFlat: reach > .4,
      blink: !leaving && t % 3.7 > 3.53
    }, 0);
    ctx.restore();
  }

  function oval(x, y, rx, ry, angle, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, tau);
    ctx.fill();
  }

  function springBody(t, load, kick) {
    // The folded knees sit outside the ribs. The hocks extend behind
    // the chest on push-off and recede as the face gets closer.
    ctx.lineCap = "round";
    ctx.lineWidth = 11;
    ctx.strokeStyle = FUR_SHADE;
    ctx.beginPath();
    ctx.moveTo(21, 36);
    ctx.bezierCurveTo(93, 37, 79, -27, 67 + 7 * Math.sin(t * 3), -28 - 27 * kick);
    ctx.stroke();
    oval(67 + 7 * Math.sin(t * 3), -28 - 27 * kick, 5.6, 6.3, -.25, ACCENT);
    for (const side of [-1, 1]) {
      const hip = side * (36 + 10 * load - 13 * kick);
      oval(hip, 47 - load * 8, 21, 29 - load * 6, side * .22, FUR_SHADE);
      const heelY = 74 - load * 17 + kick * 15;
      ctx.lineWidth = 15 - 3 * kick;
      ctx.strokeStyle = FUR_SHADE;
      ctx.beginPath();
      ctx.moveTo(hip, 53 - load * 7);
      ctx.quadraticCurveTo(hip - side * 3, heelY - 13, hip + side * 5, heelY);
      ctx.stroke();
      oval(hip + side * 5, heelY, 13 - kick * 3, 11 + kick * 6, -side * .3, FUR);
    }
    oval(0, 35 - load * 4, 45 + load * 6 - kick * 9, 43 - load * 9, 0, FUR);
  }

  function forepaws(load, reach, descent) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      const x = 22 + (32 + side * 4) * reach - 7 * descent;
      const y = 78 - 17 * load - (66 + side * 7) * reach + 23 * descent;
      // The elbows open outward as the wrists turn their pads toward us.
      ctx.beginPath();
      ctx.moveTo(17, 32);
      ctx.quadraticCurveTo(21 + 28 * reach, 59 - 11 * load, x, y);
      ctx.lineWidth = 19 + 6 * reach;
      ctx.strokeStyle = FUR;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.translate(x, y);
      ctx.rotate(.23 * reach);
      const size = 1 + .47 * reach;
      ctx.scale(size, size);
      oval(0, 0, 13, 11 + reach * 3, 0, FUR);
      ctx.globalAlpha *= reach;
      oval(0, 2.7, 6.4, 4.6, 0, ACCENT);
      for (const toe of [-1, 0, 1]) {
        oval(toe * 6, -6 + Math.abs(toe) * 2, 2.4, 3, toe * .28, ACCENT);
      }
      ctx.restore();
    }
  }

  function eased(ms, duration) {
    const u = Math.max(0, Math.min(1, ms / duration));
    return u * u * (3 - 2 * u);
  }

  const spinDuration = 1.4;
  const spinPause = .55;
  const pushOff = 290;
  const airTime = 540;

  function draw(t, ms = 0) {
    const turn = eased(ms, 215);
    const flight = Math.max(0, Math.min(1, (ms - pushOff) / airTime));
    const descent = Math.max(0, (flight - .36) / .64);
    const kick = eased(ms - pushOff, 125);
    const load = eased(ms - 65, 205) * (1 - kick);
    const reach = eased(ms - pushOff + 35, 235);

    ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.save();
    if (!leaving) {
      const cycle = Math.max(0, t - .2) % (spinDuration + spinPause);
      const p = Math.min(1, cycle / spinDuration);
      const rock = .11 * Math.sin(t * .9) + .04 * Math.sin(t * 2.1);
      idleAngle = tau * (.5 - Math.cos(Math.PI * p) / 2) + rock * (1 - Math.sin(Math.PI * p));
    }
    ctx.translate(SIZE / 2, SIZE / 2 - 34 + 37 * turn + 17 * load);
    ctx.rotate(Math.atan2(Math.sin(idleAngle), Math.cos(idleAngle)) * (1 - turn));
    const breath = .016 * Math.sin(t * 1.5) * (1 - turn);
    ctx.scale(1 + breath * .4, 1 + breath);
    ctx.translate(-128 * (1 - turn), 7 * (1 - turn));
    // Keep the head and shoulders prominent as the curled body turns front-on.
    ctx.scale(1 + .42 * turn, 1 + .42 * turn);

    if (turn > 0) {
      ctx.save();
      ctx.globalAlpha = turn;
      springBody(t, load, kick);
      ctx.restore();
    }
    if (turn < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - turn;
      ctx.scale(1 - .85 * turn, 1 - .65 * turn);
      ctx.translate(128, -7);
      restBody(t);
      ctx.restore();
    }
    face(t, turn, load, reach);
    if (turn > 0) {
      ctx.globalAlpha = turn;
      forepaws(load, reach, eased(descent, .85));
    }
    ctx.restore();

    if (flight > 0) {
      // A quarter turn in the forward/down plane: approach fastest at
      // takeoff, descend fastest at the exit. The screen-space X stays fixed.
      const angle = flight * Math.PI / 2;
      const depth = 1 + 1.55 * Math.sin(angle);
      const y = dropDistance * (1 - Math.cos(angle)) * depth / 2.55;
      canvas.style.transform = `translateY(${y}px) scale(${depth})`;
    }
  }

  let raf = 0;
  const start = performance.now();
  function frame(now) {
    const ms = leaving ? now - enteredAt : 0;
    draw((now - start) / 1000, ms);
    if (ms >= pushOff + airTime - 150 && root.classList.contains("intro-active")) {
      root.classList.remove("intro-active");
      intro.classList.add("is-opening");
    }
    if (ms >= pushOff + airTime + 110) done();
    else raf = requestAnimationFrame(frame);
  }
  if (reduced) draw(0);
  else raf = requestAnimationFrame(frame);

  try { button.focus({ preventScroll: true }); } catch (e) {}

  function done() {
    cancelAnimationFrame(raf);
    intro.remove();
  }

  function enter() {
    if (leaving) return;
    enteredAt = performance.now();
    leaving = true;
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
    intro.classList.add("is-leaving");

    if (reduced) {
      root.classList.remove("intro-active");
      intro.classList.add("is-opening");
      setTimeout(done, 350);
      return;
    }

    canvas.style.animation = "none";
    const box = canvas.getBoundingClientRect();
    dropDistance = innerHeight - (box.top + box.height / 2) + box.height * .65;
    // Keep the face and toe pads crisp in the close-up.
    resolution = Math.max(scale, 3);
    canvas.width = canvas.height = SIZE * resolution;
    draw((enteredAt - start) / 1000);
  }

  // Only the Enter button or the Enter key opens the site: a stray click or
  // tap anywhere else on the landing screen does nothing.
  button.addEventListener("click", enter);
  window.addEventListener("keydown", (e) => {
    if (!leaving && e.key === "Enter") {
      e.preventDefault();
      enter();
    }
  });
})();
