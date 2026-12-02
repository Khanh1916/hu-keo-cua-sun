// Quán Bánh Mì Cay Của Sún — serve the customers at the counter before they lose patience.
// Tap "Bánh mì" first, add the fillings the bubble asks for (any order), then tap the customer to hand it over.
// Some customers only want "Trà đá". Three customers leaving angry closes the shop.
// Timing is fixed-step 60 Hz (patience, spawns, animations all count update() steps, never rAF frames).
window.BanhMiGame = (() => {
  const W = 240;
  const H = 280;
  const FIXED_STEP = 1000 / 60;
  const MAX_LIVES = 3;

  // Layout (canvas pixels)
  const SLOT_X = [42, 120, 198];
  const CUSTOMER_FEET_Y = 114; // head and shoulders show above the counter, legs are hidden
  const COUNTER_Y = 106;
  const BUBBLE_BOTTOM = 72;
  const MSG_Y = 182;
  const BTN_TOP = 188;
  const BTN_W = 60;
  const BTN_H = 46;

  const ING = {
    banh: "Bánh mì",
    pate: "Pate",
    cha: "Chả",
    ruoc: "Ruốc",
    dua: "Dưa góp",
    ot: "Tương ớt",
    tra: "Trà đá",
    bo: "Bỏ đi"
  };
  const BUTTONS = ["banh", "pate", "cha", "ruoc", "dua", "ot", "tra", "bo"];
  const FILLINGS = ["pate", "cha", "ruoc", "dua", "ot"];
  const KEY_TO_ING = { 1: "banh", 2: "pate", 3: "cha", 4: "ruoc", 5: "dua", 6: "ot", 7: "tra", 8: "bo", 0: "bo" };
  const KEY_TO_SLOT = { q: 0, w: 1, e: 2 };

  const NEIGHBOURS = [
    { hair: "#3A2A24", skin: "#F3C9A8", shirt: "#E86A7E", long: true },
    { hair: "#1F1A18", skin: "#D9A57E", shirt: "#3F8F5A", cap: "#2E6FB7" },
    { hair: "#2A1F1C", skin: "#F6D2B5", shirt: "#F2C14E", long: true },
    { hair: "#BDB6B0", skin: "#E2B48F", shirt: "#4E6A8F" }
  ];
  const LINES = {
    khanh: { happy: ["Ngon quá em ơi 💕", "Thơm em một cái 😘"], angry: ["Anh muộn làm mất 🥺"] },
    bong: { happy: ["Meo~ pate ngon!", "Rừ rừ… 🐟"], angry: ["Meo! (giận dỗi)"] },
    neighbour: { happy: ["Cảm ơn cháu!", "Ngon thế!", "Chuẩn vị HP!", "Mai lại ghé!"], angry: ["Lâu quá à 😤", "Thôi quán khác…"] }
  };

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let callbacks = {};
  let running = false;
  let isPaused = false;
  let lastTime = 0;
  let acc = 0;

  let frame = 0;
  let score = 0;
  let candies = 0;
  let lives = MAX_LIVES;
  let served = 0;
  let khanhServed = 0;
  let combo = 0;
  let customers = [];
  let tray = null; // null | { kind: "banh" | "tra", fillings: [] }
  let spawnTimer = 0;
  let endTimer = 0; // > 0: the last customer is walking off, then the run ends
  let msg = "";
  let msgColor = "#4A302C";
  let msgTimer = 0;
  let pressedId = "";
  let pressedTimer = 0;
  let popups = [];
  let hearts = [];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const hud = () => ({ score, candies, lives });
  const pushHud = () => { if (callbacks.onHudUpdate) callbacks.onHudUpdate(hud()); };

  function say(text, color = "#4A302C") {
    msg = text;
    msgColor = color;
    msgTimer = 110;
  }

  // ---------------------------------------------------------------- game rules
  function maxCustomers() {
    return served < 3 ? 2 : 3;
  }

  function spawnInterval() {
    return Math.max(110, 250 - served * 8);
  }

  function makeOrder(kind) {
    if (kind === "bong") return { kind: "banh", fillings: ["pate"] };
    if (served >= 3 && Math.random() < 0.2) return { kind: "tra", fillings: [] };
    const maxN = Math.min(4, 1 + Math.floor(served / 4));
    const minN = Math.max(1, maxN - 1);
    const n = minN + Math.floor(Math.random() * (maxN - minN + 1));
    const pool = FILLINGS.slice().sort(() => Math.random() - 0.5).slice(0, n);
    return { kind: "banh", fillings: FILLINGS.filter((f) => pool.includes(f)) };
  }

  function spawnCustomer() {
    const used = new Set(customers.map((c) => c.slot));
    const free = [0, 1, 2].filter((s) => !used.has(s));
    if (!free.length || customers.length >= maxCustomers()) return false;
    const slot = pick(free);
    const roll = Math.random();
    const kind = roll < 0.15 ? "khanh" : roll < 0.25 ? "bong" : "neighbour";
    const order = makeOrder(kind);
    const difficulty = Math.max(0.55, 1 - served * 0.025);
    const patienceMax = Math.round((900 + 150 * order.fillings.length) * difficulty * (kind === "khanh" ? 1.3 : 1));
    const fromLeft = slot === 0 || (slot === 1 && Math.random() < 0.5);
    customers.push({
      slot,
      kind,
      look: pick(NEIGHBOURS),
      order,
      patience: patienceMax,
      patienceMax,
      state: "enter",
      t: 0,
      fromX: fromLeft ? -20 : W + 20,
      x: fromLeft ? -20 : W + 20,
      exitX: fromLeft ? -24 : W + 24
    });
    return true;
  }

  function sameOrder(a, b) {
    if (!a || !b || a.kind !== b.kind) return false;
    if (a.fillings.length !== b.fillings.length) return false;
    return a.fillings.every((f) => b.fillings.includes(f));
  }

  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 50 });
  }

  function tapIngredient(id) {
    if (!running || isPaused || endTimer > 0 || !ING[id]) return;
    pressedId = id;
    pressedTimer = 8;
    if (id === "bo") {
      if (tray) {
        tray = null;
        say("Đã bỏ món đang làm 🗑️");
        AudioManager.playClick();
      }
      return;
    }
    if (id === "banh" || id === "tra") {
      if (tray) {
        say(tray.kind === "tra" ? "Tay đang cầm trà đá, giao hoặc bỏ đi đã" : "Đang làm dở bánh, giao hoặc bỏ đi đã", "#C2455A");
        AudioManager.playBonk();
        return;
      }
      tray = { kind: id, fillings: [] };
      AudioManager.playClick();
      return;
    }
    // a filling
    if (!tray) {
      say("Lấy bánh mì trước đã nha 🥖", "#C2455A");
      AudioManager.playBonk();
      return;
    }
    if (tray.kind === "tra") {
      say(`Trà đá mà cho ${ING[id].toLowerCase()} thì chịu 😂`, "#C2455A");
      AudioManager.playBonk();
      return;
    }
    if (tray.fillings.includes(id)) {
      say(`Có ${ING[id].toLowerCase()} rồi nè`);
      return;
    }
    tray.fillings.push(id);
    AudioManager.playNote();
  }

  function deliverTo(c) {
    if (!running || isPaused || endTimer > 0 || !c) return;
    if (c.state !== "wait" && c.state !== "enter") return;
    if (!tray) {
      say("Tay chưa cầm món nào nè 😅", "#C2455A");
      return;
    }
    const lineX = SLOT_X[c.slot];
    if (sameOrder(tray, c.order)) {
      served++;
      combo++;
      const speedBonus = Math.round((10 * c.patience) / c.patienceMax);
      let points = 10 + 3 * c.order.fillings.length + speedBonus + (combo >= 3 ? 5 : 0);
      if (c.kind === "khanh") {
        points += 5;
        candies += 1;
        khanhServed++;
      }
      if (served % 4 === 0) {
        candies += 1;
        say(`🎉 Đã bán ${served} món! +1 🍬`, "#E46B94");
        AudioManager.playPowerup();
      } else {
        AudioManager.playCandy();
      }
      if (combo >= 3) AudioManager.playCombo(combo);
      score += points;
      c.state = "happy";
      c.t = 0;
      addPopup(lineX, BUBBLE_BOTTOM - 4, pick(LINES[c.kind].happy), "#E46B94");
      addPopup(lineX, BUBBLE_BOTTOM + 10, `+${points}${c.kind === "khanh" ? " +1🍬" : ""}`, "#2F9E44");
      for (let i = 0; i < 4; i++) {
        hearts.push({ x: lineX - 8 + Math.random() * 16, y: 84 + Math.random() * 8, vy: -0.6 - Math.random() * 0.4, life: 40 });
      }
      tray = null;
      pushHud();
    } else {
      combo = 0;
      c.patience = Math.max(0, c.patience - Math.round(c.patienceMax * 0.25));
      addPopup(lineX, BUBBLE_BOTTOM - 4, "Không phải món này 😅", "#C2455A");
      say("Sai món rồi, làm lại nha", "#C2455A");
      AudioManager.playBonk();
      tray = null;
    }
  }

  function customerAt(x, y) {
    if (y > CUSTOMER_FEET_Y || y < 24) return null;
    let best = null;
    let bestD = 40;
    customers.forEach((c) => {
      if (c.state !== "wait" && c.state !== "enter") return;
      const d = Math.abs(SLOT_X[c.slot] - x);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    });
    return best;
  }

  function handleTap(x, y) {
    if (!running || isPaused || endTimer > 0) return;
    if (y >= BTN_TOP) {
      const col = Math.max(0, Math.min(3, Math.floor(x / BTN_W)));
      const row = Math.max(0, Math.min(1, Math.floor((y - BTN_TOP) / BTN_H)));
      tapIngredient(BUTTONS[row * 4 + col]);
      return;
    }
    const c = customerAt(x, y);
    if (c) deliverTo(c);
  }

  function endGame() {
    running = false;
    AudioManager.playBonk();
    const reason = served === 0
      ? "Chưa bán được chiếc nào mà khách đã bỏ về hết 😅 Thử lại nha!"
      : `Hôm nay quán bán được ${served} món, khách khen ngon lắm! 🥖`;
    if (callbacks.onGameOver) callbacks.onGameOver({ score, candies, reason, served, khanhServed });
  }

  // ---------------------------------------------------------------- fixed-step update
  function update() {
    frame++;
    if (msgTimer > 0) msgTimer--;
    if (pressedTimer > 0) pressedTimer--;

    if (endTimer > 0) {
      endTimer--;
      if (endTimer === 0) {
        endGame();
        return;
      }
    } else {
      spawnTimer--;
      if (spawnTimer <= 0) {
        spawnCustomer();
        spawnTimer = spawnInterval();
      }
      // An empty counter fills quickly
      if (!customers.length && spawnTimer > 40) spawnTimer = 40;
    }

    for (let i = customers.length - 1; i >= 0; i--) {
      const c = customers[i];
      c.t++;
      const home = SLOT_X[c.slot];
      if (c.state === "enter") {
        const k = Math.min(1, c.t / 30);
        c.x = c.fromX + (home - c.fromX) * k;
        if (k >= 1) {
          c.state = "wait";
          c.t = 0;
        }
      } else if (c.state === "wait") {
        if (endTimer === 0) c.patience--;
        if (c.patience <= 0) {
          c.state = "angry";
          c.t = 0;
          combo = 0;
          lives = Math.max(0, lives - 1);
          addPopup(home, BUBBLE_BOTTOM - 4, pick(LINES[c.kind].angry), "#C2455A");
          AudioManager.playBonk();
          pushHud();
          if (lives <= 0) endTimer = 50;
        }
      } else if (c.state === "happy" || c.state === "angry") {
        if (c.t > 30) {
          c.x += c.exitX < home ? -3 : 3;
          if (c.x < -24 || c.x > W + 24) customers.splice(i, 1);
        }
      }
    }
    // The customer who is still waiting when the shop closes stops counting down (endTimer branch above).

    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 0.5;
      if (--popups[i].life <= 0) popups.splice(i, 1);
    }
    for (let i = hearts.length - 1; i >= 0; i--) {
      hearts[i].y += hearts[i].vy;
      if (--hearts[i].life <= 0) hearts.splice(i, 1);
    }
  }

  // ---------------------------------------------------------------- drawing (no state changes below)
  function r(ox, oy, s, x, y, w, h, color) {
    PixelSprites.px(ctx, ox + x * s, oy + y * s, w * s, h * s, color);
  }

  // 10x10 icons, scaled by s
  function drawIcon(id, ox, oy, s) {
    switch (id) {
      case "banh":
        r(ox, oy, s, 1, 3, 8, 4, "#D08A3A");
        r(ox, oy, s, 0, 4, 10, 2, "#D08A3A");
        r(ox, oy, s, 2, 3, 6, 1, "#E9B062");
        r(ox, oy, s, 3, 4, 1, 1, "#F6D49A");
        r(ox, oy, s, 6, 4, 1, 1, "#F6D49A");
        r(ox, oy, s, 1, 7, 8, 1, "#A8682A");
        break;
      case "pate":
        r(ox, oy, s, 1, 4, 8, 5, "#E6DED2");
        r(ox, oy, s, 1, 3, 8, 1, "#B9B0A4");
        r(ox, oy, s, 2, 5, 6, 3, "#A9714A");
        r(ox, oy, s, 3, 4, 4, 1, "#C08A5E");
        break;
      case "cha":
        r(ox, oy, s, 2, 1, 6, 8, "#EBCB9F");
        r(ox, oy, s, 1, 2, 8, 6, "#EBCB9F");
        r(ox, oy, s, 1, 2, 1, 6, "#8A6A3E");
        r(ox, oy, s, 4, 4, 1, 1, "#C9A27A");
        r(ox, oy, s, 6, 3, 1, 1, "#C9A27A");
        r(ox, oy, s, 5, 6, 1, 1, "#C9A27A");
        break;
      case "ruoc":
        r(ox, oy, s, 1, 4, 8, 4, "#E2B15B");
        r(ox, oy, s, 2, 3, 2, 1, "#E2B15B");
        r(ox, oy, s, 5, 2, 3, 2, "#E2B15B");
        r(ox, oy, s, 0, 5, 1, 2, "#C8923A");
        r(ox, oy, s, 3, 5, 1, 1, "#F3D28B");
        r(ox, oy, s, 6, 4, 1, 1, "#F3D28B");
        r(ox, oy, s, 2, 7, 6, 1, "#C8923A");
        break;
      case "dua":
        r(ox, oy, s, 1, 2, 2, 7, "#F08A3C");
        r(ox, oy, s, 4, 1, 2, 8, "#F4F1E4");
        r(ox, oy, s, 4, 1, 2, 1, "#CFC8B0");
        r(ox, oy, s, 7, 2, 2, 7, "#F08A3C");
        r(ox, oy, s, 1, 2, 2, 1, "#C9692A");
        r(ox, oy, s, 7, 2, 2, 1, "#C9692A");
        break;
      case "ot":
        r(ox, oy, s, 2, 3, 6, 3, "#D93636");
        r(ox, oy, s, 1, 5, 2, 2, "#D93636");
        r(ox, oy, s, 0, 6, 1, 2, "#B82A2A");
        r(ox, oy, s, 7, 2, 2, 2, "#2E9E4A");
        r(ox, oy, s, 3, 3, 2, 1, "#F07A6A");
        break;
      case "tra":
        r(ox, oy, s, 2, 1, 6, 8, "#DCCFB0");
        r(ox, oy, s, 3, 3, 4, 5, "#C98A3A");
        r(ox, oy, s, 4, 3, 2, 2, "#FFFFFF");
        r(ox, oy, s, 6, 0, 1, 4, "#E46B94");
        r(ox, oy, s, 2, 9, 6, 1, "#A89C80");
        break;
      case "bo":
        r(ox, oy, s, 2, 3, 6, 6, "#9A9A9A");
        r(ox, oy, s, 1, 2, 8, 1, "#6E6E6E");
        r(ox, oy, s, 4, 1, 2, 1, "#6E6E6E");
        r(ox, oy, s, 3, 4, 1, 4, "#7A7A7A");
        r(ox, oy, s, 6, 4, 1, 4, "#7A7A7A");
        break;
      default:
        break;
    }
  }

  function text(str, x, y, color, size = 9, align = "center") {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px sans-serif`;
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
    ctx.textAlign = "left";
  }

  function drawBackground() {
    const px = PixelSprites.px;
    // street behind the customers
    px(ctx, 0, 0, W, COUNTER_Y, "#DCEFFF");
    px(ctx, 0, 56, 70, 46, "#F6D7C3");
    px(ctx, 74, 46, 60, 56, "#E9E0F5");
    px(ctx, 138, 60, 50, 42, "#FCE6B8");
    px(ctx, 192, 50, 48, 52, "#D6EED9");
    for (let wx = 8; wx < W; wx += 22) {
      px(ctx, wx, 66, 8, 8, "rgba(74, 48, 44, 0.12)");
    }
    px(ctx, 0, COUNTER_Y - 8, W, 8, "#C9C3BA"); // pavement
    // clouds
    px(ctx, 18, 30, 26, 6, "#FFFFFF");
    px(ctx, 24, 26, 14, 5, "#FFFFFF");
    px(ctx, 168, 34, 22, 5, "#FFFFFF");
    px(ctx, 173, 30, 11, 4, "#FFFFFF");
    // awning
    px(ctx, 0, 0, W, 12, "#D94F4F");
    text("BÁNH MÌ CAY · SÚN", W / 2, 9, "#FFF4E2", 8);
    for (let sx = 0; sx < W; sx += 16) {
      px(ctx, sx, 12, 8, 8, "#D94F4F");
      px(ctx, sx + 8, 12, 8, 8, "#FFF4E2");
      px(ctx, sx + 1, 20, 6, 2, "#D94F4F");
      px(ctx, sx + 9, 20, 6, 2, "#FFF4E2");
    }
  }

  function drawNeighbour(c, mood) {
    const px = PixelSprites.px;
    const L = c.look;
    const bob = mood === "happy" ? Math.round(Math.sin(frame * 0.25)) : (frame % 40 < 20 ? 0 : 1);
    const x = Math.round(c.x - 8);
    const y = CUSTOMER_FEET_Y - 30 + bob;
    if (L.long) px(ctx, x + 2, y + 2, 12, 12, L.hair);
    px(ctx, x + 2, y + 12, 12, 14, L.shirt);
    px(ctx, x, y + 13, 2, 9, L.shirt);
    px(ctx, x + 14, y + 13, 2, 9, L.shirt);
    px(ctx, x, y + 22, 2, 2, L.skin);
    px(ctx, x + 14, y + 22, 2, 2, L.skin);
    px(ctx, x + 3, y + 3, 10, 9, L.skin);
    px(ctx, x + 2, y + 1, 12, 4, L.hair);
    px(ctx, x + 2, y + 3, 2, 4, L.hair);
    px(ctx, x + 12, y + 3, 2, 4, L.hair);
    if (L.cap) {
      px(ctx, x + 1, y, 14, 3, L.cap);
      px(ctx, x + 9, y + 3, 7, 1, L.cap);
    }
    const ink = "#2A2224";
    if (mood === "happy") {
      px(ctx, x + 5, y + 7, 2, 1, ink);
      px(ctx, x + 9, y + 7, 2, 1, ink);
      px(ctx, x + 4, y + 9, 2, 1, "#F49AAE");
      px(ctx, x + 10, y + 9, 2, 1, "#F49AAE");
      px(ctx, x + 7, y + 10, 2, 1, "#C2455A");
    } else if (mood === "angry") {
      px(ctx, x + 4, y + 5, 3, 1, ink);
      px(ctx, x + 9, y + 5, 3, 1, ink);
      px(ctx, x + 5, y + 7, 2, 1, ink);
      px(ctx, x + 9, y + 7, 2, 1, ink);
      px(ctx, x + 6, y + 10, 4, 1, ink);
    } else {
      px(ctx, x + 5, y + 6, 2, 2, ink);
      px(ctx, x + 9, y + 6, 2, 2, ink);
      px(ctx, x + 7, y + 10, 2, 1, "#B0605A");
    }
  }

  function drawCustomer(c) {
    const mood = c.state === "happy" ? "happy" : c.state === "angry" ? "angry" : "idle";
    if (c.kind === "khanh") {
      PixelSprites.drawKhanh(ctx, c.x, CUSTOMER_FEET_Y, mood === "happy" ? "happy" : "idle", frame);
    } else if (c.kind === "bong") {
      PixelSprites.drawBong(ctx, c.x, COUNTER_Y + 2, c.x < SLOT_X[c.slot] ? 1 : -1, mood === "happy" ? "happy" : "idle", frame);
    } else {
      drawNeighbour(c, mood);
    }
    if (mood === "angry") {
      const px = PixelSprites.px;
      const ax = Math.round(c.x + 10);
      const ay = c.kind === "bong" ? 92 : 86;
      px(ctx, ax, ay, 2, 4, "#E03131");
      px(ctx, ax + 4, ay, 2, 4, "#E03131");
      px(ctx, ax - 1, ay + 1, 8, 2, "#E03131");
    }
  }

  function drawBubble(c) {
    if (c.state !== "wait" && c.state !== "enter") return;
    const px = PixelSprites.px;
    const cx = Math.round(c.x);
    const isTea = c.order.kind === "tra";
    const icons = isTea ? ["tra"] : c.order.fillings;
    const perRow = 2;
    const rows = Math.ceil(icons.length / perRow);
    const cols = Math.min(perRow, icons.length);
    const w = cols * 22 + 6 + (isTea ? 0 : 6);
    const h = rows * 22 + 4;
    const left = cx - Math.round(w / 2);
    const top = BUBBLE_BOTTOM - h;
    px(ctx, left, top, w, h, "#4A302C");
    px(ctx, left + 1, top + 1, w - 2, h - 2, "#FFFDF9");
    px(ctx, cx - 2, BUBBLE_BOTTOM, 4, 3, "#4A302C");
    px(ctx, cx - 1, BUBBLE_BOTTOM, 2, 2, "#FFFDF9");
    const startX = left + 3 + (isTea ? 0 : 6);
    icons.forEach((id, i) => {
      drawIcon(id, startX + (i % perRow) * 22, top + 3 + Math.floor(i / perRow) * 22, 2);
    });
    if (!isTea) drawIcon("banh", left - 4, top + Math.round(h / 2) - 5, 1); // a little baguette badge: "bánh mì with…"

    // patience bar
    const frac = Math.max(0, c.patience / c.patienceMax);
    const barColor = frac > 0.5 ? "#40C057" : frac > 0.25 ? "#FAB005" : "#FA5252";
    px(ctx, cx - 20, BUBBLE_BOTTOM + 4, 40, 4, "#4A302C");
    px(ctx, cx - 19, BUBBLE_BOTTOM + 5, Math.round(38 * frac), 2, barColor);
  }

  function drawCounter() {
    const px = PixelSprites.px;
    px(ctx, 0, COUNTER_Y, W, 8, "#B97B4A");
    px(ctx, 0, COUNTER_Y, W, 2, "#D99A66");
    px(ctx, 0, COUNTER_Y + 8, W, MSG_Y - 8 - COUNTER_Y, "#E8B07A");
    for (let y = COUNTER_Y + 20; y < MSG_Y - 10; y += 14) px(ctx, 0, y, W, 1, "#D49A64");
    // chilli jar (left) and baguette basket (right)
    px(ctx, 14, 124, 22, 26, "#4A302C");
    px(ctx, 15, 125, 20, 24, "#F6E7E1");
    px(ctx, 16, 132, 18, 16, "#D93636");
    px(ctx, 13, 121, 24, 4, "#8C5A3A");
    text("ỚT", 25, 162, "#8C3A2A", 8);
    px(ctx, 198, 136, 30, 14, "#A8743F");
    px(ctx, 200, 138, 26, 10, "#C99257");
    drawIcon("banh", 199, 126, 1);
    drawIcon("banh", 209, 123, 1);
    drawIcon("banh", 216, 128, 1);
    // cutting board / display with the item being made
    px(ctx, 66, 116, 108, 58, "#4A302C");
    px(ctx, 67, 117, 106, 56, "#FFF8EE");
    if (!tray) {
      text("Chạm Bánh mì hoặc Trà đá", 120, 148, "#B59A86", 8);
      return;
    }
    if (tray.kind === "tra") {
      drawIcon("tra", 105, 120, 3);
      text("Trà đá", 120, 168, "#8C5A3A", 8);
      return;
    }
    // open baguette: bottom half, one coloured layer per filling, top half
    const layerColor = { pate: "#A9714A", cha: "#EBCB9F", ruoc: "#E2B15B", dua: "#F08A3C", ot: "#D93636" };
    const n = tray.fillings.length;
    const baseY = 150;
    px(ctx, 84, baseY, 72, 6, "#D08A3A");
    px(ctx, 86, baseY + 6, 68, 2, "#A8682A");
    tray.fillings.forEach((f, i) => px(ctx, 86, baseY - 3 * (i + 1), 68, 3, layerColor[f]));
    const topY = baseY - 3 * n - 6;
    px(ctx, 86, topY, 68, 6, "#D08A3A");
    px(ctx, 92, topY - 2, 56, 2, "#E9B062");
    px(ctx, 98, topY + 1, 3, 1, "#F6D49A");
    px(ctx, 118, topY + 1, 3, 1, "#F6D49A");
    px(ctx, 138, topY + 1, 3, 1, "#F6D49A");
    // small icons of what is inside
    const iconsW = n * 12;
    tray.fillings.forEach((f, i) => drawIcon(f, 120 - iconsW / 2 + i * 12 + 1, 161, 1));
  }

  function drawButtons() {
    const px = PixelSprites.px;
    px(ctx, 0, BTN_TOP - 2, W, H - BTN_TOP + 2, "#4A302C");
    BUTTONS.forEach((id, i) => {
      const bx = (i % 4) * BTN_W;
      const by = BTN_TOP + Math.floor(i / 4) * BTN_H;
      const down = pressedTimer > 0 && pressedId === id;
      const face = id === "bo" ? "#F1E4DA" : id === "banh" || id === "tra" ? "#FFE8C2" : "#FFF6EA";
      px(ctx, bx + 2, by + 2, BTN_W - 4, BTN_H - 4, down ? "#F4C2D0" : face);
      if (!down) px(ctx, bx + 2, by + BTN_H - 5, BTN_W - 4, 3, "rgba(74, 48, 44, 0.18)");
      drawIcon(id, bx + 20, by + 5 + (down ? 1 : 0), 2);
      text(ING[id], bx + BTN_W / 2, by + 38, "#4A302C", 9);
    });
  }

  function draw() {
    if (!ctx) return;
    drawBackground();
    customers.forEach(drawCustomer);
    drawCounter();
    customers.forEach(drawBubble);
    if (msgTimer > 0 && msg) {
      ctx.globalAlpha = Math.min(1, msgTimer / 20);
      text(msg, W / 2, MSG_Y, msgColor, 9);
      ctx.globalAlpha = 1;
    } else if (combo >= 3) {
      text(`🔥 Chuỗi ${combo} món đúng liền!`, W / 2, MSG_Y, "#D9480F", 9);
    }
    drawButtons();
    hearts.forEach((p) => {
      ctx.globalAlpha = Math.min(1, p.life / 20);
      PixelSprites.px(ctx, p.x, p.y, 3, 3, "#E46B94");
      PixelSprites.px(ctx, p.x + 3, p.y, 3, 3, "#E46B94");
      PixelSprites.px(ctx, p.x + 1, p.y + 3, 4, 2, "#E46B94");
      ctx.globalAlpha = 1;
    });
    popups.forEach((p) => {
      ctx.globalAlpha = Math.min(1, p.life / 16);
      ctx.fillStyle = "rgba(255, 253, 249, 0.85)";
      ctx.font = "bold 9px sans-serif";
      const tw = ctx.measureText(p.text).width;
      const bx = Math.max(2, Math.min(W - tw - 6, p.x - tw / 2 - 2));
      ctx.fillRect(bx, p.y - 9, tw + 4, 12);
      text(p.text, bx + 2 + tw / 2, p.y, p.color, 9);
      ctx.globalAlpha = 1;
    });
  }

  // ---------------------------------------------------------------- loop + public API
  function loop(now) {
    if (!running || isPaused) return;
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

  function init(canvasEl, cbs) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    callbacks = cbs || {};

    canvas.addEventListener("pointerdown", (e) => {
      if (!running || isPaused) return;
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      handleTap(((e.clientX - rect.left) * W) / rect.width, ((e.clientY - rect.top) * H) / rect.height);
    });

    window.addEventListener("keydown", (e) => {
      if (!running || isPaused) return;
      const tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (k in KEY_TO_ING) {
        e.preventDefault();
        tapIngredient(KEY_TO_ING[k]);
      } else if (k === "backspace" || k === "delete") {
        e.preventDefault();
        tapIngredient("bo");
      } else if (k in KEY_TO_SLOT) {
        e.preventDefault();
        deliverTo(customers.find((c) => c.slot === KEY_TO_SLOT[k] && (c.state === "wait" || c.state === "enter")));
      }
    });
  }

  function start() {
    frame = 0;
    score = 0;
    candies = 0;
    lives = MAX_LIVES;
    served = 0;
    khanhServed = 0;
    combo = 0;
    customers = [];
    tray = null;
    spawnTimer = 30;
    endTimer = 0;
    msg = "";
    msgTimer = 0;
    pressedId = "";
    pressedTimer = 0;
    popups = [];
    hearts = [];
    lastTime = 0;
    acc = 0;
    running = true;
    isPaused = false;
    say("Khách đến rồi! Xem bong bóng để biết món 🥖", "#E46B94");
    pushHud();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    running = false;
    isPaused = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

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
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
    return true;
  }

  function drawPausedPreview() {
    if (!running || !isPaused || !ctx) return;
    draw();
    ctx.fillStyle = "rgba(40, 24, 20, 0.55)";
    ctx.fillRect(0, 0, W, H);
  }

  // Read-only view of the run for tests (tests/run.js, tests/browser.html); the game never reads it.
  function snapshot() {
    return {
      score,
      candies,
      lives,
      served,
      combo,
      tray: tray ? { kind: tray.kind, fillings: tray.fillings.slice() } : null,
      customers: customers.map((c) => ({
        slot: c.slot,
        kind: c.kind,
        state: c.state,
        x: SLOT_X[c.slot],
        order: { kind: c.order.kind, fillings: c.order.fillings.slice() },
        patience: c.patience,
        patienceMax: c.patienceMax
      })),
      layout: {
        width: W,
        height: H,
        buttons: BUTTONS.map((id, i) => ({ id, x: (i % 4) * BTN_W + BTN_W / 2, y: BTN_TOP + Math.floor(i / 4) * BTN_H + BTN_H / 2 })),
        customerY: CUSTOMER_FEET_Y - 16
      }
    };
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
    getHud: hud,
    snapshot
  };
})();
