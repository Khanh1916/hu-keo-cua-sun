window.FlappyGame = (() => {
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let running = false;
  let isPaused = false;
  // After resuming, the bird hangs in place until the next tap so the player isn't dropped into a pipe.
  let holdUntilTap = false;
  let started = false; // "Get Ready!" hover until first tap, just like real Flappy Bird!
  let frame = 0;
  let callbacks = {};

  let birdY = 130;
  let birdVy = 0;
  let birdTilt = 0;
  const birdX = 64;

  // Authentic Flappy Bird 60Hz constants scaled cleanly for 240x280
  const GRAVITY = 0.16;
  const FLAP_VY = -3.30;
  const MAX_FALL = 4.0;
  const SCROLL_SPEED = 1.35;
  const PIPE_INTERVAL = 112; // ~1.87s between pipes (~151px apart)

  let score = 0;
  let candies = 0;
  let edgeChain = 0;
  let pipesPassed = 0;
  let pipesSpawned = 0;
  let pipes = [];
  let pipeTimer = 0;
  let feathers = [];
  let popups = [];
  let bannerText = "";
  let bannerTimer = 0;
  // Each score milestone pays out once per run (score is checked on every pipe, so a range test paid twice).
  let milestonesHit = new Set();

  const FIXED_STEP = 1000 / 60;
  let lastTime = 0;
  let acc = 0;

  // Sky: day → sunset → starry night as the score climbs (every 80 points), cross-fading over 1.5 s instead of switching
  // in one frame. skyMix runs in update(); draw() only reads it.
  const SKY_FADE_STEPS = 90;
  let skyFrom = 0;
  let skyTo = 0;
  let skyMix = 1;
  const reduceMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const SKIES = [
    ["#8FCBF3", "#A3D5F6", "#B8DFF8", "#CCE8FA", "#DFEFFB", "#EEEFF8", "#F8EAF2", "#FDE8EF"],
    ["#6E5FA6", "#8E66AC", "#B26FAA", "#D57BA6", "#EC8E9E", "#F6A69C", "#FCC29E", "#FFDDB0"],
    ["#111733", "#161D3D", "#1C2347", "#222A52", "#29305C", "#303767", "#383E70", "#41477A"]
  ];
  const cloudPal = (edgeTop, top, body, under, edgeUnder) => ({ edgeTop, top, body, under, edgeUnder });
  const SKY_CLOUDS = [
    cloudPal("rgba(255, 255, 255, 0.55)", "#FFFFFF", "#F4F8FC", "#D9E6F1", "rgba(217, 230, 241, 0.55)"),
    cloudPal("rgba(160, 120, 170, 0.6)", "#C796BA", "#EBA4AB", "#F8B89C", "#FFC994"),
    cloudPal("rgba(70, 78, 128, 0.45)", "#3C4472", "#30375F", "#2A3056", "rgba(42, 48, 86, 0.5)")
  ];
  // A fixed sky full of stars (no Math.random, so every night looks the same): [x, y, size, seed]
  const NIGHT_STARS = (() => {
    const list = [];
    let seed = 20261207;
    const next = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(next() * 236) + 2;
      const y = Math.floor(next() * 200) + 4;
      const size = next() < 0.12 ? 3 : next() < 0.4 ? 2 : 1;
      if (Math.abs(x - 196) < 14 && Math.abs(y - 46) < 14) continue; // not on the moon
      list.push([x, y, size, i + 1]);
    }
    return list;
  })();
  const skyPhaseOf = (s) => {
    const cycle = s % 240;
    return cycle < 80 ? 0 : cycle < 160 ? 1 : 2;
  };

  function flap() {
    if (!running || isPaused) return;
    if (holdUntilTap) {
      holdUntilTap = false;
      bannerText = "";
      bannerTimer = 0;
    }
    if (!started) {
      started = true;
      bannerText = "";
      bannerTimer = 0;
    }
    birdVy = FLAP_VY;
    AudioManager.playFlap();
    for (let i = 0; i < 3; i++) {
      feathers.push({
        x: birdX - 8 + Math.random() * 4,
        y: birdY + Math.random() * 4,
        vx: -0.9 - Math.random() * 0.6,
        vy: 0.4 + Math.random() * 0.7,
        life: 20
      });
    }
  }

  function init(canvasEl, cbs) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    callbacks = cbs || {};

    canvas.addEventListener("pointerdown", (e) => {
      if (!running || isPaused) return;
      e.preventDefault();
      flap();
    });

    window.addEventListener("keydown", (e) => {
      if (!running || isPaused) return;
      if (e.code === "Space" || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (e.repeat) return; // holding the key must not auto-flap
        flap();
      }
    });
  }

  function start() {
    birdY = 130;
    birdVy = 0;
    birdTilt = 0;
    score = 0;
    candies = 0;
    edgeChain = 0;
    pipesPassed = 0;
    pipesSpawned = 0;
    pipes = [];
    feathers = [];
    popups = [];
    pipeTimer = 50;
    milestonesHit = new Set();
    skyFrom = 0;
    skyTo = 0;
    skyMix = 1;
    started = false;
    bannerText = "Chạm (hoặc Space) để bắt đầu bay! 🪽";
    bannerTimer = 9999;
    frame = 0;
    lastTime = 0;
    acc = 0;
    running = true;
    isPaused = false;
    holdUntilTap = false;

    if (callbacks.onHudUpdate) callbacks.onHudUpdate({ score, candies, livesText: "🪽" });
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    isPaused = false;
    holdUntilTap = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function spawnPipe() {
    pipesSpawned++;
    // First 2 pipes give extra-wide onboarding comfort, then classic steady 88px gap
    const fork = pipesSpawned % 5 === 0;
    const gap = fork ? 140 : pipesSpawned <= 2 ? 104 : 88;
    const minTop = 30;
    const maxTop = 250 - gap - 30;
    const topH = minTop + Math.floor(Math.random() * (maxTop - minTop));
    pipes.push({
      x: 252,
      w: 28,
      topH,
      gap,
      passed: false,
      fork,
      pickup: fork ? "candy" : Math.random() < 0.8 ? (Math.random() < 0.35 ? "heart" : "candy") : null,
      candyTaken: false
    });
  }

  function endGame(reason) {
    running = false;
    AudioManager.playBonk();
    if (callbacks.onGameOver) {
      callbacks.onGameOver({ score, candies, reason });
    }
  }

  function milestone(label, amount, duration) {
    const gain = callbacks.candyGain?.(candies, amount) ?? amount;
    candies += amount;
    bannerText = gain ? `${label} +${gain} 🍬` : label;
    bannerTimer = duration;
    AudioManager.playPowerup();
  }

  function update() {
    frame++;
    const phase = skyPhaseOf(score);
    if (phase !== skyTo) {
      skyFrom = skyMix >= 0.5 ? skyTo : skyFrom; // a new change mid-fade starts from whichever sky shows most
      skyTo = phase;
      skyMix = 0;
    }
    if (skyMix < 1) {
      skyMix = Math.min(1, skyMix + 1 / SKY_FADE_STEPS);
      if (skyMix >= 1) skyFrom = skyTo;
    }
    if (holdUntilTap) return; // frozen until the first tap after resume
    if (bannerTimer > 0 && started) bannerTimer--;

    // "Get Ready!" gentle hover until first tap
    if (!started) {
      birdY = 130 + Math.sin(frame * 0.08) * 5;
      birdTilt = 0;
      return;
    }

    birdVy += GRAVITY;
    if (birdVy > MAX_FALL) birdVy = MAX_FALL;
    birdY += birdVy;

    // Classic Flappy Bird rotation feel: snap nose up on flap, pitch down smoothly on dive
    const targetTilt = birdVy < 0 ? -0.35 : Math.min(0.65, birdVy * 0.16);
    birdTilt += (targetTilt - birdTilt) * 0.25;

    if (birdY < 10) {
      birdY = 10;
      birdVy = 0;
    }
    if (birdY > 248) {
      endGame("Bông hạ cánh hơi mạnh mất rồi! 😅");
      return;
    }

    pipeTimer--;
    if (pipeTimer <= 0) {
      spawnPipe();
      pipeTimer = PIPE_INTERVAL;
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
      const p = pipes[i];
      p.x -= SCROLL_SPEED;

      if (!p.passed && p.x + p.w < birdX) {
        p.passed = true;
        pipesPassed++;
        const distTop = birdY - 4 - p.topH;
        const distBot = p.topH + p.gap - (birdY + 4);
        const nearMiss = Math.min(distTop, distBot) < 10;
        edgeChain = nearMiss ? edgeChain + 1 : 0;
        if (edgeChain === 2) {
          score += 20;
          edgeChain = 0;
          popups.push({ x: 105, y: birdY + 20, text: "Sát mép ×2! +20", color: "#90384e", life: 55 });
        }
        score += nearMiss ? 15 : 10;
        if (pipesPassed % 4 === 0) candies += 1;
        AudioManager.playCombo(Math.floor(score / 10));
        popups.push({
          x: birdX,
          y: birdY - 14,
          text: nearMiss ? "Suýt chạm! +15 ✨" : "+10",
          color: nearMiss ? "#D97706" : "#E46B94",
          life: 32
        });

        if (score >= 160 && !milestonesHit.has(160)) {
          milestonesHit.add(160);
          milestonesHit.add(100);
          milestonesHit.add(50);
          milestone("⭐ Bay xuyên đêm luôn!", 3, 100);
        } else if (score >= 100 && !milestonesHit.has(100)) {
          milestonesHit.add(100);
          milestonesHit.add(50);
          milestone("🌙 Hoàng hôn tới rồi!", 2, 100);
        } else if (score >= 50 && !milestonesHit.has(50)) {
          milestonesHit.add(50);
          bannerText = "✨ 50 điểm! Đúng nhịp Flappy rồi!";
          bannerTimer = 90;
          AudioManager.playPowerup();
        }

        if (callbacks.onHudUpdate) callbacks.onHudUpdate({ score, candies, livesText: "🪽" });
      }

      if (p.pickup && !p.candyTaken) {
        const cx = p.x + p.w / 2;
        const middle = p.topH + p.gap / 2;
        const cy = middle + (p.fork ? 38 : 0);
        if (p.fork && Math.abs(birdX - cx) < 12 && Math.abs(birdY - (middle - 38)) < 11) {
          p.candyTaken = true;
          score += 25;
          AudioManager.playPowerup();
          popups.push({ x: cx, y: middle - 48, text: "Vòng sao +25", color: "#90384e", life: 38 });
          callbacks.onHudUpdate?.({ score, candies, livesText: "🪽" });
        }
        if (Math.abs(birdX - cx) < 14 && Math.abs(birdY - cy) < 14) {
          p.candyTaken = true;
          const gain = callbacks.candyGain?.(candies, 1) ?? 1;
          candies++;
          score += 5;
          if (gain) AudioManager.playCandy();
          else AudioManager.playClick();
          popups.push({ x: cx, y: cy - 8, text: gain ? "+1 🍬" : "+5 điểm", color: "#E46B94", life: 32 });
          if (callbacks.onHudUpdate) callbacks.onHudUpdate({ score, candies, livesText: "🪽" });
        }
      }

      // Forgiving hitbox
      const hitX = birdX + 5 > p.x && birdX - 5 < p.x + p.w;
      const hitTop = birdY - 4 < p.topH;
      const hitBot = birdY + 4 > p.topH + p.gap;
      const hitDivider = p.fork && Math.abs(birdY - (p.topH + p.gap / 2)) < 10;
      if (hitX && (hitTop || hitBot || hitDivider)) {
        endGame("Ơ kìa bảo 'tôi bay mà' sao lại đụng cột hoa phượng rồi! 😂");
        return;
      }

      if (p.x + p.w < -10) {
        pipes.splice(i, 1);
      }
    }

    for (let i = feathers.length - 1; i >= 0; i--) {
      feathers[i].x += feathers[i].vx;
      feathers[i].y += feathers[i].vy;
      feathers[i].life--;
      if (feathers[i].life <= 0) feathers.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 0.7;
      popups[i].life--;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }
  }

  // One sky (0 day, 1 sunset, 2 night): dithered gradient, sun or tonight's real moon and twinkling stars, then two layers
  // of soft clouds drifting left at different speeds (parallax). Reduced motion: clouds hold still, stars don't twinkle.
  function drawSky(k) {
    const P = PixelSprites;
    const calm = Boolean(reduceMotionQuery && reduceMotionQuery.matches);
    const f = calm ? 0 : frame;
    const clip = { x0: 0, y0: 0, x1: 240, y1: 254 };
    P.drawSkyBands(ctx, 0, 0, 240, 254, SKIES[k]);
    if (k === 0) {
      P.drawSun(ctx, 196, 48, 9, { core: "#FFFDF0", rim: "#FFF0B8", glow: "255, 246, 200" }, 6, clip);
    } else if (k === 1) {
      P.drawSun(ctx, 172, 246, 13, { core: "#FFE38F", rim: "#FFB561", glow: "255, 176, 112" }, 6, clip); // touching the ground
    } else {
      P.drawStars(ctx, NIGHT_STARS, frame, calm);
      const moon = window.Amlich && window.Amlich.moonAge ? window.Amlich.moonAge(new Date()).phase : 0.3;
      P.drawMoon(ctx, 196, 46, 7, moon);
    }
    const pal = SKY_CLOUDS[k];
    const cx = (start, speed, w) => P.cloudX(start, -speed, f, 0, 240, w);
    if (k === 1) {
      P.drawSoftCloud(ctx, cx(40, 0.1, 34), 70, "streak", pal, clip);
      P.drawSoftCloud(ctx, cx(170, 0.14, 34), 128, "streak", pal, clip);
      P.drawSoftCloud(ctx, cx(100, 0.3, 27), 40, "puffy", pal, clip);
      P.drawSoftCloud(ctx, cx(10, 0.36, 34), 176, "streak", pal, clip);
    } else {
      P.drawSoftCloud(ctx, cx(90, 0.12, 17), 70, "small", pal, clip);
      P.drawSoftCloud(ctx, cx(210, 0.1, 17), 150, "small", pal, clip);
      if (k === 0) {
        P.drawSoftCloud(ctx, cx(150, 0.3, 27), 36, "puffy", pal, clip);
        P.drawSoftCloud(ctx, cx(20, 0.34, 27), 104, "puffy", pal, clip);
      }
    }
  }

  function draw() {
    const pointsOnly = callbacks.candyGain?.(candies, 1) === 0;
    const px = PixelSprites.px;
    drawSky(skyFrom);
    if (skyMix < 1) {
      ctx.globalAlpha = skyMix;
      drawSky(skyTo);
      ctx.globalAlpha = 1;
    }

    pipes.forEach((p) => {
      px(ctx, p.x + 2, 0, p.w - 4, p.topH, "#59A96A");
      px(ctx, p.x + 5, 0, 4, p.topH, "#7ED08E");
      px(ctx, p.x, p.topH - 8, p.w, 8, "#478A56");
      px(ctx, p.x + 3, p.topH - 6, 5, 4, "#E84A4A");
      px(ctx, p.x + 18, p.topH - 5, 5, 3, "#FF7A70");

      const botY = p.topH + p.gap;
      const botH = 254 - botY;
      px(ctx, p.x + 2, botY, p.w - 4, botH, "#59A96A");
      px(ctx, p.x + 5, botY, 4, botH, "#7ED08E");
      px(ctx, p.x, botY, p.w, 8, "#478A56");
      px(ctx, p.x + 5, botY + 2, 5, 4, "#E84A4A");
      px(ctx, p.x + 16, botY + 2, 4, 3, "#FF7A70");

      if (p.fork) {
        const mid = p.topH + p.gap / 2;
        px(ctx, p.x, mid - 6, p.w, 12, "#814358");
        px(ctx, p.x + 2, mid - 4, p.w - 4, 8, "#ff9875");
        if (!p.candyTaken) {
          const x = p.x + p.w / 2, y = mid - 38;
          ctx.beginPath();
          ctx.arc(x, y, 12, 0, 2 * Math.PI);
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#bb5d16";
          ctx.stroke();
          PixelSprites.drawCatchItem(ctx, { x, y, kind: "star" }, frame);
        }
      }
      if (p.pickup && !p.candyTaken) {
        PixelSprites.drawCatchItem(
          ctx,
          { x: p.x + p.w / 2, y: p.topH + p.gap / 2 + (p.fork ? 38 : 0), kind: pointsOnly ? "star" : p.pickup },
          frame
        );
      }
    });

    px(ctx, 0, 254, 240, 26, "#E3B896");
    px(ctx, 0, 254, 240, 4, "#67B374");
    const gStep = started ? (frame % 16) : 0;
    for (let gx = -gStep; gx < 240; gx += 16) {
      px(ctx, gx, 258, 8, 3, "#CC9C78");
    }

    feathers.forEach((f) => {
      px(ctx, f.x, f.y, 3, 2, "#FFF0F5");
    });

    // Winged Bé Bông with authentic Flappy Bird pitch rotation
    ctx.save();
    ctx.translate(birdX, birdY);
    ctx.rotate(birdTilt);
    const wingY = birdVy < 0 ? -3 : 1;
    px(ctx, -11, -6 + wingY, 6, 4, "#FFFFFF");
    px(ctx, -10, -8 + wingY, 4, 3, "#FFF5FA");
    PixelSprites.drawBong(ctx, 0, 7, 1, birdVy < 0 ? "happy" : "idle", frame);
    ctx.restore();

    if (bannerTimer > 0 && bannerText) {
      ctx.fillStyle = "rgba(255, 250, 243, 0.94)";
      ctx.fillRect(14, 14, 212, 22);
      ctx.strokeStyle = "#4A302C";
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, 212, 22);
      ctx.fillStyle = "#E46B94";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(bannerText, 120, 29);
      ctx.textAlign = "left";
    }

    popups.forEach((p) => {
      ctx.globalAlpha = Math.min(1, p.life / 16);
      ctx.fillStyle = p.color;
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.textAlign = "left";
      ctx.globalAlpha = 1;
    });
  }

  function loop(now) {
    if (!running) return;
    if (!lastTime) lastTime = now;
    const dt = Math.min(80, Math.max(0, now - lastTime));
    lastTime = now;
    acc += dt;
    while (acc >= FIXED_STEP && running) {
      update();
      acc -= FIXED_STEP;
    }
    if (running) {
      draw();
      rafId = requestAnimationFrame(loop);
    }
  }


  // Suspend keeps the run (score, positions) while the player is in the menu / another app; resume continues it.
  function suspend() {
    if (!running) return;
    isPaused = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resume() {
    if (!running || !isPaused) return false;
    isPaused = false;
    lastTime = 0;
    acc = 0;
    if (started) {
      holdUntilTap = true;
      bannerText = "Chạm (hoặc Space) để bay tiếp! 🪽";
      bannerTimer = 9999;
    }
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
    return true;
  }

  // Frozen frame + dim layer; the HTML overlay (app.js) shows the "paused" text and the resume button.
  function drawPausedPreview() {
    if (!running || !isPaused || !ctx) return;
    draw();
    ctx.fillStyle = "rgba(40, 24, 20, 0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  return {
    init,
    start,
    stop,
    suspend,
    resume,
    drawPausedPreview,
    isPaused: () => isPaused,
    isRunning: () => running,
    getHud: () => ({ score, candies, livesText: "🪽" })
  };
})();
