// Local calendar days, including across daylight-saving changes. Monday starts a new week.
window.Journey = (() => {
  "use strict";
  const games = {
    catch: "Hứng Kẹo", crossing: "Qua Đường", flappy: "Bông Bay", memory: "Ghép Cặp",
    nonla: "Nón Lá", banhmi: "Quán Bánh Mì", hide: "Bông Trốn Tìm"
  };
  // named like the buttons that count towards them
  const activities = [
    ["hug", "Ôm anh", "lần"], ["pet", "Vuốt Bông", "lần"],
    ["jar", "Mở lọ lời nhắn", "lần"], ["study", "Học xong", "bài"],
    ["food", "Cho ăn", "bữa"]
  ];
  const missions = Object.keys(games).flatMap(key => [30, 50, 80].map(goal =>
    ({ key, goal, label: `${games[key]}: một ván từ ${goal} điểm` })));
  const errands = activities.flatMap(([key, verb, noun]) => [1, 2, 3].map(goal =>
    ({ key, goal, label: `${verb} ${goal} ${noun}` })));
  const trophies = ["🌙 Trăng mật ong", "🎏 Cá gió", "🌻 Hướng dương", "🪁 Diều hồng"];
  const EXTRA_XP = 5, WEEK_XP = 15, STAMP_DAYS = 7, STAMP_CANDY = 10;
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
    GameState.updateTodayChip();
  }
  const nextTrophy = book => trophies.find(x => !book.trophies.includes(x)) || "";
  const stamps = book => book.visits - book.gifts * STAMP_DAYS;

  // What the "Hôm nay" window lists below the three daily tasks. Pays nothing: see collect().
  function goals() {
    const book = calendar(GameState.get());
    const { today, week } = book;
    const group = (title, gift, claimed, rows) =>
      ({ title, gift, claimed, rows, ready: !claimed && rows.every(r => r.now >= r.goal) });
    const row = (label, count, goal, note = "") => ({ label, now: Math.min(goal, count), goal, note });
    return [
      group("Làm thêm nếu thích", `+${EXTRA_XP} XP`, today.claimed,
        [errands[today.errand], missions[today.game]].map(g => row(g.label, today.progress[g.key] || 0, g.goal))),
      group("Tuần này", nextTrophy(book) || `+${WEEK_XP} XP`, week.claimed, [
        row("Nhận quà ba việc nhỏ đủ 3 ngày", week.days.length, 3),
        row("Được 30 điểm ở 3 trò khác nhau", week.games.length, 3, week.games.map(k => games[k]).join(", "))]),
      group("Dấu chân Bông", `+${STAMP_CANDY} 🍬`, false,
        [row(`Ghé thăm ${STAMP_DAYS} ngày, nghỉ một hôm vẫn giữ dấu`, stamps(book), STAMP_DAYS)])
    ];
  }

  // Marks everything that is ready as taken and says what it is worth; app.js pays it.
  function collect() {
    const book = calendar(GameState.get());
    const [extra, weekly, visits] = goals();
    const won = { xp: 0, candy: 0, trophy: "" };
    if (extra.ready) {
      book.today.claimed = true;
      won.xp += EXTRA_XP;
    }
    if (weekly.ready) {
      book.week.claimed = true;
      won.trophy = nextTrophy(book);
      if (won.trophy) {
        book.trophies.push(won.trophy);
        remember("Trang trí nhà với " + won.trophy);
      } else won.xp += WEEK_XP;
    }
    if (visits.ready) remember("Mở quà bảy ngày cùng Bông");
    while (stamps(book) >= STAMP_DAYS) {
      book.gifts++;
      won.candy += STAMP_CANDY;
    }
    return won;
  }
  return { normalize, calendar, record, goals, collect, remember, games, missions, errands };
})();
