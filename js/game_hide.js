// Bông Trốn Tìm — the nine hiding places double as a grid for keyboard navigation.
window.HideGame = (() => {
  "use strict";
  const spots = [
    [36, 66], [120, 84], [204, 66],
    [36, 136], [120, 136], [204, 136],
    [36, 208], [120, 208], [204, 208]
  ];
  const STEP = 1000 / 60;
  let canvas, ctx, callbacks, room, motion;
  let running = false, paused = false, raf, last, accumulator;
  let ticks, left, found, spot, age, reveal, miss, lamp, press;

  let area = -1, exposed;
  const titles = ["Phòng ngủ", "Nhà bếp", "Ban công", "Phòng khách"];
  const landmarks = [
    ["kệ trái", "cửa sổ", "kệ phải", "đèn ngủ", "gối đôi", "chậu cây", "hộp giấy", "gầm giường", "giỏ gấu"],
    ["tủ trái", "kệ gia vị", "tủ phải", "nồi súp", "bếp đôi", "ấm trà", "sọt rau", "lò nướng", "thùng gạo"],
    ["giỏ trái", "chuông gió", "giỏ phải", "chậu hồng", "bàn trà", "chậu cúc", "ghế trái", "giỏ cây", "ghế phải"],
    ["kệ sách", "tranh núi", "kệ đĩa", "đèn bàn", "ti vi", "bình hoa", "gối trái", "ghế dài", "gối phải"]
  ];
  let names = landmarks[0];
  const ids = spots.map((_, i) => i);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const row = (i) => Math.floor(i / 3);
  const col = (i) => i % 3;
  const rules = [
    { label: "Cùng hàng với ", fits: (dx, dy) => dy === 0 },
    { label: "Cùng cột với ", fits: (dx, dy) => dx === 0 },
    { label: "Kề cạnh ", fits: (dx, dy) => dx + dy === 1 },
    { label: "Chéo 1 ô từ ", fits: (dx, dy) => dx === 1 && dy === 1 },
    { label: "Khác hàng lẫn cột ★", fits: (dx, dy) => dx > 0 && dy > 0 }
  ];

  // The star marks a landmark, never a hiding spot. At least two cells must fit
  // so the clue narrows the search without revealing the answer, even after a dash.
  function makeHunt(count, previous) {
    const target = pick(ids.filter((i) => i !== previous));
    if (count < 2) {
      return { target, fakes: [], clue: ["Nhìn lên cao", "Tìm ở hàng giữa", "Soi sát sàn nhà"][row(target)] };
    }
    const options = [];
    for (const rule of rules.slice(0, count < 5 ? 2 : count < 8 ? 4 : 5)) {
      for (const star of ids) {
        const places = ids.filter((i) => i !== star &&
          rule.fits(Math.abs(col(i) - col(star)), Math.abs(row(i) - row(star))));
        if (places.length >= 2 && places.includes(target)) {
          options.push({ star, places, clue: rule.label.endsWith("★") ? rule.label : rule.label + names[star] });
        }
      }
    }
    const puzzle = pick(options);
    const pool = ids.filter((i) => i !== puzzle.star && !puzzle.places.includes(i));
    const fakes = [];
    while (fakes.length < (count >= 8 ? 3 : count >= 5 ? 2 : 1)) {
      fakes.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    }
    return { ...puzzle, target, fakes };
  }

  let hunt, streak, bestStreak, score, bonus, lastPoints, trail;
  function getHud() {
    const help = found < 2 ? "Kéo để soi, chạm để bắt. Bắt đúng 3 lần liên tiếp để bật đèn thần!"
      : found < 5 ? "Chạm ★ để loại một mèo giả. Mỗi 4 lần bắt đổi phòng. Chạm nhầm mất 2 giây!"
      : "Chạm ★ để loại một mèo giả. Theo dấu vàng, tránh dấu tím. Kề cạnh là ngang hoặc dọc.";
    return { score, candies: Math.floor(found / 2), livesText: Math.ceil(left / 60) + "s",
      hint: titles[area] + " · " + (bonus ? "Đèn thần! Mèo giả có dấu ×. Bắt đúng được gấp đôi điểm!" : help) };
  }

  function hide() {
    const next = Math.floor(found / 4) % titles.length;
    if (next !== area) {
      area = next;
      names = landmarks[area];
      paintRoom();
    }
    exposed = false;
    hunt = makeHunt(found, spot);
    spot = hunt.target;
    trail = null;
    age = 0;
    bonus = streak > 0 && streak % 3 === 0;
    callbacks.onHudUpdate(getHud());
  }

  function finish() {
    stop();
    const rank = found >= 12 ? "Thám tử siêu hạng" : found >= 8 ? "Cao thủ dấu chân" : found >= 5 ? "Mắt cú mèo" : "Thám tử tập sự";
    callbacks.onGameOver({ ...getHud(), bestStreak, reason: rank + " • Tìm thấy Bông " + found +
      " lần. Chuỗi đúng dài nhất: " + bestStreak + "!" });
  }

  function catchBong() {
    press = null;
    if (reveal || miss) return;
    if (!bonus && hunt.star != null) {
      const [sx, sy] = spots[hunt.star];
      if (Math.abs(lamp.x - sx) <= 22 && Math.abs(lamp.y - sy) <= 20) {
        exposed = true;
        return;
      }
    }
    const [x, y] = spots[spot];
    if (Math.abs(lamp.x - x) <= 28 && Math.abs(lamp.y - y) <= 25) {
      found++;
      streak++;
      bestStreak = Math.max(streak, bestStreak);
      lastPoints = bonus ? 20 : 10;
      score += lastPoints;
      reveal = 48;
      AudioManager.playCombo(streak);
    } else {
      miss = 30;
      streak = 0;
      bonus = false;
      left = Math.max(0, left - 120);
      AudioManager.playClick();
    }
    callbacks.onHudUpdate(getHud());
    if (!left) finish();
  }

  function update() {
    ticks++;
    if (miss) miss--;
    if (reveal) {
      reveal--;
      if (reveal === 0) hide();
    } else if (++age === 300) {
      if (found >= 5 && !bonus) {
        trail = spots[spot];
        spot = pick(hunt.places.filter((i) => i !== spot));
      }
      AudioManager.playMeow();
    }
    left--;
    if (left % 60 === 0) callbacks.onHudUpdate(getHud());
    if (!left) finish();
  }

  function loop(now) {
    if (last !== null) accumulator += now - last;
    last = now;
    while (running && accumulator >= STEP - 1e-7) {
      accumulator -= STEP;
      update();
    }
    if (!running) return;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function start() {
    stop();
    running = true;
    left = 60 * 60;
    streak = bestStreak = score = 0;
    ticks = found = reveal = miss = accumulator = 0;
    lamp = { x: 120, y: 136 };
    spot = -1;
    hide();
    resumeLoop();
  }

  function resumeLoop() {
    last = null;
    paused = false;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function suspend() {
    if (!running || paused) return;
    paused = true;
    press = null;
    cancelAnimationFrame(raf);
  }

  function stop() {
    suspend();
    running = paused = false;
  }

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: Math.round((e.clientX - r.left) * 240 / r.width),
      y: Math.round((e.clientY - r.top) * 280 / r.height) };
  }

  function move(e) {
    const p = point(e);
    if (press && Math.hypot(p.x - press.x, p.y - press.y) > 7) press.dragged = true;
    lamp = { x: Math.max(0, Math.min(240, p.x)), y: Math.max(0, Math.min(250, p.y)) };
  }

  function init(el, cb) {
    canvas = el;
    ctx = el.getContext("2d");
    callbacks = cb;
    motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    canvas.addEventListener("pointerdown", (e) => {
      if (!running || paused || e.button !== 0 || !e.isPrimary) return;
      canvas.setPointerCapture(e.pointerId);
      press = { ...point(e), spot, id: e.pointerId, dragged: !!reveal || !!miss };
      move(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!running || paused || (press ? press.id !== e.pointerId : e.pointerType !== "mouse")) return;
      move(e);
    });
    canvas.addEventListener("pointerup", (e) => {
      if (!press || press.id !== e.pointerId) return;
      move(e);
      const tap = !press.dragged && press.y < 250;
      // Resolve a tap against the hiding place visible when the finger landed.
      if (tap && press.spot !== spot) {
        const [x, y] = spots[press.spot];
        if (Math.abs(lamp.x - x) <= 28 && Math.abs(lamp.y - y) <= 25) spot = press.spot;
      }
      press = null;
      if (tap) catchBong();
    });
    canvas.addEventListener("pointercancel", cancelPress);
    canvas.addEventListener("lostpointercapture", cancelPress);
    function cancelPress(e) {
      if (press?.id === e.pointerId) press = null;
    }
    window.addEventListener("keydown", (e) => {
      if (!running || paused || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === " ") {
        e.preventDefault();
        if (!e.repeat) catchBong();
      } else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
        const col = Math.round((lamp.x - 36) / 84);
        const row = Math.max(0, Math.min(2, Math.round((lamp.y - 66) / 71)));
        const dx = Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
        const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
        const [x, y] = spots[((row + dy + 3) % 3) * 3 + (col + dx + 3) % 3];
        lamp = { x, y };
      }
    });
  }

  const ink = "#4b304a", cream = "#fff0ce", rose = "#e97888", gold = "#ffc765";
  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }

  function tile(c, x, y, w, h, color, edge = ink) {
    rect(c, x + 2, y, w - 4, h, edge);
    rect(c, x, y + 2, w, h - 4, edge);
    rect(c, x + 2, y + 2, w - 4, h - 4, color);
    rect(c, x + 4, y + 2, w - 8, 2, "#ffffff50");
  }

  function heart(c, x, y, color) {
    rect(c, x - 4, y, 3, 2, color);
    rect(c, x + 1, y, 3, 2, color);
    for (let i = 0; i < 5; i++) rect(c, x - 5 + i, y + 2 + i, 10 - i * 2, 1, color);
  }

  function plush(c, x, y, color) {
    for (const d of [-1, 1]) tile(c, x + d * 10 - 5, y - 13, 10, 11, color);
    tile(c, x - 12, y - 9, 24, 20, color);
    for (const d of [-1, 1]) rect(c, x + d * 5 - 1, y - 2, 2, 3, ink);
    rect(c, x - 4, y + 2, 8, 5, cream);
    rect(c, x - 2, y + 2, 4, 2, ink);
    rect(c, x - 6, y + 10, 12, 3, rose);
  }

  // Paint the furniture once. The slit above each front edge leaves room for the ears.
  function paintRoom() {
    room = document.createElement("canvas");
    room.width = 240;
    room.height = 280;
    const c = room.getContext("2d");
    if (area > 0) return paintAnnex(c);
    const wood = "#b86558", oak = "#ec9d68", mint = "#66b3a2";
    rect(c, 0, 0, 240, 180, "#dc94a5");
    for (let x = 0; x < 240; x += 12) rect(c, x, 0, 5, 180, "#f3acaf");
    for (let y = 174; y < 256; y += 16) {
      rect(c, 0, y, 240, 16, "#884955");
      rect(c, 0, y, 240, 14, wood);
      rect(c, 0, y, 240, 2, oak);
      for (let x = y % 32; x < 240; x += 68) rect(c, x, y, 2, 14, "#884955");
    }
    rect(c, 0, 165, 240, 9, ink);
    rect(c, 0, 165, 240, 5, oak);

    // Moonlit window, scalloped curtains and a tiny skyline.
    tile(c, 76, 22, 88, 76, cream);
    rect(c, 81, 27, 78, 66, "#494280");
    rect(c, 81, 52, 78, 41, "#765495");
    rect(c, 81, 68, 78, 25, "#b376a2");
    for (let i = 0; i < 10; i++) {
      const h = 9 + i * 17 % 19;
      rect(c, 81 + i * 8, 93 - h, 8, h, "#453664");
      rect(c, 83 + i * 8, 96 - h, 2, 3, gold);
    }
    rect(c, 118, 26, 4, 68, cream);
    rect(c, 80, 56, 80, 3, cream);
    for (const d of [-1, 1]) {
      for (let i = 0; i < 18; i++) {
        const w = 10 + Math.floor(Math.abs(10 - i) * 1.7);
        const x = d < 0 ? 70 : 170 - w;
        rect(c, x, 25 + i * 4, w, 4, "#a74771");
        rect(c, x + 3, 25 + i * 4, w - 6, 4, rose);
        rect(c, x + 5, 25 + i * 4, 2, 4, "#ffb5a3");
      }
      tile(c, 112 + d * 45, 61, 16, 8, gold);
    }
    tile(c, 65, 19, 110, 7, oak);
    tile(c, 68, 92, 104, 9, oak);

    // Books, stuffed animals and the two wall shelves.
    for (const x of [5, 173]) {
      tile(c, x, 74, 62, 9, oak);
      for (const dx of [7, 48]) tile(c, x + dx, 82, 7, 9, wood);
      for (let i = 0; i < 3; i++) {
        const h = [24, 30, 20][i];
        const bx = x + (x === 5 ? 3 : 39) + 7 * i;
        tile(c, bx, 75 - h, 8, h, [mint, rose, gold][i]);
        rect(c, bx + 2, 60, 4, 2, cream);
      }
    }
    plush(c, 51, 61, "#efa75e");
    plush(c, 189, 61, "#de91bd");

    // Bedside lamp and drawers.
    tile(c, 32, 112, 8, 29, wood);
    tile(c, 24, 137, 24, 8, gold);
    for (let i = 0; i < 6; i++) {
      rect(c, 22 - i, 102 + i * 3, 28 + i * 2, 5, ink);
      rect(c, 24 - i, 104 + i * 3, 24 + i * 2, 3, "#ffbf75");
    }
    heart(c, 36, 106, rose);
    rect(c, 21, 116, 30, 3, cream);
    tile(c, 7, 144, 58, 47, wood);
    for (const y of [146, 166]) {
      tile(c, 10, y, 52, 20, oak);
      tile(c, 31, y + 6, 10, 7, gold);
    }
    // Stitched quilt, two cushions and a dark gap under the bed.
    tile(c, 69, 111, 102, 115, wood);
    rect(c, 76, 188, 88, 38, "#342342");
    for (const x of [78, 122]) {
      tile(c, x, 123, 40, 27, cream);
      heart(c, x + 20, 132, rose);
    }
    tile(c, 65, 144, 110, 52, rose);
    for (let i = 0; i < 8; i++) {
      const x = 68 + i * 13;
      rect(c, x, 151, 7, 40, "#f59294");
      for (const y of [155, 178]) rect(c, x, y, 13, 5, "#ffd3ad");
      if (i % 2) heart(c, x, 165, cream);
    }
    tile(c, 65, 192, 110, 9, oak);
    // Plant, box, braided mat and toy basket.
    for (const [x, y] of [[182, 122], [198, 105], [213, 115], [193, 127]]) {
      rect(c, x + 7, y + 8, 3, 147 - y, "#356062");
      for (let j = -4; j <= 4; j++) {
        const w = 8 - Math.floor(j * j / 3);
        rect(c, x + 8 - w, y + 8 + j * 2, 2 * w, 2, ink);
        rect(c, x + 10 - w, y + 8 + j * 2, 2 * w - 4, 2, mint);
      }
      rect(c, x + 7, y + 8, 3, 9, "#39867b");
    }
    tile(c, 184, 147, 40, 42, "#d57651");
    tile(c, 180, 144, 48, 11, oak);
    heart(c, 204, 165, cream);
    tile(c, 52, 216, 136, 31, mint);
    tile(c, 59, 220, 122, 23, "#518b95", cream);
    for (let x = 72; x < 180; x += 16) heart(c, x, 228, "#93e1c4");
    tile(c, 9, 216, 54, 26, oak);
    tile(c, 5, 215, 62, 9, "#ffcd83");
    rect(c, 32, 218, 8, 22, "#ffda9e");
    heart(c, 49, 228, rose);
    plush(c, 188, 205, cream);
    plush(c, 219, 202, gold);
    tile(c, 174, 216, 60, 26, "#c07a62");
    for (let y = 221; y < 240; y += 6) rect(c, 176, y, 56, 3, "#ffc582");
    for (let x = 180; x < 234; x += 10) rect(c, x, 218, 3, 22, oak);
  }

  function paintAnnex(c) {
    const wall = ["", "#a2d9bf", "#697cbd", "#deb383"][area];
    rect(c, 0, 0, 240, 250, wall);
    for (let x = 0; x < 240; x += 16) {
      rect(c, x, 0, 2, 180, "#ffffff25");
      if (area === 2) rect(c, x, 120, 4, 70, cream);
    }
    if (area === 1) for (let y = 0; y < 180; y += 16) rect(c, 0, y, 240, 2, "#ffffff35");
    if (area === 2) rect(c, 0, 116, 240, 5, cream);
    rect(c, 0, 180, 240, 70, "#a45852");
    for (let y = 181; y < 250; y += 14) rect(c, 0, y, 240, 2, "#cd8460");
    spots.forEach(([x,y], i) => {
      const middle = i % 3 === 1;
      if (area === 1) {
        tile(c, x-32,y-10,64,45,"#e4a261");
        tile(c, x-27,y-6,54,36, middle ? "#42516a" : "#ffcd91");
        rect(c, x-7,y+12,14,4,cream);
        if (i === 4) for (const d of [-17,17]) tile(c,x+d-8,y+10,16,14,rose);
      } else if (area === 2) {
        if (i < 3) for (const d of [-18,18]) rect(c,x+d,0,2,y+4,cream);
        tile(c,x-26,y+4,52,25,middle ? "#dc9166" : "#ae6b56");
        for (let j = -2; j <= 2; j++) {
          rect(c,x+j*9-3,y-6,7,15,"#45876b");
          tile(c,x+j*9-4,y-12+(j%2)*5,9,9,i%2 ? gold : rose);
        }
      } else if (i < 6) {
        tile(c,x-32,y-16,64,48,"#a56a54");
        tile(c,x-28,y-12,56,36,"#403455");
        if (!middle) for (let j=0; j<7; j++) rect(c,x-24+j*7,y+5-j%3*3,6,14+j%3*3,[gold,rose,cream][j%3]);
        else rect(c,x-22,y+15,44,3,"#8fbce9");
      } else {
        tile(c,x-40,y-11,80,44,"#bf6680");
        tile(c,x-38,y+6,76,18,"#ed97a6");
      }
      c.fillStyle = cream;
      rect(c,x-32,y+26,64,13,ink);
      c.font = "bold 9px sans-serif";
      c.textAlign = "center";
      c.fillStyle = cream;
      c.fillText(names[i],x,y+36,60);
    });
  }

  function drawCat(x, y, calm, place = spot) {
    const t = calm ? 0 : ticks;
    if (!reveal && age < 300 && found >= 5 && place % 3 === 0) {
      // A twitching white-tipped tail where Bông has tucked her head away.
      const sway = Math.round(3 * Math.sin(t / 10));
      rect(ctx, x - 3, y, 6, 8, "#ee963a");
      rect(ctx, x - 3 + sway, y - 6, 6, 8, "#ffb54d");
      rect(ctx, x - 3 + 2 * sway, y - 10, 6, 6, cream);
      return;
    }
    const toy = place === 8 && age < 300;
    const bob = calm || toy ? 0 : Math.round(2 * Math.sin(t / 9));
    const jump = reveal && !calm ? Math.round(16 * Math.sin(Math.PI * reveal / 54)) : 0;
    const peek = toy ? 19 : found >= 3 && age < 300 ? 6 : 10;
    const top = reveal ? y - 21 - jump : y - peek + bob;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 22, 0, 44, y + 8);
    ctx.clip();
    ctx.translate(x, top);
    ctx.scale(2, 2);
    PixelSprites.drawBong(ctx, 0, 14, 1, reveal ? "happy" : "idle", t);
    ctx.restore();
    if (reveal) {
      heart(ctx, x - 14, top - 4, "#ff537a");
      heart(ctx, x + 14, top - 9, "#ff87af");
    }
  }

  function drawStar() {
    const [x, y] = spots[hunt.star];
    tile(ctx, x - 10, y - 11, 21, 21, "#552958");
    const rows = ["0001000", "0011100", "1111111", "0111110", "0011100", "0110110", "0100010"];
    rows.forEach((r, j) => {
      for (let i = 0; i < 7; i++) {
        if (r[i] === "1") rect(ctx, x - 6 + i * 2, y - 7 + j * 2, 2, 2, j < 3 ? cream : gold);
      }
    });
  }

  function drawTrail(x, y, calm, fake = false) {
    const count = calm ? 6 : Math.min(6, Math.floor((age - 300) / 6));
    for (let i = 0; i < count; i++) {
      const t = i / 6;
      const px = Math.round(trail[0] * (1 - t) + x * t);
      const py = Math.round(trail[1] * (1 - t) + y * t) + (i % 2 ? 3 : -3);
      const color = fake ? "#b797ef" : i < 3 ? "#ffce9088" : gold;
      rect(ctx, px - 2, py, 5, 3, color);
      for (const d of [-3, 0, 3]) rect(ctx, px + d, py - (d ? 3 : 4), 2, 2, color);
    }
  }

  function drawStatus() {
    rect(ctx, 0, 250, 240, 30, "#282043");
    rect(ctx, 0, 250, Math.ceil(240 * left / 3600), 3, left <= 600 ? rose : gold);
    ctx.fillStyle = miss ? "#ff9ca5" : cream;
    let message = hunt.clue;
    if (reveal) message = (streak % 3 === 0 ? "Mở đèn thần!" : "Bắt được rồi!") + " +" + lastPoints;
    else if (miss) message = "Hụt rồi!  −2s";
    else if (bonus) message = "Đèn thần  ×2";
    else if (found >= 5 && age >= 240 && age < 300) message = "⏳ " + hunt.clue;
    else if (trail && age < 375) message = "🐾 " + hunt.clue;
    ctx.fillText(message, 77, 270, 150);
    const progress = reveal && streak % 3 === 0 ? 3 : streak % 3;
    for (let i = 0; i < 3; i++) {
      heart(ctx, 162 + i * 13, 262, bonus || i < progress ? rose : "#594573");
    }
    ctx.fillStyle = gold;
    ctx.fillText("×" + found, 218, 270);
  }

  function draw() {
    const calm = motion?.matches;
    const [x, y] = spots[spot];
    ctx.drawImage(room, 0, 0);

    // Keep the silhouettes visible outside the beam. The beam narrows as she gets better at hiding.
    const lx = reveal ? x : lamp.x, ly = reveal ? y : lamp.y;
    const radius = reveal ? 68 : Math.max(38, 66 - found * 3);
    const lit = bonus || Math.hypot(x - lx, y - ly) < radius;
    if (lit || found < 2 || age >= 540) drawCat(x, y, calm);
    for (const i of hunt.fakes) {
      const [fx, fy] = spots[i];
      if (exposed && i === hunt.fakes[0]) {
        for (let j = -5; j <= 5; j++) {
          rect(ctx, fx+j, fy+j, 3, 3, rose);
          rect(ctx, fx-j, fy+j, 3, 3, rose);
        }
        continue;
      }
      if (!bonus && Math.hypot(fx - lx, fy - ly) >= radius) continue;
      // Experienced players need the clue, even when the hiding place shows only a tail.
      if (found >= 5 && !bonus && !reveal && age < 540) {
        drawCat(fx, fy, calm, i);
        continue;
      }
      ctx.save();
      ctx.translate(fx, fy - 6);
      ctx.scale(2, 2);
      PixelSprites.drawBong(ctx, 0, 14, 1, "blink", 0);
      ctx.restore();
      if (bonus) {
        for (let j = -4; j <= 4; j++) {
          rect(ctx, fx + j, fy + j, 3, 3, "#d42859");
          rect(ctx, fx - j, fy + j, 3, 3, "#d42859");
        }
      }
    }
    if (!bonus) {
      const shadow = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius);
      shadow.addColorStop(0, "#ffdf7122");
      shadow.addColorStop(0.72, "#ffdb5110");
      shadow.addColorStop(0.85, "#26224b99");
      shadow.addColorStop(1, "#17153bce");
      rect(ctx, 0, 0, 240, 250, shadow);
    }

    // Glass eyes reflect light too. A glint identifies a candidate, not the answer.
    if (!reveal && !bonus && age < 300 && age % 120 >= 93 && age % 120 < 112) {
      for (const i of [spot, ...hunt.fakes]) {
        if (exposed && i === hunt.fakes[0]) continue;
        const [gx, gy] = spots[i];
        if (Math.hypot(gx - lx, gy - ly) < radius) continue;
        rect(ctx, gx - 6, gy, 3, 3, gold);
        rect(ctx, gx + 4, gy, 3, 3, gold);
      }
    }

    // Crescent and fairy lights stay luminous in the dark.
    for (let i = -8; i <= 8; i++) {
      const w = Math.round(Math.sqrt(64 - i * i));
      const bite = Math.round(Math.sqrt(Math.max(0, 49 - (i + 3) ** 2)));
      rect(ctx, 133 - w, 41 + i, Math.min(2 * w, w + 4 - bite), 1, cream);
    }
    for (const [sx, sy] of [[102, 45], [112, 33], [142, 51], [95, 58], [110, 63]]) {
      rect(ctx, sx - 1, sy, 3, 1, gold);
      rect(ctx, sx, sy - 1, 1, 3, cream);
    }
    for (let i = 0; i < 240; i++) {
      const h = Math.round(5 + 11 * Math.abs(Math.sin(i * Math.PI / 80)));
      rect(ctx, i, h, 1, 2, ink);
      if (i % 20 === 10) {
        rect(ctx, i - 5, h, 10, 10, "#ffbc6322");
        rect(ctx, i - 2, h + 2, 4, 5, i % 40 === 10 ? gold : "#ffa6b6");
        rect(ctx, i - 1, h + 3, 2, 2, cream);
      }
    }
    ctx.save();
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    if (hunt.star !== undefined) drawStar();
    if (!reveal && trail && age < 540) {
      if (found >= 8 && !exposed) drawTrail(...spots[hunt.fakes[0]], calm, true);
      drawTrail(x, y, calm);
    }
    if (!reveal && (age >= 540 || (age >= 300 && found < 2))) {
      tile(ctx, x - 20, y - 33, 40, 18, cream);
      ctx.fillStyle = ink;
      ctx.fillText("Meo!", x, y - 20);
    }
    if (!reveal) {
      for (const d of [-1, 1]) {
        rect(ctx, lx - 1, ly + d * 16, 3, 2, cream);
        rect(ctx, lx + d * 16, ly - 1, 2, 3, cream);
      }
    }
    drawStatus();
    ctx.restore();
  }

  return {
    init, start, stop, suspend, getHud,
    resume() {
      if (!paused) return;
      callbacks.onHudUpdate(getHud());
      resumeLoop();
    },
    drawPausedPreview() { if (paused) draw(); },
    isRunning: () => running,
    isPaused: () => paused
  };
})();
