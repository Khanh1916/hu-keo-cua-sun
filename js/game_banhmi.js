// Quán Bánh Mì Cay Của Sún — serve the customers at the counter before they lose patience.
// Tap "Bánh mì" first, add the fillings the bubble asks for (any order), then tap the customer to hand it over.
// The run unlocks more as orders are served: trà đá, bánh mì + trà đá orders (delivered one item at a time), the egg stove
// (trứng ốp la: fry, take it in time or it burns), ×2 fillings, and one "món đặc biệt hôm nay" customer.
// "Giờ tan học" rushes come and go (more customers, points ×1.5). Named neighbours earn stars for quick service; at 5 stars
// they become khách quen (app.js saves it through onRegularsChange). A run is one shift ("ca bán hàng") of 2.5 minutes:
// the bell closes the shop (the customers still waiting just leave, no penalty); three customers leaving angry close it early.
// Timing is fixed-step 60 Hz (patience, spawns, stove, rush, animations all count update() steps, never rAF frames).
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
  const STOVE = { right: 60, top: 116, bottom: 180, cx: 28, cy: 138 }; // tap area (x < right) and pan centre

  // Unlocks within a run, by orders served
  const TEA_FROM = 3;
  const COMBO_ORDER_FROM = 5; // bánh mì + trà đá in one order
  const EGG_FROM = 6;
  const DOUBLE_FROM = 8; // tapping a filling twice = ×2 (Cô Hạnh's "nhiều pate")
  const SPECIAL_FROM = 10;

  // Stove (update steps at 60 Hz)
  const EGG_COOK = 180; // 3 s to fry
  const EGG_READY = 240; // then 4 s to take it before it burns
  const EGG_BURNT_SHOW = 90; // the burnt egg stays 1.5 s, then the pan is clean again

  // "Giờ tan học" rush (Cook Serve Delicious style): warning, 20 s of crowd, 5 s calm, 45 s until the next one
  const RUSH_FIRST = 2400;
  const RUSH_WARN = 120;
  const RUSH_LEN = 1200;
  const RUSH_CALM = 300;
  const RUSH_GAP = 2700;
  const RUSH_MULT = 1.5;

  // One shift (Overcooked / Cook Serve Delicious style day): 2.5 min of update steps; pausing stops the clock
  const SHIFT_STEPS = 150 * 60;
  const SHIFT_WARN = 30 * 60; // "còn 30 giây" on the message line
  const SHIFT_LAST = 10 * 60; // the clock turns red
  const CLOSE_STEPS = 90; // after the bell: 1.5 s (customers frozen, taps ignored) before the result screen

  const MAX_LAYERS = 6;
  const REFILL_PER_ITEM = 0.3; // part of an order delivered: that much patience comes back (Cooking Fever style)
  const STARS_TO_REGULAR = 5;
  const DOUBLE_TAP_GUARD = 12; // the same filling again within 0.2 s is a slip, not "×2"

  const ING = {
    banh: "Bánh mì",
    pate: "Pate",
    cha: "Chả",
    ruoc: "Ruốc",
    dua: "Dưa góp",
    ot: "Tương ớt",
    tra: "Trà đá",
    bo: "Bỏ đi",
    trung: "Trứng"
  };
  const BUTTONS = ["banh", "pate", "cha", "ruoc", "dua", "ot", "tra", "bo"];
  const FILLINGS = ["pate", "cha", "ruoc", "dua", "ot"];
  const ICON_ORDER = ["pate", "cha", "ruoc", "trung", "dua", "ot"];
  const KEY_TO_ING = { 1: "banh", 2: "pate", 3: "cha", 4: "ruoc", 5: "dua", 6: "ot", 7: "tra", 8: "bo", 0: "bo" };
  const KEY_TO_SLOT = { q: 0, w: 1, e: 2 };
  const KEY_STOVE = "r";

  // Named neighbours. `from` = orders served in this run before they show up; `fav` = món ruột once they are khách quen.
  const PEOPLE = {
    chi_mai: { name: "Chị Mai", type: "thuong", from: 0, fav: ["pate", "cha", "dua"],
      look: { hair: "#3A2A24", skin: "#F3C9A8", shirt: "#E86A7E", long: true } },
    anh_tuan: { name: "Anh Tuấn", type: "thuong", from: 0, fav: ["cha", "ruoc", "ot"],
      look: { hair: "#1F1A18", skin: "#D9A57E", shirt: "#3F8F5A", cap: "#2E6FB7" } },
    ba_lua: { name: "Bà Lụa", type: "ba_cu", from: 0, fav: ["pate", "cha"],
      look: { hair: "#D6D0CA", skin: "#E2B48F", shirt: "#9A6B4A", bun: true, glasses: true } },
    bac_toan: { name: "Bác Toàn xe ôm", type: "voi", from: TEA_FROM, fav: ["pate", "ot"],
      look: { hair: "#2A1F1C", skin: "#C98F68", shirt: "#4E6A8F", helmet: "#3F8F5A" } },
    be_na: { name: "Bé Na", type: "hoc_sinh", from: COMBO_ORDER_FROM, fav: ["ruoc", "dua"],
      look: { hair: "#2A1F1C", skin: "#F6D2B5", shirt: "#F4F2EC", pigtails: true, scarf: true } },
    co_hanh: { name: "Cô Hạnh", type: "kho_tinh", from: DOUBLE_FROM, fav: { full: true, without: "ot" },
      look: { hair: "#3A2A24", skin: "#F0C4A0", shirt: "#8E6BBF", long: true, glasses: true } }
  };
  // Customer types (Diner Dash style): patience multiplier and tip (points) on a finished order
  const TYPES = {
    thuong: { patience: 1, tip: 0 },
    ba_cu: { patience: 1.6, tip: 0 },
    voi: { patience: 0.6, tip: 8 },
    hoc_sinh: { patience: 1.2, tip: 0 },
    kho_tinh: { patience: 1.1, tip: 5 }
  };
  const REVIEWER_LOOK = { hair: "#1F1A18", skin: "#E8B892", shirt: "#2F2F3A", beret: "#C2455A", shades: true };

  // "Món đặc biệt hôm nay": one recipe per local day; one reviewer per run orders it (from SPECIAL_FROM orders).
  const SPECIALS = [
    { name: "Bánh mì thập cẩm", fillings: ["pate", "cha", "ruoc", "dua", "ot"], tea: false },
    { name: "Bánh mì trứng pate", fillings: ["trung", "pate", "dua", "ot"], tea: false },
    { name: "Chả trứng + trà đá", fillings: ["trung", "cha", "ot"], tea: true },
    { name: "Pate cay gấp đôi", fillings: ["pate", "pate", "ot", "ot"], tea: false },
    { name: "Ruốc trứng + trà đá", fillings: ["ruoc", "trung", "dua"], tea: true },
    { name: "Bánh mì full topping", fillings: ["pate", "cha", "ruoc", "trung", "ot"], tea: false },
    { name: "Chả ruốc + trà đá", fillings: ["cha", "ruoc", "dua", "ot"], tea: true }
  ];

  const LINES = {
    khanh: { happy: ["Ngon quá em ơi 💕", "Thơm em một cái 😘"], angry: ["Anh muộn làm mất 🥺"] },
    bong: { happy: ["Meo~ pate ngon!", "Rừ rừ… 🐟"], angry: ["Meo! (giận dỗi)"] },
    special: { happy: ["Chuẩn bài! 10 điểm ✨", "Phải review ngay!"], angry: ["Tiếc thế, hôm khác nhé…"] },
    neighbour: { happy: ["Cảm ơn nhé!", "Ngon thế!", "Chuẩn vị HP!", "Mai lại qua nhé!"], angry: ["Lâu thế 😤", "Thôi, sang quán khác…"] },
    regular: ["Như mọi khi nhé!", "Vẫn ngon như mọi khi!", "Quán quen mà lị 😄"]
  };

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let callbacks = {};
  let running = false;
  let isPaused = false;
  let lastTime = 0;
  let acc = 0;
  let motionQuery = null;

  let frame = 0;
  let score = 0;
  let candies = 0;
  let lives = MAX_LIVES;
  let served = 0;
  let shopLevel = 0, chefVisited = false, chefHappy = false;
  const cookTime = () => shopLevel >= 1 ? 135 : EGG_COOK;
  let khanhServed = 0;
  let combo = 0;
  let bestCombo = 0;
  let perfect = 0; // orders finished while the customer still had ≥ 50 % patience
  let fastest = Infinity; // fewest steps a customer waited for a finished order
  let rushServed = 0;
  let eggsUsed = 0;
  let eggsBurnt = 0;
  let customers = [];
  let customerSeq = 0; // id of the last customer who came (snapshot / tests only)
  let tray = null; // null | { kind: "banh" | "tra", fillings: [] } (a filling may appear twice = ×2)
  let stove = { state: "empty", t: 0 }; // empty | cooking | ready | burnt
  let rush = { state: "wait", t: RUSH_FIRST, count: 0 }; // wait | warn | on | calm
  let shiftLeft = SHIFT_STEPS; // update steps until the bell
  let closedByTime = false; // the shift ended on the bell (not on three angry customers)
  let special = SPECIALS[0];
  let specialSpawned = false;
  let specialServed = false;
  let regulars = {}; // id -> { stars, regular }, loaded from app.js at start()
  let changedRegulars = []; // ids whose stars changed this run (for the summary)
  let lastFill = { id: "", frame: -99 };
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
  const count = (arr, id) => arr.filter((f) => f === id).length;
  const unique = (arr) => arr.filter((f, i) => arr.indexOf(f) === i);
  const sortFillings = (arr) => arr.slice().sort((a, b) => ICON_ORDER.indexOf(a) - ICON_ORDER.indexOf(b));
  const eggUnlocked = () => served >= EGG_FROM;
  const doublesUnlocked = () => served >= DOUBLE_FROM;
  const rushOn = () => rush.state === "on";
  const reduceMotion = () => Boolean(motionQuery && motionQuery.matches);
  const hud = () => ({ score, candies, lives, timeLeft: Math.ceil(shiftLeft / 60) });
  const clockText = (steps) => {
    const sec = Math.max(0, Math.ceil(steps / 60));
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  };
  const pushHud = () => { if (callbacks.onHudUpdate) callbacks.onHudUpdate(hud()); };

  function say(text, color = "#4A302C") {
    msg = text;
    msgColor = color;
    msgTimer = 130;
  }

  function localDayNumber(now = new Date()) {
    return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
  }

  function todaySpecial(now) {
    const n = localDayNumber(now);
    return SPECIALS[((n % SPECIALS.length) + SPECIALS.length) % SPECIALS.length];
  }

  // Overcooked / Diner Dash style streak: the multiplier grows while every delivery is right
  function comboMult(n = combo) {
    return n >= 8 ? 2 : n >= 5 ? 1.5 : n >= 3 ? 1.2 : 1;
  }

  // ---------------------------------------------------------------- orders
  const banhItem = (fillings, extra = {}) => ({ kind: "banh", fillings: sortFillings(fillings), done: false, ...extra });
  const teaItem = () => ({ kind: "tra", fillings: [], done: false });

  function randomFillings(maxN) {
    const cap = Math.max(1, Math.min(maxN, 1 + Math.floor(served / 4)));
    const minN = Math.max(1, cap - 1);
    const n = minN + Math.floor(Math.random() * (cap - minN + 1));
    const pool = FILLINGS.slice().sort(() => Math.random() - 0.5).slice(0, n);
    if (eggUnlocked() && Math.random() < 0.35) pool[pool.length - 1] = "trung";
    return pool;
  }

  function generalOrder(maxN) {
    const roll = Math.random();
    if (served >= TEA_FROM && roll < 0.18) return [teaItem()];
    if (served >= COMBO_ORDER_FROM && roll < 0.4) return [banhItem(randomFillings(Math.min(3, maxN))), teaItem()];
    return [banhItem(randomFillings(maxN))];
  }

  function makeItems(kind) {
    if (kind === "bong") return [banhItem(["pate"])];
    if (kind === "chef") return [banhItem(["pate", "cha", "dua"]), teaItem()];
    if (kind === "special") return special.tea ? [banhItem(special.fillings), teaItem()] : [banhItem(special.fillings)];
    if (kind === "khanh") return generalOrder(4);
    const p = PEOPLE[kind];
    const fav = Boolean(regulars[kind] && regulars[kind].regular) && Math.random() < 0.6;
    if (p.type === "kho_tinh") {
      // Good Pizza style: "everything but X", or "lots of X" (tap it twice)
      if (fav || Math.random() < 0.5) {
        const without = fav ? p.fav.without : pick(FILLINGS);
        return [banhItem(FILLINGS.filter((f) => f !== without), { full: true, without })];
      }
      const dbl = pick(FILLINGS);
      const others = Math.random() < 0.5 ? [] : [pick(FILLINGS.filter((f) => f !== dbl))];
      return [banhItem([dbl, dbl, ...others], { double: dbl })];
    }
    if (p.type === "hoc_sinh") {
      const f = fav ? p.fav : randomFillings(2);
      return [banhItem(f), banhItem(f)];
    }
    if (fav) return [banhItem(p.fav)];
    return generalOrder(p.type === "voi" ? 2 : 4);
  }

  function patienceFor(kind, items) {
    const fillings = items.reduce((n, it) => n + it.fillings.length, 0);
    const typeMult = kind === "khanh" ? 1.3 : (kind === "special" || kind === "chef") ? 1.6 : kind === "bong" ? 1 : TYPES[PEOPLE[kind].type].patience;
    const difficulty = Math.max(0.55, 1 - served * 0.025);
    return Math.round((900 + 150 * fillings + 240 * (items.length - 1)) * difficulty * typeMult);
  }

  // ---------------------------------------------------------------- spawning
  function maxCustomers() {
    return rushOn() || served >= 3 ? 3 : 2;
  }

  function spawnInterval() {
    const base = Math.max(110, 250 - served * 8);
    return rushOn() ? Math.max(55, Math.round(base * 0.45)) : base;
  }

  function pickKind() {
    const present = new Set(customers.map((c) => c.kind));
    if (!specialSpawned && served >= SPECIAL_FROM) return "special";
    if (!chefVisited && served >= 13) return "chef";
    const roll = Math.random();
    if (roll < 0.13 && !present.has("khanh")) return "khanh";
    if (roll < 0.22 && !present.has("bong")) return "bong";
    const pool = Object.keys(PEOPLE).filter((id) => served >= PEOPLE[id].from && !present.has(id));
    if (rushOn() && pool.includes("be_na") && Math.random() < 0.35) return "be_na"; // tan học: the students pour out
    if (pool.length) return pick(pool);
    if (!present.has("khanh")) return "khanh";
    return present.has("bong") ? null : "bong";
  }

  function announce(kind, items) {
    if (kind === "chef") say("Đầu bếp thử bánh kèm trà! Giao đủ +50 điểm");
    else if (kind === "special") say(`✨ Món đặc biệt: ${special.name}`, "#B26A00");
    else if (kind === "bac_toan") say("Bác Toàn: nhanh hộ bác nhé cháu, bác đang chạy xe!");
    else if (kind === "be_na") say("Bé Na: cho cháu 2 cái giống nhau ạ!");
    else if (kind === "co_hanh") {
      const it = items[0];
      if (it.full) say(`Cô Hạnh: cho cô đủ các nhân, trừ ${ING[it.without].toLowerCase()} nhé!`);
      else if (it.double) say(`Cô Hạnh: cho cô nhiều ${ING[it.double].toLowerCase()} nhé (chạm 2 lần)!`);
    }
  }

  function spawnCustomer() {
    const used = new Set(customers.map((c) => c.slot));
    const free = [0, 1, 2].filter((s) => !used.has(s));
    if (!free.length || customers.length >= maxCustomers()) return false;
    const kind = pickKind();
    if (!kind) return false;
    if (kind === "chef") chefVisited = true;
    if (kind === "special") specialSpawned = true;
    const slot = pick(free);
    const items = makeItems(kind);
    const patienceMax = patienceFor(kind, items);
    const fromLeft = slot === 0 || (slot === 1 && Math.random() < 0.5);
    customers.push({
      id: ++customerSeq,
      slot,
      kind,
      look: kind === "chef" ? { ...REVIEWER_LOOK, shirt: "#fffaf2", glasses: true } : PEOPLE[kind] ? PEOPLE[kind].look : kind === "special" ? REVIEWER_LOOK : null,
      items,
      patience: patienceMax,
      patienceMax,
      state: "enter",
      t: 0,
      waited: 0,
      fromX: fromLeft ? -20 : W + 20,
      x: fromLeft ? -20 : W + 20,
      exitX: fromLeft ? -24 : W + 24
    });
    announce(kind, items);
    return true;
  }

  // ---------------------------------------------------------------- regulars (khách quen)
  function loadRegulars() {
    const src = callbacks.getRegulars ? callbacks.getRegulars() : null;
    const out = {};
    Object.keys(PEOPLE).forEach((id) => {
      const r = src && src[id];
      const stars = Math.floor(Number(r && r.stars) || 0);
      out[id] = { stars: Math.max(0, Math.min(STARS_TO_REGULAR, stars)), regular: Boolean(r && r.regular) };
    });
    return out;
  }

  // Papa's Freezeria style star gauge: +1 for a quick order, −1 when they leave angry; 5 stars = khách quen (kept for good)
  function rateRegular(id, delta) {
    const r = regulars[id];
    if (!r || !delta) return;
    const before = r.stars;
    r.stars = Math.max(0, Math.min(STARS_TO_REGULAR, r.stars + delta));
    let became = null;
    if (!r.regular && r.stars >= STARS_TO_REGULAR) {
      r.regular = true;
      became = { id, name: PEOPLE[id].name };
      say(`⭐ ${PEOPLE[id].name} thành khách quen của quán!`, "#B26A00");
    }
    if (r.stars === before && !became) return;
    if (!changedRegulars.includes(id)) changedRegulars.push(id);
    if (callbacks.onRegularsChange) callbacks.onRegularsChange(JSON.parse(JSON.stringify(regulars)), became);
  }

  // ---------------------------------------------------------------- input
  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 55 });
  }

  function tapIngredient(id) {
    if (!running || isPaused || endTimer > 0 || !ING[id] || id === "trung") return;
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
    const have = count(tray.fillings, id);
    if (have >= 1) {
      if (!doublesUnlocked()) {
        say(`Có ${ING[id].toLowerCase()} rồi nè`);
        return;
      }
      if (have >= 2) {
        say(`${ING[id]} gấp đôi rồi, không thêm nữa nha`);
        return;
      }
      if (lastFill.id === id && frame - lastFill.frame < DOUBLE_TAP_GUARD) return;
    }
    if (tray.fillings.length >= MAX_LAYERS) {
      say("Bánh đầy ắp rồi, không nhét thêm được 😅");
      return;
    }
    tray.fillings.push(id);
    lastFill = { id, frame };
    if (have === 1) say(`Thêm phần ${ING[id].toLowerCase()} nữa (×2)`);
    AudioManager.playNote();
  }

  function tapStove() {
    if (!running || isPaused || endTimer > 0) return;
    pressedId = "stove";
    pressedTimer = 8;
    if (!eggUnlocked()) {
      say(`Chảo trứng mở sau ${EGG_FROM} món nha 🍳`);
      return;
    }
    if (stove.state === "empty") {
      stove = { state: "cooking", t: 0 };
      AudioManager.playClick();
      return;
    }
    if (stove.state === "cooking") {
      say("Trứng chưa chín, đợi xíu nha…");
      return;
    }
    if (stove.state === "burnt") {
      stove = { state: "empty", t: 0 };
      say("Dọn chảo rồi, chiên quả mới nha");
      AudioManager.playClick();
      return;
    }
    // ready: put the egg into the bánh mì being made
    if (!tray) {
      say("Lấy bánh mì trước rồi chạm chảo gắp trứng 🥖", "#C2455A");
      AudioManager.playBonk();
      return;
    }
    if (tray.kind === "tra") {
      say("Trứng ốp la thả vào trà đá thì chịu 😂", "#C2455A");
      AudioManager.playBonk();
      return;
    }
    if (tray.fillings.includes("trung")) {
      say("Bánh có trứng rồi nè");
      return;
    }
    if (tray.fillings.length >= MAX_LAYERS) {
      say("Bánh đầy ắp rồi, không nhét thêm được 😅");
      return;
    }
    tray.fillings.push("trung");
    stove = { state: "empty", t: 0 };
    eggsUsed++;
    AudioManager.playNote();
  }

  function sameItem(t, it) {
    if (!t || t.kind !== it.kind) return false;
    return sortFillings(t.fillings).join() === it.fillings.join();
  }

  function deliverTo(c) {
    if (!running || isPaused || endTimer > 0 || !c) return;
    if (c.state !== "wait" && c.state !== "enter") return;
    if (!tray) {
      say("Tay chưa cầm món nào nè 😅", "#C2455A");
      return;
    }
    const lineX = SLOT_X[c.slot];
    const item = c.items.find((it) => !it.done && sameItem(tray, it));
    if (!item) {
      combo = 0;
      c.patience = Math.max(0, c.patience - Math.round(c.patienceMax * 0.25));
      addPopup(lineX, BUBBLE_BOTTOM - 4, "Không phải món này 😅", "#C2455A");
      say("Sai món rồi, làm lại nha", "#C2455A");
      AudioManager.playBonk();
      tray = null;
      return;
    }
    item.done = true;
    tray = null;
    combo++;
    bestCombo = Math.max(bestCombo, combo);
    const mult = comboMult() * (rushOn() ? RUSH_MULT : 1);
    const itemPoints = item.kind === "tra" ? 6 : 10 + 3 * item.fillings.length + (shopLevel >= 2 ? 3 : 0);
    if (c.items.some((it) => !it.done)) {
      c.patience = Math.min(c.patienceMax, c.patience + Math.round(c.patienceMax * REFILL_PER_ITEM));
      const points = Math.round(itemPoints * mult);
      score += points;
      addPopup(lineX, BUBBLE_BOTTOM - 4, "Còn món nữa nhé 😋", "#E46B94");
      addPopup(lineX, BUBBLE_BOTTOM + 10, `+${points}`, "#2F9E44");
      AudioManager.playCandy();
      if (combo >= 3) AudioManager.playCombo(combo);
      pushHud();
      return;
    }
    finishOrder(c, itemPoints, mult);
  }

  function finishOrder(c, itemPoints, mult) {
    const lineX = SLOT_X[c.slot];
    const frac = c.patience / c.patienceMax;
    const person = PEOPLE[c.kind];
    const wasRegular = Boolean(person && regulars[c.kind] && regulars[c.kind].regular);
    served++;
    let points = itemPoints + Math.round(10 * frac);
    let gain = 0;
    if (c.kind === "chef") { chefHappy = true; points += 50; }
    if (person) points += TYPES[person.type].tip;
    if (wasRegular) points += 10;
    if (c.kind === "khanh") {
      points += 5;
      gain += 2;
      khanhServed++;
    }
    if (c.kind === "special") {
      points += 40;
      gain += 5;
      specialServed = true;
    }
    if (served % 2 === 0) gain += 1;
    points = Math.round(points * mult);
    score += points;
    const shownGain = callbacks.candyGain?.(candies, gain) ?? gain;
    candies += gain;
    if (frac >= 0.5) perfect++;
    fastest = Math.min(fastest, c.waited);
    if (rushOn()) rushServed++;
    c.state = "happy";
    c.t = 0;
    const lines = wasRegular ? LINES.regular : (LINES[c.kind] || LINES.neighbour).happy;
    addPopup(lineX, BUBBLE_BOTTOM - 4, pick(lines), "#E46B94");
    addPopup(lineX, BUBBLE_BOTTOM + 10, `+${points}${shownGain ? ` +${shownGain}🍬` : " điểm"}`, "#2F9E44");
    for (let i = 0; i < 4; i++) {
      hearts.push({ x: lineX - 8 + Math.random() * 16, y: 84 + Math.random() * 8, vy: -0.6 - Math.random() * 0.4, life: 40 });
    }
    if (shownGain) AudioManager.playPowerup();
    else AudioManager.playCandy();
    if (combo >= 3) AudioManager.playCombo(combo);
    announceUnlock();
    if (person && frac >= 0.5) rateRegular(c.kind, 1);
    pushHud();
  }

  function announceUnlock() {
    if (served === TEA_FROM) say("Bắt đầu có khách gọi Trà đá rồi đó 🧊", "#E46B94");
    else if (served === COMBO_ORDER_FROM) say("Khách gọi bánh mì kèm trà: giao từng món nha", "#E46B94");
    else if (served === EGG_FROM) say("🍳 Mở chảo trứng! Chạm chảo để chiên, chín thì chạm gắp", "#E46B94");
    else if (served === DOUBLE_FROM) say("Từ giờ chạm 1 nhân 2 lần = gấp đôi (×2)", "#E46B94");
    else if (served === SPECIAL_FROM - 1) say(`✨ Sắp có khách gọi món đặc biệt: ${special.name}`, "#B26A00");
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
    if (x < STOVE.right && y >= STOVE.top && y < STOVE.bottom) {
      tapStove();
      return;
    }
    const c = customerAt(x, y);
    if (c) deliverTo(c);
  }

  function stars(n) {
    return "★".repeat(n) + "☆".repeat(STARS_TO_REGULAR - n);
  }

  // Papa's style end-of-day report, shown under the score by app.js
  function buildSummary() {
    const lines = [];
    lines.push(closedByTime
      ? "🔔 Trụ trọn cả ca 2 phút rưỡi 💪"
      : `😅 Quán đóng cửa sớm ở phút ${clockText(SHIFT_STEPS - shiftLeft)} (cả ca là 2:30)`);
    const rating = served ? Math.min(5, 1 + Math.floor(perfect * 3 / served) + Number(closedByTime)) : 0;
    lines.push(`Đánh giá ${"★".repeat(rating)}${"☆".repeat(5 - rating)} · ${rating}/5`);
    if (chefVisited) lines.push(chefHappy ? "Đầu bếp khen bánh giòn, trà mát!" : "Lần sau nhớ trà của đầu bếp nhé.");
    if (shopLevel < 2 && served >= 10) lines.push("Ca sau tự rắc vừng, +3 điểm mỗi bánh!");
    else if (!shopLevel && served >= 5) lines.push("Ca sau bếp chiên trứng nhanh hơn 25%!");
    if (served > 0) {
      const sec = (fastest / 60).toFixed(1).replace(".", ",");
      lines.push(`⭐ ${perfect}/${served} món hoàn hảo · 🔥 chuỗi ${bestCombo} · ⚡ nhanh nhất ${sec} giây`);
    }
    const extra = [];
    if (rush.count > 0) extra.push(`🔔 ${rushServed} món giờ tan học`);
    if (eggUnlocked() || eggsUsed || eggsBurnt) extra.push(`🍳 ${eggsUsed} trứng lên bánh, ${eggsBurnt} quả cháy`);
    if (extra.length) lines.push(extra.join(" · "));
    if (specialServed) lines.push(`✨ Đã phục vụ món đặc biệt: ${special.name}`);
    else if (specialSpawned) lines.push("✨ Khách gọi món đặc biệt bỏ về mất rồi 😢");
    else lines.push(`✨ Món đặc biệt hôm nay (${special.name}) có khách gọi từ món thứ ${SPECIAL_FROM}`);
    if (changedRegulars.length) {
      const list = changedRegulars.map((id) => `${PEOPLE[id].name} ${stars(regulars[id].stars)}${regulars[id].regular ? " (quen)" : ""}`);
      lines.push(`👥 ${list.join(", ")}`);
    }
    return lines;
  }

  function endGame() {
    running = false;
    if (closedByTime) AudioManager.playCandy();
    else AudioManager.playBonk();
    let reason;
    if (closedByTime) {
      reason = served === 0
        ? "Hết ca rồi mà quán chưa bán được chiếc nào 😅 Thử lại nha!"
        : `🔔 Hết ca! Hôm nay quán bán được ${served} món, khách khen ngon lắm! 🥖`;
    } else {
      reason = served === 0
        ? "Chưa bán được chiếc nào mà khách đã bỏ về hết 😅 Thử lại nha!"
        : `Khách bỏ về 3 lần nên quán đóng cửa sớm, vẫn bán được ${served} món nè! 🥖`;
    }
    if (callbacks.onGameOver) callbacks.onGameOver({ score, candies, reason, served, khanhServed, summary: buildSummary() });
  }

  // ---------------------------------------------------------------- fixed-step update
  function updateRush() {
    if (rush.t > 0) rush.t--;
    if (rush.t > 0) return;
    if (rush.state === "wait") {
      if (served < TEA_FROM) return; // first rush only once the player has the basics
      rush = { state: "warn", t: RUSH_WARN, count: rush.count };
      say("🔔 Sắp tan học rồi, khách sắp đông đó!", "#D9480F");
    } else if (rush.state === "warn") {
      rush = { state: "on", t: RUSH_LEN, count: rush.count + 1 };
      spawnTimer = Math.min(spawnTimer, 20);
      say(`🔔 Giờ tan học! Điểm ×${RUSH_MULT}`, "#D9480F");
      AudioManager.playPowerup();
    } else if (rush.state === "on") {
      rush = { state: "calm", t: RUSH_CALM, count: rush.count };
      say("Vãn khách rồi, thở chút nha 😮‍💨");
    } else {
      rush = { state: "wait", t: RUSH_GAP, count: rush.count };
    }
  }

  function updateStove() {
    if (stove.state === "empty") return;
    stove.t++;
    if (stove.state === "cooking" && stove.t >= cookTime()) {
      stove = { state: "ready", t: 0 };
      AudioManager.playNote();
    } else if (stove.state === "ready" && stove.t >= EGG_READY) {
      stove = { state: "burnt", t: 0 };
      eggsBurnt++;
      say("Trứng cháy mất rồi 😭", "#C2455A");
      AudioManager.playBonk();
    } else if (stove.state === "burnt" && stove.t >= EGG_BURNT_SHOW) {
      stove = { state: "empty", t: 0 };
    }
  }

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
    } else if (--shiftLeft <= 0) {
      // the bell: the shop closes; whoever is still waiting just leaves (patience freezes below, no life lost)
      closedByTime = true;
      endTimer = CLOSE_STEPS;
      say("🔔 Hết ca rồi! Đóng cửa quán thôi", "#B26A00");
      AudioManager.playPowerup();
    } else {
      if (shiftLeft === SHIFT_WARN) say("⏱ Còn 30 giây nữa là hết ca!", "#D9480F");
      updateRush();
      spawnTimer--;
      if (spawnTimer <= 0) {
        if (rush.state !== "calm") spawnCustomer();
        spawnTimer = spawnInterval();
      }
      // An empty counter fills quickly (except in the calm after a rush)
      if (!customers.length && spawnTimer > 40 && rush.state !== "calm") spawnTimer = 40;
      updateStove();
    }

    for (let i = customers.length - 1; i >= 0; i--) {
      const c = customers[i];
      c.t++;
      const home = SLOT_X[c.slot];
      if (c.state === "enter") {
        c.waited++; // counted from the moment they show up (they can be served while walking in)
        const k = Math.min(1, c.t / 30);
        c.x = c.fromX + (home - c.fromX) * k;
        if (k >= 1) {
          c.state = "wait";
          c.t = 0;
        }
      } else if (c.state === "wait") {
        if (endTimer === 0) {
          c.patience--;
          c.waited++;
        }
        if (c.patience <= 0) {
          c.state = "angry";
          c.t = 0;
          combo = 0;
          lives = Math.max(0, lives - 1);
          addPopup(home, BUBBLE_BOTTOM - 4, pick((LINES[c.kind] || LINES.neighbour).angry), "#C2455A");
          AudioManager.playBonk();
          if (PEOPLE[c.kind]) rateRegular(c.kind, -1);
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
  function px(x, y, w, h, color) {
    PixelSprites.px(ctx, x, y, w, h, color);
  }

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
      case "trung":
        r(ox, oy, s, 1, 1, 8, 8, "#CDBFAF");
        r(ox, oy, s, 0, 2, 10, 6, "#CDBFAF");
        r(ox, oy, s, 2, 2, 6, 6, "#FFFFFF");
        r(ox, oy, s, 1, 3, 8, 4, "#FFFFFF");
        r(ox, oy, s, 4, 3, 3, 3, "#F5B700");
        r(ox, oy, s, 4, 3, 1, 1, "#FFE08A");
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

  function text(str, x, y, color, size = 9, align = "center", maxW = 0) {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    let s = size;
    ctx.font = `bold ${s}px sans-serif`;
    while (maxW && s > 6 && ctx.measureText(str).width > maxW) {
      s--;
      ctx.font = `bold ${s}px sans-serif`;
    }
    ctx.fillText(str, x, y);
    ctx.textAlign = "left";
  }

  function drawStar(x, y, color) {
    px(x + 3, y, 1, 1, color);
    px(x + 2, y + 1, 3, 1, color);
    px(x, y + 2, 7, 1, color);
    px(x + 1, y + 3, 5, 1, color);
    px(x + 1, y + 4, 2, 1, color);
    px(x + 4, y + 4, 2, 1, color);
  }

  // The sky above the street: a dithered blue gradient under the awning, a sun peeking over the right-hand house and soft
  // clouds drifting behind the roofs (held still under reduced motion).
  const SKY = ["#9FD3F5", "#B5DDF8", "#CBE7FA", "#DCEFFF"];
  const SKY_CLOUD = {
    edgeTop: "rgba(255, 255, 255, 0.6)", top: "#FFFFFF", body: "#F5F9FC", under: "#DCE8F1", edgeUnder: "rgba(220, 232, 241, 0.6)"
  };

  function drawBackground() {
    // street behind the customers
    const f = reduceMotion() ? 0 : frame;
    const skyClip = { x0: 0, y0: 12, x1: W, y1: COUNTER_Y - 8 };
    PixelSprites.drawSkyBands(ctx, 0, 12, W, 52, SKY);
    px(0, 64, W, COUNTER_Y - 64, SKY[SKY.length - 1]);
    PixelSprites.drawSun(ctx, 214, 36, 5, { core: "#FFFDF0", rim: "#FFF0B8", glow: "255, 246, 200" }, 4, skyClip);
    const cloudAt = (start, speed, w) => PixelSprites.cloudX(start, speed, f, 0, W, w);
    PixelSprites.drawSoftCloud(ctx, cloudAt(14, 0.05, 27), 26, "puffy", SKY_CLOUD, skyClip);
    PixelSprites.drawSoftCloud(ctx, cloudAt(150, 0.07, 17), 33, "small", SKY_CLOUD, skyClip);
    px(0, 56, 70, 46, "#F6D7C3");
    px(74, 46, 60, 56, "#E9E0F5");
    px(138, 60, 50, 42, "#FCE6B8");
    px(192, 50, 48, 52, "#D6EED9");
    for (let wx = 8; wx < W; wx += 22) {
      px(wx, 66, 8, 8, "rgba(74, 48, 44, 0.12)");
    }
    px(0, COUNTER_Y - 8, W, 8, "#C9C3BA"); // pavement
    // awning (turns orange with a timer bar during "Giờ tan học")
    const on = rushOn();
    const stripe = on ? "#E8590C" : ["#D94F4F", "#246875", "#733f88"][shopLevel];
    px(0, 0, W, 12, stripe);
    const closing = closedByTime && endTimer > 0;
    const title = closing ? "🔔 HẾT CA · ĐÓNG CỬA" : on ? `🔔 GIỜ TAN HỌC · ĐIỂM ×${RUSH_MULT}` : "BÁNH MÌ CAY · SÚN";
    text(title, (W - 44) / 2, 9, "#FFF4E2", 8, "center", W - 54);
    // shift clock (red in the last 10 s)
    const last = shiftLeft <= SHIFT_LAST;
    px(W - 43, 1, 41, 10, last ? "#FFF4E2" : "#4A302C");
    text(`⏱ ${clockText(shiftLeft)}`, W - 22.5, 9, last ? "#C92A2A" : "#FFF4E2", 8, "center", 39);
    for (let sx = 0; sx < W; sx += 16) {
      px(sx, 12, 8, 8, stripe);
      px(sx + 8, 12, 8, 8, "#FFF4E2");
      px(sx + 1, 20, 6, 2, stripe);
      px(sx + 9, 20, 6, 2, "#FFF4E2");
    }
    if (on) px(0, 22, Math.round((W * rush.t) / RUSH_LEN), 2, "#FAB005");
  }

  function moodOf(c) {
    if (c.state === "happy") return "happy";
    if (c.state === "angry") return "angry";
    const f = c.patience / c.patienceMax;
    return f > 0.5 ? "idle" : f > 0.25 ? "worried" : "sad";
  }

  function drawFace(x, y, mood, L) {
    const ink = "#2A2224";
    const lip = "#B0605A";
    const eyes = !L.shades;
    if (L.shades) {
      px(x + 4, y + 5, 8, 3, ink);
      px(x + 5, y + 5, 2, 1, "#5A5A66");
    }
    const worriedBrows = () => {
      if (!eyes) return;
      px(x + 4, y + 5, 2, 1, ink);
      px(x + 6, y + 4, 1, 1, ink);
      px(x + 9, y + 4, 1, 1, ink);
      px(x + 10, y + 5, 2, 1, ink);
    };
    if (mood === "happy") {
      if (eyes) {
        px(x + 5, y + 7, 2, 1, ink);
        px(x + 9, y + 7, 2, 1, ink);
      }
      px(x + 4, y + 9, 2, 1, "#F49AAE");
      px(x + 10, y + 9, 2, 1, "#F49AAE");
      px(x + 7, y + 10, 2, 1, "#C2455A");
    } else if (mood === "angry") {
      if (eyes) {
        px(x + 4, y + 5, 3, 1, ink);
        px(x + 9, y + 5, 3, 1, ink);
        px(x + 5, y + 7, 2, 1, ink);
        px(x + 9, y + 7, 2, 1, ink);
      }
      px(x + 6, y + 10, 4, 1, ink);
    } else if (mood === "worried") {
      worriedBrows();
      if (eyes) {
        px(x + 5, y + 6, 2, 2, ink);
        px(x + 9, y + 6, 2, 2, ink);
      }
      px(x + 6, y + 10, 4, 1, lip);
    } else if (mood === "sad") {
      worriedBrows();
      if (eyes) {
        px(x + 5, y + 7, 2, 1, ink);
        px(x + 9, y + 7, 2, 1, ink);
      }
      px(x + 7, y + 10, 2, 1, lip);
      px(x + 6, y + 11, 1, 1, lip);
      px(x + 9, y + 11, 1, 1, lip);
    } else {
      if (eyes) {
        px(x + 5, y + 6, 2, 2, ink);
        px(x + 9, y + 6, 2, 2, ink);
      }
      px(x + 7, y + 10, 2, 1, lip);
    }
    if (L.glasses && eyes) {
      const rim = "#6A5048";
      px(x + 4, y + 5, 3, 1, rim);
      px(x + 9, y + 5, 3, 1, rim);
      px(x + 4, y + 8, 3, 1, rim);
      px(x + 9, y + 8, 3, 1, rim);
      px(x + 7, y + 6, 2, 1, rim);
    }
  }

  function drawPerson(c, mood) {
    const L = c.look;
    const bob = mood === "happy" ? Math.round(Math.sin(frame * 0.25)) : (frame % 40 < 20 ? 0 : 1);
    const x = Math.round(c.x - 8);
    const y = CUSTOMER_FEET_Y - 30 + bob;
    if (L.long) px(x + 2, y + 2, 12, 12, L.hair);
    if (L.pigtails) {
      px(x - 1, y + 4, 3, 7, L.hair);
      px(x + 14, y + 4, 3, 7, L.hair);
      px(x - 1, y + 5, 3, 1, "#E46B94");
      px(x + 14, y + 5, 3, 1, "#E46B94");
    }
    px(x + 2, y + 12, 12, 14, L.shirt);
    px(x, y + 13, 2, 9, L.shirt);
    px(x + 14, y + 13, 2, 9, L.shirt);
    px(x, y + 22, 2, 2, L.skin);
    px(x + 14, y + 22, 2, 2, L.skin);
    if (L.scarf) {
      px(x + 5, y + 12, 6, 2, "#E03131");
      px(x + 7, y + 14, 2, 4, "#E03131");
    }
    px(x + 3, y + 3, 10, 9, L.skin);
    px(x + 2, y + 1, 12, 4, L.hair);
    px(x + 2, y + 3, 2, 4, L.hair);
    px(x + 12, y + 3, 2, 4, L.hair);
    if (L.bun) {
      px(x + 5, y - 2, 6, 3, L.hair);
      px(x + 6, y - 3, 4, 1, L.hair);
    }
    if (L.cap) {
      px(x + 1, y, 14, 3, L.cap);
      px(x + 9, y + 3, 7, 1, L.cap);
    }
    if (L.helmet) {
      px(x + 1, y - 1, 14, 5, L.helmet);
      px(x + 1, y + 4, 2, 3, L.helmet);
      px(x + 13, y + 4, 2, 3, L.helmet);
      px(x + 4, y, 4, 1, "rgba(255, 255, 255, 0.45)");
    }
    if (L.beret) {
      px(x + 1, y, 13, 3, L.beret);
      px(x + 7, y - 1, 2, 1, L.beret);
    }
    drawFace(x, y, mood, L);
  }

  function drawSweat(x, y) {
    const dy = reduceMotion() ? 0 : Math.floor((frame % 48) / 16);
    px(x + 1, y + dy, 2, 1, "#9AD0F5");
    px(x, y + 1 + dy, 4, 3, "#6FB7F2");
  }

  function drawCustomer(c) {
    const mood = moodOf(c);
    let sweatX = Math.round(c.x + 8);
    let sweatY = CUSTOMER_FEET_Y - 27;
    if (c.kind === "khanh") {
      PixelSprites.drawKhanh(ctx, c.x, CUSTOMER_FEET_Y, mood === "happy" ? "happy" : "idle", frame);
      sweatY = CUSTOMER_FEET_Y - 30;
    } else if (c.kind === "bong") {
      PixelSprites.drawBong(ctx, c.x, COUNTER_Y + 2, c.x < SLOT_X[c.slot] ? 1 : -1, mood === "happy" ? "happy" : "idle", frame);
      sweatY = COUNTER_Y - 12;
    } else {
      drawPerson(c, mood);
    }
    if (mood === "sad" && c.state === "wait") drawSweat(sweatX, sweatY);
    if (mood === "angry") {
      const ax = Math.round(c.x + 10);
      const ay = c.kind === "bong" ? 92 : 86;
      px(ax, ay, 2, 4, "#E03131");
      px(ax + 4, ay, 2, 4, "#E03131");
      px(ax - 1, ay + 1, 8, 2, "#E03131");
    }
  }

  // What the bubble still shows: icons for the first pending bánh mì (deduplicated, ×2 badges) and trà đá if pending
  function bubbleIcons(c) {
    const pending = c.items.filter((it) => !it.done);
    const breads = pending.filter((it) => it.kind === "banh");
    const icons = [];
    if (breads.length) {
      const it = breads[0];
      if (it.full) icons.push({ id: "du" }, { id: it.without, crossed: true });
      else unique(it.fillings).forEach((f) => icons.push({ id: f, x2: count(it.fillings, f) > 1 }));
    }
    if (pending.some((it) => it.kind === "tra")) icons.push({ id: "tra" });
    return { icons, breads: breads.length };
  }

  function drawBubble(c) {
    if (c.state !== "wait" && c.state !== "enter") return;
    const mood = moodOf(c);
    const shake = mood === "sad" && !reduceMotion() ? (frame % 8 < 4 ? -1 : 1) : 0;
    const cx = Math.round(c.x) + shake;
    const { icons, breads } = bubbleIcons(c);
    const isSpecial = c.kind === "special" || c.kind === "chef";
    const perRow = isSpecial ? 3 : 2;
    const rows = Math.ceil(icons.length / perRow);
    const cols = Math.min(perRow, icons.length);
    const pad = breads ? 6 : 0;
    const w = cols * 22 + 6 + pad;
    const h = rows * 22 + 4;
    const left = Math.max(5, Math.min(W - w - 1, cx - Math.round(w / 2)));
    const top = BUBBLE_BOTTOM - h;
    const border = isSpecial ? "#E8A33D" : "#4A302C";
    px(left, top, w, h, border);
    px(left + 1, top + 1, w - 2, h - 2, isSpecial ? "#FFF6DA" : "#FFFDF9");
    px(cx - 2, BUBBLE_BOTTOM, 4, 3, border);
    px(cx - 1, BUBBLE_BOTTOM, 2, 2, isSpecial ? "#FFF6DA" : "#FFFDF9");
    icons.forEach((ic, i) => {
      const ix = left + 3 + pad + (i % perRow) * 22;
      const iy = top + 3 + Math.floor(i / perRow) * 22;
      if (ic.id === "du") {
        px(ix, iy + 2, 20, 16, "#FFE8C2");
        text("ĐỦ", ix + 10, iy + 14, "#8C5A3A", 9);
      } else {
        drawIcon(ic.id, ix, iy, 2);
      }
      if (ic.crossed) {
        for (let k = 0; k < 18; k += 2) {
          px(ix + 1 + k, iy + 1 + k, 2, 2, "#E03131");
          px(ix + 17 - k, iy + 1 + k, 2, 2, "#E03131");
        }
      }
      if (ic.x2) {
        px(ix + 10, iy + 12, 11, 8, "#D9480F");
        text("×2", ix + 15, iy + 19, "#FFFFFF", 7);
      }
    });
    if (breads) {
      drawIcon("banh", left - 4, top + Math.round(h / 2) - 5, 1); // a little baguette badge: "bánh mì with…"
      if (breads > 1) {
        px(left - 5, top + Math.round(h / 2) + 4, 12, 8, "#D9480F");
        text("×2", left + 1, top + Math.round(h / 2) + 11, "#FFFFFF", 7);
      }
    }
    const person = PEOPLE[c.kind];
    const reg = person ? regulars[c.kind] : null;
    if (reg && reg.regular) drawStar(left + w - 5, top - 3, "#F5B700");

    // patience bar, and the star gauge of a named neighbour under it
    const frac = Math.max(0, c.patience / c.patienceMax);
    const barColor = frac > 0.5 ? "#40C057" : frac > 0.25 ? "#FAB005" : "#FA5252";
    px(cx - 20, BUBBLE_BOTTOM + 4, 40, 4, "#4A302C");
    px(cx - 19, BUBBLE_BOTTOM + 5, Math.round(38 * frac), 2, barColor);
    if (reg) {
      for (let i = 0; i < STARS_TO_REGULAR; i++) {
        px(cx - 9 + i * 4, BUBBLE_BOTTOM + 10, 2, 2, i < reg.stars ? "#F5B700" : "rgba(74, 48, 44, 0.3)");
      }
    }
  }

  function drawStove() {
    const locked = !eggUnlocked();
    if (pressedTimer > 0 && pressedId === "stove") px(4, 122, 56, 54, "rgba(244, 194, 208, 0.7)");
    if (locked) ctx.globalAlpha = 0.45;
    // flames under the pan while it is on
    if (stove.state === "cooking" || stove.state === "ready") {
      for (let i = 0; i < 4; i++) {
        const fh = 2 + ((Math.floor(frame / 5) + i) % 3);
        px(15 + i * 7, 150 - fh, 4, fh, i % 2 ? "#FAB005" : "#F76707");
      }
    }
    px(10, 150, 36, 4, "#6E6E78"); // burner
    // pan + handle
    px(12, 128, 32, 18, "#2E2E36");
    px(10, 130, 36, 14, "#2E2E36");
    px(13, 130, 30, 14, "#4A4A55");
    px(12, 132, 32, 10, "#4A4A55");
    px(46, 134, 12, 4, "#7A4A2A");
    px(44, 135, 3, 2, "#2E2E36");
    if (stove.state !== "empty") {
      const burnt = stove.state === "burnt";
      const white = burnt ? "#3A3330" : "#FFFFFF";
      px(18, 132, 20, 10, white);
      px(16, 134, 24, 6, white);
      const yolk = burnt ? "#1F1A18" : stove.state === "ready" ? "#F5B700" : "#F7D774";
      px(25, 134, 6, 5, yolk);
      if (stove.state === "ready" && !reduceMotion() && frame % 30 < 15) px(36, 128, 2, 2, "#FFF3B0");
      if (burnt) {
        const rise = reduceMotion() ? 0 : Math.floor((frame % 45) / 9);
        px(20, 122 - rise, 4, 3, "rgba(120, 120, 120, 0.7)");
        px(30, 119 - rise, 5, 3, "rgba(150, 150, 150, 0.6)");
      }
    }
    ctx.globalAlpha = 1;
    // progress bar + label
    if (stove.state === "cooking" || stove.state === "ready") {
      const k = stove.state === "cooking" ? stove.t / cookTime() : 1 - stove.t / EGG_READY;
      px(10, 157, 36, 4, "#4A302C");
      px(11, 158, Math.round(34 * Math.max(0, k)), 2, stove.state === "cooking" ? "#FAB005" : k > 0.4 ? "#40C057" : "#FA5252");
    }
    const label = locked ? `🔒 ${EGG_FROM} món`
      : stove.state === "empty" ? "Chạm chiên"
        : stove.state === "cooking" ? "Đang chiên"
          : stove.state === "ready" ? "Gắp nhanh!"
            : "Cháy rồi 😭";
    const color = stove.state === "ready" ? "#2F9E44" : stove.state === "burnt" ? "#C2455A" : "#8C5A3A";
    text(label, 30, 171, color, 9, "center", 58);
  }

  function drawCounter() {
    px(0, COUNTER_Y, W, 8, "#B97B4A");
    px(0, COUNTER_Y, W, 2, "#D99A66");
    // counter face down to the button panel: the message line's descenders sit below MSG_Y and must be repainted too
    px(0, COUNTER_Y + 8, W, BTN_TOP - 2 - (COUNTER_Y + 8), "#E8B07A");
    for (let y = COUNTER_Y + 20; y < MSG_Y - 10; y += 14) px(0, y, W, 1, "#D49A64");
    drawStove();
    // baguette basket (right)
    px(198, 136, 30, 14, "#A8743F");
    px(200, 138, 26, 10, "#C99257");
    drawIcon("banh", 199, 126, 1);
    drawIcon("banh", 209, 123, 1);
    drawIcon("banh", 216, 128, 1);
    // cutting board / display with the item being made
    px(66, 116, 108, 58, "#4A302C");
    px(67, 117, 106, 56, "#FFF8EE");
    if (combo >= 3) text(`🔥×${comboMult()}`, 171, 127, "#D9480F", 8, "right");
    if (!tray) {
      text("Chạm Bánh mì hoặc Trà đá", 120, 148, "#B59A86", 8);
      return;
    }
    if (tray.kind === "tra") {
      drawIcon("tra", 105, 120, 3);
      text("Trà đá", 120, 168, "#8C5A3A", 8);
      return;
    }
    // open baguette: bottom half, one coloured layer per filling portion, top half
    const layerColor = { pate: "#A9714A", cha: "#EBCB9F", ruoc: "#E2B15B", dua: "#F08A3C", ot: "#D93636", trung: "#FFF8E8" };
    const layers = sortFillings(tray.fillings);
    const n = layers.length;
    const baseY = 150;
    px(84, baseY, 72, 6, "#D08A3A");
    px(86, baseY + 6, 68, 2, "#A8682A");
    layers.forEach((f, i) => {
      const ly = baseY - 3 * (i + 1);
      px(86, ly, 68, 3, layerColor[f]);
      if (f === "trung") {
        px(100, ly, 7, 3, "#F5B700");
        px(132, ly, 7, 3, "#F5B700");
      }
    });
    const topY = baseY - 3 * n - 6;
    px(86, topY, 68, 6, "#D08A3A");
    px(92, topY - 2, 56, 2, "#E9B062");
    px(98, topY + 1, 3, 1, "#F6D49A");
    px(118, topY + 1, 3, 1, "#F6D49A");
    px(138, topY + 1, 3, 1, "#F6D49A");
    if (shopLevel >= 2) {
      for (let i = 0; i < 12; i++) px(89 + i * 5, topY + i % 3, 2, 1, "#fff5bc");
    }
    // small icons of what is inside (×2 marked)
    const kinds = unique(layers);
    const iconsW = kinds.length * 12;
    kinds.forEach((f, i) => {
      const ix = 120 - iconsW / 2 + i * 12 + 1;
      drawIcon(f, ix, 161, 1);
      if (count(layers, f) > 1) text("2", ix + 10, 171, "#D9480F", 7);
    });
  }

  function drawButtons() {
    px(0, BTN_TOP - 2, W, H - BTN_TOP + 2, "#4A302C");
    BUTTONS.forEach((id, i) => {
      const bx = (i % 4) * BTN_W;
      const by = BTN_TOP + Math.floor(i / 4) * BTN_H;
      const down = pressedTimer > 0 && pressedId === id;
      const face = id === "bo" ? "#F1E4DA" : id === "banh" || id === "tra" ? "#FFE8C2" : "#FFF6EA";
      px(bx + 2, by + 2, BTN_W - 4, BTN_H - 4, down ? "#F4C2D0" : face);
      if (!down) px(bx + 2, by + BTN_H - 5, BTN_W - 4, 3, "rgba(74, 48, 44, 0.18)");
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
      text(msg, W / 2, MSG_Y, msgColor, 9, "center", W - 6);
      ctx.globalAlpha = 1;
    } else if (combo >= 3) {
      text(`🔥 Chuỗi ${combo} món đúng liền! ×${comboMult()}`, W / 2, MSG_Y, "#D9480F", 9, "center", W - 6);
    }
    drawButtons();
    hearts.forEach((p) => {
      ctx.globalAlpha = Math.min(1, p.life / 20);
      px(p.x, p.y, 3, 3, "#E46B94");
      px(p.x + 3, p.y, 3, 3, "#E46B94");
      px(p.x + 1, p.y + 3, 4, 2, "#E46B94");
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
    motionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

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
      const k = String(e.key || "").toLowerCase();
      const isGameKey = k in KEY_TO_ING || k in KEY_TO_SLOT || k === KEY_STOVE || k === "backspace" || k === "delete";
      if (!isGameKey) return;
      e.preventDefault();
      if (e.repeat) return; // holding a key must not add the same filling again
      if (k in KEY_TO_ING) tapIngredient(KEY_TO_ING[k]);
      else if (k === "backspace" || k === "delete") tapIngredient("bo");
      else if (k === KEY_STOVE) tapStove();
      else deliverTo(customers.find((c) => c.slot === KEY_TO_SLOT[k] && (c.state === "wait" || c.state === "enter")));
    });
  }

  function start() {
    const best = callbacks.bestOrders?.() || 0;
    shopLevel = best >= 10 ? 2 : best >= 5 ? 1 : 0;
    chefVisited = chefHappy = false;
    frame = 0;
    score = 0;
    candies = 0;
    lives = MAX_LIVES;
    served = 0;
    khanhServed = 0;
    combo = 0;
    bestCombo = 0;
    perfect = 0;
    fastest = Infinity;
    rushServed = 0;
    eggsUsed = 0;
    eggsBurnt = 0;
    customers = [];
    tray = null;
    stove = { state: "empty", t: 0 };
    rush = { state: "wait", t: RUSH_FIRST, count: 0 };
    shiftLeft = SHIFT_STEPS;
    closedByTime = false;
    special = todaySpecial();
    specialSpawned = false;
    specialServed = false;
    regulars = loadRegulars();
    changedRegulars = [];
    lastFill = { id: "", frame: -99 };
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
    say("Mở quán! Ca bán 2 phút rưỡi, xem bong bóng để biết món 🥖", "#E46B94");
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
      bestCombo,
      perfect,
      mult: comboMult(),
      eggUnlocked: eggUnlocked(),
      doublesUnlocked: doublesUnlocked(),
      stove: { ...stove },
      rush: { ...rush },
      shiftLeft,
      closed: closedByTime,
      special: { name: special.name, spawned: specialSpawned, served: specialServed },
      regulars: JSON.parse(JSON.stringify(regulars)),
      tray: tray ? { kind: tray.kind, fillings: tray.fillings.slice() } : null,
      customers: customers.map((c) => ({
        id: c.id,
        slot: c.slot,
        kind: c.kind,
        state: c.state,
        x: SLOT_X[c.slot],
        items: c.items.map((it) => ({ kind: it.kind, fillings: it.fillings.slice(), done: it.done, full: Boolean(it.full) })),
        patience: c.patience,
        patienceMax: c.patienceMax,
        mood: moodOf(c)
      })),
      layout: {
        width: W,
        height: H,
        buttons: BUTTONS.map((id, i) => ({ id, x: (i % 4) * BTN_W + BTN_W / 2, y: BTN_TOP + Math.floor(i / 4) * BTN_H + BTN_H / 2 })),
        customerY: CUSTOMER_FEET_Y - 16,
        stove: { x: STOVE.cx, y: STOVE.cy }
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
    getTodaySpecial: (now) => {
      const s = todaySpecial(now);
      return { name: s.name, fillings: s.fillings.slice(), tea: s.tea };
    },
    getPeople: () => Object.keys(PEOPLE).map((id) => ({ id, name: PEOPLE[id].name })),
    snapshot
  };
})();
