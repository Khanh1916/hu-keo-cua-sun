// "Một năm của hai đứa": the book for 11/02/2027, one year since GAME_DATA.anniversary. A few short pages made only from
// what this device has already saved, then Khánh's letter. The words live in GAME_DATA.yearBook; app.js decides when the book
// opens and puts the letter with her other letters afterwards.
// It never saves, pays or sends anything, and everything Ngọc typed goes in through textContent.
window.YearBook = (() => {
  "use strict";
  const MAX_MOMENTS = 6;
  const MAX_ANSWERS = 3;
  const MAX_PHOTOS = 3;
  const ANSWER_ROOM = 12; // lines of text under the picture of the answers page on a 375 × 660 screen

  // ---------- pages (no DOM, tested in Node). A page with nothing to show is left out, so a zero never appears ----------
  const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

  function numbersPage(state, copy) {
    const counts = copy.counts.map((c) => ({ n: whole(state[c.key]), label: c.label })).filter((c) => c.n);
    const bests = copy.bests.map((b) => ({ n: whole(state[b.key]), label: b.label })).filter((b) => b.n);
    return counts.length || bests.length ? { counts, bests } : null;
  }

  // One moment from each group in turn, the groups that are hardest to find first, the newest of a group first.
  function momentsPage(state, copy, all) {
    const seen = all.filter((m) => (state.seenMoments || []).includes(m.id));
    if (!seen.length) return null;
    const order = (m) => state.seenMoments.indexOf(m.id);
    const queues = copy.groups.map((g) => seen.filter((m) => m.group === g).sort((a, b) => order(b) - order(a)));
    const items = [];
    while (items.length < MAX_MOMENTS && queues.some((q) => q.length)) {
      queues.forEach((q) => { if (q.length && items.length < MAX_MOMENTS) items.push(q.shift()); });
    }
    const lead = (items.length < seen.length ? copy.lead : copy.leadAll).replace("{n}", String(seen.length));
    return { lead, items };
  }

  // Her words are never cut: a long answer takes the room of the next one instead, so the page still fits the screen.
  function answersPage(state, copy, questions) {
    const rows = (text, perLine) => text.split("\n").reduce((n, row) => n + Math.max(1, Math.ceil(row.length / perLine)), 0);
    const given = Object.entries(state.dailyAnswers || {})
      .filter(([, a]) => a && typeof a.text === "string" && a.text.trim())
      .sort(([a], [b]) => (a < b ? 1 : -1)); // newest first, for a question that came round twice
    const items = [];
    let left = ANSWER_ROOM;
    copy.questions.forEach((q) => {
      const hit = questions[q] && given.find(([, a]) => a.q === q);
      if (!hit || items.length === MAX_ANSWERS) return;
      const [, month, day] = hit[0].split("-").map(Number);
      const item = { asked: `${day}/${month} · ${questions[q]}`, text: hit[1].text.trim() };
      const need = rows(item.asked, 44) + rows(item.text, 36);
      if (items.length && need > left) return;
      left -= need;
      items.push(item);
    });
    return items.length ? { items } : null;
  }

  function photosPage(photos) {
    const items = photos.filter((p) => p && p.image).slice(0, MAX_PHOTOS)
      .map((p) => ({ image: p.image, caption: p.caption || new Date(p.createdAt).toLocaleDateString("vi-VN") }));
    return items.length ? { items } : null;
  }

  // The pages for this save, cover first; an empty list when there is nothing to put behind the cover.
  function build(state, photos = [], data = window.GAME_DATA) {
    const copy = data.yearBook;
    // The first day on a phone has nothing to look back on: all that is there happened a moment ago.
    const saved = whole(state.visitDays) < 2 ? [] : [
      ["numbers", numbersPage(state, copy.numbers)],
      ["moments", momentsPage(state, copy.moments, data.moments)],
      ["answers", answersPage(state, copy.answers, data.dailyQuestions)],
      ["photos", photosPage(photos)]
    ];
    const pages = [
      ...saved,
      ["letter", copy.letter && copy.letter.body ? { foot: copy.letterFoot } : null]
    ].filter(([, page]) => page).map(([kind, page]) => ({ kind, ...copy[kind], ...page }));
    return pages.length ? [{ kind: "cover", ...copy.cover }, ...pages] : [];
  }

  // What Khánh's preview shows: made-up data (it says so itself), or this device's own when no kind is given. The letter he
  // has not written yet gets a page that only a preview has, so he sees where it will go.
  function preview(kind, own, data = window.GAME_DATA) {
    const letter = data.yearBook.letter || {
      title: "Thư của Khánh",
      body: "Trang này đang chờ thư của Khánh.\n\nKhi chưa có thư, Ngọc không thấy trang này. Máy trống mà chưa có thư thì sổ không mở.",
      sign: ""
    };
    return { ...(kind ? sample(kind, data) : own), data: { ...data, yearBook: { ...data.yearBook, letter } } };
  }

  // "nhieu" fills every page, "it" is a save of a few days, anything else is a brand-new save.
  function sample(kind, data) {
    const ask = data.yearBook.answers.questions;
    const note = "Chữ mẫu, câu em viết hôm đó sẽ nằm ở đây.";
    if (kind === "nhieu") {
      const state = { visitDays: 78, hugCount: 1284, petCount: 963, seenMoments: data.moments.map((m) => m.id),
        dailyAnswers: { "2027-01-20": { q: ask[0], text: note }, "2026-12-18": { q: ask[1], text: `${note} ${note}` }, "2027-01-25": { q: ask[2], text: note } } };
      data.yearBook.numbers.bests.forEach((b, i) => { state[b.key] = 320 - i * 37; });
      return { state, photos: [1, 2, 3].map(samplePhoto) };
    }
    if (kind === "it") {
      return { state: { visitDays: 3, hugCount: 2, bestScore: 45, seenMoments: ["hug"], dailyAnswers: { "2027-02-07": { q: ask[9], text: note } } }, photos: [] };
    }
    return { state: { visitDays: 1 }, photos: [] };
  }

  function samplePhoto(i) {
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 72;
    const c = canvas.getContext("2d");
    const P = window.PixelSprites;
    P.drawSkyBands(c, 0, 0, 96, 72, [["#9fd4ea", "#d9f0f2"], ["#f6a6b2", "#fee8bb"], ["#2b2b5e", "#78609c"]][i - 1]);
    P.px(c, 0, 58, 96, 14, ["#8dbb7c", "#d9a06f", "#3e5b4a"][i - 1]);
    P.drawKhanh(c, 38, 68, "idle", 8);
    P.drawNgoc(c, 58, 68, -1, "idle", 8);
    return { image: canvas.toDataURL(), caption: `Ảnh mẫu ${i}`, createdAt: 0 };
  }

  // ---------- pictures: `back` is painted once per page, `front` on every frame ----------
  function heart(c, x, y, color) {
    const { px } = window.PixelSprites;
    px(c, x, y, 2, 2, color);
    px(c, x + 3, y, 2, 2, color);
    px(c, x, y + 1, 5, 2, color);
    px(c, x + 1, y + 3, 3, 1, color);
    px(c, x + 2, y + 4, 1, 1, color);
  }

  function floatingHearts(c, x, y, t) {
    heart(c, x, y + 7 + Math.round(Math.sin(t / 24) * 1.6), "#e46b94");
    heart(c, x + 10, y + Math.round(Math.sin(t / 24 + 2) * 1.6), "#f7a1c0");
  }

  function roomWall(c, wall, stripe) {
    const { px } = window.PixelSprites;
    px(c, 0, 0, 216, 62, wall);
    for (let x = 0; x < 216; x += 12) px(c, x, 0, 3, 46, stripe);
    px(c, 0, 46, 216, 16, "#e7a579");
    px(c, 0, 46, 216, 2, "#c88e68");
    for (let x = 14; x < 216; x += 34) px(c, x, 51, 1, 11, "#c88e68");
  }

  // [x, y, size, seed] for PixelSprites.drawStars, none behind the moon
  const stars = Array.from({ length: 28 }, (_, i) => [(i * 43) % 212, 2 + ((i * 29) % 44), i % 12 ? (i % 4 ? 1 : 2) : 3, i])
    .filter(([x]) => x < 158 || x > 194);

  const scenes = {
    // Sunset under a flame tree, the tree of the room's window and Bông Bay: a place, not a trip they never took
    cover: {
      height: 126,
      back(c) {
        const P = window.PixelSprites;
        const { px } = P;
        P.drawSkyBands(c, 0, 0, 216, 96, ["#f6a6b2", "#f9bfa9", "#fcd5a6", "#fee8bb"]);
        for (let d = -15; d <= 15; d++) {
          const w = Math.round(Math.sqrt(15.5 * 15.5 - d * d));
          px(c, 58 - w, 74 + d, w * 2, 1, "#fff3c9");
        }
        [[0, 26], [26, 18], [44, 24], [68, 14], [82, 20], [102, 28], [130, 16], [146, 24], [170, 18], [188, 28]]
          .forEach(([x, w], i) => px(c, x, 84 - ((i * 5) % 9), w, 14, "#d99aa0"));
        px(c, 0, 96, 216, 30, "#8dbb7c");
        px(c, 0, 96, 216, 2, "#a9d08f");
        for (let i = 0; i < 24; i++) px(c, (i * 61) % 212, 101 + ((i * 7) % 23), 2, 1, "#74a567");
        px(c, 171, 46, 7, 58, "#7a4b3a");
        px(c, 173, 46, 2, 58, "#94604a");
        px(c, 160, 52, 12, 3, "#7a4b3a");
        px(c, 178, 56, 13, 3, "#7a4b3a");
        [[132, 34, 84, 14], [140, 24, 70, 12], [152, 16, 48, 10], [138, 46, 26, 6], [184, 46, 28, 7]].forEach(([x, y, w, h]) => px(c, x, y, w, h, "#4f8f57"));
        for (let i = 0; i < 64; i++) {
          const x = 134 + ((i * 37) % 78);
          const y = 16 + ((i * 23) % 34);
          if (y < 24 && (x < 150 || x > 198)) continue;
          px(c, x, y, 5, 3, i % 3 ? "#e4483f" : "#f27a54");
          px(c, x + 1, y - 1, 2, 1, "#ffb08a");
        }
        [[128, 108], [146, 106], [160, 112], [190, 108], [204, 118]].forEach(([x, y]) => px(c, x, y, 2, 2, "#e4483f"));
      },
      front(c, t, look) {
        const P = window.PixelSprites;
        for (let i = 0; i < 3; i++) { // petals drift down from the tree
          const fall = (t * 0.22 + i * 31) % 62;
          P.px(c, 150 - i * 13 - Math.round(fall / 5) + Math.round(Math.sin(t / 26 + i) * 2), 50 + Math.round(fall), 2, 2, i % 2 ? "#f27a54" : "#e4483f");
        }
        P.drawKhanh(c, 90, 116, "hold", t, look.khanh);
        P.drawNgoc(c, 112, 116, -1, "hold", t, look.ngoc);
        P.drawBong(c, 144, 119, -1, "idle", t, look.bong);
        floatingHearts(c, 98, 62, t);
      }
    },
    numbers: {
      height: 62,
      back(c) {
        const { px } = window.PixelSprites;
        roomWall(c, "#ffe2bd", "#ffceac");
        px(c, 45, 48, 12, 9, "#c97b5a"); // the plant they grow together
        px(c, 44, 46, 14, 3, "#de936f");
        px(c, 50, 28, 1, 18, "#3f8a4b");
        [30, 34, 38, 42].forEach((y, i) => {
          px(c, i % 2 ? 52 : 47, y, 3, 2, "#5fb36b");
          px(c, i % 2 ? 47 : 52, y + 2, 3, 2, "#7ec98a");
        });
        [[50, 25, "#f49cb8"], [46, 31, "#ff8fab"], [55, 33, "#f9c8d9"]].forEach(([x, y, petal]) => {
          px(c, x - 1, y, 3, 1, petal);
          px(c, x, y - 1, 1, 3, petal);
          px(c, x, y, 1, 1, "#ffd166");
        });
      },
      front(c, t, look) {
        const P = window.PixelSprites;
        P.drawHugCouple(c, 104, 58, t, false, look.khanh, look.ngoc);
        P.drawBong(c, 150, 58, -1, "happy", t, look.bong);
        floatingHearts(c, 101, 5, t);
      }
    },
    moments: {
      height: 84,
      back(c) {
        const P = window.PixelSprites;
        P.drawSkyBands(c, 0, 0, 216, 70, ["#2b2b5e", "#3a396a", "#544a86", "#78609c"]);
        P.drawMoon(c, 176, 22, 12, 0.5);
        P.px(c, 0, 68, 216, 16, "#3e5b4a");
        P.px(c, 0, 68, 216, 2, "#5c7f63");
      },
      front(c, t, look, still) {
        const P = window.PixelSprites;
        P.drawStars(c, stars, t, still);
        const flight = still ? 24 : t % 280; // the shooting star of the room's window: falls to the lower left
        if (flight < 52) {
          const x = 92 - flight;
          const y = 8 + Math.round(flight / 2);
          for (let i = 7; i > 0; i--) P.px(c, x + i * 2, y - i, 2, 1, `rgba(255, 248, 201, ${(0.8 - i * 0.1).toFixed(2)})`);
          P.px(c, x, y, 2, 2, "#ffffff");
        }
        P.drawKhanh(c, 94, 81, "wish", t, look.khanh);
        P.drawNgoc(c, 120, 81, -1, "wish", t, look.ngoc);
        P.drawBong(c, 154, 82, -1, "lookUp", t, look.bong);
      }
    },
    answers: {
      height: 62,
      back(c) {
        const { px } = window.PixelSprites;
        roomWall(c, "#f6dde6", "#f2cedb");
        px(c, 34, 8, 44, 30, "#4a302c");
        px(c, 36, 10, 40, 26, "#98cddb");
        px(c, 55, 10, 2, 26, "#fff4d3");
        px(c, 36, 22, 40, 2, "#fff4d3");
      },
      front(c, t, look) {
        const P = window.PixelSprites;
        P.drawNgoc(c, 110, 58, 1, "read", t, look.ngoc);
        P.drawBongCurled(c, 146, 58, t, look.bong);
      }
    }
  };

  // ---------- the open book ----------
  const byId = (id) => document.getElementById(id);
  let pages = [];
  let at = 0;
  let look = {};
  let onDone = () => {};
  let onPage = () => {};
  let paint = null; // redraws the current page's picture
  let timer = 0;

  function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children); // strings become text nodes, never HTML
    return node;
  }

  function picture(name) {
    const { height, back, front } = scenes[name];
    const canvas = el("canvas", "");
    const wall = el("canvas", "");
    [canvas, wall].forEach((c) => { c.width = 216; c.height = height; });
    canvas.setAttribute("aria-hidden", "true");
    back(wall.getContext("2d"));
    const c = canvas.getContext("2d");
    paint = () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      c.drawImage(wall, 0, 0);
      front(c, still ? 8 : Math.floor(performance.now() * 0.06), look, still);
    };
    paint();
    return canvas;
  }

  const row = (n, label) => el("p", "", el("b", "", n.toLocaleString("vi-VN")), " ", el("span", "", label));
  const say = (text) => el("p", "year-say", text);
  const views = {
    cover: (p) => [el("h2", "year-big", p.title), el("p", "year-dates", p.dates), picture("cover"), el("p", "year-lead", p.lead)],
    numbers: (p) => [
      picture("numbers"),
      ...(p.counts.length ? [el("p", "year-lead", p.lead), el("div", "year-counts", ...p.counts.map((c) => row(c.n, c.label)))] : []),
      ...(p.bests.length ? [el("h3", "", p.bestTitle), el("div", "year-bests", ...p.bests.map((b) => el("p", "", el("span", "", b.label), " ", el("b", "", b.n.toLocaleString("vi-VN")))))] : []),
      say(p.say)
    ],
    moments: (p) => [
      picture("moments"),
      el("p", "year-lead", p.lead),
      el("ul", "year-moments", ...p.items.map((m) => el("li", "", el("span", "", m.emoji), " ", m.name))),
      say(p.say)
    ],
    answers: (p) => [
      picture("answers"),
      ...p.items.map((a) => el("div", "year-answer", el("p", "", a.asked), el("blockquote", "", a.text))),
      say(p.say)
    ],
    photos: (p) => [
      el("div", "year-photos", ...p.items.map((photo) => {
        const img = el("img", "");
        img.src = photo.image;
        img.alt = "";
        return el("figure", "", img, el("figcaption", "", photo.caption));
      })),
      say(p.say)
    ],
    letter: (p) => [
      el("div", "year-letter", el("p", "letter-body", p.body), el("p", "letter-sign", p.sign)),
      el("p", "year-foot", p.foot)
    ]
  };

  function show(turn) {
    const p = pages[at];
    const cover = p.kind === "cover";
    const sheet = byId("yearPage");
    paint = null;
    sheet.replaceChildren(...views[p.kind](p));
    sheet.scrollTop = 0;
    sheet.className = "year-page";
    if (turn) {
      void sheet.offsetWidth; // restart the animation when the same way is turned twice
      sheet.classList.add(turn > 0 ? "turn-next" : "turn-back");
    }
    byId("yearBook").classList.toggle("year-cover", cover);
    byId("yearTitle").textContent = cover ? "" : p.title;
    byId("yearTitle").hidden = cover;
    byId("yearCount").textContent = cover ? "" : `${at + 1} / ${pages.length}`;
    byId("btnYearPrev").hidden = cover;
    byId("btnYearNext").textContent = cover ? `${p.open} ▶` : at === pages.length - 1 ? window.GAME_DATA.yearBook.close : "Trang sau ▶";
    markMore(); // after the title: one of two lines makes the page shorter
    onPage(p);
  }

  // Phones hide the scroll bar, so a page that goes on below its foot fades out there.
  function markMore() {
    const sheet = byId("yearPage");
    sheet.classList.toggle("more", sheet.scrollHeight - sheet.scrollTop - sheet.clientHeight > 12);
  }

  // Swipes and arrow keys stop at both ends: only the last page's button closes the book.
  function turnPage(step) {
    if (!pages[at + step]) return;
    at += step;
    AudioManager.playNote();
    show(step);
  }

  function open(list, options = {}) {
    pages = list;
    at = 0;
    look = options.look || {};
    onDone = options.onDone || (() => {});
    onPage = options.onPage || (() => {});
    show(0);
    byId("yearBook").focus({ preventScroll: true });
    clearInterval(timer);
    timer = setInterval(() => { if (paint && !document.hidden) paint(); }, 90);
  }

  // Called for every way of closing the window, so nothing keeps drawing behind it.
  function stop() {
    clearInterval(timer);
    pages = [];
    paint = null;
  }

  function init() {
    const sheet = byId("yearPage");
    let from = null;
    byId("btnYearPrev").addEventListener("click", () => turnPage(-1));
    byId("btnYearNext").addEventListener("click", () => (at === pages.length - 1 ? onDone() : turnPage(1)));
    sheet.addEventListener("scroll", markMore, { passive: true });
    window.addEventListener("resize", markMore);
    sheet.addEventListener("touchstart", (e) => {
      from = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, { passive: true });
    sheet.addEventListener("touchend", (e) => {
      if (!from) return;
      const dx = e.changedTouches[0].clientX - from.x;
      const dy = e.changedTouches[0].clientY - from.y;
      from = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) turnPage(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener("keydown", (e) => {
      if (!pages.length || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "ArrowRight") turnPage(1);
      else if (e.key === "ArrowLeft") turnPage(-1);
      else if (e.key === "Escape") onDone();
    });
  }

  return { build, preview, init, open, stop };
})();
