// ---------------------------------------------------------------------------
// The landing screen: the site's cat resting on its back over the
// night sky, with the name, the tagline and an Enter button. Entering wakes
// the cat, it rolls round once, then the screen zooms through into
// the site and the hero's own reveal plays.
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

  let spin = 0;
  let idleAngle = 0;
  let rollStart = 0;
  let leaving = false;
  const tau = 2 * Math.PI;

  function stroke(curve, color, width) {
    ctx.beginPath();
    ctx.moveTo(curve[0], curve[1]);
    ctx.bezierCurveTo(...curve.slice(2));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function draw(t) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.save();
    // Pivot in the hollow between the head and tail: the belly follows an
    // arc around it when rolling, as it would when the cat rocks on its back.
    ctx.translate(SIZE / 2, SIZE / 2 - 34);
    if (!leaving) {
      // Rocks gently on its back, and every 7s rolls slowly all the way
      // round, easing in and out of the rock rather than snapping into it.
      const cycle = t % 7;
      const p = Math.min(1, Math.max(0, (cycle - 4.6) / 2.2));
      const roll = tau * (0.5 - Math.cos(Math.PI * p) / 2);
      const rock = 0.11 * Math.sin(t * 0.9) + 0.04 * Math.sin(t * 2.1);
      idleAngle = roll + rock * (1 - Math.sin(Math.PI * p));
    }
    ctx.rotate(leaving ? rollStart + spin : idleAngle);
    // slow breathing: the body swells a touch and settles
    const breath = 1 + 0.016 * Math.sin(t * 1.5);
    ctx.scale(1 + (breath - 1) * 0.4, breath);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Tail: a tapering chain from behind the rump, rising and curling
    // outward. A wave runs from base to tip (bigger toward the tip), so it
    // ripples like a real tail instead of swinging as one stiff piece.
    // Drawn before the body, so the body covers its base.
    const n = 18;
    const tail = [[118, 74]];
    let a = -1.2; // leaves the rump heading up
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      // curls back over toward the head at the tip, like a question mark
      a -= 0.02 + 0.12 * k * k - Math.sin(t * 1.7 - i * 0.42) * 0.085 * k;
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
    ctx.fillStyle = FUR;
    ctx.fill();
    // only the underside in soft shadow, like the walking cat's belly
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = FUR_SHADE;
    ctx.beginPath();
    ctx.ellipse(10, 186, 150, 34, -0.12, 0, tau);
    ctx.fill();
    ctx.restore();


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

    stroke([-153, 30, -139, 37, -110, 39, -97, 30], COLLAR, 8);
    ctx.beginPath();
    ctx.arc(-105, 39, 5, 0, tau);
    ctx.fillStyle = COLLAR;
    ctx.fill();

    ctx.translate(-128, 7);
    ctx.rotate(-.12);
    ctx.scale(.96, .96);
    drawHead(ctx, 0, 0, {
      lookX: 1, lookY: 0, pupil: 3.2,
      blink: !leaving && t % 3.7 > 3.53
    }, 0);
    ctx.restore();
  }

  let raf = 0;
  const start = performance.now();
  function frame(now) {
    draw((now - start) / 1000);
    raf = requestAnimationFrame(frame);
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
    rollStart = idleAngle;
    leaving = true;
    try { sessionStorage.setItem("introSeen", "1"); } catch (e) {}
    intro.classList.add("is-leaving");

    if (reduced) {
      root.classList.remove("intro-active");
      intro.classList.add("is-opening");
      setTimeout(done, 350);
      return;
    }

    // wake up, roll round once, then zoom through into the site
    const t0 = performance.now();
    function roll(now) {
      const p = Math.min(1, (now - t0) / 1300);
      const e = 0.5 - Math.cos(Math.PI * p) / 2;
      spin = e * Math.PI * 2;
      if (p < 1) requestAnimationFrame(roll);
    }
    requestAnimationFrame(roll);
    setTimeout(() => {
      root.classList.remove("intro-active"); // unlocks scrolling, plays the hero reveal
      intro.classList.add("is-opening");
    }, 1150);
    setTimeout(done, 1150 + 900);
  }

  button.addEventListener("click", (e) => {
    e.stopPropagation();
    enter();
  });
  intro.addEventListener("click", enter);
  window.addEventListener("keydown", (e) => {
    if (!leaving && (e.key === "Enter" || e.key === " " || e.key === "Escape")) {
      e.preventDefault();
      enter();
    }
  });
})();
