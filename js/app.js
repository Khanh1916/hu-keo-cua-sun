document.addEventListener("DOMContentLoaded", () => {
  const SAVE_KEY = "hu_keo_cua_sun_save_v1";
  const DATA = window.GAME_DATA;

  const DEFAULT_STATE = {
    candy: 15,
    level: 1,
    xp: 0,
    bestScore: 0,
    bestCrossing: 0,
    bestFlappy: 0,
    bestNonla: 0,
    hatMistakes: {},
    home: { switches: [] },
    bestMemory: 0,
    bestHide: 0,
    hideChain: 0,
    memoryClean: false,
    bestBanhMi: 0,
    bestBanhMiServed: 0, // most orders served in one Quán Bánh Mì run
    banhMiKhanhServed: 0, // orders served to Khánh in Quán Bánh Mì, all runs together
    banhMiRegulars: {}, // Quán Bánh Mì neighbour id -> { stars 0–5, regular } (5 stars = khách quen, paid once)
    ownedDecor: [],
    placedDecor: [],
    visitDays: 0, // different local days the app was opened (the shared plant grows with it)
    lastVisitDate: "",
    ownedOutfits: [], // wardrobe items bought (🏡 Nhà mình, tab "Tủ quần áo")
    studyDays: 0, // different local days with a finished study activity (daily lesson, passed quiz, finished match)
    lastStudyDay: "",
    studyFeats: [], // one-off study feats reported by chinese.js / english.js (see STUDY_FEATS)
    wornOutfits: { ngoc: "", khanh: "", bong: "" }, // outfit id each character wears ("" = default clothes)
    unlockedAchieve: [],
    readLetters: [],
    hugCount: 0,
    petCount: 0,
    foodsFed: [],
    jarReads: 0,
    claimedBirthdays: [],
    freeMealsDate: "",
    freeMealsLeft: 3,
    chineseDailyDoneDate: "",
    lastBackupAt: 0,
    lastBackupReminder: "",
    nextMeetDate: "", // "YYYY-MM-DD" of the next time they meet (set in Cài đặt); drives the wall calendar
    meetGreetedDate: "", // meeting day whose greeting was already shown
    milestoneGreeted: "", // SpecialDays.milestone() key ("d300" / "m10") whose greeting Khánh already said
    yearBookOpened: false, // the one-year book has opened by itself (once, 11–17/02/2027, see offerYearBook)
    coupleTipSeen: false, // the one-time "giữ tay lên anh Khánh" tip for the couple gestures was shown
    seenMoments: [], // ids of GAME_DATA.moments seen in the room (Sổ khoảnh khắc)
    dailyAnswers: {}, // "YYYY-MM-DD" -> { q: question index, text } for "Câu hỏi hôm nay" (last 90 days kept)
    moodLog: {}, // "YYYY-MM-DD" -> last mood jar opened that day (miss | tired | sad | playful)
    dailyInteractions: {
      date: "",
      hugCount: 0,
      petCount: 0,
      jarReads: 0,
      talkCount: 0,
      lastTalkAt: 0,
      vinylCount: 0,
      arcadeCandy: 0, // candy paid by mini-games today (capped by ARCADE_DAILY_CANDY)
      arcadeFirstRuns: [], // game keys whose first rewarded run today already paid ARCADE_FIRST_RUN_BONUS
      banhMiCandy: 0 // candy paid by Quán Bánh Mì today (its own door, capped by BANHMI_DAILY_CANDY)
    },
    dailyStudy: {
      date: "",
      count: 0
    },
    dailyQuests: {
      date: "",
      hugDone: false,
      feedDone: false,
      gameDone: false,
      claimed: false
    }
  };

  // The three small tasks of the day: one claim per day.
  const QUEST_CANDY = 35;
  const QUEST_XP = 35;

  // Max rewarded quiz/match rounds per day across Chinese + English (daily 5-words lessons have their own once-a-day flag).
  const STUDY_DAILY_LIMIT = 4;
  const ARRAY_KEYS = ["ownedDecor", "placedDecor", "ownedOutfits", "studyFeats", "unlockedAchieve", "readLetters", "foodsFed", "claimedBirthdays", "seenMoments"];
  const NESTED_KEYS = ["dailyInteractions", "dailyQuests", "dailyStudy", "dailyAnswers", "moodLog", "wornOutfits", "banhMiRegulars", "hatMistakes", "home"];

  // DEFAULT_STATE holds nested arrays/objects, so a shallow spread would share (and later mutate) them. Always deep-copy.
  function freshDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function normalizeState(parsed) {
    const base = freshDefaults();
    const merged = { ...base, ...parsed };
    delete merged.timeOverride; // old saves: the window scene used to be pickable; it now always follows the real clock
    ARRAY_KEYS.forEach((k) => {
      if (!Array.isArray(merged[k])) merged[k] = base[k];
    });
    NESTED_KEYS.forEach((k) => {
      const v = parsed && parsed[k];
      merged[k] = v && typeof v === "object" && !Array.isArray(v) ? { ...base[k], ...v } : base[k];
    });
    if (!Array.isArray(merged.home.switches)) merged.home.switches = [];
    merged.journey = Journey.normalize(merged.journey);
    merged.hatMistakes = Object.fromEntries(Object.entries(merged.hatMistakes)
      .filter(([, count]) => Number.isSafeInteger(count) && count > 0));
    return merged;
  }

  let savedSnapshot = null;
  let state = loadState();
  let speechTimeout = null;
  let lastLineAt = 0; // when the last speech bubble opened (any line)
  let pendingWelcomeDays = 0; // days away before this visit (≥ 2 → a welcome-back hug, see greetWelcomeBack)
  let yearBookHint = false; // the book has just opened by itself: closing it says where to find it again
  let couplePickerOpenedAt = 0; // a ghost click right after the hold that opened the gesture list must not close it
  let toastTimeout = null;
  let currentJarKey = null;
  const lastNoteIdx = {};

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      savedSnapshot = raw;
      if (!raw) return freshDefaults();
      return normalizeState(JSON.parse(raw));
    } catch {
      return freshDefaults();
    }
  }

  function warnSave(message) {
    const notice = document.getElementById("saveWarning");
    notice.textContent = message;
    notice.hidden = false;
    return false;
  }

  function saveState(next = state) {
    try {
      // Also check synchronously on pagehide: a queued storage event can arrive too late.
      if (localStorage.getItem(SAVE_KEY) !== savedSnapshot) {
        return warnSave("Tab khác đã lưu tiến trình mới. Tải lại trang này trước khi chơi tiếp nhé.");
      }
      const json = JSON.stringify(next);
      if (json !== savedSnapshot) localStorage.setItem(SAVE_KEY, json);
      savedSnapshot = json;
      document.getElementById("saveWarning").hidden = true;
      return true;
    } catch {
      return warnSave("Chưa lưu được. Hãy giải phóng bộ nhớ hoặc cho phép lưu dữ liệu, rồi thử lại.");
    }
  }

  window.addEventListener("storage", (event) => {
    if ((event.key === SAVE_KEY || event.key === null) && localStorage.getItem(SAVE_KEY) !== savedSnapshot) {
      warnSave("Tiến trình đã thay đổi ở tab khác. Tải lại trang này trước khi chơi tiếp nhé.");
    }
  });

  window.GameState = {
    get: () => state,
    save: saveState,
    renderHUD: () => renderHUD(),
    addXP: (amt) => addRewards(amt, 0),
    // Study modules (chinese.js / english.js) must go through this so quiz/match rewards stay capped per day.
    grantStudyReward: (kind, xp, candy) => grantStudyReward(kind, xp, candy),
    // Study modules report one-off feats (perfect fill-in / listening / tone round, review cleared); pays nothing itself.
    markStudyFeat: (id) => markStudyFeat(id),
    // photos.js calls this after the wall changes (photo count is not in the save)
    checkAchievements: () => checkAchievements(),
    updateTodayChip: () => updateTodayChip()
  };
  // Study modules call window.showToast; it used to be closure-private so their toasts never appeared.
  window.showToast = (msg) => showToast(msg);
  // Other modules open a window (or a tab of one, see PANELS) through these; closing goes through the shared
  // data-close / backdrop handlers.
  window.openAppModal = (id) => openModal(id);
  window.openAppPanel = (id) => openPanel(id);

  function xpNeededForLevel(lvl) {
    // Polynomial cozy progression curve: 50 + 35*lvl + 12*lvl^1.55
    return Math.round(50 + lvl * 35 + Math.pow(lvl, 1.55) * 12);
  }

  function getDaysTogether() {
    return Math.max(1, window.SpecialDays.daysTogether());
  }

  function getMilestone() {
    return window.SpecialDays.milestone();
  }

  // A random line that is never the one this list gave last time. The last pick is remembered per list, keyed by its
  // first item and length, so a list written inline in a handler counts too; pass prevIdx to use your own memory.
  const lastPicks = new Map();
  function pickRandom(arr, prevIdx) {
    if (!arr || arr.length === 0) return { item: "", idx: -1 };
    if (arr.length === 1) return { item: arr[0], idx: 0 };
    const key = `${String(arr[0])}|${arr.length}`;
    const prev = prevIdx ?? lastPicks.get(key) ?? -1;
    let idx = Math.floor(Math.random() * (prev >= 0 && prev < arr.length ? arr.length - 1 : arr.length));
    if (prev >= 0 && prev < arr.length && idx >= prev) idx++; // every other line equally likely
    lastPicks.set(key, idx);
    return { item: arr[idx], idx };
  }

  // UI Helpers
  function showToast(msg, ms = 2800) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      el.classList.add("hidden");
    }, ms);
  }

  function showSpeech(speaker, text) {
    lastLineAt = Date.now(); // the room's small scenes keep quiet for a while after any line (wantsLine)
    const bubble = document.getElementById("speechBubble");
    document.getElementById("speechSpeaker").textContent = speaker;
    document.getElementById("speechText").textContent = text;
    bubble.classList.remove("hidden");

    clearTimeout(speechTimeout);
    speechTimeout = setTimeout(() => {
      bubble.classList.add("hidden");
    }, 5200);
  }

  function openModal(id) {
    AudioManager.playClick();
    document.getElementById(id).classList.remove("hidden");
  }

  // Windows with tabs: one window per place in the menu, one panel per tab. A panel draws itself each time it is shown;
  // its window is found from the panel, so opening one only takes the panel's id.
  const PANELS = {
    panelJars: () => renderMoodStrip(),
    panelQuestion: () => {
      document.getElementById("dailyQSharePanel").classList.add("hidden");
      renderDailyQuestion();
    },
    panelLetters: () => renderLetters(),
    panelRooms: () => HouseRooms.show(),
    panelDecor: () => renderShop(),
    panelWardrobe: () => renderWardrobe(),
    panelMoments: () => renderMoments(),
    panelPhotos: () => PhotoWall.show(),
    panelAchieve: () => renderAchievements(),
    panelDiary: () => renderDiary()
  };

  function showPanel(id) {
    const panel = document.getElementById(id);
    const card = panel.closest(".modal-card");
    card.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("hidden", p !== panel));
    card.querySelectorAll(".tab-btn").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.panel === id)));
    panel.scrollTop = 0;
    PANELS[id]();
  }

  function openPanel(id) {
    showPanel(id);
    openModal(document.getElementById(id).closest(".modal-backdrop").id);
  }

  function closeModal(id) {
    if (id === "modalMiniGame") {
      stopAllGames();
    }
    // Closing a study notebook must also silence any word/sentence still being read aloud.
    if (id === "modalEnglish" && window.EnglishApp && EnglishApp.stopSpeech) EnglishApp.stopSpeech();
    if (id === "modalChinese" && window.ChineseApp && ChineseApp.stopSpeech) ChineseApp.stopSpeech();
    if (id === "modalYear") YearBook.stop();
    document.getElementById(id).classList.add("hidden");
    if (id === "modalYear" && yearBookHint) {
      yearBookHint = false;
      renderHUD(); // the day counter opens the book from now on
      showToast(DATA.yearBook.again, 5500);
    }
  }

  function addRewards(xpGain, candyGain) {
    state.candy += candyGain;
    state.xp += xpGain;
    const levelBefore = state.level;

    let leveledUp = false;
    while (state.xp >= xpNeededForLevel(state.level)) {
      state.xp -= xpNeededForLevel(state.level);
      state.level++;
      Journey.remember("Đạt cấp thân mật " + state.level);
      state.candy += 10; // Level up bonus candy!
      leveledUp = true;
    }

    if (leveledUp) {
      AudioManager.playLevelUp();
      // a couple gesture unlocked by this level (held finger on Khánh in the room)
      const unlocked = (DATA.coupleActions || []).filter((a) => a.level > levelBefore && a.level <= state.level);
      const news = unlocked.length ? ` Mở cử chỉ mới: ${unlocked.map((a) => `${a.emoji} ${a.name}`).join(", ")} (giữ tay lên anh Khánh)` : "";
      showToast(`🎉 Lên Cấp ${state.level} thân mật! Tặng em +10 🍬${news}`, news ? 5500 : 2800);
    }

    checkAchievements();
    saveState();
    renderHUD();
  }

  // kind "daily" = the once-a-day 5-words lesson (guarded by its own flag, never capped here);
  // anything else (quiz, match) counts against STUDY_DAILY_LIMIT. Returns { granted, remaining }.
  function grantStudyReward(kind, xp, candy) {
    syncDailyReset();
    window.Journey?.record("study");
    // A study day counts even when the reward is capped: the player still finished a lesson (study_days_7 / _30)
    const today = window.SpecialDays.localDateKey();
    if (state.lastStudyDay !== today) {
      state.lastStudyDay = today;
      state.studyDays = (state.studyDays || 0) + 1;
    }
    // back in the room, Khánh high-fives her for it (pays nothing; waits until the notebook is closed)
    if (typeof RoomScene !== "undefined" && RoomScene.react) RoomScene.react("study");
    if (kind !== "daily") {
      if (state.dailyStudy.count >= STUDY_DAILY_LIMIT) {
        saveState();
        checkAchievements();
        return { granted: false, remaining: 0 };
      }
      state.dailyStudy.count++;
    }
    addRewards(xp, candy);
    return { granted: true, remaining: Math.max(0, STUDY_DAILY_LIMIT - state.dailyStudy.count) };
  }

  const STUDY_FEATS = ["perfect_cloze", "perfect_listen", "perfect_tone", "review_clear"];
  function markStudyFeat(id) {
    if (!STUDY_FEATS.includes(id) || state.studyFeats.includes(id)) return;
    state.studyFeats.push(id);
    saveState();
    checkAchievements();
  }

  // Words answered right 3+ times ("Đã thuộc") in both study modules; they keep SRS in their own storage keys.
  function masteredStudyWords() {
    let n = 0;
    if (window.ChineseApp && ChineseApp.masteredCount) n += ChineseApp.masteredCount();
    if (window.EnglishApp && EnglishApp.masteredCount) n += EnglishApp.masteredCount();
    return n;
  }

  function isLetterUnlocked(letter) {
    if (state.level < letter.unlockLevel) return false;
    if (letter.reqHugs && (state.hugCount || 0) < letter.reqHugs) return false;
    if (letter.reqDecor && (state.ownedDecor || []).length < letter.reqDecor && state.level < 22) return false;
    if (letter.reqJars && (state.jarReads || 0) < letter.reqJars) return false;
    return true;
  }

  // The one-year book's letter joins the others. Before the book has opened it is not listed at all, not even with a 🔒;
  // if she never opens the app that week it turns up there afterwards, unread.
  function allLetters() {
    const letter = DATA.yearBook.letter;
    const out = letter && letter.body && (state.yearBookOpened || window.SpecialDays.firstYear() === "after");
    return out ? [...DATA.secretLetters, letter] : DATA.secretLetters;
  }

  function markLetterRead(id) {
    if (state.readLetters.includes(id)) return;
    state.readLetters.push(id);
    saveState();
    renderHUD();
  }

  function getUnreadUnlockedLetters() {
    return allLetters().filter((l) => isLetterUnlocked(l) && !state.readLetters.includes(l.id));
  }

  let letterNoticeDismissed = false;
  const seenUnreadLetterIds = new Set();

  function updateLetterNotice(unread) {
    const notice = document.getElementById("letterNotice");
    const textEl = document.getElementById("letterNoticeText");
    if (!notice || !textEl) return;

    // Bring the notice back if a previously unseen unread letter becomes unlocked mid-session.
    const hasNewUnread = unread.some((l) => !seenUnreadLetterIds.has(l.id));
    if (hasNewUnread) {
      unread.forEach((l) => seenUnreadLetterIds.add(l.id));
      letterNoticeDismissed = false;
    }

    if (unread.length === 0 || letterNoticeDismissed) {
      notice.classList.add("hidden");
      return;
    }

    textEl.textContent = unread.length === 1 ? "💌 Em có thư mới của anh" : `💌 Em có ${unread.length} thư mới của anh`;
    notice.classList.remove("hidden");
  }

  // ---------- Sổ khoảnh khắc: the first time a room moment is seen it goes in the book (pays nothing itself) ----------
  function seenMomentCount() {
    return (DATA.moments || []).filter((m) => state.seenMoments.includes(m.id)).length;
  }

  // The room's events (RoomScene.init callback) → a moment id ("" = not one)
  function momentOf(who, d = {}) {
    if ((who === "khanh" || who === "ngoc") && d.asleep) return "sleepyPoke";
    if (who === "ngoc" && d.shy) return "shy";
    if (who === "ngoc" && d.reading) return "readWait";
    if (who === "together") return d.kind;
    if (who === "mirror" || who === "thunder") return who;
    if (who === "mck_vinyl") return "dance";
    if (who === "couple") return "c_" + d.kind;
    if (who === "react") return "r_" + d.kind;
    if (who === "routine") return d.kind === "tea" ? "laptop" : d.kind;
    if (who === "sky") return { wish: "star", rainbow: "rainbow", sparrow: "sparrow", butterfly: "butterfly" }[d.kind] || "";
    if (who === "bongGesture") return ["blink", "pickup", "laser", "paw"].includes(d.kind) ? d.kind : "";
    if (who === "bong") return d.part === "belly" ? "bellyTrap" : "";
    if (who === "moment") return d.id || "";
    if (who === "secret") return { selfie: "milestone", candleDone: "monthCandle", wish: "wish1111", wishAsleep: "wish1111", cuoi: "cuoi", cuoiAsleep: "cuoi", party: "party", dodge: "dodge", push: "push", pop: "pop", airmail: "airmail", pollen: "pollen", duet: "duet", peek: "peek" }[d.kind] || "";
    if (who === "ghost") return { answer: "escort", hum: "hum", answerNight: "nightTrip", clear: "bedCheck", reveal: "fright", hideAsleep: "fright" }[d.kind] || "";
    return "";
  }

  // Only what happens while the room is in view counts (a window over it = she did not see it)
  function markMoment(id) {
    const m = id && (DATA.moments || []).find((x) => x.id === id);
    if (!m || state.seenMoments.includes(id)) return;
    if (document.querySelector(".modal-backdrop:not(.hidden)")) return;
    state.seenMoments.push(id);
    saveState();
    const n = seenMomentCount();
    setTimeout(() => showToast(`📔 Khoảnh khắc mới: ${m.emoji} ${m.name} (${n}/${DATA.moments.length})`), 900);
    checkAchievements(); // moments_20
  }

  function checkAchievements() {
    const mastered = masteredStudyWords();
    const checks = {
      first_hug: state.hugCount >= 1,
      pet_bong_5: state.petCount >= 5,
      foodie_5: state.foodsFed.length >= 5,
      mg_score_200: state.bestScore >= 200,
      jar_reader: state.jarReads >= 8,
      decor_4: state.ownedDecor.length >= 4,
      decor_all: state.ownedDecor.length >= DATA.decorItems.length,
      level_5: state.level >= 5,
      crossing_100: state.bestCrossing >= 100,
      flappy_50: state.bestFlappy >= 50,
      hide_chain: state.hideChain >= 9,
      memory_clean: Boolean(state.memoryClean),
      nonla_75: state.bestNonla >= 75,
      banhmi_50: (state.bestBanhMi || 0) >= 50,
      banhmi_10_orders: (state.bestBanhMiServed || 0) >= 10,
      banhmi_khanh_5: (state.banhMiKhanhServed || 0) >= 5,
      meet_set: Boolean(state.nextMeetDate),
      visit_7: (state.visitDays || 0) >= 7,
      mood_7: Object.keys(state.moodLog || {}).length >= 7,
      daily_q_7: Object.keys(state.dailyAnswers || {}).length >= 7,
      photo_3: (window.PhotoWall ? PhotoWall.count() : 0) >= 3,
      wardrobe_first: state.ownedOutfits.length >= 1,
      wardrobe_trio: ["ngoc", "khanh", "bong"].every((who) => state.wornOutfits && state.wornOutfits[who]),
      plant_bloom: (state.visitDays || 0) >= DATA.plantStages[DATA.plantStages.length - 1].days,
      wardrobe_all: DATA.outfits.every((o) => state.ownedOutfits.includes(o.id)),
      study_days_7: (state.studyDays || 0) >= 7,
      study_days_30: (state.studyDays || 0) >= 30,
      words_50: mastered >= 50,
      words_200: mastered >= 200,
      perfect_cloze: state.studyFeats.includes("perfect_cloze"),
      perfect_listen: state.studyFeats.includes("perfect_listen"),
      perfect_tone: state.studyFeats.includes("perfect_tone"),
      review_clear: state.studyFeats.includes("review_clear"),
      moments_20: seenMomentCount() >= 20
    };

    let newlyUnlocked = false;
    let toastSlot = 0;
    DATA.achievements.forEach((ach) => {
      if (checks[ach.id] && !state.unlockedAchieve.includes(ach.id)) {
        state.unlockedAchieve.push(ach.id);
        state.candy += ach.reward;
        newlyUnlocked = true;
        // Toasts replace each other, so space simultaneous unlocks out instead of showing only the last one.
        setTimeout(() => {
          showToast(`🏆 Thành tựu: ${ach.name} (+${ach.reward} 🍬)`);
        }, 450 + toastSlot * 3000);
        toastSlot++;
      }
    });

    if (newlyUnlocked) {
      saveState();
    }
  }

  function getActiveSpecialDay() {
    return window.SpecialDays.getActive();
  }

  function syncMusicThemeForToday() {
    const key = getActiveSpecialDay();
    const ev = key && DATA.specialDays ? DATA.specialDays[key] : null;
    AudioManager.setTheme(ev ? ev.music : "normal");
  }

  function checkSpecialDayEvent() {
    const key = getActiveSpecialDay();
    if (!key || !DATA.specialDays || !DATA.specialDays[key]) return false;
    const ev = DATA.specialDays[key];

    const now = new Date();
    let claimYear = now.getFullYear();
    if (key === "tet" && window.Amlich) {
      const tet = window.Amlich.getTetInfo(now);
      // 23-30 thang Chap still carry the old lunar year; use the year the Tet falls in so the whole window is one key.
      claimYear = (tet.lunarMonth === 12 ? tet.lunarYear + 1 : tet.lunarYear) || claimYear;
    }
    const claimKey = `${key}_${claimYear}`;
    if (!state.claimedBirthdays.includes(claimKey)) {
      state.claimedBirthdays.push(claimKey);
      Journey.remember(ev.giftLabel || "Ngày đặc biệt");
      addRewards(ev.xp || 25, ev.giftCandy);
      AudioManager.playPowerup();
      RoomScene.triggerKhanhHappy("happy");
      RoomScene.triggerBongHappy();
      const speechText = ev.speech.replace("{days}", String(getDaysTogether()));
      showSpeech(ev.speaker || "Anh Khánh", speechText);
      showToast(`${ev.giftLabel || "🎁 Quà"}: +${ev.giftCandy} 🍬!`);
      return true;
    }
    return false;
  }

  // Days until the next meeting (0 = today), or null when no future date is set.
  function getMeetDays() {
    return window.SpecialDays.daysUntil(state.nextMeetDate);
  }

  function meetCountdownLabel(days) {
    if (days === 0) return "💕 Hôm nay gặp nhau!";
    if (days === 1) return "📅 Mai gặp nhau rồi!";
    return `📅 ${days} ngày nữa gặp`;
  }

  // Meeting day: Khánh greets once (no candy — the date is player-set, so it must not become a reward door).
  function checkMeetDay() {
    if (getMeetDays() !== 0 || state.meetGreetedDate === state.nextMeetDate) return;
    state.meetGreetedDate = state.nextMeetDate;
    saveState();
    RoomScene.triggerKhanhHappy("happy");
    RoomScene.triggerBongHappy();
    showSpeech("Anh Khánh 💕", DATA.meetLines.greeting);
  }

  // Every 100th day together and the 11th of each month (SpecialDays.milestone): the room puts up a banner and Khánh
  // says so once per milestone. Pays nothing: it comes by itself with the calendar, so it must not become a reward door.
  function checkMilestone(tries = 0) {
    const ms = getMilestone();
    if (!ms || state.milestoneGreeted === ms.key) return;
    // let a gift / meeting-day line finish first (and wait while a window covers the room), but not for ever
    const busy = !document.getElementById("speechBubble").classList.contains("hidden") || Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
    if (busy && tries < 6) {
      setTimeout(() => checkMilestone(tries + 1), 2500);
      return;
    }
    state.milestoneGreeted = ms.key;
    saveState();
    RoomScene.triggerKhanhHappy("happy");
    const lines = ((DATA.secretLines || {}).greet || {})[ms.kind] || [];
    if (lines.length) showSpeech("Anh Khánh 💞", pickRandom(lines).item.replace("{n}", String(ms.n)));
  }

  // Back after 2+ days away: Ngọc runs over to Khánh and hugs him (7+ days: a long hug, happy tears); at night a cuddle in
  // bed. Warm, never a guilt trip, and it pays nothing (staying away must not become a reward door).
  function welcomeTier(days) {
    return days >= 7 ? "long" : days >= 2 ? "short" : "";
  }

  function greetWelcomeBack(tries = 0) {
    const days = pendingWelcomeDays;
    const tier = welcomeTier(days);
    if (!tier) return;
    // let a gift / meeting-day line finish first (and wait while a window covers the room), but not for ever
    const busy = !document.getElementById("speechBubble").classList.contains("hidden") || Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
    if (busy && tries < 6) {
      setTimeout(() => greetWelcomeBack(tries + 1), 2500);
      return;
    }
    pendingWelcomeDays = 0;
    const night = Boolean(RoomScene.isBedtime && RoomScene.isBedtime());
    if (RoomScene.welcomeBack) RoomScene.welcomeBack(days);
    markMoment("welcome");
    const lines = (DATA.welcomeLines && DATA.welcomeLines[night ? "night" : tier]) || [];
    if (lines.length) showSpeech(night ? "Anh Khánh 😴" : "Anh Khánh 🥰", pickRandom(lines).item.replace("{days}", String(days)));
  }

  // The one-year book (js/yearbook.js). Returns false, opening nothing, when there is nothing to put in it.
  // preview = { state, photos, data } to show instead of the real ones (previewYearBook).
  function openYearBook(preview) {
    const from = preview ? preview.state : state;
    const pages = preview ? YearBook.build(from, preview.photos, preview.data) : YearBook.build(from, PhotoWall.list());
    if (!pages.length) return false;
    openModal("modalYear");
    YearBook.open(pages, {
      look: from.wornOutfits,
      onDone: () => closeModal("modalYear"),
      onPage: (page) => { if (page.kind === "letter" && !preview) markLetterRead(page.id); }
    });
    return true;
  }

  // Opens by itself once, in the week from 11/02/2027 (SpecialDays.firstYear), after the greeting, its gift and any
  // welcome-back hug; never over an open window or a game. It pays nothing: the gift stays the day's only reward.
  function offerYearBook() {
    if (window.SpecialDays.firstYear() !== "open" || state.yearBookOpened) return;
    const busy = document.hidden || pendingWelcomeDays > 0 || Boolean(document.querySelector(".modal-backdrop:not(.hidden)"))
      || ["speechBubble", "toast"].some((id) => !document.getElementById(id).classList.contains("hidden"));
    if (busy) {
      setTimeout(offerYearBook, 1500);
      return;
    }
    if (!openYearBook()) return; // nothing to put in it yet: the next visit tries again
    yearBookHint = true;
    state.yearBookOpened = true;
    saveState();
  }

  // Photos are read asynchronously at start-up; a store that never answers must not keep the book shut.
  function whenPhotosRead(run) {
    Promise.race([PhotoWall.ready(), new Promise((done) => setTimeout(done, 1500))]).then(run, run);
  }

  // For Khánh: see the book on any day. previewYearBook() in the console, or #mot-nam at the end of the address (handy on a
  // phone), shows this device's own data; "nhieu", "it" and "trong" (#mot-nam=it) show made-up data. Nothing is saved.
  window.previewYearBook = (kind) => whenPhotosRead(() => {
    openYearBook(YearBook.preview(kind, { state, photos: PhotoWall.list() }));
  });

  function previewYearBookFromAddress() {
    const m = /^#mot-nam(?:=([a-z]+))?$/.exec(location.hash);
    if (m) window.previewYearBook(m[1]);
  }

  // Shared plant: stage from visitDays (GAME_DATA.plantStages); Khánh says how far it is from the next stage.
  function speakPlant() {
    const stages = DATA.plantStages;
    const days = state.visitDays || 0;
    let idx = 0;
    stages.forEach((st, i) => { if (days >= st.days) idx = i; });
    let text;
    if (getActiveSpecialDay() === "anniversary") {
      text = `Hôm nay 11/02 nên cây của hai đứa nở hoa hết cỡ luôn nè 🌸 Em đã ghé thăm ${days} ngày rồi đó!`;
    } else if (idx === stages.length - 1) {
      text = `Cây của hai đứa nở hoa rồi nè 🌸 Em đã ghé thăm ${days} ngày, cảm ơn em chăm nó nha!`;
    } else {
      const next = stages[idx + 1];
      text = `Cây của hai đứa đang là ${stages[idx].name} 🌱 Em đã ghé ${days} ngày, thêm ${next.days - days} ngày nữa là thành ${next.name} nha!`;
    }
    showSpeech("Anh Khánh 🌱", text);
  }

  function speakMeetCountdown() {
    const days = getMeetDays();
    if (days === null) {
      showToast("📅 Đặt ngày gặp nhau tiếp theo để lịch đếm ngược nha!");
      openModal("modalSettings");
      return;
    }
    const lines = DATA.meetLines;
    const list = days === 0 ? lines.today : (days === 1 ? lines.tomorrow : (days <= 7 ? lines.soon : lines.far));
    showSpeech("Anh Khánh 📅", pickRandom(list).item.replace("{days}", String(days)));
  }

  // First line of the card under the room: meeting day > milestone > special day > a greeting for the time of day
  function updateGreetingBanner() {
    const el = document.getElementById("greetingBanner");
    const ms = getMilestone();
    const key = getActiveSpecialDay();
    let special = "";
    if (getMeetDays() === 0) special = DATA.meetLines.banner;
    else if (ms) special = DATA.secretLines.banner[ms.kind].replace("{n}", String(ms.n));
    else if (key) special = DATA.specialDays[key].banner;
    el.classList.toggle("special", Boolean(special));
    if (special) {
      el.textContent = special;
      return;
    }
    const h = new Date().getHours();
    let bucket = "evening";
    if (h >= 5 && h < 11) bucket = "morning";
    else if (h >= 11 && h < 14) bucket = "noon";
    else if (h >= 14 && h < 18) bucket = "afternoon";
    else if (h >= 22 || h < 5) bucket = "night";
    el.textContent = pickRandom(DATA.timeGreetings[bucket]).item;
  }

  function renderHUD() {
    const days = getDaysTogether();
    const ms = getMilestone();
    const meetDays = getMeetDays();
    const again = state.yearBookOpened && window.SpecialDays.firstYear() === "open"; // that week the counter reopens the book
    const dayEl = document.getElementById("daysTogetherText");
    // one line even on a phone: the longer wording only while no meeting date shares it
    dayEl.textContent = `${again ? "📖 " : ms && ms.kind === "days" ? "🎉 " : ""}Ngày thứ ${days}${meetDays === null ? " bên nhau" : ""}`;
    dayEl.classList.toggle("year-link", again);
    Object.entries({ role: "button", tabindex: "0", "aria-label": `Mở lại sổ Một năm của hai đứa, ngày thứ ${days} bên nhau` })
      .forEach(([name, value]) => (again ? dayEl.setAttribute(name, value) : dayEl.removeAttribute(name)));
    const meetEl = document.getElementById("meetCountdownText");
    meetEl.classList.toggle("hidden", meetDays === null);
    if (meetDays !== null) meetEl.textContent = meetCountdownLabel(meetDays);

    const need = xpNeededForLevel(state.level);
    const pct = Math.min(100, Math.round((state.xp / need) * 100));
    document.getElementById("levelBadge").textContent = `Cấp ${state.level}`;
    document.getElementById("xpBarFill").style.width = `${pct}%`;
    document.getElementById("xpText").textContent = `${state.xp}/${need}`;

    document.getElementById("candyCount").textContent = state.candy;
    document.getElementById("shopCandyText").textContent = state.candy;
    document.getElementById("decorCount").textContent = `${state.placedDecor.length}/${DATA.decorItems.length}`;
    // what can be tapped in the room: only while the player is new, then the picture is left alone
    document.getElementById("roomHint").classList.toggle("hidden", (state.visitDays || 0) > 3);

    // Check unread unlocked letters
    const unreadLetters = getUnreadUnlockedLetters();
    const letterDot = document.getElementById("letterDot");
    letterDot.textContent = String(unreadLetters.length);
    letterDot.classList.toggle("hidden", unreadLetters.length === 0);
    updateLetterNotice(unreadLetters);

    updateTodayChip();

  }

  // Daily Reset & Quests Management
  function syncDailyReset() {
    const todayStr = new Date().toDateString();
    let changed = false;
    const visitKey = window.SpecialDays.localDateKey();
    const newVisit = state.lastVisitDate !== visitKey;
    if (newVisit) {
      // How many days since the last visit (read before it is overwritten): 2+ days away → a welcome-back hug
      const last = /^\d{4}-\d{2}-\d{2}$/.test(state.lastVisitDate || "") ? new Date(`${state.lastVisitDate}T12:00:00`) : null;
      const away = last ? window.SpecialDays.daysUntil(visitKey, last) : null;
      if (away >= 2) pendingWelcomeDays = away;
      state.lastVisitDate = visitKey;
      state.visitDays = (state.visitDays || 0) + 1;
      changed = true;
    }
    if (state.freeMealsDate !== todayStr) {
      state.freeMealsDate = todayStr;
      state.freeMealsLeft = 3;
      changed = true;
    }
    if (!state.dailyInteractions || state.dailyInteractions.date !== todayStr) {
      state.dailyInteractions = { ...freshDefaults().dailyInteractions, date: todayStr }; // deep copy: holds an array
      changed = true;
    }
    if (!state.dailyStudy || state.dailyStudy.date !== todayStr) {
      state.dailyStudy = { date: todayStr, count: 0 };
      changed = true;
    }
    if (!state.dailyQuests || state.dailyQuests.date !== todayStr) {
      state.dailyQuests = {
        date: todayStr,
        hugDone: false,
        feedDone: false,
        gameDone: false,
        claimed: false
      };
      changed = true;
    }
    if (changed) {
      saveState();
    }
    if (newVisit) checkAchievements(); // visit_7 / plant_bloom have no addRewards path
    updateTodayChip();
  }

  // 📋 "Hôm nay": the three small tasks, then what journey.js adds (extras, the week, visit stamps)
  function todayGroups() {
    const q = state.dailyQuests;
    const task = (icon, label, done) => ({ icon, label, now: done ? 1 : 0, goal: 1, note: "" });
    return [{
      title: "Ba việc nhỏ hôm nay",
      gift: `+${QUEST_CANDY} 🍬 +${QUEST_XP} XP`,
      claimed: q.claimed,
      ready: !q.claimed && q.hugDone && q.feedDone && q.gameDone,
      rows: [
        task("🫂", "Ôm anh một cái", q.hugDone),
        task("🍲", "Cho ăn hoặc vuốt Bông", q.feedDone),
        task("🎮", "Chơi một ván từ 50 điểm", q.gameDone)
      ]
    }, ...Journey.goals()];
  }

  // The chip in the header: how many of the three tasks are done, a gold 🎁 while anything can be collected
  function updateTodayChip() {
    const groups = todayGroups();
    const done = groups[0].rows.filter((r) => r.now >= r.goal).length;
    const ready = groups.some((g) => g.ready);
    const chip = document.getElementById("navToday");
    chip.classList.toggle("ready", ready);
    document.getElementById("todayChipText").textContent = ready ? "🎁" : groups[0].claimed ? "✓" : `${done}/3`;
    chip.setAttribute("aria-label", `Việc hôm nay: ${ready ? "có quà chờ em nhận" : groups[0].claimed ? "đã nhận quà" : `xong ${done} trên 3 việc`}`);
  }

  // One list and one button, which collects whatever is ready
  function renderToday(got = "") {
    syncDailyReset();
    const make = (tag, className, text) => {
      const el = document.createElement(tag);
      el.className = className;
      el.textContent = text;
      return el;
    };
    const groups = todayGroups();
    document.getElementById("todayList").replaceChildren(...groups.map((g) => {
      const box = make("section", `goal-group${g.ready ? " ready" : ""}`, "");
      const head = make("h3", "", g.title);
      head.append(make("span", "goal-gift", g.claimed ? "Đã nhận ✓" : g.gift));
      box.append(head, ...g.rows.map((r) => {
        const done = r.now >= r.goal;
        const row = make("div", `goal-row${done ? " done" : ""}`, "");
        const label = make("span", "goal-label", r.icon ? `${r.icon} ${r.label}` : r.label);
        if (r.note) label.append(make("small", "", r.note));
        row.append(label, make("span", "goal-count", done ? "✓" : `${r.now}/${r.goal}`));
        return row;
      }));
      return box;
    }));
    const ready = groups.some((g) => g.ready);
    const btn = document.getElementById("btnClaimToday");
    btn.disabled = !ready;
    btn.textContent = ready ? "🎁 Nhận quà" : groups[0].claimed ? "Hôm nay nhận quà rồi ✓" : "Xong ba việc nhỏ là có quà";
    document.getElementById("todayGot").textContent = got;
  }

  function claimToday() {
    syncDailyReset();
    AudioManager.playClick();
    const daily = todayGroups()[0].ready;
    if (daily) {
      state.dailyQuests.claimed = true;
      Journey.record("quest"); // one more day towards the week, so before Journey.collect()
    }
    const won = Journey.collect();
    if (daily) {
      won.xp += QUEST_XP;
      won.candy += QUEST_CANDY;
    }
    const got = [
      won.candy && `+${won.candy} 🍬`,
      won.xp && `+${won.xp} XP`,
      won.trophy && `${won.trophy} treo trong Nhà mình`
    ].filter(Boolean);
    if (got.length) {
      addRewards(won.xp, won.candy);
      AudioManager.playLevelUp();
    }
    renderToday(got.length ? `Em vừa nhận: ${got.join(", ")}` : ""); // nothing: midnight passed with the window open
  }

  // Render Food Tray with Daily Free Meals & Candy Sink
  function renderFoodGrid() {
    syncDailyReset();
    const grid = document.getElementById("foodGrid");
    grid.innerHTML = "";

    const freeCount = state.freeMealsLeft || 0;
    const subtitle = document.querySelector("#modalFood .modal-subtitle");
    if (subtitle) {
      subtitle.innerHTML = freeCount > 0
        ? `Chọn món ngon cho anh Khánh & bé Bông nhé (Hôm nay còn <strong>${freeCount}/3 bữa miễn phí</strong> ✨):`
        : `Dùng kẹo kiếm được để chiêu đãi anh Khánh & bé Bông (có <strong id="foodCandyText">${state.candy}</strong> 🍬):`;
    }

    DATA.foods.forEach((food) => {
      const isFree = freeCount > 0;
      const canAfford = isFree || state.candy >= (food.cost || 2);

      const btn = document.createElement("button");
      btn.className = `food-item pixel-btn btn-cream ${canAfford ? "" : "disabled"}`;
      btn.innerHTML = `
        <span class="food-icon">${food.emoji}</span>
        <div class="food-info">
          <span class="food-name">${food.name}</span>
          <span class="food-bonus">${isFree ? "Miễn phí hôm nay ✨" : `Giá: ${food.cost || 2} 🍬`} • +${food.xp} thân mật</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        if (!isFree && state.candy < (food.cost || 2)) {
          showToast(`Cần ${food.cost || 2} 🍬 để đãi món này. Chơi mini-game kiếm thêm kẹo nha! 🍬`);
          return;
        }

        closeModal("modalFood");
        AudioManager.playHug();
        RoomScene.triggerKhanhHappy("eating");
        RoomScene.triggerBongHappy();
        showSpeech("Anh Khánh & Bé Bông", food.reaction);

        Journey.record("food");
        state.lastBongMeal = Date.now();
        if (!state.foodsFed.includes(food.id)) {
          state.foodsFed.push(food.id);
        }

        if (state.dailyQuests && !state.dailyQuests.feedDone) {
          state.dailyQuests.feedDone = true;
          updateTodayChip();
        }

        if (isFree) {
          state.freeMealsLeft = Math.max(0, state.freeMealsLeft - 1);
          addRewards(food.xp, 0);
          showToast(`Đã đãi món ngon! (Còn ${state.freeMealsLeft}/3 bữa miễn phí hôm nay)`);
        } else {
          state.candy -= (food.cost || 2);
          addRewards(food.xp, 0);
          showToast(`Đã dùng ${food.cost || 2} 🍬 đãi món ngon! (+${food.xp} thân mật)`);
        }
      });
      grid.appendChild(btn);
    });
  }

  // Render Shop
  function renderShop() {
    const list = document.getElementById("shopList");
    list.innerHTML = "";
    document.getElementById("shopCandyText").textContent = state.candy;

    DATA.decorItems.forEach((item) => {
      const owned = state.ownedDecor.includes(item.id);
      const placed = state.placedDecor.includes(item.id);

      const row = document.createElement("div");
      row.className = "shop-row";

      let btnHtml = "";
      if (!owned) {
        const disabled = state.candy < item.price ? "disabled" : "";
        btnHtml = `<button class="pixel-btn btn-gold btn-sm" data-buy="${item.id}" ${disabled}>Mua ${item.price} 🍬</button>`;
      } else {
        btnHtml = `<button class="pixel-btn ${placed ? "btn-pink" : "btn-cream"} btn-sm" data-toggle="${item.id}">${placed ? "Cất đi" : "Đặt vào phòng"}</button>`;
      }

      row.innerHTML = `
        <div class="item-left">
          <span class="item-emoji">${item.emoji}</span>
          <div class="item-meta">
            <span class="item-title">${item.name}</span>
            <span class="item-desc">${item.desc}</span>
          </div>
        </div>
        ${btnHtml}
      `;
      list.appendChild(row);
    });

    list.querySelectorAll("[data-buy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = DATA.decorItems.find((d) => d.id === btn.dataset.buy);
        if (!item || state.ownedDecor.includes(item.id) || state.candy < item.price) return;
        state.candy -= item.price;
        state.ownedDecor.push(item.id);
        Journey.remember("Sắm " + item.name);
        state.placedDecor.push(item.id);
        AudioManager.playLevelUp();
        showToast(`✨ Đã sắm ${item.name} đặt vào phòng!`);
        addRewards(18, 0);
        renderShop();
      });
    });

    list.querySelectorAll("[data-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggle;
        AudioManager.playClick();
        if (state.placedDecor.includes(id)) {
          state.placedDecor = state.placedDecor.filter((x) => x !== id);
        } else {
          state.placedDecor.push(id);
        }
        saveState();
        renderHUD();
        renderShop();
      });
    });
  }

  // Wardrobe: buy an outfit (it is put on right away), then wear / take it off any time. Whole sets come last.
  const WARDROBE_GROUPS = [["ngoc", "👧 Ngọc"], ["khanh", "👦 Anh Khánh"], ["bong", "🐱 Bé Bông"]];
  function renderWardrobe() {
    const list = document.getElementById("wardrobeList");
    list.innerHTML = "";
    document.getElementById("shopCandyText").textContent = state.candy;
    WARDROBE_GROUPS.forEach(([who, label]) => {
      const head = document.createElement("div");
      head.className = "wardrobe-group";
      head.textContent = label;
      list.appendChild(head);
      DATA.outfits.filter((o) => o.who === who).forEach((item) => {
        const owned = state.ownedOutfits.includes(item.id);
        const worn = state.wornOutfits[who] === item.id;
        const row = document.createElement("div");
        row.className = "shop-row";
        let btnHtml;
        if (!owned) {
          btnHtml = `<button class="pixel-btn btn-gold btn-sm" data-buy-outfit="${item.id}" ${state.candy < item.price ? "disabled" : ""}>Mua ${item.price} 🍬</button>`;
        } else {
          btnHtml = `<button class="pixel-btn ${worn ? "btn-pink" : "btn-cream"} btn-sm" data-wear="${item.id}">${worn ? "Đang mặc ✓" : "Mặc"}</button>`;
        }
        row.innerHTML = `
          <div class="item-left">
            <span class="item-emoji">${item.emoji}</span>
            <div class="item-meta">
              <span class="item-title">${item.name}</span>
              <span class="item-desc">${item.desc}</span>
            </div>
          </div>
          ${btnHtml}
        `;
        list.appendChild(row);
      });
    });

    // Sets (house.js): three outfits and two pieces of furniture that go together, put on / placed in one tap
    const setsHead = document.createElement("div");
    setsHead.className = "wardrobe-group";
    setsHead.textContent = "🧵 Bộ sưu tập";
    list.appendChild(setsHead);
    const everything = [...DATA.outfits, ...DATA.decorItems];
    HouseRooms.sets.forEach(({ name, emoji, clothes, decor }, i) => {
      const missing = [...clothes, ...decor].filter((id) => !state.ownedOutfits.includes(id) && !state.ownedDecor.includes(id));
      const row = document.createElement("div");
      row.className = "shop-row";
      row.innerHTML = `
        <div class="item-left">
          <span class="item-emoji">${emoji}</span>
          <div class="item-meta">
            <span class="item-title">${name}</span>
            <span class="item-desc">${missing.length ? `Có ${5 - missing.length}/5, còn thiếu: ${missing.map((id) => everything.find((x) => x.id === id).name).join(", ")}` : "Đủ bộ rồi: ba người cùng mặc, bày luôn hai món đồ."}</span>
          </div>
        </div>
        ${missing.length ? "" : `<button class="pixel-btn btn-cream btn-sm" data-wear-set="${i}">Mặc cả bộ</button>`}
      `;
      list.appendChild(row);
    });
    list.querySelectorAll("[data-wear-set]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const { name, clothes, decor } = HouseRooms.sets[btn.dataset.wearSet];
        AudioManager.playClick();
        state.home.theme = Number(btn.dataset.wearSet);
        [state.wornOutfits.ngoc, state.wornOutfits.khanh, state.wornOutfits.bong] = clothes;
        decor.forEach((id) => { if (!state.placedDecor.includes(id)) state.placedDecor.push(id); });
        Journey.remember("Cả nhà diện bộ " + name);
        saveState();
        checkAchievements();
        renderHUD();
        renderWardrobe();
        showToast(`🧵 Cả nhà diện bộ ${name}, đồ đã bày trong phòng!`);
      });
    });

    list.querySelectorAll("[data-buy-outfit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = DATA.outfits.find((o) => o.id === btn.dataset.buyOutfit);
        if (!item || state.candy < item.price || state.ownedOutfits.includes(item.id)) return;
        state.candy -= item.price;
        state.ownedOutfits.push(item.id);
        state.wornOutfits[item.who] = item.id;
        RoomScene.showOutfit(item.who); // shows it off in the mirror once the shop is closed
        AudioManager.playLevelUp();
        showToast(`👗 Đã sắm ${item.name}, mặc vào luôn rồi nè!`);
        addRewards(12, 0);
        renderWardrobe();
      });
    });
    list.querySelectorAll("[data-wear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = DATA.outfits.find((o) => o.id === btn.dataset.wear);
        if (!item) return;
        AudioManager.playClick();
        // Tapping the worn one takes it off (back to the default clothes)
        state.wornOutfits[item.who] = state.wornOutfits[item.who] === item.id ? "" : item.id;
        if (state.wornOutfits[item.who]) RoomScene.showOutfit(item.who);
        saveState();
        checkAchievements(); // wardrobe_trio
        renderWardrobe();
      });
    });
  }

  // Render Secret Letters
  function openLetterReader(letter) {
    if (!letter) return;
    AudioManager.playNote();
    markLetterRead(letter.id);

    document.getElementById("letterReaderTitle").textContent = letter.title;
    document.getElementById("letterReaderBody").textContent = letter.body;
    document.getElementById("letterReaderSign").textContent = letter.sign;

    document.getElementById("letterList").classList.add("hidden");
    document.getElementById("letterReader").classList.remove("hidden");
  }

  function renderLetters() {
    const listEl = document.getElementById("letterList");
    const readerEl = document.getElementById("letterReader");
    listEl.classList.remove("hidden");
    readerEl.classList.add("hidden");
    listEl.innerHTML = "";

    const isNew = (l) => isLetterUnlocked(l) && !state.readLetters.includes(l.id);
    // letters with a date were sent on that day (newest first), the others open one by one; new mail on top of its group
    const all = allLetters();
    const groups = [
      ["Thư anh gửi em", all.filter((l) => l.sent).reverse()],
      ["Thư mở dần", all.filter((l) => !l.sent)]
    ];

    groups.forEach(([name, letters]) => {
      const head = document.createElement("h3");
      head.className = "letter-group";
      head.textContent = name;
      listEl.appendChild(head);

      [...letters.filter(isNew), ...letters.filter((l) => !isNew(l))].forEach((letter) => {
        const unlocked = isLetterUnlocked(letter);
        const fresh = isNew(letter);

        const parts = [];
        if (letter.sent) parts.push(`Gửi ngày ${letter.sent}`);
        if (fresh) parts.push("em chưa đọc");
        else if (unlocked && !letter.sent) parts.push("Đã đọc");
        if (!unlocked) {
          if (state.level < letter.unlockLevel) parts.push(`Cấp ${state.level}/${letter.unlockLevel}`);
          if (letter.reqHugs && (state.hugCount || 0) < letter.reqHugs) parts.push(`ôm ${state.hugCount || 0}/${letter.reqHugs}`);
          if (letter.reqDecor && (state.ownedDecor || []).length < letter.reqDecor && state.level < 22) {
            parts.push(`đồ trang trí ${(state.ownedDecor || []).length}/${letter.reqDecor}`);
          }
          if (letter.reqJars && (state.jarReads || 0) < letter.reqJars) parts.push(`mở lọ ${state.jarReads || 0}/${letter.reqJars}`);
        }
        const status = parts.join(", ");

        const row = document.createElement("div");
        row.className = `letter-row ${unlocked ? (fresh ? "unread" : "") : "locked"}`.trim();
        row.innerHTML = `
        <div class="item-left">
          <span class="item-emoji">${unlocked ? (fresh ? "💌" : "📖") : "🔒"}</span>
          <div class="item-meta">
            <span class="item-title">${letter.title}</span>
            <span class="item-desc">${status[0].toUpperCase()}${status.slice(1)}</span>
          </div>
        </div>
        ${unlocked ? `<button class="pixel-btn btn-pink btn-sm" data-read="${letter.id}">${fresh ? "Đọc thư" : "Đọc lại"}</button>` : ""}
      `;
        listEl.appendChild(row);
      });
    });

    listEl.querySelectorAll("[data-read]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openLetterReader(allLetters().find((l) => l.id === btn.dataset.read));
      });
    });
  }

  // Render Achievements
  function renderAchievements() {
    const listEl = document.getElementById("achieveList");
    listEl.innerHTML = "";
    DATA.achievements.forEach((ach) => {
      const done = state.unlockedAchieve.includes(ach.id);
      const row = document.createElement("div");
      row.className = `achieve-row ${done ? "done" : ""}`;
      row.innerHTML = `
        <div class="item-left">
          <span class="item-emoji">${ach.emoji}</span>
          <div class="item-meta">
            <span class="item-title">${ach.secret && !done ? "Thành tựu bí mật" : ach.name}</span>
            <span class="item-desc">${ach.secret && !done ? ach.secret : ach.desc}</span>
          </div>
        </div>
        <span class="achieve-badge ${done ? "done" : "pending"}">${done ? "Đã nhận ✓" : `+${ach.reward} 🍬`}</span>
      `;
      listEl.appendChild(row);
    });
  }

  // Nhật ký: the last 60 things the household did together (Journey.remember), newest first
  function renderDiary() {
    const list = document.getElementById("diaryList");
    list.textContent = "";
    const { entries } = Journey.calendar(state);
    entries.forEach((entry) => {
      const item = document.createElement("li");
      const day = document.createElement("span");
      day.className = "diary-day";
      day.textContent = entry.day.split("-").reverse().map(Number).join("/");
      item.append(day, document.createTextNode(entry.text));
      list.appendChild(item);
    });
    if (!entries.length) list.textContent = "Chưa có gì cả. Vào 🏡 Nhà mình làm một việc cùng nhau là có dòng đầu tiên nè.";
  }

  // Sổ khoảnh khắc tab: seen ones by name, unseen as "???" with their hint (textContent only)
  function renderMoments() {
    const list = document.getElementById("momentList");
    list.textContent = "";
    const all = DATA.moments || [];
    document.getElementById("momentCount").textContent = `Đã thấy ${seenMomentCount()} / ${all.length} khoảnh khắc.`;
    let grid = null;
    let group = "";
    all.forEach((m) => {
      if (m.group !== group) {
        group = m.group;
        const h = document.createElement("h3");
        h.className = "moment-group";
        h.textContent = group;
        grid = document.createElement("div");
        grid.className = "moment-grid";
        list.append(h, grid);
      }
      const seen = state.seenMoments.includes(m.id);
      const card = document.createElement("div");
      card.className = "moment-card" + (seen ? "" : " unseen");
      const icon = document.createElement("span");
      icon.className = "moment-emoji";
      icon.textContent = seen ? m.emoji : "❓";
      const meta = document.createElement("div");
      meta.className = "moment-meta";
      const name = document.createElement("span");
      name.className = "moment-name";
      name.textContent = seen ? m.name : "???";
      meta.append(name);
      if (!seen) {
        const hint = document.createElement("span");
        hint.className = "moment-hint";
        hint.textContent = `Gợi ý: ${m.hint}`;
        meta.append(hint);
      }
      card.append(icon, meta);
      grid.appendChild(card);
    });
  }

  // Mood Jars
  function drawNoteFromJar(jarKey) {
    currentJarKey = jarKey;
    const jar = DATA.moodJars[jarKey];
    if (!jar) return;

    document.querySelectorAll(".jar-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.jar === jarKey);
    });

    const { item, idx } = pickRandom(jar.notes, lastNoteIdx[jarKey] ?? -1);
    lastNoteIdx[jarKey] = idx;

    AudioManager.playNote();
    document.getElementById("noteTag").textContent = jar.tag;
    document.getElementById("noteContent").textContent = item;
    document.getElementById("notePaper").classList.remove("hidden");

    state.jarReads++;
    Journey.record("jar");
    state.moodLog[window.SpecialDays.localDateKey()] = jarKey;
    pruneDateMap(state.moodLog);
    renderMoodStrip();

    // Cap lives in saved state (not a JS variable) so reloading the page cannot reset it.
    syncDailyReset();
    const di = state.dailyInteractions;
    if (di.jarReads < 3) {
      di.jarReads++;
      addRewards(6, 2);
    } else {
      addRewards(0, 0); // still saves jarReads for the letter unlock
    }
  }

  // Keep only the newest 90 days of a "YYYY-MM-DD" -> value map so the save stays small.
  function pruneDateMap(map, keep = 90) {
    Object.keys(map).sort().slice(0, -keep).forEach((k) => delete map[k]);
  }

  // Mood check-in: the jar picked each day, shown as a 14-day strip under the jars.
  const MOOD_EMOJI = { miss: "💕", tired: "☁️", sad: "🌧️", playful: "😜" };
  function renderMoodStrip() {
    const strip = document.getElementById("moodStrip");
    strip.textContent = "";
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const mood = state.moodLog[window.SpecialDays.localDateKey(d)];
      const cell = document.createElement("span");
      cell.className = `mood-cell${i === 0 ? " today" : ""}`;
      cell.textContent = MOOD_EMOJI[mood] || "·";
      cell.title = `${d.getDate()}/${d.getMonth() + 1}`;
      strip.appendChild(cell);
    }
  }

  // "Câu hỏi hôm nay": the same question all day, answer kept on this device, shareable to Khánh (Zalo etc.).
  function getTodayQuestionIndex() {
    const t = new Date();
    const dayNumber = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000);
    return dayNumber % DATA.dailyQuestions.length;
  }

  function renderDailyQuestion() {
    const key = window.SpecialDays.localDateKey();
    const saved = state.dailyAnswers[key];
    const qIdx = saved ? saved.q : getTodayQuestionIndex();
    document.getElementById("dailyQText").textContent = DATA.dailyQuestions[qIdx] || DATA.dailyQuestions[0];
    const input = document.getElementById("dailyQAnswer");
    if (document.activeElement !== input) input.value = saved ? saved.text : "";
    document.getElementById("dailyQStatus").textContent = saved ? "✔ Đã lưu câu trả lời hôm nay" : "+6 XP, +3 🍬 cho câu trả lời đầu tiên mỗi ngày";

    const past = Object.keys(state.dailyAnswers).filter((k) => k !== key).sort().reverse().slice(0, 30);
    document.getElementById("dailyQHistoryCount").textContent = String(past.length);
    document.getElementById("dailyQHistoryWrap").classList.toggle("hidden", past.length === 0);
    const list = document.getElementById("dailyQHistory");
    list.textContent = "";
    past.forEach((k) => {
      const a = state.dailyAnswers[k];
      const item = document.createElement("div");
      item.className = "daily-q-past";
      const [y, m, d] = k.split("-");
      const head = document.createElement("div");
      head.className = "daily-q-past-q";
      head.textContent = `${Number(d)}/${Number(m)}/${y} — ${DATA.dailyQuestions[a.q] || ""}`;
      const body = document.createElement("div");
      body.className = "daily-q-past-a";
      body.textContent = a.text;
      item.append(head, body);
      list.appendChild(item);
    });
  }

  // Saves today's answer; the first answer of the day (≥ 5 characters) pays +6 XP, +1 candy. Returns false if too short.
  function saveDailyAnswer() {
    const text = document.getElementById("dailyQAnswer").value.trim();
    if (text.length < 5) {
      showToast("✏️ Em viết thêm chút nữa nha (ít nhất 5 chữ cái)!");
      return false;
    }
    const key = window.SpecialDays.localDateKey();
    const first = !state.dailyAnswers[key];
    const q = first ? getTodayQuestionIndex() : state.dailyAnswers[key].q;
    state.dailyAnswers[key] = { q, text };
    pruneDateMap(state.dailyAnswers);
    if (first) {
      addRewards(6, 3);
      AudioManager.playPowerup();
      // once the jar is closed, Khánh reads it on his phone and smiles (pays nothing)
      if (typeof RoomScene !== "undefined" && RoomScene.react) RoomScene.react("answer");
    } else {
      saveState();
    }
    renderDailyQuestion();
    // Khánh's reply goes in the card: the room's speech bubble sits under the modal and was never seen
    if (first) document.getElementById("dailyQStatus").textContent = `💌 Anh Khánh: ${pickRandom(DATA.dailyQuestionReplies).item}`;
    return true;
  }

  // Phones get the OS share sheet; desktops (and webviews whose share sheet never opens) copy instead.
  function canNativeShare() {
    return typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;
  }

  async function copyShareText() {
    const box = document.getElementById("dailyQShareText");
    try {
      await navigator.clipboard.writeText(box.value);
      showToast("📋 Đã chép tin nhắn, mở Zalo dán gửi anh nha!");
      return;
    } catch {
      // Older webviews: select the text and try the legacy copy command
    }
    box.focus();
    box.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    showToast(copied ? "📋 Đã chép tin nhắn, mở Zalo dán gửi anh nha!" : "Em bấm giữ vào khung chữ rồi chọn Sao chép nha 🙏");
  }

  async function nativeShare() {
    try {
      await navigator.share({ text: document.getElementById("dailyQShareText").value });
      showToast("💌 Chia sẻ xong rồi nè!");
    } catch (e) {
      if (e && e.name === "AbortError") return; // she closed the share sheet; the message box stays open
      await copyShareText();
    }
  }

  // Every tap shows the message box (with Chép / Chia sẻ), so the button never looks dead.
  function shareDailyAnswer() {
    if (!saveDailyAnswer()) return;
    const a = state.dailyAnswers[window.SpecialDays.localDateKey()];
    document.getElementById("dailyQShareText").value = `💭 Câu hỏi hôm nay: ${DATA.dailyQuestions[a.q]}\n💌 Ngọc trả lời: ${a.text}`;
    document.getElementById("dailyQSharePanel").classList.remove("hidden");
    document.getElementById("btnNativeShareDailyQ").classList.toggle("hidden", !canNativeShare());
    if (canNativeShare()) nativeShare();
    else copyShareText();
  }

  // Room & Character Interactions (Strict Anti-Spam & Daily Rested Limit)
  let lastHugTime = 0;

  function handleHug() {
    AudioManager.playHug();
    RoomScene.triggerKhanhHappy("happy");
    const hug = RoomScene.triggerHug ? RoomScene.triggerHug() : null; // Ngọc runs over and hugs Khánh
    state.hugCount++;
    Journey.record("hug");
    if (RoomScene.isBedtime && RoomScene.isBedtime()) markMoment("bedHug");
    else {
      markMoment("hug");
      if (hug && hug.smothered) markMoment("smother");
    }

    syncDailyReset();

    if (state.dailyQuests && !state.dailyQuests.hugDone) {
      state.dailyQuests.hugDone = true;
      saveState();
      updateTodayChip();
    }

    const now = Date.now();
    const elapsed = now - lastHugTime;
    let speech = "";

    const hCount = state.dailyInteractions ? state.dailyInteractions.hugCount : 0;

    if (hCount === 0) {
      state.dailyInteractions.hugCount++;
      lastHugTime = now;
      saveState();
      speech = "Ôm chào ngày mới đây. Hôm nay vui nhé em.";
      addRewards(12, 3);
    } else if (hCount < 3) {
      if (elapsed > 60000) {
        state.dailyInteractions.hugCount++;
        lastHugTime = now;
        saveState();
        const lines = [
          "Ôm cái cho đỡ mệt nào. Hôm nay ổn không em?",
          "Nạp tí sức rồi làm tiếp ná Ngọc.",
          "Đứng yên anh ôm cái nào, rảnh thì nhắn anh ná."
        ];
        speech = pickRandom(lines).item;
        addRewards(4, 1);
      } else {
        const quickLines = [
          "Vừa ôm xong mà, nhớ anh đến thế cơ à?",
          "Ôm thêm cái nữa đây, đứng yên một lát cho ấm.",
          "Vẫn đang ôm em đây cơ mà."
        ];
        speech = pickRandom(quickLines).item;
        // 0 XP / 0 Candy on quick spam
      }
    } else {
      // 4th hug or more today: strictly 0 XP & 0 Candy
      const limitLines = [
        "Ôm nhiều thế, định cày thân mật đấy à? Đừng hòng ná, mà anh vẫn thích.",
        "Ôm mấy lần anh cũng không chán, mà hôm nay hết điểm thân mật rồi đấy.",
        "Lại thích nhõng nhẽo rồi đúng không?",
        "Được ôm em thế này là anh vui cả ngày rồi ý."
      ];
      speech = pickRandom(limitLines).item;
      // 0 XP / 0 Candy
    }

    // The 4th hug or more less than 20 s apart: "ngộp anh rồi" (only the line changes, the rewards above stay)
    if (hug && hug.smothered && DATA.notNowLines) speech = pickRandom(DATA.notNowLines.hugged).item;
    // At bedtime (22:00–06:00) the hug is a cuddle in bed: goodnight lines, same reward rules as above
    if (RoomScene.isBedtime && RoomScene.isBedtime() && DATA.sleepLines) speech = pickRandom(DATA.sleepLines.hug).item;
    showSpeech("Anh Khánh", speech);
  }

  let lastPetTime = 0;

  // asleep = Bông is curled up for the night: same reward rules, sleepy lines instead
  // fresh = this kind of tap was never answered before (isFreshLine): a pet that pays always gets its line, the others
  // only now and then (wantsLine): the meow and Bông's own scene say enough
  function handlePetBong(asleep = false, part = "", fresh = false) {
    AudioManager.playMeow();
    if (!part) RoomScene.triggerBongHappy(); // a tap on her head / chin / tail / belly plays its own scene in the room
    state.petCount++;
    Journey.record("pet");
    state.lastBongPet = Date.now();

    syncDailyReset();

    if (state.dailyQuests && !state.dailyQuests.feedDone) {
      state.dailyQuests.feedDone = true;
      saveState();
      updateTodayChip();
    }

    const now = Date.now();
    const elapsed = now - lastPetTime;
    let speech = "";
    let paid = false;

    const pCount = state.dailyInteractions ? state.dailyInteractions.petCount : 0;

    if (pCount === 0) {
      state.dailyInteractions.petCount++;
      lastPetTime = now;
      saveState();
      speech = "Meooo~ (Bông dụi đầu vào tay em chào ngày mới rừ rừ 🐱)";
      paid = true;
      addRewards(10, 3);
    } else if (pCount < 3) {
      if (elapsed > 60000) {
        state.dailyInteractions.petCount++;
        lastPetTime = now;
        saveState();
        speech = pickRandom(DATA.bongDialogues).item;
        paid = true;
        addRewards(3, 1);
      } else {
        const restingBong = [
          "(Bông ngáp một cái thật to, thỏa mãn cuộn tròn nằm ngủ tiếp)",
          "(Bông liếm nhẹ mu bàn tay em rồi lim dim mắt)",
          "Rừ rừ... (Bông đang nằm êm ru, không thèm mở mắt luôn)"
        ];
        speech = pickRandom(restingBong).item;
        // 0 XP / 0 Candy on quick spam
      }
    } else {
      // 4th pet or more today: strictly 0 XP & 0 Candy
      const limitBong = [
        "Meo~ (Bông ngửa bụng: 'Hôm nay vuốt đủ 3 lần rồi nha sen, hết kẹo rồi đó!' 🐱)",
        "Rừ rừ... (Bông thỏa mãn nhắm tịt mắt, không thèm nhúc nhích)",
        "Meo meo! (Bông liếm ngón tay em một cái rồi lại ngủ khò)",
        "(Bông lim dim ngủ say sưa, được vuốt ve nhiều quá thích mê)"
      ];
      speech = pickRandom(limitBong).item;
      // 0 XP / 0 Candy
    }

    if (asleep && DATA.sleepLines) speech = pickRandom(DATA.sleepLines.bong).item;
    else if (part && DATA.bongPartLines && DATA.bongPartLines[part]) speech = pickRandom(DATA.bongPartLines[part]).item;
    if (!paid && !wantsLine(fresh)) return;
    heardLines.add(`bong:${part}`);
    showSpeech("Bé Bông 🐱", speech);
  }

  // Someone asleep in bed (22:00–06:00) was tapped: a sleepy / grumpy line by level (1 drowsy, 2 grumpy, 3 turns over).
  // Pays nothing, like the plant and Ngọc's compliments; Khánh's daily chat reward waits until he is awake.
  function speakSleepyPoke(who, level) {
    AudioManager.playClick();
    const lines = (DATA.sleepLines && DATA.sleepLines[who]) || [];
    const tier = lines[Math.max(0, Math.min(lines.length - 1, (level || 1) - 1))] || ["Ưm… zzz"];
    showSpeech(who === "ngoc" ? "Ngọc 😴" : "Anh Khánh 😴", pickRandom(tier).item);
  }

  // Wall clock: Khánh reads the real time (asleep: a sleepy mumble). Pays nothing.
  function speakClock(asleep) {
    const now = new Date();
    const h = now.getHours();
    const t = `${h} giờ ${String(now.getMinutes()).padStart(2, "0")}`;
    const lines = DATA.clockLines || {};
    const period = asleep ? "asleep" : h >= 5 && h < 11 ? "morning" : h >= 11 && h < 14 ? "noon" : h >= 14 && h < 18 ? "afternoon" : h >= 18 && h < 22 ? "evening" : "late";
    const line = pickRandom(lines[period] || ["{t} rồi đấy em"]).item.replace("{t}", t);
    showSpeech(asleep ? "Anh Khánh 😴" : "Anh Khánh 🕰️", line);
  }

  // Room activities and small reactions (mirror, clock, thunder, goldfish, activities together, shy Ngọc, Ngọc done
  // reading): lines only, never XP or candy — they happen by themselves or on a tap, so they must not become a reward door.
  const ROOM_MOMENTS = ["mirror", "clock", "thunder", "fish", "together", "readDone", "bongGesture", "sky", "routine", "ghost", "secret"];
  // Things that happen by themselves (an activity starting, thunder, Ngọc closing her book, the daily routines) never
  // talk over a line already showing, or while a window covers the room
  const AUTO_MOMENTS = ["together", "thunder", "readDone", "routine"];

  // ---------- Fewer lines (owner, 2026-12-07: "không phải lúc nào cũng cần hiện thoại") ----------
  // The room's small scenes say one line at most (GAME_DATA keeps only that line: the others were removed), and only when
  // it helps: always the first time that scene is seen (it says what is going on), afterwards about one time in three, and
  // never within CHATTER.gap of the last line shown. The animation carries the rest. Lines that answer a tap with nothing
  // else to show (the clock, the plant, chatting with Khánh, a pet that pays…) are not part of this.
  const CHATTER = { chance: 1 / 3, gap: 40000 };
  const QUIET_ROOM = ["together", "thunder", "readDone", "routine", "sky", "bongGesture", "ghost", "secret"];
  const ALWAYS_SAY = { secret: ["milestone", "monthTap"] }; // a tap on the ribbon while they are busy: the line is all there is
  // A scene's one line → the Sổ khoảnh khắc moment it belongs to (when that is not what momentOf gives for the line itself)
  const LINE_MOMENT = {
    ghost: { ask: "escort", wake: "nightTrip", check: "bedCheck", reveal: "fright", hideAsleep: "fright" },
    secret: { candle: "monthCandle" },
    readDone: { "": "readWait" }
  };
  const heardLines = new Set(); // lines with no moment of their own: the first one this visit counts as new

  // Before markMoment writes it: has she never seen what this line is about?
  function isFreshLine(who, d = {}) {
    const id = (LINE_MOMENT[who] || {})[d.kind || ""] || momentOf(who, d);
    if (id) return !state.seenMoments.includes(id);
    return !heardLines.has(`${who}:${d.kind || d.part || ""}`);
  }

  // Say it this time? (fresh = isFreshLine before the moment was written)
  function wantsLine(fresh) {
    if (fresh) return true;
    return Date.now() - lastLineAt >= CHATTER.gap && Math.random() < CHATTER.chance;
  }

  // Ngọc sợ ma: who says each scene's one line (the hum answers a tap on Khánh guarding the door)
  const GHOST_SPEAKERS = {
    ask: "Ngọc 🥺", hum: "Anh Khánh 🎶", wake: "Ngọc 🥺", check: "Ngọc 🥺", reveal: "Anh Khánh 🔦", hideAsleep: "Anh Khánh 😴"
  };
  // Hidden secrets (2026-12-07): who says each line. Nothing pays.
  const SECRET_SPEAKERS = {
    dodge: "Anh Khánh 😳", push: "Anh Khánh 😆", pop: "Anh Khánh 🫧", airmail: "Anh Khánh 💌", pollen: "Anh Khánh 🌼", duet: "Anh Khánh 🎤", peek: "Anh Khánh 🐾",
    selfie: "Anh Khánh 📸", milestone: "Anh Khánh 💞", monthTap: "Anh Khánh 💕", candle: "Anh Khánh 🕯️",
    wish: "Anh Khánh ✨", wishAsleep: "Anh Khánh 😴", cuoi: "Anh Khánh 🌕", cuoiAsleep: "Anh Khánh 😴", party: "Anh Khánh 🪩"
  };
  function speakRoomMoment(who, detail, fresh = false) {
    const modal = Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
    const busy = !document.getElementById("speechBubble").classList.contains("hidden") || modal;
    if (AUTO_MOMENTS.includes(who) && busy) return;
    if (who === "ghost" && modal) return;
    // rare sights: the rainbow / sparrow / butterfly arriving are automatic; a wish on the shooting star is a tap
    if (who === "sky" && detail.kind !== "wish" && busy) return;
    // the sounds go with the gesture, said or not
    if (who === "secret" && detail.kind === "duet") AudioManager.playVinylChill();
    if (who === "secret" && detail.kind === "peek") AudioManager.playMeow();
    if (who === "bongGesture" && detail.kind === "pickup") AudioManager.playMeow();
    if (who === "ghost" && detail.kind === "hum") AudioManager.playClick();
    if (QUIET_ROOM.includes(who) && !(ALWAYS_SAY[who] || []).includes(detail.kind)) {
      if (!wantsLine(fresh)) return;
      heardLines.add(`${who}:${detail.kind || ""}`);
    }
    if (who === "mirror") {
      const lines = (DATA.mirrorLines && DATA.mirrorLines[detail.person]) || [];
      if (!lines.length) return;
      showSpeech(detail.person === "bong" ? "Bé Bông 🐱" : "Anh Khánh ✨", pickRandom(lines).item);
    } else if (who === "clock") {
      AudioManager.playClick();
      speakClock(detail.asleep);
    } else if (who === "thunder") {
      const lines = (DATA.thunderLines && DATA.thunderLines[detail.asleep ? "asleep" : "awake"]) || [];
      if (lines.length) showSpeech(detail.asleep ? "Anh Khánh 😴" : "Anh Khánh ⛈️", pickRandom(lines).item);
    } else if (who === "fish") {
      AudioManager.playClick();
    } else if (who === "together") {
      const lines = (DATA.togetherLines && DATA.togetherLines[detail.kind]) || [];
      if (lines.length) showSpeech("Anh Khánh 💕", pickRandom(lines).item);
    } else if (who === "readDone") {
      const lines = (DATA.notNowLines && DATA.notNowLines.doneReading) || [];
      if (lines.length) showSpeech("Ngọc 😊", pickRandom(lines).item);
    } else if (who === "sky") {
      const key = detail.kind === "wish" && detail.asleep ? "wishAsleep" : detail.kind;
      const lines = (DATA.skyLines && DATA.skyLines[key]) || [];
      const speaker = { wish: "Anh Khánh 🌠", wishAsleep: "Anh Khánh 😴", rainbow: "Anh Khánh 🌈", sparrow: "Anh Khánh 🐦" }[key] || "Anh Khánh 🦋";
      if (lines.length) showSpeech(speaker, pickRandom(lines).item);
    } else if (who === "routine") {
      // daily routines: Ngọc waters the plant, she brings Khánh tea at his laptop, lunch / dinner on the rug, Bông gets
      // the zoomies / hops in the box
      const lines = (DATA.routineLines || {})[detail.kind] || [];
      const speaker = { water: "Ngọc 🌱", tea: "Anh Khánh ☕", lunch: "Ngọc 🍚", dinner: "Ngọc 🍲", zoom: "Anh Khánh 😂", box: "Anh Khánh 📦" }[detail.kind] || "Anh Khánh";
      if (lines.length) showSpeech(speaker, pickRandom(lines).item);
    } else if (who === "bongGesture") {
      // a finger held on Bông (slow blink), Bông dropped somewhere (picked up: only her meow), the laser, the paw pats
      const g = DATA.bongGestureLines || {};
      const lines = detail.kind === "drop" ? (g.drop || {})[detail.where] : g[detail.kind];
      if (lines && lines.length) showSpeech("Bé Bông 🐱", pickRandom(lines).item);
    } else if (who === "secret") {
      // hidden secrets (milestone selfie, month candle, …): lines only, nothing pays
      const lines = ((DATA.secretLines || {})[detail.kind] || []);
      if (lines.length) showSpeech(SECRET_SPEAKERS[detail.kind] || "Anh Khánh", pickRandom(lines).item.replace("{n}", String(detail.n || "")).replace("{t}", detail.t || ""));
    } else if (who === "ghost") {
      // Ngọc sợ ma (hidden): Khánh walks her to the door with a torch and stands guard. Lines only, nothing pays.
      const lines = (DATA.ghostLines || {})[detail.kind] || [];
      if (lines.length) showSpeech(GHOST_SPEAKERS[detail.kind] || "Anh Khánh", pickRandom(lines).item);
    }
  }

  // Initialize Room Scene
  RoomScene.init(
    document.getElementById("roomCanvas"),
    () => state,
    (who, detail = {}) => {
      const fresh = isFreshLine(who, detail); // read before the moment below is written
      markMoment(momentOf(who, detail));
      if ((who === "khanh" || who === "ngoc") && detail.asleep) {
        speakSleepyPoke(who, detail.level);
      } else if (who === "khanh") {
        AudioManager.playClick();
        const specialDay = getActiveSpecialDay();
        const ev = specialDay && DATA.specialDays ? DATA.specialDays[specialDay] : null;
        if (ev && ev.quotes && ev.quotes.length) {
          const { item } = pickRandom(ev.quotes);
          showSpeech(ev.speaker || "Anh Khánh", item);
        } else {
          const { item } = pickRandom(DATA.khanhDialogues);
          showSpeech("Anh Khánh", item);
        }
        // Max 5 rewarded chats a day, at least 60s apart; extra taps are just for fun (no XP spam).
        syncDailyReset();
        const di = state.dailyInteractions;
        const now = Date.now();
        if (di.talkCount < 5 && now - (di.lastTalkAt || 0) > 60000) {
          di.talkCount++;
          di.lastTalkAt = now;
          addRewards(6, 2);
        }
        maybeCoupleTip();
      } else if (who === "couplePicker") {
        openCouplePicker();
      } else if (who === "couple") {
        speakCouple(detail.kind);
      } else if (who === "react") {
        speakReact(detail.kind, fresh);
      } else if (who === "bong") {
        handlePetBong(detail.asleep, detail.part, fresh);
      } else if (who === "ngoc" && detail.reading) {
        // Tapped while she reads: "đợi em đọc nốt trang" (no XP/candy)
        AudioManager.playClick();
        const nn = DATA.notNowLines || {};
        showSpeech("Ngọc 📖", pickRandom(nn[detail.again ? "readingAgain" : "reading"] || ["Đợi em tí nhé 📖"]).item);
      } else if (who === "ngoc" && detail.shy) {
        // Three quick taps: she gets shy (no XP/candy either)
        AudioManager.playClick();
        showSpeech("Ngọc 🙈", pickRandom(DATA.shyLines || ["Em ngại đấy… 🙈"]).item);
      } else if (who === "ngoc") {
        // Just affection: no XP/candy (hug/pet already carry the daily rewards)
        AudioManager.playClick();
        showSpeech("Anh Khánh 💕", pickRandom(DATA.ngocCompliments || ["Em xinh lắm đó! 💕"]).item);
      } else if (ROOM_MOMENTS.includes(who)) {
        speakRoomMoment(who, detail, fresh);
      } else if (who === "photos") {
        AudioManager.playClick();
        if (window.PhotoWall) PhotoWall.open();
      } else if (who === "plant") {
        AudioManager.playClick();
        speakPlant();
      } else if (who === "calendar") {
        AudioManager.playClick();
        speakMeetCountdown();
      } else if (who === "mck_vinyl") {
        AudioManager.playVinylChill();
        const vinylQuotes = [
          "Anh bật 99% rồi đấy, nghe cùng anh đi.",
          "Nghe 'Chìm Sâu' cùng em là anh thích cực.",
          "Nghe với em thì bài nào cũng hay ý.",
          "Bài này anh để riêng cho Sún ná.",
          "Lúc nào không vui cứ gọi anh, anh đây."
        ];
        const { item } = pickRandom(vinylQuotes);
        showSpeech("Anh Khánh 🎵", item);
        syncDailyReset();
        if (state.dailyInteractions.vinylCount < 3) {
          state.dailyInteractions.vinylCount++;
          addRewards(2, 0);
        }
      }
    }
  );

  // ---------- Couple gestures (cử chỉ thân mật): hold a finger on Khánh in the room → this list ----------
  // Each one unlocks at an intimacy level (GAME_DATA.coupleActions) and the room plays it (RoomScene.startCouple).
  // Nothing pays: the reward is the moment itself (and the next level has a new one).
  function openCouplePicker() {
    const grid = document.getElementById("coupleGrid");
    grid.textContent = "";
    (DATA.coupleActions || []).forEach((a) => {
      const open = state.level >= a.level;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "couple-btn pixel-btn btn-cream" + (open ? "" : " locked");
      btn.disabled = !open;
      btn.setAttribute("aria-label", open ? a.name : `${a.name}: mở ở cấp ${a.level}`);
      const icon = document.createElement("span");
      icon.className = "couple-emoji";
      icon.textContent = open ? a.emoji : "🔒";
      const name = document.createElement("span");
      name.className = "couple-name";
      name.textContent = a.name;
      btn.append(icon, name);
      if (!open) {
        const lock = document.createElement("span");
        lock.className = "couple-lock";
        lock.textContent = `Cấp ${a.level}`;
        btn.append(lock);
      } else {
        btn.addEventListener("click", () => chooseCouple(a.id));
      }
      grid.appendChild(btn);
    });
    couplePickerOpenedAt = performance.now();
    openModal("modalCouple");
  }

  function chooseCouple(id) {
    closeModal("modalCouple");
    const res = RoomScene.startCouple(id);
    if (!res.ok) {
      const lines = (DATA.coupleLines || {}).bedtime || ["Khuya rồi, mai mình làm nhé 😴"];
      showSpeech("Anh Khánh 😴", pickRandom(lines).item);
    }
  }

  // The room calls this when the gesture really starts (they are side by side)
  function speakCouple(kind) {
    const lines = (DATA.coupleLines || {})[kind];
    if (!lines || !lines.length) return;
    if (kind === "earbuds") AudioManager.playNote();
    showSpeech(kind === "kiss" ? "Anh Khánh 😳" : "Anh Khánh 💞", pickRandom(lines).item);
  }

  // Khánh reacts in the room to what she just did in the app (RoomScene.react): study / banhmi / answer
  function speakReact(kind, fresh = false) {
    const lines = (DATA.reactLines || {})[kind];
    if (!lines || !lines.length || !wantsLine(fresh)) return; // the high five / the bánh mì / his phone say it already
    const speaker = { study: "Anh Khánh 🙌", banhmi: "Anh Khánh 🥖", answer: "Anh Khánh 📱" }[kind] || "Anh Khánh";
    showSpeech(speaker, pickRandom(lines).item);
  }

  // Once ever, after a tap on Khánh: how to open the list (it is only a long press, so say so)
  function maybeCoupleTip() {
    if (state.coupleTipSeen) return;
    state.coupleTipSeen = true;
    saveState();
    setTimeout(() => showToast("💡 Mẹo: giữ tay lên anh Khánh để chọn cử chỉ thân mật 💞"), 1800);
  }

  // Arcade Hub Setup (7 Mini-Games)
  let activeGameKey = "catch";
  const mgCanvas = document.getElementById("miniGameCanvas");

  const ARCADE_META = {
    catch: {
      title: "🍬 Hứng Kẹo Yêu Thương",
      overlayTitle: "Hứng Kẹo Yêu Thương 🍬",
      intro: "Kéo ngón tay để hứng kẹo, tim và món ngon. Né đồ bậy bạ nhé!",
      rules: [
        "Hứng liền 10 món: Cơn Mưa Kẹo, điểm ×3",
        "Hứng đủ 3 món được yêu cầu: +40 điểm",
        "🧲 hút đồ lại gần, 🛡️ đỡ giúp một lần hứng nhầm, đồng hồ làm chậm 4 giây",
        "Đủ kẹo rồi thì sao ⭐ cho thêm điểm"
      ],
      hint: "Kéo ngón tay qua lại để hứng",
      bestKey: "bestScore",
      defaultLives: "❤️❤️❤️",
      mod: () => MiniGame
    },
    crossing: {
      title: "🚗 Qua Đường Đi Bông!",
      overlayTitle: "Qua Đường Đi Bông! 🚗",
      intro: "Đưa Bông qua đường: né xe, nhảy lên thuyền gỗ để qua sông.",
      rules: [
        "Né cọc thi công trên đường",
        "Dấu ! báo xe cứu thương sắp chạy qua",
        "Đủ kẹo rồi thì mỗi sao ⭐ +15 điểm",
        "Máy tính: phím mũi tên"
      ],
      hint: "Vuốt màn hình hoặc bấm nút mũi tên",
      bestKey: "bestCrossing",
      defaultLives: "🐱",
      mod: () => CrossingGame
    },
    flappy: {
      title: "🍬 Bông Bay Tìm Kẹo",
      overlayTitle: "Bông Bay Tìm Kẹo 🍬",
      intro: "Chạm để Bông vỗ cánh, nhặt kẹo và né cột hoa phượng.",
      rules: [
        "Cứ 5 cột có một ngã rẽ: vòng sao phía trên +25 điểm, lối dưới có kẹo (đủ kẹo thì là sao +5)",
        "Hai lần liền bay sát mép ngoài: +20 điểm",
        "Máy tính: phím cách"
      ],
      hint: "Chạm đều tay để giữ Bông lơ lửng",
      bestKey: "bestFlappy",
      defaultLives: "🪽",
      mod: () => FlappyGame
    },
    nonla: {
      title: "👒 Nón Lá L-N",
      overlayTitle: "Thử Xem Ngọng L - N Cỡ Nào! 👒",
      intro: "Đọc to câu có L và N để nhảy qua cọc. Không bật được micro thì chơi kiểu im lặng 🤫, chỉ cần chọn chữ.",
      rules: [
        "Micro chạy trên Chrome hoặc Edge, nhớ cho phép dùng micro",
        "Nút Đổi sang Im lặng 🤫 nằm ngay dưới hình",
        "Đúng liên tiếp để lên chuỗi x3, x5 🔥"
      ],
      hint: "Đọc thật rõ chữ L và chữ N",
      bestKey: "bestNonla",
      defaultLives: "❤️❤️❤️",
      mod: () => NonLaGame
    },
    memory: {
      title: "🃏 Ghép Cặp Kỷ Niệm",
      overlayTitle: "Ghép Cặp Kỷ Niệm 💕",
      intro: "Lật tìm các cặp thẻ giống nhau trước khi hết lượt.",
      rules: [
        "Đầu ván được nhìn qua cả bộ thẻ 2 giây, riêng bộ Bầu trời chỉ 1 giây",
        "Bộ Dã ngoại có 6 cặp, hai bộ kia 8 cặp"
      ],
      hint: "Ghép đúng liên tiếp được thêm 1 lượt",
      bestKey: "bestMemory",
      defaultLives: "🎯 12 lượt",
      mod: () => MemoryGame
    },
    hide: {
      title: "🔦 Bông Trốn Tìm",
      overlayTitle: "Bông trốn đâu rồi?",
      intro: "Có 60 giây: kéo đèn để soi, thấy Bông thì chạm vào.",
      rules: [
        "Dưới phòng có gợi ý, lấy ★ làm mốc",
        "Coi chừng thú bông giống Bông: chạm nhầm mất 2 giây và đứt chuỗi",
        "Bắt đúng 3 lần liền: đèn thần ×2 cho lần sau",
        "Máy tính: di chuột rồi bấm, hoặc phím mũi tên và phím cách"
      ],
      hint: "Kéo để soi, chạm để bắt",
      bestKey: "bestHide",
      defaultLives: "60s",
      mod: () => HideGame
    },
    banhmi: {
      title: "🥖 Quán Bánh Mì Cay",
      overlayTitle: "Quán Bánh Mì Cay Của Sún 🥖",
      intro: "Làm bánh đúng như bong bóng của khách rồi chạm vào khách để giao. Ca bán 2 phút rưỡi, 3 khách giận bỏ về là đóng quán sớm.",
      rules: [
        "Bán càng nhiều càng mở thêm: trà đá, chảo trứng, nhân ×2",
        "🍳 Trứng chín thì gắp ngay, để lâu là cháy",
        "✨ Mỗi ngày có một món đặc biệt",
        "🔔 Giờ tan học: điểm ×1,5",
        "⭐ Giao nhanh thì hàng xóm thành khách quen",
        "Kỷ lục 5 đơn: bếp nhanh hơn. Kỷ lục 10 đơn: thêm vừng, +3 điểm mỗi bánh",
        "Sau 13 đơn, đầu bếp ghé thử món",
        "Máy tính: 1–7 chọn món, 0 bỏ đi, R chảo trứng, Q/W/E giao khách trái/giữa/phải"
      ],
      hint: "Chạm bánh mì, thêm nhân rồi chạm khách",
      bestKey: "bestBanhMi",
      defaultLives: "❤️❤️❤️",
      mod: () => BanhMiGame
    }
  };

  // Default: every running game is *suspended* (run kept, resumable from the overlay). forceStop ends them.
  function stopAllGames(forceStop = false) {
    const games = [MiniGame, CrossingGame, FlappyGame, NonLaGame, window.MemoryGame, window.HideGame, window.BanhMiGame].filter(Boolean);
    games.forEach((g) => {
      if (forceStop) g.stop();
      else if (g.isRunning()) g.suspend();
    });
  }

  function isPausedRun(mod) {
    return Boolean(mod && mod.isRunning() && mod.isPaused && mod.isPaused());
  }

  // Per-game payout limits (see handleArcadeGameOver). HUD mirrors the cap so players are not promised more than they get.
  const ARCADE_MAX_CANDY = 12;
  const ARCADE_MIN_SCORE_FOR_REWARD = 10;
  // Candy from mini-games per local day (saved in dailyInteractions, so reloading can't reset it). XP keeps flowing.
  const ARCADE_DAILY_CANDY = 150;
  // First rewarded run (score ≥ ARCADE_MIN_SCORE_FOR_REWARD) of each game each day pays this on top, outside the daily cap:
  // up to 6 × 5 = 30 a day, and it nudges the player to try different games.
  const ARCADE_FIRST_RUN_BONUS = 5;
  // Quán Bánh Mì is outside the mini-game balance above (owner, 2026-12-03): no ARCADE_DAILY_CANDY, no first-run bonus.
  // Its own door: candy earned in the run (1 per 2 orders, +2 per Khánh order, +5 for the daily special) capped per run,
  // its own daily cap, and a one-off payment when a neighbour becomes khách quen (6 neighbours, 90 in total).
  const BANHMI_MAX_CANDY = 22;
  const BANHMI_DAILY_CANDY = 80;
  const BANHMI_REGULAR_CANDY = 15;

  function banhMiCandyLeft(refresh = true) {
    if (refresh) syncDailyReset();
    return Math.max(0, BANHMI_DAILY_CANDY - (state.dailyInteractions.banhMiCandy || 0));
  }

  // The game reports every star change; becoming khách quen pays once per neighbour, even if the game says so twice.
  function handleBanhMiRegulars(regulars, became) {
    const before = state.banhMiRegulars || {};
    const clean = {};
    Object.keys(regulars || {}).forEach((id) => {
      const r = regulars[id] || {};
      const stars = Math.max(0, Math.min(5, Math.floor(Number(r.stars) || 0)));
      clean[id] = { stars, regular: Boolean(r.regular) || Boolean(before[id] && before[id].regular) };
    });
    const wasRegular = Boolean(became && before[became.id] && before[became.id].regular);
    state.banhMiRegulars = clean;
    if (became && !wasRegular) {
      addRewards(5, BANHMI_REGULAR_CANDY);
      showToast(`⭐ ${became.name} thành khách quen của quán! +${BANHMI_REGULAR_CANDY} 🍬`);
    } else {
      saveState();
    }
  }

  function firstRunsToday() {
    const di = state.dailyInteractions;
    if (!Array.isArray(di.arcadeFirstRuns)) di.arcadeFirstRuns = [];
    return di.arcadeFirstRuns;
  }

  function arcadeCandyLeft(refresh = true) {
    if (refresh) syncDailyReset();
    return Math.max(0, ARCADE_DAILY_CANDY - (state.dailyInteractions.arcadeCandy || 0));
  }

  function renderArcadeCandyLeft() {
    const left = arcadeCandyLeft();
    document.getElementById("arcadeCandyLeft").textContent = left > 0
      ? `🍬 Kẹo từ game hôm nay: còn ${left}/${ARCADE_DAILY_CANDY}`
      : `🍬 Hôm nay đã nhận đủ ${ARCADE_DAILY_CANDY} kẹo từ game, vẫn chơi được để lấy thân mật & kỷ lục nha`;
    const done = firstRunsToday();
    document.querySelectorAll(".arcade-card").forEach((card) => {
      let tag = card.querySelector(".arcade-bonus-tag");
      if (!tag) {
        tag = document.createElement("span");
        tag.className = "arcade-bonus-tag";
        const info = card.querySelector(".arcade-info");
        if (info) info.appendChild(tag);
      }
      const own = card.dataset.game === "banhmi"; // its own candy door, no first-run bonus
      const open = !own && !done.includes(card.dataset.game);
      tag.textContent = open ? `🌟 +${ARCADE_FIRST_RUN_BONUS} 🍬 cho ván đầu hôm nay` : "";
      tag.classList.toggle("hidden", !open);
    });
    renderBanhMiCardTags();
  }

  // The Bánh Mì card shows only how much candy it can still pay today, in the same words as the line above the cards.
  // (Today's special and the khách quen count used to sit here too; players didn't know what they meant.)
  function renderBanhMiCardTags() {
    const card = document.querySelector('.arcade-card[data-game="banhmi"]');
    const info = card && card.querySelector(".arcade-info");
    if (!info) return;
    let el = info.querySelector(".banhmi-candy-tag");
    if (!el) {
      el = document.createElement("span");
      el.className = "arcade-banhmi-tag banhmi-candy-tag";
      info.appendChild(el);
    }
    const left = banhMiCandyLeft();
    el.textContent = left > 0
      ? `🍬 Kẹo hôm nay: còn ${left}/${BANHMI_DAILY_CANDY}`
      : "🍬 Hôm nay đã nhận đủ kẹo, mai chơi tiếp nha";
  }

  // The clock and arcade menu handle daily resets. Drawing a pickup must not mutate the save.
  function runCandyLimit() {
    return activeGameKey === "banhmi"
      ? Math.min(BANHMI_MAX_CANDY, banhMiCandyLeft(false))
      : Math.min(ARCADE_MAX_CANDY, arcadeCandyLeft(false));
  }

  // Preview only the base reward. Keep raw totals for the end-of-run payout and separate bonuses.
  function candyGain(candies, amount) {
    return Math.min(amount, Math.max(0, runCandyLimit() - candies));
  }

  function renderRunCandy(candies) {
    const limit = runCandyLimit();
    const el = document.getElementById("mgCandy");
    el.textContent = limit === 0 ? "Đủ hôm nay ✓"
      : `${Math.min(limit, candies)}/${limit} 🍬${candies >= limit ? " ✓" : ""}`;
  }

  function handleArcadeHud({ score, candies, lives, livesText, hint }) {
    if (hint) {
      const el = document.getElementById("mgTouchHint");
      if (el.textContent !== hint) el.textContent = hint;
    }
    document.getElementById("mgScore").textContent = score;
    renderRunCandy(candies);
    if (livesText !== undefined) {
      document.getElementById("mgLives").textContent = livesText;
    } else if (lives !== undefined) {
      document.getElementById("mgLives").textContent = lives > 0 ? "❤️".repeat(lives) : "💔";
    }
  }

  function handleArcadeGameOver(gameKey, { score, candies, hitPoop, reason, served, khanhServed, summary, bestStreak, perfectPairs }) {
    if (gameKey === "hide") state.hideChain = Math.max(state.hideChain, bestStreak || 0);
    if (gameKey === "memory" && perfectPairs) state.memoryClean = true;
    const meta = ARCADE_META[gameKey];
    if (gameKey === "banhmi") {
      // Quán Bánh Mì achievements (banhmi_10_orders / banhmi_khanh_5); addRewards below re-checks achievements
      state.bestBanhMiServed = Math.max(state.bestBanhMiServed || 0, served || 0);
      state.banhMiKhanhServed = (state.banhMiKhanhServed || 0) + (khanhServed || 0);
    }
    globalThis.Journey?.record(gameKey, score);
    const isNewBest = score > state[meta.bestKey];
    if (isNewBest) globalThis.Journey?.remember(`Kỷ lục ${Journey.games[gameKey]} · ${score} điểm`);
    if (isNewBest) state[meta.bestKey] = score;
    document.getElementById("mgBest").textContent = state[meta.bestKey];

    // Candies capped 0-ARCADE_MAX_CANDY per run (+1 bonus if new best), XP 2-5; ARCADE_DAILY_CANDY caps the day.
    // The first rewarded run of each game today adds ARCADE_FIRST_RUN_BONUS outside that cap.
    // Runs below ARCADE_MIN_SCORE_FOR_REWARD pay nothing, so dying instantly cannot be farmed for XP.
    // Quán Bánh Mì (own = true) uses its own per-run and daily caps instead, and gets no first-run bonus.
    const own = gameKey === "banhmi";
    const perRunCap = own ? BANHMI_MAX_CANDY : ARCADE_MAX_CANDY;
    const dailyCap = own ? BANHMI_DAILY_CANDY : ARCADE_DAILY_CANDY;
    const rewarded = score >= ARCADE_MIN_SCORE_FOR_REWARD;
    let finalCandies = rewarded ? Math.max(0, Math.min(perRunCap, candies || 0)) : 0;
    if (isNewBest && rewarded) finalCandies = Math.min(perRunCap + 1, finalCandies + 1);
    const earnedCandies = finalCandies;
    if (own) {
      finalCandies = Math.min(finalCandies, banhMiCandyLeft());
      state.dailyInteractions.banhMiCandy = (state.dailyInteractions.banhMiCandy || 0) + finalCandies;
    } else {
      finalCandies = Math.min(finalCandies, arcadeCandyLeft());
      state.dailyInteractions.arcadeCandy = (state.dailyInteractions.arcadeCandy || 0) + finalCandies;
    }
    const firstRuns = firstRunsToday();
    const firstBonus = rewarded && !own && !firstRuns.includes(gameKey) ? ARCADE_FIRST_RUN_BONUS : 0;
    if (firstBonus) firstRuns.push(gameKey);
    const xpEarned = rewarded ? Math.max(2, Math.min(5, Math.floor(score / 35))) : 0;
    addRewards(xpEarned, finalCandies + firstBonus);
    // a good shift at Quán Bánh Mì: back in the room Khánh brings two bánh mì to eat together (pays nothing)
    if (own && rewarded && ((served || 0) >= 8 || isNewBest) && typeof RoomScene !== "undefined" && RoomScene.react) RoomScene.react("banhmi");

    if (gameKey === "hide" && score >= 50) RoomScene.react("hide");
    if (gameKey === "nonla") document.getElementById("hatModeBox").classList.remove("hidden");
    if (gameKey === "memory") document.getElementById("memoryModeBox").classList.remove("hidden");
    if (gameKey === "memory" && MemoryGame.getPairsFound() === MemoryGame.getPairCount()) RoomScene.react("memory");

    if (score >= 50 && state.dailyQuests && !state.dailyQuests.gameDone) {
      state.dailyQuests.gameDone = true;
      saveState();
      updateTodayChip();
    }

    const overlay = document.getElementById("mgOverlay");
    const resultBox = document.getElementById("mgResultBox");
    document.getElementById("mgRules").classList.add("hidden");
    document.getElementById("mgOverlayTitle").textContent = isNewBest
      ? "🎉 Kỷ Lục Mới!"
      : "Xong Ván Rồi Nha! 💕";

    let descText = reason || "Em chơi đỉnh thật đấy!";
    if (gameKey === "catch") {
      descText = hitPoop
        ? "Ối giời ơi hứng nhầm rồi 😂 Nhưng không sao, quà vẫn đầy túi nè:"
        : "Em chơi đỉnh thật đấy!";
    }
    document.getElementById("mgOverlayDesc").textContent = descText;

    resultBox.innerHTML = `
      Điểm số: <strong>${score}</strong> ${isNewBest ? "🏆 (Kỷ lục mới!)" : ""}<br />
      Thu hoạch: <strong>+${finalCandies + firstBonus} 🍬</strong> và <strong>+${xpEarned} thân mật</strong>!
      ${firstBonus ? `<br /><small>🌟 Lần đầu chơi trò này hôm nay: đã gồm +${firstBonus} 🍬 thưởng</small>` : ""}
      ${earnedCandies > finalCandies ? `<br /><small>Hôm nay kẹo ${own ? "của Quán Bánh Mì" : "từ game"} đã đủ ${dailyCap} 🍬, mai chơi tiếp nha!</small>` : ""}
    `;
    // End-of-run report (Quán Bánh Mì): plain text lines, added with textContent
    if (Array.isArray(summary) && summary.length) {
      const list = document.createElement("ul");
      list.className = "mg-summary";
      summary.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = String(line);
        list.appendChild(li);
      });
      resultBox.appendChild(list);
    }
    resultBox.classList.remove("hidden");
    const restartBtn = document.getElementById("btnRestartMiniGame");
    if (restartBtn) restartBtn.classList.add("hidden");
    document.getElementById("btnStartMiniGame").textContent = "Chơi Lại Nhé!";
    overlay.classList.remove("hidden");
  }

  MiniGame.init(mgCanvas, {
    candyGain,
    onHudUpdate: handleArcadeHud,
    onGameOver: (res) => handleArcadeGameOver("catch", res)
  });

  CrossingGame.init(mgCanvas, {
    candyGain,
    onHudUpdate: handleArcadeHud,
    onGameOver: (res) => handleArcadeGameOver("crossing", res)
  });

  FlappyGame.init(mgCanvas, {
    candyGain,
    onHudUpdate: handleArcadeHud,
    onGameOver: (res) => handleArcadeGameOver("flappy", res)
  });

  function setHeardText(text) {
    const box = document.getElementById("nonlaHeardBox");
    box.textContent = "Nghe thấy: ";
    const em = document.createElement("em");
    em.textContent = text || "...";
    box.appendChild(em);
  }

  function updateNonlaUI(mode, word, lastHeard) {
    const isVoice = mode === "voice";
    document.getElementById("btnToggleNonlaMode").textContent = isVoice
      ? "Đổi sang Im lặng 🤫"
      : (NonLaGame.hasSpeechAPI() ? "Đổi sang Mic 🎤" : "Không có Mic 🤫");
    document.getElementById("nonlaHeardBox").classList.toggle("hidden", !isVoice);
    document.getElementById("nonlaQuietChoices").classList.toggle("hidden", isVoice);

    if (!isVoice && word) {
      const pair = Math.random() < 0.5 ? [word.right, word.wrong] : [word.wrong, word.right];
      const btnA = document.getElementById("nonlaChoiceA");
      const btnB = document.getElementById("nonlaChoiceB");
      btnA.textContent = pair[0];
      btnA.dataset.val = pair[0];
      btnB.textContent = pair[1];
      btnB.dataset.val = pair[1];
    }
    if (lastHeard !== undefined) {
      setHeardText(lastHeard);
    }
  }

  NonLaGame.init(mgCanvas, {
    onGameOver: (res) => handleArcadeGameOver("nonla", res),
    getPractice: () => document.getElementById("hatMode").value,
    mistakes: () => state.hatMistakes ||= {},
    onMistake(target) {
      const mistakes = state.hatMistakes ||= {};
      mistakes[target] = (mistakes[target] || 0) + 1;
      saveState();
    },
    candyGain,
    onHudUpdate: handleArcadeHud,
    onMicState(listening, notice) {
      const badge = document.getElementById("nonlaMicStatus");
      if (listening) {
        badge.textContent = "🎤 Mic đang nghe... (nhìn thanh xanh)";
      } else if (notice) {
        badge.textContent = notice;
        showToast(notice);
      } else {
        badge.textContent = NonLaGame.getMode() === "voice" ? "🎤 Đang chờ mic..." : "🤫 Chế độ Im lặng";
      }
    },
    onHeardUpdate(text) {
      setHeardText(text);
    },
    onWordUpdate({ word, mode, lastHeard }) {
      updateNonlaUI(mode, word, lastHeard);
    },
    onPauseState(isPaused) {
      const btn = document.getElementById("btnPauseNonla");
      if (btn) {
        btn.textContent = isPaused ? "▶" : "⏸";
        btn.setAttribute("aria-label", isPaused ? "Chơi tiếp" : "Tạm dừng");
        btn.className = isPaused ? "pixel-btn btn-pink btn-sm" : "pixel-btn btn-cream btn-sm";
      }
    }
  });

  if (window.MemoryGame) {
    MemoryGame.init(mgCanvas, {
      onHudUpdate: handleArcadeHud,
      getDeck: () => document.getElementById("memoryMode").value,
      onGameOver: (res) => handleArcadeGameOver("memory", res)
    });
  }

  HideGame.init(mgCanvas, {
    onHudUpdate: handleArcadeHud,
    onGameOver: (res) => handleArcadeGameOver("hide", res)
  });

  if (window.BanhMiGame) {
    BanhMiGame.init(mgCanvas, {
      candyGain,
      onHudUpdate: handleArcadeHud,
      onGameOver: (res) => handleArcadeGameOver("banhmi", res),
      bestOrders: () => state.bestBanhMiServed,
      getRegulars: () => state.banhMiRegulars || {},
      onRegularsChange: (regulars, became) => handleBanhMiRegulars(regulars, became)
    });
  }

  function showArcadeMenu() {
    stopAllGames(false);
    document.getElementById("bestCatchText").textContent = `Kỷ lục: ${state.bestScore}`;
    document.getElementById("bestCrossingText").textContent = `Kỷ lục: ${state.bestCrossing}`;
    document.getElementById("bestFlappyText").textContent = `Kỷ lục: ${state.bestFlappy}`;
    document.getElementById("bestNonlaText").textContent = `Kỷ lục: ${state.bestNonla}`;
    const bestMemEl = document.getElementById("bestMemoryText");
    if (bestMemEl) bestMemEl.textContent = `Kỷ lục: ${state.bestMemory || 0}`;
    document.getElementById("bestHideText").textContent = `Kỷ lục: ${state.bestHide}`;
    const bestBanhMiEl = document.getElementById("bestBanhMiText");
    if (bestBanhMiEl) bestBanhMiEl.textContent = `Kỷ lục: ${state.bestBanhMi || 0}`;
    document.getElementById("arcadeTitle").textContent = "🎮 Vườn Trẻ Kim Đồng";
    renderArcadeCandyLeft();
    document.getElementById("btnBackArcade").classList.add("hidden");
    document.getElementById("arcadeMenu").classList.remove("hidden");
    document.getElementById("arcadeStage").classList.add("hidden");
  }

  function previewMemoryDeck() {
    const deck = document.getElementById("memoryMode").value;
    document.getElementById("mgLives").textContent = deck === "picnic" ? "🎯 9 lượt" : ARCADE_META.memory.defaultLives;
  }
  document.getElementById("memoryMode").addEventListener("change", previewMemoryDeck);

  function openArcadeGame(gameKey) {
    activeGameKey = gameKey;
    const meta = ARCADE_META[gameKey];
    stopAllGames(false);

    document.getElementById("arcadeTitle").textContent = meta.title;
    document.getElementById("mgLivesLabel").textContent = gameKey === "hide" ? "Còn" : "Mạng";
    document.getElementById("mgTouchHint").classList.toggle("hide-game-hint", gameKey === "hide");
    document.getElementById("btnBackArcade").classList.remove("hidden");
    document.getElementById("arcadeMenu").classList.add("hidden");
    document.getElementById("arcadeStage").classList.remove("hidden");

    const isNonLaPaused = gameKey === "nonla" && NonLaGame.isPaused() && NonLaGame.isRunning();
    document.getElementById("hatModeBox").classList.toggle("hidden", gameKey !== "nonla" || NonLaGame.isPaused());
    document.getElementById("memoryModeBox").classList.toggle("hidden", gameKey !== "memory" || MemoryGame.isPaused());
    const isMemoryPaused = gameKey === "memory" && window.MemoryGame && MemoryGame.isPaused() && MemoryGame.isRunning();
    const restartBtn = document.getElementById("btnRestartMiniGame");
    const rulesBox = document.getElementById("mgRules"); // on the start screen only, folded
    rulesBox.classList.add("hidden");

    if (isNonLaPaused) {
      if (NonLaGame.drawPausedPreview) NonLaGame.drawPausedPreview();
      document.getElementById("mgBest").textContent = state[meta.bestKey];
      document.getElementById("mgScore").textContent = NonLaGame.getScore();
      renderRunCandy(NonLaGame.getCandies());
      document.getElementById("mgLives").textContent = "❤️".repeat(Math.max(1, NonLaGame.getLives()));
      document.getElementById("mgResultBox").classList.add("hidden");
      document.getElementById("mgOverlayTitle").textContent = "⏸ Ván Đang Tạm Dừng";
      document.getElementById("mgOverlayDesc").innerHTML = `Em đang tạm dừng ván này ở <strong>${NonLaGame.getScore()} điểm</strong> (còn ${NonLaGame.getLives()} mạng).<br />Bấm nút dưới để tiếp tục chơi ngay nhé!`;
      document.getElementById("mgTouchHint").textContent = meta.hint;
      document.getElementById("btnStartMiniGame").textContent = "▶ Tiếp Tục Chơi";
      if (restartBtn) restartBtn.classList.remove("hidden");
    } else if (gameKey !== "nonla" && gameKey !== "memory" && isPausedRun(meta.mod())) {
      // Catch / Crossing / Flappy: generic paused overlay from the game's own HUD snapshot.
      const mod = meta.mod();
      mod.drawPausedPreview();
      handleArcadeHud(mod.getHud());
      document.getElementById("mgBest").textContent = state[meta.bestKey];
      document.getElementById("mgResultBox").classList.add("hidden");
      document.getElementById("mgOverlayTitle").textContent = "⏸ Ván Đang Tạm Dừng";
      const pausedHud = mod.getHud();
      // Quán Bánh Mì runs on a shift clock (getHud().timeLeft, seconds): say how much of the shift is left
      const shiftLeft = Number.isFinite(pausedHud.timeLeft)
        ? ` (ca còn ${Math.floor(pausedHud.timeLeft / 60)}:${String(pausedHud.timeLeft % 60).padStart(2, "0")})`
        : "";
      document.getElementById("mgOverlayDesc").innerHTML = `Em đang tạm dừng ván này ở <strong>${pausedHud.score} điểm</strong>${shiftLeft}.<br />Bấm nút dưới để chơi tiếp nhé!`;
      document.getElementById("mgTouchHint").textContent = meta.hint;
      document.getElementById("btnStartMiniGame").textContent = "▶ Tiếp Tục Chơi";
      if (restartBtn) restartBtn.classList.remove("hidden");
    } else if (isMemoryPaused) {
      if (MemoryGame.drawPausedPreview) MemoryGame.drawPausedPreview();
      document.getElementById("mgBest").textContent = state[meta.bestKey];
      document.getElementById("mgScore").textContent = MemoryGame.getScore();
      renderRunCandy(MemoryGame.getCandies());
      document.getElementById("mgLives").textContent = `${MemoryGame.getTurnsLeft()} lượt`;
      document.getElementById("mgResultBox").classList.add("hidden");
      document.getElementById("mgOverlayTitle").textContent = "⏸ Ván Đang Tạm Dừng";
      document.getElementById("mgOverlayDesc").innerHTML = `Em đang tạm dừng ở <strong>${MemoryGame.getPairsFound()}/${MemoryGame.getPairCount()} cặp</strong> (còn ${MemoryGame.getTurnsLeft()} lượt lật).<br />Bấm nút dưới để tiếp tục giải mã nhé!`;
      document.getElementById("mgTouchHint").textContent = meta.hint;
      document.getElementById("btnStartMiniGame").textContent = "▶ Tiếp Tục Chơi";
      if (restartBtn) restartBtn.classList.remove("hidden");
    } else {
      document.getElementById("mgBest").textContent = state[meta.bestKey];
      document.getElementById("mgScore").textContent = "0";
      renderRunCandy(0);
      document.getElementById("mgLives").textContent = meta.defaultLives;
      if (gameKey === "memory") previewMemoryDeck();
      document.getElementById("mgResultBox").classList.add("hidden");
      document.getElementById("mgOverlayTitle").textContent = meta.overlayTitle;
      document.getElementById("mgOverlayDesc").textContent = meta.intro;
      document.getElementById("mgRulesList").replaceChildren(...meta.rules.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      }));
      rulesBox.open = false;
      rulesBox.classList.remove("hidden");
      document.getElementById("mgTouchHint").textContent = meta.hint;
      document.getElementById("btnStartMiniGame").textContent = "Bắt Đầu Chơi!";
      if (restartBtn) restartBtn.classList.add("hidden");
    }

    document.getElementById("mgOverlay").classList.remove("hidden");

    document.getElementById("crossingControls").classList.toggle("hidden", gameKey !== "crossing");
    document.getElementById("nonlaControls").classList.toggle("hidden", gameKey !== "nonla");
    if (gameKey === "nonla") {
      updateNonlaUI(NonLaGame.getMode(), null, "");
    }
  }

  // Event Bindings
  document.getElementById("speechBubble").addEventListener("click", () => {
    document.getElementById("speechBubble").classList.add("hidden");
  });

  const audioIconEl = document.getElementById("audioIcon");
  if (audioIconEl && window.AudioManager) {
    audioIconEl.textContent = AudioManager.isEnabled() ? "🔊" : "🔇";
  }

  document.getElementById("btnAudio").addEventListener("click", () => {
    const on = AudioManager.toggle();
    if (audioIconEl) audioIconEl.textContent = on ? "🔊" : "🔇";
    showToast(on ? "🎵 Đã bật nhạc hộp nhạc ấm áp!" : "🔇 Đã tắt âm thanh");
  });

  document.getElementById("btnHug").addEventListener("click", handleHug);
  document.getElementById("btnPetSun").addEventListener("click", () => handlePetBong(RoomScene.isBedtime()));

  document.getElementById("btnFeed").addEventListener("click", () => {
    renderFoodGrid();
    openModal("modalFood");
  });

  document.getElementById("btnPlayMiniGame").addEventListener("click", () => {
    showArcadeMenu();
    openModal("modalMiniGame");
  });

  document.querySelectorAll(".arcade-card").forEach((card) => {
    card.addEventListener("click", () => {
      AudioManager.playClick();
      openArcadeGame(card.dataset.game);
    });
  });

  document.getElementById("btnBackArcade").addEventListener("click", () => {
    AudioManager.playClick();
    showArcadeMenu();
  });

  document.getElementById("btnStartMiniGame").addEventListener("click", () => {
    if (!(activeGameKey === "nonla" && NonLaGame.getMode() === "voice")) {
      AudioManager.playClick();
    }
    document.getElementById("mgOverlay").classList.add("hidden");
    const restartBtn = document.getElementById("btnRestartMiniGame");
    if (restartBtn) restartBtn.classList.add("hidden");

    const mod = ARCADE_META[activeGameKey].mod();
    if (isPausedRun(mod)) {
      mod.resume();
    } else {
      mod.start();
    }
  });

  const btnRestartMiniGame = document.getElementById("btnRestartMiniGame");
  if (btnRestartMiniGame) {
    btnRestartMiniGame.addEventListener("click", () => {
      AudioManager.playClick();
      document.getElementById("mgOverlay").classList.add("hidden");
      btnRestartMiniGame.classList.add("hidden");
      const mod = ARCADE_META[activeGameKey].mod();
      mod.stop();
      mod.start();
    });
  }

  document.getElementById("btnCloseMiniGame").addEventListener("click", () => {
    stopAllGames();
    closeModal("modalMiniGame");
  });

  // Crossing D-pad controls
  document.getElementById("dpadUp").addEventListener("click", () => CrossingGame.move(0, 1));
  document.getElementById("dpadDown").addEventListener("click", () => CrossingGame.move(0, -1));
  document.getElementById("dpadLeft").addEventListener("click", () => CrossingGame.move(-1, 0));
  document.getElementById("dpadRight").addEventListener("click", () => CrossingGame.move(1, 0));

  // Non La L-N controls
  document.getElementById("btnPauseNonla").addEventListener("click", () => {
    AudioManager.playClick();
    NonLaGame.togglePause();
  });
  document.getElementById("btnToggleNonlaMode").addEventListener("click", () => {
    const next = NonLaGame.getMode() === "voice" ? "quiet" : "voice";
    if (next !== "voice") {
      AudioManager.playClick();
    }
    const actual = NonLaGame.setMode(next);
    if (next === "voice" && actual === "quiet") {
      showToast("Trình duyệt này chưa hỗ trợ Mic tiếng Việt, dùng Im lặng nha!");
    }
  });
  document.getElementById("nonlaChoiceA").addEventListener("click", (e) => {
    NonLaGame.submitQuietChoice(e.currentTarget.dataset.val);
  });
  document.getElementById("nonlaChoiceB").addEventListener("click", (e) => {
    NonLaGame.submitQuietChoice(e.currentTarget.dataset.val);
  });

  // Nav Dock
  document.getElementById("navNotes").addEventListener("click", () => {
    openPanel(getUnreadUnlockedLetters().length ? "panelLetters" : "panelJars");
  });
  document.getElementById("navHome").addEventListener("click", () => openPanel("panelRooms"));
  document.getElementById("navMemories").addEventListener("click", () => openPanel("panelMoments"));
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      AudioManager.playClick();
      showPanel(btn.dataset.panel);
    });
  });
  document.getElementById("btnSaveDailyQ").addEventListener("click", () => {
    if (saveDailyAnswer()) showToast("💾 Đã lưu câu trả lời hôm nay!");
  });
  document.getElementById("btnShareDailyQ").addEventListener("click", shareDailyAnswer);
  document.getElementById("btnCopyDailyQ").addEventListener("click", copyShareText);
  document.getElementById("btnNativeShareDailyQ").addEventListener("click", nativeShare);
  document.getElementById("btnOpenUnreadLetter").addEventListener("click", () => {
    const unread = getUnreadUnlockedLetters();
    openPanel("panelLetters");
    if (unread.length === 1) {
      openLetterReader(unread[0]);
    }
  });
  document.getElementById("btnDismissLetterNotice").addEventListener("click", () => {
    AudioManager.playClick();
    letterNoticeDismissed = true;
    document.getElementById("letterNotice").classList.add("hidden");
  });
  document.getElementById("navToday").addEventListener("click", () => {
    renderToday();
    openModal("modalToday");
  });
  document.getElementById("btnClaimToday").addEventListener("click", claimToday);
  document.getElementById("btnSettings").addEventListener("click", () => openModal("modalSettings"));

  // Next meeting date (wall calendar + HUD countdown)
  const meetInput = document.getElementById("meetDateInput");
  function syncMeetInput() {
    meetInput.min = window.SpecialDays.localDateKey();
    meetInput.value = getMeetDays() === null ? "" : state.nextMeetDate;
  }
  syncMeetInput();
  document.getElementById("btnSettings").addEventListener("click", syncMeetInput);
  document.getElementById("btnSaveMeetDate").addEventListener("click", () => {
    const value = meetInput.value;
    const days = window.SpecialDays.daysUntil(value);
    if (days === null) {
      showToast(value ? "📅 Chọn ngày từ hôm nay trở đi nha!" : "📅 Em chọn ngày gặp trước đã nha!");
      return;
    }
    state.nextMeetDate = value;
    saveState();
    checkAchievements(); // meet_set
    AudioManager.playClick();
    renderHUD();
    updateGreetingBanner();
    showToast(days === 0 ? "💕 Hôm nay gặp nhau luôn!" : `📅 Đã treo lịch: còn ${days} ngày nữa gặp nhau!`);
    checkMeetDay();
  });
  document.getElementById("btnClearMeetDate").addEventListener("click", () => {
    state.nextMeetDate = "";
    saveState();
    syncMeetInput();
    renderHUD();
    updateGreetingBanner();
    showToast("Đã gỡ ngày gặp khỏi lịch.");
  });

  // 📚 Học opens whichever language was used last (default Chinese); the pill bar inside each
  // study modal switches to the other language.
  const STUDY_LANG_KEY = "hu_keo_study_lang";
  const rememberStudyLang = (lang) => {
    try {
      localStorage.setItem(STUDY_LANG_KEY, lang);
    } catch {
      // storage unavailable: just default to Chinese next time
    }
  };
  const lastStudyLang = () => {
    try {
      return localStorage.getItem(STUDY_LANG_KEY) === "en" ? "en" : "zh";
    } catch {
      return "zh";
    }
  };

  const handleOpenChinese = () => {
    AudioManager.playClick();
    rememberStudyLang("zh");
    if (window.ChineseApp) {
      ChineseApp.open();
    } else {
      openModal("modalChinese");
    }
  };
  const btnChinese = document.getElementById("btnChinese");
  if (btnChinese) btnChinese.addEventListener("click", handleOpenChinese);

  const handleOpenEnglish = () => {
    AudioManager.playClick();
    rememberStudyLang("en");
    if (window.EnglishApp) {
      EnglishApp.open();
    } else {
      openModal("modalEnglish");
    }
  };
  const btnQuickStudy = document.getElementById("btnQuickStudy");
  if (btnQuickStudy) {
    btnQuickStudy.addEventListener("click", () => {
      if (lastStudyLang() === "en") handleOpenEnglish();
      else handleOpenChinese();
    });
  }

  // Cross-language modal switchers
  const btnChineseToEnglish = document.getElementById("btnChineseToEnglish");
  if (btnChineseToEnglish) {
    btnChineseToEnglish.addEventListener("click", () => {
      AudioManager.playClick();
      closeModal("modalChinese");
      handleOpenEnglish();
    });
  }

  const btnEnglishToChinese = document.getElementById("btnEnglishToChinese");
  if (btnEnglishToChinese) {
    btnEnglishToChinese.addEventListener("click", () => {
      AudioManager.playClick();
      closeModal("modalEnglish");
      handleOpenChinese();
    });
  }

  // Close buttons & backdrop click
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });
  document.querySelectorAll(".modal-backdrop").forEach((bd) => {
    bd.addEventListener("click", (e) => {
      if (e.target === bd) {
        if (bd.id === "modalCouple" && performance.now() - couplePickerOpenedAt < 400) return;
        if (bd.id === "modalYear") return; // a stray tap beside the page must not shut the book
        closeModal(bd.id); // same cleanup as the ✕ button (stop games / speech)
      }
    });
  });

  // Mood Jars click
  document.querySelectorAll(".jar-btn").forEach((btn) => {
    btn.addEventListener("click", () => drawNoteFromJar(btn.dataset.jar));
  });
  document.getElementById("btnNextNote").addEventListener("click", () => {
    if (currentJarKey) drawNoteFromJar(currentJarKey);
  });

  // Back in Letter Reader
  document.getElementById("btnBackLetters").addEventListener("click", () => {
    AudioManager.playClick();
    renderLetters();
  });

  // Backup & Restore helpers (UTF-8 safe Base64)
  // Never export arbitrary origin storage or photos. A v1 code restores only the main save.
  const studyKeys = [
    "hu_keo_study_lang", "hu_keo_sun_starred_words", "hu_keo_sun_hsk_level",
    "hu_keo_sun_hsk_srs", "hu_keo_sun_hsk_streak", "hu_keo_sun_hsk_quiz_mode",
    ...["starred", "srs", "level", "daily_offset", "daily_done_date", "quiz_mode"]
      .map(key => `hu_keo_cua_sun_english_${key}_v1`)
  ];
  function studySnapshot() {
    return Object.fromEntries(studyKeys.map(key => [key, localStorage.getItem(key)]));
  }

  function encodeSaveCode() {
    const json = JSON.stringify({ version: 2, progress: state, study: studySnapshot() });
    return btoa(unescape(encodeURIComponent(json)));
  }

  function decodeSaveCode(code) {
    const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
    if ("version" in data && data.version !== 2 && data.version !== 1) throw new Error("version");
    const parsed = data.version === 2 ? data.progress : data;
    if (!Number.isFinite(parsed?.candy) || parsed.candy < 0) throw new Error("invalid");
    for (const [key, value] of Object.entries(DEFAULT_STATE)) {
      if (typeof value === "number" && key in parsed && (!Number.isFinite(parsed[key]) || parsed[key] < 0)) throw new Error(key);
    }
    const study = data.version === 2 ? data.study : null;
    if (data.version === 2) {
      for (const key of studyKeys) {
        const value = study[key];
        if (value === null) continue;
        if (typeof value !== "string" || /[<>]/.test(value)) throw new Error(key);
        if (/starred|srs|streak/.test(key)) {
          const obj = JSON.parse(value);
          if (!obj || typeof obj !== "object" || Array.isArray(obj) !== key.includes("starred") ||
              /[<>]/.test(JSON.stringify(obj))) throw new Error(key);
        }
      }
    }
    return { progress: normalizeState(parsed), study };
  }

  function restoreProgress({ progress, study }) {
    if (!study) return saveState(progress);
    if (localStorage.getItem(SAVE_KEY) !== savedSnapshot) {
      return warnSave("Tab khác đã lưu tiến trình mới. Tải lại trang trước khi khôi phục nhé.");
    }
    const previous = studySnapshot();
    const changed = studyKeys.filter(k => study[k] !== previous[k]);
    const write = (key, value) => value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
    const written = [];
    try {
      for (const key of changed) {
        write(key, study[key]);
        written.push(key);
      }
      if (saveState(progress)) return true;
    } catch {
      warnSave("Không đủ chỗ lưu sổ học. Hãy giải phóng bộ nhớ và thử lại.");
    }
    for (const key of written.reverse()) write(key, previous[key]);
    return false;
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || "";
    return /Zalo|FBAN|FBAV|Messenger|Instagram|Line|; wv\)/i.test(ua);
  }

  document.getElementById("btnCopySave").addEventListener("click", async () => {
    AudioManager.playClick();
    let code;
    try {
      code = encodeSaveCode();
    } catch {
      showToast("Chưa đọc được dữ liệu để sao lưu.");
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      state.lastBackupAt = Date.now();
      saveState();
      showToast("📋 Đã sao chép mã lưu tiến trình!");
    } catch {
      document.getElementById("restoreCodeInput").value = code;
      showToast("Đã hiện mã lưu ở ô bên dưới để bạn copy nhé!");
    }
  });

  document.getElementById("btnRestoreSave").addEventListener("click", () => {
    AudioManager.playClick();
    const input = document.getElementById("restoreCodeInput");
    const rawCode = input.value.trim();
    if (!rawCode) {
      showToast("Hãy dán mã lưu vào ô trước nha!");
      return;
    }
    try {
      const restored = decodeSaveCode(rawCode);
      if (!restoreProgress(restored)) return;
      state = restored.progress;
      stopAllGames(true);
      syncDailyReset();
      seenUnreadLetterIds.clear();
      letterNoticeDismissed = false;
      updateGreetingBanner();
      renderHUD();
      input.value = "";
      closeModal("modalSettings");
      showToast("✨ Đã khôi phục tiến trình thành công!");
      if (restored.study) location.reload(); // reinitialise cached language, levels and quiz modes
    } catch {
      showToast("Mã lưu không hợp lệ, kiểm tra lại giúp mình nha!");
    }
  });

  // Reset Save
  document.getElementById("btnResetSave").addEventListener("click", () => {
    if (confirm("Bạn có chắc muốn xóa dữ liệu lưu để chơi lại từ đầu không?")) {
      const clean = freshDefaults();
      if (!saveState(clean)) return;
      state = clean;
      stopAllGames(true);
      syncDailyReset();
      seenUnreadLetterIds.clear();
      letterNoticeDismissed = false;
      renderHUD();
      updateGreetingBanner();
      closeModal("modalSettings");
      showToast("Đã đặt lại từ đầu!");
    }
  });

  // Ensure save flushes & mic releases cleanly when leaving, switching apps, or locking iPhone!
  function handleAppExitOrHide() {
    saveState();
    const modal = document.getElementById("modalMiniGame");
    const stage = document.getElementById("arcadeStage");
    const gameWasRunning =
      MiniGame.isRunning() ||
      CrossingGame.isRunning() ||
      FlappyGame.isRunning() ||
      NonLaGame.isRunning() ||
      Boolean(window.MemoryGame && MemoryGame.isRunning()) ||
      HideGame.isRunning() ||
      Boolean(window.BanhMiGame && BanhMiGame.isRunning());
    stopAllGames();
    // Catch/Crossing/Flappy get stopped and Memory/Non La suspended; without an overlay the player returns to a frozen
    // canvas with no button. openArcadeGame() shows the paused-resume overlay or a fresh-start overlay as appropriate.
    if (gameWasRunning && modal && !modal.classList.contains("hidden") && stage && !stage.classList.contains("hidden")) {
      openArcadeGame(activeGameKey);
    }
  }

  window.addEventListener("pagehide", handleAppExitOrHide);
  window.addEventListener("beforeunload", handleAppExitOrHide);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      handleAppExitOrHide();
    } else if (document.visibilityState === "visible") {
      // Auto-refresh location & weather seamlessly when returning to the app
      if (window.WeatherEngine) {
        WeatherEngine.tryAutoLocate();
      }
    }
  });

  // Show WebView tip if opened inside QR scanner / Zalo / Messenger in-app browser
  if (isInAppBrowser()) {
    document.getElementById("webviewTip").classList.remove("hidden");
  }
  document.getElementById("btnDismissTip").addEventListener("click", () => {
    document.getElementById("webviewTip").classList.add("hidden");
  });

  // Weather & Location Caring Engine Integration
  const btnPlace = document.getElementById("btnUpdateLocation"); // shows where the weather is from; a tap looks again

  function updateWeatherUI(w) {
    if (!w) return;
    document.getElementById("weatherIcon").textContent = w.icon || "🌤️";
    document.getElementById("weatherTemp").textContent = `${w.temp}°C`;
    document.getElementById("weatherDesc").textContent = `${w.weatherText}, ${w.tempMin}–${w.tempMax}°C`;
    document.getElementById("weatherCareText").textContent = w.caringMessage || "";
    btnPlace.textContent = `📍 ${w.city}${w.isAway ? ` · cách HP ${w.distFromHp} km` : ""}`;
    btnPlace.classList.toggle("away", Boolean(w.isAway));
    btnPlace.setAttribute("aria-label", `Thời tiết ở ${w.city}. Bấm để cập nhật theo chỗ em đang đứng`);
  }

  if (window.WeatherEngine) {
    WeatherEngine.onWeatherChange(updateWeatherUI);
    updateWeatherUI(WeatherEngine.getWeather());
    btnPlace.addEventListener("click", () => {
      AudioManager.playClick();
      const before = btnPlace.textContent;
      btnPlace.textContent = "⏳ Đang dò...";
      btnPlace.disabled = true;
      WeatherEngine.requestLocation(
        (w) => {
          btnPlace.disabled = false;
          updateWeatherUI(w);
          showToast(`✨ Đã cập nhật thời tiết tại ${w.city} (${w.temp}°C)!`);
        },
        () => {
          btnPlace.disabled = false;
          btnPlace.textContent = before;
          updateWeatherUI(WeatherEngine.getWeather());
          showToast("Không lấy được GPS, đang dùng thời tiết Hải Phòng nha!");
        }
      );
    });
  }

  // Save-data protection. Everything lives in localStorage; Safari (not added to Home Screen) may wipe it after ~7 days
  // without a visit, and any browser may evict it under storage pressure.
  function isInstalledApp() {
    return Boolean(window.navigator.standalone) ||
      Boolean(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  }

  async function requestPersistentStorage() {
    try {
      // Chrome/Edge/Safari decide silently; Firefox shows a permission prompt, so it is skipped there.
      if (!navigator.storage || !navigator.storage.persist || /Firefox\//.test(navigator.userAgent)) return;
      if (await navigator.storage.persisted()) return;
      await navigator.storage.persist();
    } catch {
      // not supported: the backup reminder below still helps
    }
  }

  // At most once a day, only for players with real progress, only outside the installed app,
  // and only if no backup code was copied in the last 7 days.
  function maybeRemindBackup(delayMs = 4200) {
    if (isInstalledApp()) return;
    const hasProgress = state.level >= 2 || (state.ownedDecor || []).length > 0;
    if (!hasProgress) return;
    const today = new Date().toDateString();
    if (state.lastBackupReminder === today) return;
    if (Date.now() - (state.lastBackupAt || 0) < 7 * 24 * 60 * 60 * 1000) return;
    state.lastBackupReminder = today;
    saveState();
    setTimeout(() => {
      showToast("💾 Nhớ vào ⚙️ → Sao chép mã lưu (hoặc thêm game vào màn hình chính) để giữ tiến trình nha!");
    }, delayMs);
  }

  // Boot
  let lastObservedDateStamp = "";
  let lastObservedHour = -1;

  function syncClockAndEvents() {
    const now = new Date();
    const dateStamp = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    const hour = now.getHours();

    if (dateStamp !== lastObservedDateStamp || hour !== lastObservedHour) {
      const dateChanged = dateStamp !== lastObservedDateStamp;
      lastObservedDateStamp = dateStamp;
      lastObservedHour = hour;

      syncDailyReset();
      syncMusicThemeForToday();
      updateGreetingBanner();
      renderHUD();
      if (dateChanged) {
        Journey.calendar(state);
        saveState();
        if (!document.getElementById("modalToday").classList.contains("hidden")) renderToday();
        const game = ARCADE_META[activeGameKey].mod();
        if (game?.isRunning()) renderRunCandy(game.getCandies ? game.getCandies() : game.getHud().candies);
        checkSpecialDayEvent();
        checkMeetDay();
        setTimeout(() => checkMilestone(), 1600);
        if (pendingWelcomeDays) setTimeout(() => greetWelcomeBack(), 1200);
        setTimeout(() => whenPhotosRead(offerYearBook), 2600);
      }
      if (window.WeatherEngine) {
        WeatherEngine.tryAutoLocate();
      }
    }
  }

  syncClockAndEvents();
  requestPersistentStorage();
  maybeRemindBackup();
  if (window.WeatherEngine) {
    WeatherEngine.init();
  }
  if (window.ChineseApp) {
    ChineseApp.init();
  }
  if (window.EnglishApp) {
    EnglishApp.init();
  }
  if (window.PhotoWall) {
    PhotoWall.init();
  }
  YearBook.init();
  const dayCounter = document.getElementById("daysTogetherText"); // a button only while the book can be reopened (renderHUD)
  const reopenYearBook = () => { if (dayCounter.getAttribute("role") === "button") openYearBook(); };
  dayCounter.addEventListener("click", reopenYearBook);
  dayCounter.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    reopenYearBook();
  });
  window.addEventListener("hashchange", previewYearBookFromAddress);
  previewYearBookFromAddress();
  // Auto-switch decorations, banner & music right when crossing 00:00 into/out of special dates!
  setInterval(syncClockAndEvents, 5000);

  // Register offline-capable Service Worker for iPhone/Android Home Screen app experience
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
});
