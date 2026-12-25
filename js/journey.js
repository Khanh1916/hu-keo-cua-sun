// Local calendar days, including across daylight-saving changes. Monday starts a new week.
window.Journey = (() => {
  "use strict";
  const games = {
    catch: "Hứng Kẹo", crossing: "Qua Đường", flappy: "Bông Bay", memory: "Ghép Cặp",
    nonla: "Nón Lá", banhmi: "Quán Bánh Mì", hide: "Bông Trốn Tìm"
  };
  const activities = [
    ["hug", "Ôm nhau", "lần"], ["pet", "Vuốt ve Bông", "lần"],
    ["jar", "Đọc lời nhắn", "lần"], ["study", "Hoàn thành bài học", "lần"],
    ["food", "Đãi cả nhà", "bữa"]
  ];
  const missions = Object.keys(games).flatMap(key => [30, 50, 80].map(goal =>
    ({ key, goal, label: `${games[key]} · ${goal} điểm trong một ván` })));
  const errands = activities.flatMap(([key, verb, noun]) => [1, 2, 3].map(goal =>
    ({ key, goal, label: `${verb} ${goal} ${noun}` })));
  const trophies = ["🌙 Trăng mật ong", "🎏 Cá gió", "🌻 Hướng dương", "🪁 Diều hồng"];
  const dayKey = () => window.SpecialDays.localDateKey();
  // Validate the saved calendar once on import, not on every tap.
  function normalize(book) {
    if (!book || typeof book !== "object" || Array.isArray(book)) return {};
    const validCount = n => Number.isSafeInteger(n) && n >= 0;
    const unique = (list, accept) => Array.isArray(list) ? [...new Set(list.filter(accept))] : [];
    const { today, week } = book;
    if (!validCount(today?.game) || !missions[today.game] || !validCount(today.errand) ||
        !errands[today.errand] || !today.progress || typeof today.progress !== "object" ||
        Array.isArray(today.progress)) delete book.today;
    else today.progress = Object.fromEntries(Object.entries(today.progress).filter(([,n]) => validCount(n)));
    if (!Number.isInteger(week?.id)) delete book.week;
    else {
      week.games = unique(week.games, k => typeof k === "string" && Object.hasOwn(games, k));
      week.days = unique(week.days, d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d));
    }
    book.trophies = unique(book.trophies, x => trophies.includes(x));
    book.entries = Array.isArray(book.entries) ? book.entries.filter(e =>
      typeof e?.day === "string" && typeof e.text === "string").slice(0,60) : [];
    if (!validCount(book.visits)) book.visits = 0;
    if (!validCount(book.gifts) || book.gifts * 7 > book.visits) book.gifts = 0;
    return book;
  }
  function calendar(state, key = dayKey()) {
    const day = Date.parse(key + "T00:00:00Z") / 86400000;
    const week = Math.floor((day + 3) / 7);
    const book = state.journey ||= {};
    if (book.week?.id !== week) book.week = { id: week, games: [], days: [], claimed: false };
    if (book.today?.key !== key) {
      // Stable per save, including on reload. One activity and one arcade goal every day.
      book.today = { key, progress: {}, errand: Math.floor(Math.random() * errands.length),
        game: Math.floor(Math.random() * missions.length), claimed: false };
    }
    book.trophies ||= [];
    book.entries ||= [];
    book.visits ||= 0;
    book.gifts ||= 0;
    if (book.lastVisit !== key) {
      book.lastVisit = key;
      book.visits++;
    }
    return book;
  }
  function remember(text) {
    const { entries } = calendar(GameState.get());
    if (entries[0]?.text === text && entries[0].day === dayKey()) return;
    entries.unshift({ day: dayKey(), text });
    entries.length = Math.min(entries.length, 60);
  }
  function record(key, score) {
    const { today, week } = calendar(GameState.get());
    const counts = today.progress;
    if (Object.hasOwn(games, key)) {
      counts[key] = Math.max(counts[key] || 0, score);
      if (score >= 30 && !week.games.includes(key)) week.games.push(key);
    } else {
      counts[key] = (counts[key] || 0) + 1;
    }
    if (key === "quest" && !week.days.includes(today.key)) week.days.push(today.key);
  }
  function render() {
    const host = document.getElementById("journey");
    const state = GameState.get();
    const book = calendar(state);
    const { today, week } = book;
    const goals = [errands[today.errand], missions[today.game]];
    const progress = g => Math.min(g.goal, today.progress[g.key] || 0);
    const ready = goals.every(g => progress(g) === g.goal);
    const weekly = week.games.length >= 3 && week.days.length >= 3;
    const prize = trophies.find(x => !book.trophies.includes(x));
    host.replaceChildren();
    function line(text, tag = "p") {
      const el = document.createElement(tag);
      el.textContent = text;
      host.append(el);
      return el;
    }
    function claim(text, enabled, taken, action) {
      const button = line(taken ? "Đã nhận ✓" : text, "button");
      button.className = "pixel-btn btn-cream btn-sm";
      button.disabled = taken || !enabled;
      button.onclick = () => {
        if (today.key !== dayKey() || book !== GameState.get().journey || !button.isConnected) return render();
        button.disabled = true;
        action();
        GameState.save();
        GameState.renderHUD();
        render();
      };
    }
    line("🎯 Thử thách thêm hôm nay", "h3");
    for (const goal of goals) line(`${goal.label} · ${progress(goal)}/${goal.goal}`);
    claim("Nhận 5 XP", ready, today.claimed, () => {
      today.claimed = true;
      GameState.addXP(5);
    });
    line("🗓 Tuần này · từ thứ Hai", "h3");
    line(`Nhận thưởng ngày ${Math.min(week.days.length, 3)}/3 ngày · Đạt 30 điểm ở ${Math.min(week.games.length, 3)}/3 trò`);
    if (week.games.length) line(week.games.map(k => games[k]).join(" · "));
    claim(prize ? "Treo " + prize : "Nhận 15 XP", weekly, week.claimed, () => {
      week.claimed = true;
      if (prize) {
        book.trophies.push(prize);
        remember("Trang trí nhà với " + prize);
      } else GameState.addXP(15);
    });
    line("💌 Dấu chân Bông", "h3");
    const stamps = book.visits - book.gifts * 7;
    line(`${Math.min(7, stamps)}/7 ngày ghé thăm · Nghỉ một hôm vẫn giữ dấu.`);
    claim("Mở quà · 10 🍬", stamps >= 7, false, () => {
      book.gifts++;
      state.candy += 10;
      remember("Mở quà bảy ngày cùng Bông");
    });
    GameState.save();
  }
  return { normalize, calendar, record, render, remember, games, missions, errands };
})();
