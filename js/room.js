window.RoomScene = (() => {
  let canvas = null;
  let ctx = null;
  let frame = 0;
  let rafId = null;

  let getStateFn = null;
  let onInteractFn = null;

  // Bedtime (giờ đi ngủ) by the real clock: 22:00–06:00. From 19:00 the window is already night and Ngọc is only sleepy;
  // at 22:00 everyone goes to bed (Ngọc on the left pillow, Khánh beside her, Bông curled up at their feet or in her own
  // bed). Asleep, a tap makes them drowsy → grumpy → turn over (taps within 8 s add up); "Ôm anh" becomes a cuddle in bed.
  // In the morning they get up at the bedside and stretch (also when the app is opened before 9:00).
  const BEDTIME_HOUR = 22;
  const WAKE_HOUR = 6;
  const MORNING_STRETCH_UNTIL = 9;
  const BED = {
    ngocX: 22, // head centres on the pillows
    khanhX: 44,
    // where they stand by the bed before getting in / after getting up (26 px apart so their stretching arms don't
    // cross). Bông's bed (bong_bed) sits on the floor in front of the bed at x 20–49: then they stand to its right so
    // their feet are never on it.
    side: { ngoc: 26, khanh: 52 },
    sideByCatBed: { ngoc: 58, khanh: 84 },
    bongX: 35, // Bông walks here: the foot of the bed and her cat bed are both straight above
    feet: { x: 34, y: 142 }, // Bông curled up on their feet
    catBed: { x: 35, y: 158 } // ... or in her own bed (bong_bed decor)
  };
  const BED_FADE = 20; // steps to cross-fade from standing at the bedside to lying in bed
  const POKE_MEMORY = 480; // taps on a sleeper less than 8 s apart make them grumpier (level 1 → 2 → 3)
  const newPoke = () => ({ level: 0, show: 0, memory: 0 });

  // Character states
  const khanh = {
    x: 112,
    y: 158,
    targetX: 112,
    state: "idle",
    stateTimer: 0,
    mode: "free", // free | toBed | sleep | stretch
    modeTimer: 0,
    fade: 0,
    smile: 0,
    hurry: false,
    poke: newPoke(),
    walking: false, // moved this step (legs step)
    puff: 0, // steps left fanning himself after being hugged too many times in a row
    puffPending: false
  };

  const bong = {
    x: 146,
    y: 164,
    dir: -1,
    targetX: 146,
    state: "idle",
    stateTimer: 0,
    pauseTimer: 60,
    mode: "free", // free | toBed | sleep | toy | carried (picked up by a finger) | fall (dropped, falling to the floor)
    spot: "feet", // feet | catBed
    fade: 0,
    purr: 0,
    toy: "", // with mode "toy": tree (naps on the cat tree) | fish (paws at the goldfish bowl) | mirror | lap | bed (dropped on the bed: naps)
    phase: "",
    timer: 0,
    blink: 0, // steps left in a slow blink (a finger held on her)
    vy: 0, // falling speed after a drop
    landToy: "", // what she does once she lands (fish = watch the goldfish)
    leg: 0, // the zoomies: which stretch of the run she is on
    bellyCool: 0, // steps before she may roll onto her back again
    runX: 0, // the belly trap: where she dashes off to; the laser: where she lands
    fromX: 0 // the laser: where she took off
  };

  // Bông's body (a hidden one): a tap on her head → eyes shut, ears flat, purring; under her chin → she lifts it and rubs
  // side to side; on her tail → it puffs up and lashes, then she walks off. Now and then she rolls onto her back, paws in
  // the air, and a hand on her belly is a trap: she clasps it, kicks, then dashes away (what real cats do: a belly shown is
  // trust, not an invitation). Every part is still the same "bong" tap, so petting pays exactly as before.
  const BONG_REACT = ["happy", "headPet", "chin", "annoyed"]; // she stays put while one of these plays
  const BELLY = { roll: 420, trap: 80, cool: 3600, chance: 0.12, run: 1.6 }; // 7 s on her back, 1.3 s trap, ≥ 60 s apart

  // The laser dot (a hidden one): a finger held still for 0.5 s on the empty floor, then dragged → a red dot runs under it.
  // Bông trots after it, crouches with her bottom wiggling, pounces, and pins it with both paws; let go of the screen and
  // the dot is gone: she looks round for it, puzzled. A quick tap on the floor still sends Khánh there; a finger that
  // moves before the half second lets the page scroll as usual. Pays nothing.
  const LASER = { crouch: 40, pounce: 24, pin: 40, search: 150, near: 16, trot: 1.1 };
  const laser = { on: false, x: 0, y: 0, pounced: false };
  const BONG_LOW = ["belly", "trap", "crouch", "pounce", "pin"]; // lying down / chasing: no festive hat on top

  // Left alone (a hidden one): nobody has touched the app for 2 minutes with the room in view → Bông walks right up to the
  // front, stands up and pats the screen with her front paws, leaving faint paw prints on the "glass", then wanders back;
  // the prints fade. Any touch on the page starts the 2 minutes again. Pays nothing.
  const PAW = { idle: 7200, pat: 200, fade: 420, front: 194, down: 0.6 };
  const paw = { idle: 0, prints: [] };

  // Gestures on Bông (pointer events; a plain tap still goes through "click"): hold a finger on her for 0.5 s → she
  // slow-blinks back (a cat's "I love you"); drag her → she is picked up (legs dangling) and goes where she is dropped:
  // on the bed she naps, under the goldfish bowl she watches the fish, on the cat tree she naps on top, anywhere else she
  // falls to the floor and lands on her feet. Pays nothing. Hold / fall timing in fixed steps.
  // A finger held 0.5 s on Khánh (awake) opens the couple-gesture list instead (app.js "couplePicker").
  const HOLD_STEPS = 30;
  const BLINK_STEPS = 120;
  const DRAG_START = 6; // canvas px the finger must move before she is picked up
  const drag = { active: false, id: null, sx: 0, sy: 0, held: 0, fired: false, carrying: false, target: "" };
  let suppressClickUntil = 0; // the click that follows a hold / drag is not a tap

  // Ngọc: wanders the room; "Ôm anh" sends her to Khánh for a hug (mode: wander | toKhanh | hug)
  const ngoc = {
    x: 92,
    y: 161,
    dir: 1,
    targetX: 92,
    state: "idle",
    stateTimer: 0,
    pauseTimer: 150,
    mode: "wander", // wander | toKhanh | hug | toBong | pet | toWindow | watch | dance | toShelf | read | toBed | sleep | stretch
    hugTimer: 0,
    modeTimer: 0,
    fade: 0,
    smile: 0,
    hurry: false,
    poke: newPoke(),
    taps: 0, // quick taps while awake: the 3rd within 2.5 s makes her shy
    tapMemory: 0,
    wait: 0, // steps left holding up a finger ("đợi em đọc nốt trang") after a tap while she reads
    interrupted: false // tapped during this reading: she finishes the page, then turns to him
  };

  // "Not now" moods (nothing pays): hugs less than 20 s apart add up; from the 4th in a row Khánh is smothered — he still
  // hugs her, then fans himself for a moment ("ngộp anh rồi"). A tap while Ngọc reads gets a raised finger: she finishes
  // the page (~5.5 s), then closes the book and asks what he wanted.
  const HUG_STREAK_MEMORY = 1200; // steps (20 s)
  const SMOTHER_AT = 4;
  const PUFF_STEPS = 150;
  const READ_FINISH = 330;
  const hugStreak = { count: 0, memory: 0 };

  // Welcome back (app.js greetWelcomeBack, 2+ days away): Ngọc runs over and hugs Khánh, Bông hops over too; from 7 days
  // away the hug lasts ~5.5 s and happy tears fall. At bedtime it is a cuddle in bed. Pays nothing.
  const welcome = { active: false, long: false };

  // Cuddle in bed ("Ôm anh" while both are asleep): Khánh scoots over (t 0 → 1) and lays his arm across her
  const bedHug = { timer: 0, t: 0, pending: false };

  // ---------- Daytime activities (none of them pays anything) ----------
  // One shared activity at a time; whoever takes part has mode "scene" and the scene moves them:
  //   stroll  = hand in hand to one end of the room, the other, and back (07:00–21:00)
  //   tea     = Khánh pours tea at the tea table, then they drink it (on the bean bag if there is one) (14:00–17:00)
  //   beanbag = they sit squeezed together on the bean bag, her head on his shoulder; Bông may hop onto her lap
  //   photo   = Khánh takes Ngọc's picture by the photo string: she poses with a V sign, the camera flashes (07:00–19:00)
  //   mirror  = someone who just changed clothes in the shop shows off in the mirror (started by showOutfit)
  let teaseWait = 30 * 60; // visible room time, then wait for both to be free and apart
  const SCENE_COOLDOWN = 3600; // steps (60 s) between two activities
  const SPOT = {
    seatK: 163, seatN: 176, // floor spots in front of the bean bag; seated they become drawBeanBagCouple
    pourX: 181, // Khánh at the left end of the tea table (feet clear of its leg at x 189): the stream lands in the first cup
    drinkN: 160,
    photoN: 176, photoK: 128,
    mirror: 212, // just left of the floor mirror (x 224–236); 181 when the tea table stands in front of it
    tree: 74, perch: { x: 76, y: 125 }, // Bông's cat tree (cat_tree): top perch
    fish: 135, // under the goldfish bowl on the window sill
    clock: { x0: 60, x1: 78, y0: 57, y1: 76 }, // wall_clock tap area
    bowl: { x0: 126, x1: 144, y0: 76, y1: 92 } // fish_bowl tap area
  };
  const scene = { kind: "", phase: "", timer: 0, who: "", goal: 0, lap: false, flash: 0, cooldown: 900, side: 1, home: 0, reason: "", n: 0, t: "", meal: "" };

  // ---------- Reactions to what Ngọc just did in the app (app.js RoomScene.react; nothing pays) ----------
  //   study  = she finished a study round → Khánh high-fives her (the "five" gesture with its own line)
  //   banhmi = a good run at Quán Bánh Mì → he brings two bánh mì and they eat together
  //   answer = she answered "Câu hỏi hôm nay" → he reads it on his phone and smiles
  // Queued while a modal still covers the room (she is in the notebook / the arcade / the jar), played once it is closed
  // and they are free; dropped at bedtime. One of each kind at most.
  const REACTS = ["study", "banhmi", "answer", "memory", "hide"];
  const pendingReacts = [];
  const BANHMI_EAT = 360;
  const PHONE_READ = 150;
  const PHONE_END = 240;

  // ---------- Daily routines (none of them pays anything) ----------
  //   water  = in the morning (06:00–11:00) Ngọc waters the shared plant, once a day: she walks down to the front-left
  //            corner with a watering can (WATER), pours ~4 s, then walks back up to her floor line (NGOC_Y)
  //   laptop = in the afternoon (13:00–17:00) Khánh sits cross-legged on the rug with his laptop, once a day (an activity,
  //            scene "laptop", so the cooldown and the interruptions apply); after ~6 s Ngọc brings him a mug of tea
  //            (poured at the tea table first when it is placed), he looks up and smiles, then sips while he works
  //   zoom   = in the evening (19:00–22:00) Bông gets the zoomies once: she races to one end of the room and back a few
  //            times, kicking up dust, then flops
  //   box    = in the evening a cardboard box lies on the floor (BOX); now and then (or on a tap) Bông hops in and peeks out
  const NGOC_Y = 161; // Ngọc's floor line (she only leaves it to water the plant)
  const WATER = { x: 30, y: 174, pour: 240, back: 70 };
  const LAPTOP = { min: 96, max: 136, type: 360, wait: 420, give: 60, work: 480, sip: 240 };
  const BOX = { x: 148, by: 167, hit: { x0: 137, x1: 159, y0: 150, y1: 169 } };
  const ZOOM_LEGS = [182, 62, 176, 118];
  const routine = { waterDay: "", laptopDay: "", zoomDay: "", lunchDay: "", dinnerDay: "" };
  // ---------- Meals (owner 2026-12-07: "thêm cả khung giờ ăn trưa và ăn tối"; nothing pays) ----------
  //   lunch 11:00–13:00 and dinner 18:00–20:00, once each a day (kept in memory like the routines: a reload can bring one
  //   back). A tray (mâm cơm) appears on the rug, they sit down cross-legged behind it side by side and eat with rice
  //   bowls and chopsticks; Khánh picks a morsel for her bowl (gắp cho em), and if Bông came to beg at his side she gets a
  //   bit too. An activity (scene "meal"), so "Ôm anh", bedtime and the shared cooldown apply like the others. Steps:
  //   sit 0.5 s, eat 5.5 s, he feeds her 1.5 s, eat 3 s, Bông's bit 1.5 s, done 1 s.
  const MEAL = { mid: 112, k: 102, n: 122, bong: 82, trayBy: 170, sit: 30, eat: 330, feed: 90, more: 180, share: 90, done: 60 };
  const MEAL_HOURS = { lunch: [11, 13], dinner: [18, 20] };
  const todayKey = () => new Date().toDateString();
  const boxOut = () => new Date().getHours() >= 19 && !isBedtime();

  // ---------- Couple gestures (cử chỉ thân mật): picked from the list that opens when a finger is held on Khánh ----------
  // Each unlocks at an intimacy level (GAME_DATA.coupleActions; app.js checks the level). Nothing pays. They run as
  // activities (mode "scene"), so "Ôm anh", thunder, 22:00 and the rest end them like any other. Ngọc comes over to his
  // side (scene.side +1 = she stands on his right), then:
  //   five = đập tay (a clap, sparkles) · pat = xoa đầu (his hand on her head, she shuts her eyes) · kiss = thơm má (on
  //   tiptoe, a heart, he goes red, she hides her face) · slowdance = nhảy chậm (the hug sprite swaying, notes) ·
  //   backhug = ôm từ phía sau (he hugs her from behind) · piggy = cõng (he carries her to one end of the room and back)
  // gap = how far from Khánh she stands, act = steps the gesture lasts (piggy goes by distance instead).
  const COUPLE = {
    five: { gap: 22, act: 110 },
    bubbles: { gap: 36, act: 480 },
    pat: { gap: 16, act: 200 },
    plane: { gap: 38, act: 310 },
    kiss: { gap: 12, act: 160 },
    flower: { gap: 22, act: 305 },
    slowdance: { gap: 11, act: 480 },
    earbuds: { gap: 24, act: 420 },
    backhug: { gap: 7, act: 330 },
    piggy: { gap: 12, act: 0 }
  };
  const FIVE_CLAP = 24; // steps into "act" when their hands meet
  const KISS_AT = 20; // ... when her lips reach his cheek
  const COUPLE_SPOT = { min: 92, max: 156 }; // the middle of the pair stays on the open floor
  // ---------- Ngọc sợ ma (hidden; nothing pays) ----------
  //   escort = in the evening (19:00–22:00), once a night, Ngọc has to go out (to the bathroom, the kitchen…) and is
  //            scared of ghosts: she comes and tugs Khánh's arm, he switches on a torch and walks her to the door (off the
  //            room's right edge) with her clinging to him, then stands guard there with the light on while she is out.
  //            She calls "anh còn đó không?", he answers; a tap on him while he waits = he sings out loud so she knows he
  //            is still there. She runs back in and hugs him.
  //   night  = after 23:00 (until 05:00), once a night, when both have slept a minute in view: Ngọc wakes up needing the
  //            bathroom and is too scared to go alone. Her eyes snap open, she shakes Khánh awake; he gets up half asleep,
  //            takes the torch (aimed at the floor ahead) and walks her to the door with her clinging to his arm. Waiting
  //            there he nods off standing up; her call from outside makes him jump, and he answers. She runs back, holds on
  //            behind him all the way to the bed, and once they are back in bed he cuddles her. While they are up the room
  //            goes darker (the big light stays off), so only the torch lights the way.
  //   bedcheck = at 22:00, on most nights (60 %, rolled once a night while the room is in view): on the way to bed Ngọc
  //            stops behind Khánh and won't get in until he has checked; he shines the torch under the bed (sweeping it
  //            about), then at the window, says it's all clear, and they get in.
  //   fright = at night, three quick taps on the window glass (less than 2.5 s apart; once a night): something white
  //            flutters past and catches on the flame-tree branch. Awake (19:00–22:00) Ngọc jumps and screams, runs to
  //            Khánh and holds on; he shines the torch at it: a plastic bag. He laughs, she covers her cheeks. Asleep
  //            (22:00–06:00) she pulls the blanket up to her eyes, and he pulls her in for a cuddle without waking.
  // Only starts while the room is in view (a hidden moment nobody saw would be wasted). Runs as an activity (scene
  // "escort" / "night" / "bedcheck" / "fright"), so "Ôm anh", thunder and 22:00 end the evening one like any other; the night trip
  // and the bed check are the only activities bedtime does not end (they end in bed), and anything that ends them early
  // sends them to bed the plain way.
  const DOOR_X = 258; // she walks out past the right edge of the room
  const GUARD_X = 204; // Khánh stands guard here: his feet between the tea table's legs, clear of every decor
  const CLING_GAP = 12; // she holds on to his arm, 12 px to his left
  const ESCORT = { ask: 80, call: 70, answer: 160, wait: 300, thanks: 110, hum: 180 };
  // night trip (steps): she wakes at 30, he stirs at 70, they get up at 150; at the door he dozes until her call at 170,
  // answers at 230 and she is back at 330. Rolls: once both have slept 1 min in view, every 10 s a 15 % chance.
  const NIGHT = { open: 30, nudge: 70, wake: 150, torch: 20, call: 170, answer: 230, wait: 330, calm: 3600, roll: 600, chance: 0.15 };
  const CHECK = { under: 170, window: 140, clear: 90, chance: 0.6 }; // bed check (steps)
  const BEDTIME_SCENES = ["night", "bedcheck", "fright"]; // activities that run at bedtime (they end in bed)
  const GHOST_SCENES = ["escort", "night", "bedcheck", "fright"]; // "Ngọc sợ ma": a tap never cuts one of these short

  // ---- Hidden secrets (2026-12-07; nothing pays, app.js only writes Sổ khoảnh khắc moments and says the lines) ----
  // Milestones (SpecialDays.milestone): on every 100th day together a ribbon over the window ("300 NGÀY") and three heart
  // balloons tied to the bed post; a tap on either → the two of them take a selfie. On the 11th of the month the ribbon
  // says "10 THÁNG"; a tap → Khánh brings her a cupcake with a candle, she makes a wish and blows it out.
  const MS_BANNER = { x0: 86, x1: 154, y0: 3, y1: 19 };
  const MS_BALLOONS = { x0: 2, x1: 28, y0: 56, y1: 100 };
  const SELFIE = { k: 108, n: 126, flashes: [70, 140, 210], end: 270 };
  const CANDLE = { gap: 30, wish: 150, blowAt: 24, blowEnd: 50, cheer: 150 };
  let candleLit = false;
  // 11:11 and 22:22: during that minute a tap on the wall clock or the window glass is a wish. Awake, the two of them stand
  // side by side, eyes shut and hands together, while golden sparkles drift down; asleep (22:22) gold sparkles rise over
  // the bed and both smile in their sleep. Once per slot a day (kept in memory: a reload only lets her wish again).
  const WISH = { k: 106, n: 124, hold: 240, after: 100, bedFx: 240 };
  // The four-corner code (a hidden one): tap the room's corners in turn — top left, top right, bottom right, bottom left —
  // all within 4 s → a secret dance party: the fairy lights change colour, coloured spots sweep the room, the record player
  // plays by itself and all three of them dance. The hint is in Sổ khoảnh khắc. Pays nothing.
  const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]]; // [right, bottom] in tap order
  const CORNER = { size: 22, within: 240 };
  const PARTY = { k: 106, n: 132, bong: 119, dance: 480, after: 90 };
  const corner = { step: 0, start: 0 };
  const wish = { done: "", bedFx: 0 };
  // Chú Cuội: on a full-moon night (the moon in the window ≥ 95 % lit, not raining) three quick taps on the moon bring it
  // close: it grows in the top-right pane and the banyan tree with Chú Cuội under it shows on its face for ~5.5 s, then
  // it drifts back (no growing under reduced motion: it is simply big for that time).
  const CUOI = { x: 143, y: 37, near: 8, cx: 139, cy: 40, r: 13, grow: 30, hold: 330 };
  const cuoi = { taps: 0, memory: 0, timer: 0 }; // timer counts up from 1 while it shows

  function getMilestone() {
    return window.SpecialDays && window.SpecialDays.milestone ? window.SpecialDays.milestone() : null;
  }

  // 8/3 and 20/10 already hang their own ribbon over the window
  function msBannerShown() {
    const sd = getActiveSpecialDay();
    return sd !== "women83" && sd !== "women2010";
  }
  const ghost = { eveningDay: "", nightKey: "", checkKey: "", frightKey: "", hum: 0, startle: 0, dark: 0, calm: 0 };
  // the "ghost" at the window: a white plastic bag (phase fly → caught on the branch → away); fright scene steps
  const FRIGHT = { fly: 90, jump: 30, startle: 25, reveal: 50, light: 220, pout: 20, end: 130, hide: 50, cuddle: 170 };
  const WIN_GLASS = { x0: 84, x1: 156, y0: 26, y1: 76 }; // the panes above the sill (the fish bowl and plants stay tappable)
  const BAG_CAUGHT = { x: 106, y: 36 };
  const bag = { phase: "", timer: 0, x: 0, y: 0 };
  const winTaps = { count: 0, memory: 0 };
  const pendingOutfits = []; // who changed clothes: goes to the mirror once no modal covers the room
  // Thunderstorm (weather codes 95/96/99): a clap every 12–27 s; Ngọc jumps and runs to Khánh for a hug
  const storm = { next: 300, flash: 0, lastSpeech: -1e9 };
  let fishScare = 0;

  // ---------- Rare sights at the window (nothing pays) ----------
  // star = a shooting star at night (tap the window while it flies, or just after: a wish); rainbow = in the day, after a
  // rain of 1+ min stops (Ngọc goes to look); sparrow = lands on the sill and hops about (Bông trots over to stare);
  // butterfly = flies in, flutters round the room, rests on the shared plant's pot and flies out. One at a time; a roll
  // 2–4 min after opening, then 3–6 min after each one (the rainbow comes from the weather instead).
  const SKY_LEN = { star: 150, rainbow: 2400, sparrow: 720 };
  const STAR_FLIGHT = 90; // the star crosses the window in 1.5 s; a tap up to 1 s later still counts as a wish
  const SKY_RETRY = 1800;
  const skyGap = (min, max) => min + Math.floor(Math.random() * (max - min));
  const sky = { kind: "", phase: "", timer: 0, x: 0, y: 0, tx: 0, ty: 0, leaving: false, wished: false, next: skyGap(7200, 14400), rainSteps: 0 };
  const reduceMotion = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  // Ambient falling hoa phượng petals outside window
  const petals = Array.from({ length: 8 }, (_, i) => ({
    x: 90 + (i * 9) % 60,
    y: 26 + (i * 11) % 55,
    speed: 0.16 + (i % 3) * 0.06,
    sway: i * 0.9
  }));

  // Floating particles (hearts, notes, food)
  const particles = [];

  function init(canvasEl, getState, onInteract) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    getStateFn = getState;
    onInteractFn = onInteract;

    canvas.addEventListener("click", handleCanvasClick);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);
    // while a finger is on Bông the page must not scroll, and a long press must not open the image menu
    canvas.addEventListener("touchmove", (e) => { if (drag.active && (drag.target !== "floor" || drag.fired) && e.cancelable) e.preventDefault(); }, { passive: false });
    canvas.addEventListener("contextmenu", (e) => { if (drag.active) e.preventDefault(); });
    // any touch or key anywhere on the page: she is not alone (Bông paws the screen only after 2 minutes of nothing)
    document.addEventListener("pointerdown", touchedApp, true);
    document.addEventListener("keydown", touchedApp, true);
    if (!rafId) {
      // Opened at night: already in bed. Opened early in the morning: just got up, stretching by the bed.
      settleForClock(true);
      // Coming back to the app at night: they are in bed by then (no slow walk across the room)
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") settleForClock(false);
      });
      loop();
    }
  }

  // Always the real clock (the old manual "Khung cảnh" picker was removed on purpose).
  function getActiveTimeOfDay() {
    const h = new Date().getHours();
    if (h >= 6 && h < 16) return "morning";
    if (h >= 16 && h < 19) return "sunset";
    return "night";
  }

  // Tonight's moon phase (0 new → 0.5 full) from the lunar calendar; a waxing half moon if lunar.js is missing.
  function moonPhaseNow() {
    return window.Amlich && window.Amlich.moonAge ? window.Amlich.moonAge(new Date()).phase : 0.3;
  }

  function isBedtime() {
    const h = new Date().getHours();
    return h >= BEDTIME_HOUR || h < WAKE_HOUR;
  }

  // ---------- Bedtime helpers ----------
  function pickBongSpot() {
    const state = getStateFn ? getStateFn() : {};
    const hasCatBed = (state.placedDecor || []).includes("bong_bed");
    return hasCatBed && Math.random() < 0.5 ? "catBed" : "feet";
  }

  function bongBedPos() {
    return bong.spot === "catBed" ? BED.catBed : BED.feet;
  }

  // Where they stand by the bed (stretching, getting in): past the cat bed when it is placed
  function bedside() {
    const state = getStateFn ? getStateFn() : {};
    return (state.placedDecor || []).includes("bong_bed") ? BED.sideByCatBed : BED.side;
  }

  // Khánh's head on the pillow; he scoots 8 px towards Ngọc for a cuddle
  function khanhBedX() {
    return BED.khanhX - Math.round(8 * bedHug.t);
  }

  function putNgocToBed(fade) {
    ngoc.y = NGOC_Y;
    ngoc.mode = "sleep";
    ngoc.state = "idle";
    ngoc.stateTimer = 0;
    ngoc.x = ngoc.targetX = bedside().ngoc;
    ngoc.dir = 1;
    ngoc.fade = fade;
    ngoc.hurry = false;
    ngoc.poke = newPoke();
  }

  function putKhanhToBed(fade) {
    khanh.mode = "sleep";
    khanh.state = "idle";
    khanh.stateTimer = 0;
    khanh.x = khanh.targetX = bedside().khanh;
    khanh.fade = fade;
    khanh.hurry = false;
    khanh.poke = newPoke();
  }

  function putBongToBed(fade) {
    bong.mode = "sleep";
    bong.state = "idle";
    bong.stateTimer = 0;
    bong.x = bong.targetX = BED.bongX;
    bong.fade = fade;
  }

  function startNgocStretch() {
    ngoc.y = NGOC_Y;
    ngoc.mode = "stretch";
    ngoc.state = "stretch";
    ngoc.stateTimer = 0;
    ngoc.x = ngoc.targetX = bedside().ngoc;
    ngoc.dir = 1;
    ngoc.modeTimer = 150;
    ngoc.fade = 0;
    if (onInteractFn) onInteractFn("moment", { id: "stretch" }); // app.js: Sổ khoảnh khắc (no line, pays nothing)
  }

  function startKhanhStretch() {
    khanh.mode = "stretch";
    khanh.state = "stretch";
    khanh.stateTimer = 0;
    khanh.x = khanh.targetX = bedside().khanh;
    khanh.modeTimer = 150;
    khanh.fade = 0;
  }

  function settleForClock(onLoad) {
    if (isBedtime()) {
      endScene(false);
      if (bong.mode === "toy") endBongToy(false);
      if (ngoc.mode !== "toKhanh" && ngoc.mode !== "hug") {
        if (ngoc.mode !== "sleep") putNgocToBed(0);
        if (khanh.mode !== "sleep") putKhanhToBed(0);
      }
      if (bong.mode !== "sleep") {
        bong.spot = pickBongSpot();
        putBongToBed(0);
      }
    } else if (onLoad && new Date().getHours() < MORNING_STRETCH_UNTIL) {
      startNgocStretch();
      startKhanhStretch();
    }
  }

  // A tap on a sleeper: drowsy (1) → grumpy (2) → turns over (3) when taps come less than 8 s apart. Returns the level.
  function pokeSleeper(p) {
    bedHug.timer = 0; // a poke ends a cuddle
    p.poke.level = p.poke.memory > 0 ? Math.min(3, p.poke.level + 1) : 1;
    p.poke.show = p.poke.level >= 3 ? 300 : 150;
    p.poke.memory = POKE_MEMORY;
    p.smile = 0;
    return p.poke.level;
  }

  function tickSleeper(p) {
    if (p.fade > 0) p.fade--;
    if (p.smile > 0) p.smile--;
    if (p.poke.show > 0) p.poke.show--;
    if (p.poke.memory > 0) {
      p.poke.memory--;
      if (p.poke.memory === 0) p.poke.level = 0;
    }
  }

  function sleeperFace(p) {
    if (scene.kind === "night" && scene.phase === "wake") {
      // Ngọc sợ ma at night: her eyes snap open in the dark; he stirs when she shakes him
      if (p === ngoc) return scene.timer < NIGHT.open ? "sleep" : "scared";
      if (p === khanh) return scene.timer < NIGHT.nudge ? "sleep" : "drowsy";
    }
    // the ghost at the window, asleep: she pulls the blanket up to her eyes until he cuddles her
    if (scene.kind === "fright" && scene.phase === "hide" && p === ngoc && scene.timer >= FRIGHT.hide) return "hide";
    if (p.poke.show > 0) return ["drowsy", "grumpy", "away"][p.poke.level - 1];
    if (bedHug.t > 0.5 || p.smile > 0) return "smile";
    return "sleep";
  }

  function startBedHug() {
    bedHug.pending = false;
    bedHug.timer = 300;
    ngoc.poke = newPoke(); // a cuddle calms them both down
    khanh.poke = newPoke();
  }

  function canvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) * canvas.width) / rect.width, y: ((e.clientY - rect.top) * canvas.height) / rect.height };
  }

  // Bông awake on the floor (not asleep, curled up, being carried or falling): she can be held or picked up
  function bongGrabbable() {
    return (bong.mode === "free" || (bong.mode === "toy" && !bongCurledUp())) && !isBedtime();
  }

  function onBongStanding(p) {
    return Math.abs(p.x - bong.x) <= 14 && p.y >= bong.y - 20 && p.y <= bong.y + 6;
  }

  // Khánh awake and up (not in bed, not getting in or out of it): a finger held on him opens the gesture list
  function khanhHoldable() {
    return !isBedtime() && (khanh.mode === "free" || khanh.mode === "scene");
  }

  function onKhanhStanding(p) {
    return Math.abs(p.x - khanh.x) <= 16 && p.y >= khanh.y - 36 && p.y <= khanh.y + 6;
  }

  function onNgocStanding(p) {
    return ngoc.mode !== "sleep" && Math.abs(p.x - ngoc.x) <= 12 && p.y >= ngoc.y - 32 && p.y <= ngoc.y + 4;
  }

  function handlePointerDown(e) {
    touchedApp();
    if (e.button > 0 || drag.active) return;
    const p = canvasPoint(e);
    let target = "";
    if (bongGrabbable() && onBongStanding(p)) target = "bong";
    // (a tap where Ngọc and Khánh overlap is hers, so a hold there is too, unless they are mid-gesture)
    else if (khanhHoldable() && onKhanhStanding(p) && (COUPLE[scene.kind] || !onNgocStanding(p))) target = "khanh";
    else if (canLaser() && onOpenFloor(p)) target = "floor";
    if (!target) return;
    Object.assign(drag, { active: true, id: e.pointerId, sx: p.x, sy: p.y, held: 0, fired: false, carrying: false, target });
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not every browser / test canvas has it */ }
  }

  function handlePointerMove(e) {
    if (!drag.active || e.pointerId !== drag.id) return;
    const p = canvasPoint(e);
    if (drag.target === "khanh" || drag.target === "floor") {
      // a hold, not a drag: a finger that moves away lets go (and the page may scroll again)
      if (!drag.fired && Math.hypot(p.x - drag.sx, p.y - drag.sy) >= DRAG_START) drag.active = false;
      if (drag.fired && drag.target === "floor") moveLaser(p);
      return;
    }
    if (!drag.carrying) {
      if (Math.hypot(p.x - drag.sx, p.y - drag.sy) < DRAG_START || !bongGrabbable()) return;
      pickUpBong();
    }
    // her shoulders under the finger (the dangling sprite's head is ~22 px above bong.y)
    bong.x = Math.max(10, Math.min(230, p.x));
    bong.y = Math.max(40, Math.min(188, p.y + 14));
  }

  function handlePointerUp(e) {
    if (!drag.active || e.pointerId !== drag.id) return;
    if (drag.carrying) dropBong();
    if (drag.target === "floor") laser.on = false; // the dot is gone: she looks round for it
    if (drag.carrying || drag.fired) suppressClickUntil = performance.now() + 500;
    drag.active = false;
    drag.carrying = false;
  }

  function pickUpBong() {
    drag.carrying = true;
    if (bong.mode === "toy") endBongToy(false);
    if (ngoc.mode === "toBong" || ngoc.mode === "pet") endNgocActivity(false);
    bong.mode = "carried";
    bong.state = "dangle";
    bong.stateTimer = 0;
    bong.blink = 0;
    if (onInteractFn) onInteractFn("bongGesture", { kind: "pickup" });
  }

  // Dropped: the bed (nap), the cat tree's top (nap), under the goldfish bowl (watch it) or anywhere else (fall + land)
  function dropBong() {
    const x = bong.x;
    const y = bong.y;
    let where = "floor";
    if (x <= 64 && y >= 100 && y <= 158) {
      where = "bed";
      bong.mode = "toy";
      bong.toy = "bed";
      bong.phase = "nap";
      bong.timer = 0;
      bong.x = BED.feet.x;
      bong.y = BED.feet.y;
      bong.state = "idle";
    } else if (placedHas("cat_tree") && Math.abs(x - SPOT.perch.x) <= 12 && y <= 140) {
      where = "tree";
      bong.mode = "toy";
      bong.toy = "tree";
      bong.phase = "nap";
      bong.timer = 0;
      bong.x = SPOT.perch.x;
      bong.y = SPOT.perch.y;
      bong.state = "idle";
    } else {
      if (placedHas("fish_bowl") && Math.abs(x - SPOT.fish) <= 18 && y <= 150) where = "fish";
      bong.mode = "fall";
      bong.landToy = where === "fish" ? "fish" : "";
      bong.x = Math.max(24, Math.min(214, x));
      bong.vy = 0;
    }
    if (onInteractFn) onInteractFn("bongGesture", { kind: "drop", where });
  }

  function updateBongFall() {
    bong.vy = Math.min(4, bong.vy + 0.25);
    bong.y += bong.vy;
    if (bong.y < 164) return;
    // lands on her feet
    bong.y = 164;
    bong.vy = 0;
    bong.mode = "free";
    bong.state = "happy";
    bong.stateTimer = 30;
    bong.pauseTimer = 90;
    bong.targetX = bong.x;
    if (bong.landToy === "fish") startBongToy("fish");
    bong.landToy = "";
  }

  function handleCanvasClick(e) {
    touchedApp();
    if (performance.now() < suppressClickUntil) {
      suppressClickUntil = 0;
      return;
    }
    {
      const p = canvasPoint(e);
      if (tapCorner(p.x, p.y)) return; // the four-corner code: a dance party
    }
    const { x: cx, y: cy } = canvasPoint(e);

    if (tapPlayProp(cx, cy)) return;

    // Rare sights first: a shooting star (tap the window in time: a wish), the sparrow, the butterfly
    if (sky.kind === "star" && !sky.wished && cx >= 82 && cx <= 158 && cy >= 24 && cy <= 86) {
      sky.wished = true;
      for (let i = 0; i < 5; i++) spawnSparkle(Math.max(86, Math.min(154, sky.x)) + (i - 2) * 4, Math.max(28, Math.min(80, sky.y)) + (i % 2) * 3, "#FFF8C9");
      if (onInteractFn) onInteractFn("sky", { kind: "wish", asleep: khanh.mode === "sleep" });
      return;
    }
    if (sky.kind === "sparrow" && !sky.leaving && Math.abs(cx - sky.x) <= 7 && Math.abs(cy - (sky.y - 2)) <= 6) {
      sky.leaving = true;
      if (onInteractFn) onInteractFn("sky", { kind: "sparrowShoo" });
      return;
    }
    if (sky.kind === "butterfly" && sky.phase !== "out" && Math.abs(cx - sky.x) <= 8 && Math.abs(cy - sky.y) <= 7) {
      sky.phase = "out";
      sky.tx = 120;
      sky.ty = 38;
      if (onInteractFn) onInteractFn("sky", { kind: "butterflyShoo" });
      return;
    }

    // Milestones: the ribbon over the window (and, on a 100th day, the balloons by the bed)
    const ms = getMilestone();
    const inRect = (b) => cx >= b.x0 && cx <= b.x1 && cy >= b.y0 && cy <= b.y1;
    if (ms && ((msBannerShown() && inRect(MS_BANNER)) || (ms.kind === "days" && inRect(MS_BALLOONS)))) {
      tapMilestone(ms);
      return;
    }

    // Check Bé Bông hitbox first (since smaller); asleep she is curled up at their feet or in her own bed, or napping on
    // the cat tree / on Ngọc's lap
    const bongCurl = bong.mode === "sleep" ? bongBedPos() : bongCurledUp() ? { x: bong.x, y: bong.y } : null;
    const onBong = bongCurl
      ? Math.abs(cx - bongCurl.x) <= 9 && cy >= bongCurl.y - 10 && cy <= bongCurl.y + 2
      : Math.abs(cx - bong.x) <= 14 && cy >= bong.y - 20 && cy <= bong.y + 6;
    if (onBong) {
      if (bong.mode === "toy" && bong.toy === "belly" && bong.phase !== "roll") return; // mid-trap / dashing off
      const part = bongCurl ? "" : bongPart(cx, cy);
      if (part && part !== "back") bongPartReact(part);
      else triggerBongHappy();
      const asleep = bong.mode === "sleep" || ((bong.toy === "tree" || bong.toy === "bed") && Boolean(bongCurl));
      if (onInteractFn) onInteractFn("bong", part && part !== "back" ? { asleep, part } : { asleep });
      return;
    }

    // A sleeper's head + body in the bed
    const inBed = (headX) => Math.abs(cx - headX) <= 8 && cy >= 115 && cy <= 142;

    // Three quick taps on the window glass at night: something white flutters past (Ngọc sợ ma). The first two taps
    // fall through (nothing else is on the glass).
    const onGlass = cx >= WIN_GLASS.x0 && cx <= WIN_GLASS.x1 && cy >= WIN_GLASS.y0 && cy <= WIN_GLASS.y1;
    if (onGlass && tapWish()) return; // 11:11 / 22:22: a wish
    if (onGlass && tapMoon(cx, cy)) return; // full moon: Chú Cuội
    if (onGlass && registerWindowTap()) return;

    // Up in the night / checking under the bed / the ghost at the window (Ngọc sợ ma): a tap on them changes nothing,
    // except on Khánh dozing at the door at night: he sings out loud
    if (scene.kind === "night" || scene.kind === "bedcheck" || scene.kind === "fright") {
      const onNgoc = ngoc.mode === "sleep" ? inBed(BED.ngocX) : Math.abs(cx - ngoc.x) <= 12 && cy >= ngoc.y - 32 && cy <= ngoc.y + 4;
      const onKhanh = khanh.mode === "sleep" ? inBed(khanhBedX()) : Math.abs(cx - khanh.x) <= 16 && cy >= khanh.y - 36 && cy <= khanh.y + 6;
      if (onKhanh && scene.kind === "night" && scene.phase === "wait") {
        ghost.hum = ESCORT.hum;
        ghostSay("hum");
        return;
      }
      if (onNgoc || onKhanh) return;
    }

    // Check Ngọc hitbox
    if (ngoc.mode === "sleep" ? inBed(BED.ngocX) : Math.abs(cx - ngoc.x) <= 12 && cy >= ngoc.y - 32 && cy <= ngoc.y + 4) {
      if (ngoc.mode === "sleep") {
        const level = pokeSleeper(ngoc);
        if (onInteractFn) onInteractFn("ngoc", { asleep: true, level });
      } else if (ngoc.mode === "read") {
        // reading: she holds up a finger and finishes the page first (a second tap doesn't make the page any longer)
        const again = ngoc.interrupted;
        ngoc.wait = 100;
        if (!again) ngoc.modeTimer = READ_FINISH;
        ngoc.interrupted = true;
        if (onInteractFn) onInteractFn("ngoc", { reading: true, again });
      } else if (ngoc.mode === "wander" && registerNgocTap()) {
        // the third quick tap: she covers her cheeks, all shy
        ngoc.state = "shy";
        ngoc.stateTimer = 150;
        ngoc.targetX = ngoc.x;
        for (let i = 0; i < 3; i++) setTimeout(() => spawnHeart(ngoc.x, ngoc.y - 34, "#F49CB8"), i * 120);
        if (onInteractFn) onInteractFn("ngoc", { shy: true });
      } else {
        triggerNgocHappy();
        if (onInteractFn) onInteractFn("ngoc");
      }
      return;
    }

    // Check Khánh Mini hitbox
    if (khanh.mode === "sleep" ? inBed(khanhBedX()) : Math.abs(cx - khanh.x) <= 16 && cy >= khanh.y - 36 && cy <= khanh.y + 6) {
      if (khanh.mode === "sleep") {
        const level = pokeSleeper(khanh);
        if (onInteractFn) onInteractFn("khanh", { asleep: true, level });
      } else if (scene.kind === "escort" && scene.phase === "wait") {
        // standing guard at the door: he sings out loud so she knows he is still there (no chat, nothing pays)
        ghost.hum = ESCORT.hum;
        ghostSay("hum");
      } else {
        triggerKhanhHappy();
        if (onInteractFn) onInteractFn("khanh");
      }
      return;
    }

    // Photo string on the right wall
    if (cx >= 158 && cx <= 208 && cy >= 15 && cy <= 38) {
      if (onInteractFn) onInteractFn("photos");
      return;
    }

    // Shared plant in the front-left corner
    if (cx <= 24 && cy >= 150 && cy <= 194) {
      if (onInteractFn) onInteractFn("plant");
      return;
    }

    // Wall calendar under the HN ↔ HP plaque
    if (cx >= 30 && cx <= 54 && cy >= 56 && cy <= 84) {
      if (onInteractFn) onInteractFn("calendar");
      return;
    }

    const state = getStateFn ? getStateFn() : {};
    const placed = state.placedDecor || [];
    const inBox = (b) => cx >= b.x0 && cx <= b.x1 && cy >= b.y0 && cy <= b.y1;

    // Wall clock: at 11:11 / 22:22 a wish; otherwise Khánh points at it and tells her the time
    if (placed.includes("wall_clock") && inBox(SPOT.clock) && tapWish()) return;
    if (placed.includes("wall_clock") && inBox(SPOT.clock)) {
      if (khanhFree()) {
        khanh.state = "point";
        khanh.stateTimer = 100;
        khanh.targetX = khanh.x;
      }
      if (onInteractFn) onInteractFn("clock", { asleep: khanh.mode === "sleep" });
      return;
    }

    // Goldfish bowl on the window sill: the fish darts behind the weed (Bông, if she is watching it, jumps)
    if (placed.includes("fish_bowl") && inBox(SPOT.bowl)) {
      fishScare = 90;
      if (bong.mode === "toy" && bong.toy === "fish") {
        bong.state = "happy";
        bong.stateTimer = 40;
        spawnBang(bong.x, bong.y - 24);
      }
      if (onInteractFn) onInteractFn("fish");
      return;
    }

    // Floor mirror: Ngọc goes to look at herself
    if (placed.includes("mirror") && inBox({ x0: 223, x1: 237, y0: 105, y1: 146 })) {
      if (!scene.kind && ngocFree() && !isBedtime()) startScene("mirror", "ngoc");
      return;
    }

    // Tea table (14:00–17:00) and bean bag: the two of them go there together
    if (placed.includes("tea_table") && inBox({ x0: 186, x1: 222, y0: 140, y1: 164 }) && canStart("tea")) {
      startScene("tea");
      return;
    }
    if (placed.includes("bean_bag") && inBox({ x0: 156, x1: 182, y0: 165, y1: 185 }) && canStart("beanbag")) {
      startScene("beanbag");
      return;
    }

    // Cardboard box (evenings): Bông comes to hop in
    if (boxOut() && inBox(BOX.hit) && bongFree()) {
      startBongToy("box");
      return;
    }

    // Check MCK Vinyl Turntable hitbox (vx = 170, vy = 92)
    if (placed.includes("mck_vinyl")) {
      if (cx >= 165 && cx <= 193 && cy >= 84 && cy <= 106) {
        triggerVinylSpin();
        if (onInteractFn) onInteractFn("mck_vinyl");
        return;
      }
    }

    // Clicked elsewhere on floor -> move Khánh & Bông slightly for fun! (not while he is asleep / heading to bed)
    if (cy >= 136 && cy <= 185 && khanh.mode === "free") {
      khanh.targetX = Math.max(76, Math.min(182, Math.round(cx)));
    }
  }

  function spawnHeart(x, y, color = "#E46B94") {
    particles.push({
      x: x + (Math.random() * 10 - 5),
      y,
      vy: -0.45 - Math.random() * 0.25,
      life: 48,
      maxLife: 48,
      kind: "heart",
      color
    });
  }

  function triggerKhanhHappy(mode = "happy") {
    if (khanh.mode === "sleep") {
      // asleep (gifts, feeding, the vinyl, "Ôm anh"): he smiles in his dream instead of jumping up
      khanh.smile = 95;
      for (let i = 0; i < 3; i++) setTimeout(() => spawnHeart(khanhBedX(), 114), i * 110);
      return;
    }
    khanh.state = mode;
    khanh.stateTimer = 95;
    for (let i = 0; i < 4; i++) {
      setTimeout(() => spawnHeart(khanh.x, khanh.y - 32), i * 110);
    }
  }

  function triggerBongHappy() {
    if (bong.mode === "sleep" || bongCurledUp()) {
      // curled up (asleep, napping on the cat tree, on Ngọc's lap): purrs and flicks her tail, stays put
      const pos = bong.mode === "sleep" ? bongBedPos() : { x: bong.x, y: bong.y };
      bong.purr = 85;
      for (let i = 0; i < 2; i++) setTimeout(() => spawnHeart(pos.x, pos.y - 10, "#F49CB8"), i * 100);
      return;
    }
    bong.state = "happy";
    bong.stateTimer = 85;
    for (let i = 0; i < 3; i++) {
      setTimeout(() => spawnHeart(bong.x, bong.y - 16, "#F49CB8"), i * 100);
    }
  }

  function triggerNgocHappy() {
    if (ngoc.mode !== "wander") return;
    ngoc.state = "happy";
    ngoc.stateTimer = 80;
    for (let i = 0; i < 3; i++) {
      setTimeout(() => spawnHeart(ngoc.x, ngoc.y - 32, "#F49CB8"), i * 100);
    }
  }

  // "Ôm anh": Ngọc walks to Khánh's nearest side and hugs him for ~2.5 s. At bedtime, once either of them is in bed, it is
  // a cuddle lying down instead (the other one hurries to bed first). Returns { smothered }: the 4th daytime hug or more
  // less than 20 s apart (the app then picks a "ngộp anh rồi" line; the rewards don't change).
  function triggerHug() {
    const ngocAsleep = ngoc.mode === "sleep";
    const khanhAsleep = khanh.mode === "sleep";
    if (ngocAsleep && khanhAsleep) {
      startBedHug();
      return { smothered: false };
    }
    if (ngocAsleep || khanhAsleep) {
      bedHug.pending = true;
      if (!ngocAsleep && ngoc.mode !== "toKhanh" && ngoc.mode !== "hug") {
        ngoc.mode = "toBed";
        ngoc.hurry = true;
      }
      if (!khanhAsleep) {
        khanh.mode = "toBed";
        khanh.hurry = true;
      }
      return { smothered: false };
    }
    hugStreak.count = hugStreak.memory > 0 ? hugStreak.count + 1 : 1;
    hugStreak.memory = HUG_STREAK_MEMORY;
    const smothered = hugStreak.count >= SMOTHER_AT;
    if (smothered) khanh.puffPending = true;
    khanh.puff = 0;
    if (ngoc.mode === "hug") {
      ngoc.hugTimer = Math.max(ngoc.hugTimer, 90);
      return { smothered };
    }
    endScene(false); // tea, the bean bag, a stroll…: she gets up and hugs him
    ngoc.mode = "toKhanh";
    return { smothered };
  }

  function welcomeBack(days) {
    const long = days >= 7;
    if (isBedtime() || ngoc.mode === "sleep" || khanh.mode === "sleep") {
      triggerHug(); // a cuddle in bed (whoever is still up hurries there first)
      return;
    }
    endScene(false);
    if (bong.mode === "toy") endBongToy(false);
    welcome.active = true;
    welcome.long = long;
    ngoc.mode = "toKhanh";
    ngoc.stateTimer = 0;
    if (bong.mode === "free") {
      // Bông hops, then trots over to Khánh's other side
      bong.state = "happy";
      bong.stateTimer = 50;
      bong.targetX = Math.max(64, Math.min(178, khanh.x + (ngoc.x <= khanh.x ? 18 : -18)));
      bong.pauseTimer = 0;
    }
  }

  // A happy tear rolling down (welcome back after a long time)
  function spawnTear(x, y) {
    particles.push({ x, y, vy: 0.3, vx: 0, life: 36, maxLife: 36, kind: "sweat" });
  }

  function isRainingNow() {
    const w = window.WeatherEngine ? WeatherEngine.getWeather() : null;
    return !!(w && w.isRaining);
  }

  // Walks Ngọc towards goalX; returns true once she has arrived
  function ngocWalkTo(goalX, speed) {
    const dx = goalX - ngoc.x;
    if (Math.abs(dx) > speed) {
      ngoc.state = "walk";
      ngoc.dir = dx > 0 ? 1 : -1;
      ngoc.x += ngoc.dir * speed;
      return false;
    }
    ngoc.x = goalX;
    return true;
  }

  // Back to wandering after petting Bông / watching the rain
  function endNgocActivity(smile) {
    ngoc.mode = "wander";
    ngoc.hurry = false;
    ngoc.wait = 0;
    ngoc.interrupted = false;
    ngoc.state = smile ? "happy" : "idle";
    ngoc.stateTimer = smile ? 45 : 0;
    ngoc.targetX = ngoc.x;
    ngoc.pauseTimer = 150;
  }

  function spawnSleepZ(x, y) {
    particles.push({ x, y, vy: -0.3, vx: 0.18, life: 80, maxLife: 80, kind: "z", color: "#8E9BD6" });
  }

  // A drop of sweat flying off Khánh's head (smothered by hugs)
  function spawnSweat(x, y) {
    particles.push({ x, y, vy: 0.25, vx: Math.random() < 0.5 ? -0.3 : 0.3, life: 40, maxLife: 40, kind: "sweat" });
  }

  function spawnMusicNote(x = 180, y = 92) {
    const colors = ["#FF4D6D", "#9D4EDD", "#FF758F", "#FFE066", "#4CC9F0"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    particles.push({
      x: x + (Math.random() * 14 - 7),
      y: y + (Math.random() * 6 - 3),
      vy: -0.45 - Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.4,
      life: 65,
      maxLife: 65,
      kind: Math.random() > 0.3 ? "note" : "sparkle",
      variant: Math.random() > 0.5 ? 2 : 1,
      color
    });
  }

  function triggerVinylSpin() {
    for (let i = 0; i < 7; i++) {
      setTimeout(() => spawnMusicNote(180, 92), i * 130);
    }
    if (khanh.mode === "free") {
      // Khánh dances too (~4 s), on the spot
      khanh.state = "dance";
      khanh.stateTimer = 240;
      khanh.targetX = khanh.x;
    } else {
      triggerKhanhHappy("happy");
    }
    // Ngọc dances to the music (~4 s) unless she is busy hugging / petting / watching the rain / reading
    if (ngoc.mode === "wander" || ngoc.mode === "dance") {
      ngoc.mode = "dance";
      ngoc.state = "dance";
      ngoc.modeTimer = 240;
    }
  }

  // ---------- Daytime activities, Bông's toys, the thunderstorm ----------
  function placedHas(id) {
    const state = getStateFn ? getStateFn() : {};
    return (state.placedDecor || []).includes(id);
  }

  const ngocFree = () => ngoc.mode === "wander" && ngoc.state !== "happy" && ngoc.state !== "shy";
  const khanhFree = () => khanh.mode === "free" && khanh.state === "idle" && khanh.puff === 0;
  const bongFree = () => bong.mode === "free" && !BONG_REACT.includes(bong.state);

  // Whether an activity can start now (decor placed, time of day, both of them free, none running)
  function canStart(kind) {
    if (scene.kind || isBedtime() || !ngocFree() || !khanhFree()) return false;
    const h = new Date().getHours();
    if (kind === "tease") return h >= 7 && h < 21 && Math.abs(khanh.x - ngoc.x) >= 36 &&
      !isCoveredByModal() && !pendingReacts.length && !pendingOutfits.length;
    if (kind === "stroll") return h >= 7 && h < 21;
    if (kind === "tea") return placedHas("tea_table") && h >= 14 && h < 17;
    if (kind === "beanbag") return placedHas("bean_bag");
    if (kind === "photo") return h >= 7 && h < 19;
    return false;
  }

  function startScene(kind, who = "") {
    scene.kind = kind;
    scene.phase = "gather";
    scene.timer = 0;
    scene.who = who;
    scene.lap = false;
    scene.reason = "";
    scene.surprise = "";
    scene.popped = [];
    if (kind === "tease") {
      scene.side = ngoc.x > khanh.x ? 1 : -1;
      ngoc.dir = -scene.side;
      scene.askKiss = Math.random() < 0.5;
      const space = scene.side > 0 ? 181 - ngoc.x : ngoc.x - 69;
      scene.escape = Math.min(27, space);
      scene.dodge = space >= 12 && Math.random() < 0.7;
      teaseWait = (120 + Math.floor(Math.random() * 91)) * 60;
    }
    const solo = kind === "mirror" || kind === "phone" || kind === "laptop"; // only scene.who takes part
    if (!solo || who === "ngoc") {
      ngoc.mode = "scene";
      ngoc.hurry = false;
      ngoc.stateTimer = 0;
    }
    if (!solo || who === "khanh") {
      khanh.mode = "scene";
      khanh.state = "idle";
      khanh.stateTimer = 0;
    }
    if (kind === "stroll") scene.goal = Math.max(80, Math.min(160, Math.round(khanh.x)));
  }

  function endScene(smile = true) {
    if (!scene.kind) return;
    // stopped while she rides on his back: she slides down beside him
    if (scene.kind === "piggy" && scene.phase !== "gather") ngoc.x = Math.max(70, Math.min(180, khanh.x + (khanh.x > 130 ? -12 : 12)));
    if (ngoc.mode === "scene") endNgocActivity(smile);
    if (khanh.mode === "scene") {
      khanh.mode = "free";
      khanh.state = smile ? "happy" : "idle";
      khanh.stateTimer = smile ? 45 : 0;
      khanh.targetX = khanh.x;
    }
    scene.kind = "";
    scene.phase = "";
    scene.surprise = "";
    scene.timer = 0;
    scene.who = "";
    scene.cooldown = SCENE_COOLDOWN;
    candleLit = false;
    if (bong.mode === "toy" && bong.toy === "lap") endBongToy(true); // hops down off her lap
    scene.lap = false;
  }

  // Seated together on the bean bag (a rest, or tea when there is a bean bag): drawn as one sprite
  function seated() {
    return (scene.kind === "beanbag" || scene.kind === "tea") && scene.phase === "sit";
  }

  function khanhWalkTo(goalX, speed) {
    const dx = goalX - khanh.x;
    if (Math.abs(dx) > speed) {
      khanh.x += dx > 0 ? speed : -speed;
      return false;
    }
    khanh.x = goalX;
    return true;
  }

  // ngocWalkTo leaves her in "walk"; this one stands her still once she is there
  function ngocArrive(goalX, speed) {
    const done = ngocWalkTo(goalX, speed);
    if (done && ngoc.state === "walk") ngoc.state = "idle";
    return done;
  }

  function spawnSparkle(x, y, color = "#FFE066") {
    particles.push({ x: x + (Math.random() * 8 - 4), y, vy: -0.3, vx: 0, life: 40, maxLife: 40, kind: "sparkle", color });
  }

  function spawnBang(x, y) {
    particles.push({ x, y, vy: -0.15, vx: 0, life: 45, maxLife: 45, kind: "bang", color: "#E63946" });
  }

  function maybeBongLap() {
    if (bongFree() && Math.random() < 0.5) startBongToy("lap");
  }

  // Khánh says something when an activity really starts (app.js: GAME_DATA.togetherLines)
  function sayTogether(kind) {
    if (onInteractFn) onInteractFn("together", { kind });
  }

  // A hidden secret's line (app.js: GAME_DATA.secretLines); scene.n = the milestone's number of days / months
  function secretSay(kind, extra = {}) {
    if (onInteractFn) onInteractFn("secret", Object.assign({ kind, n: scene.n || 0 }, extra));
  }

  // "11:11" / "22:22" while it is that minute, else ""
  function wishSlot() {
    const d = new Date();
    const h = d.getHours();
    const m = d.getMinutes();
    return (h === 11 && m === 11) || (h === 22 && m === 22) ? `${h}:${m}` : "";
  }

  // A tap on the clock / the window glass in that minute: the wish (false = not now, the tap goes on as usual)
  function tapWish() {
    const t = wishSlot();
    if (!t || wish.done === `${todayKey()} ${t}`) return false;
    if (ngoc.mode === "sleep" && khanh.mode === "sleep" && !scene.kind) {
      wish.done = `${todayKey()} ${t}`;
      wish.bedFx = WISH.bedFx;
      ngoc.smile = WISH.bedFx;
      khanh.smile = WISH.bedFx;
      secretSay("wishAsleep", { t });
      return true;
    }
    if (!forceScene("wish")) return false;
    wish.done = `${todayKey()} ${t}`;
    scene.t = t;
    return true;
  }

  // A tap in one of the room's corners: the next step of the code, or the code broken. True = the party started (the
  // fourth tap is taken); any other tap goes on as usual.
  function tapCorner(cx, cy) {
    const s = CORNER.size;
    const rx = cx >= 240 - s ? 1 : cx <= s ? 0 : -1;
    const ry = cy >= 200 - s ? 1 : cy <= s ? 0 : -1;
    const want = CORNERS[corner.step];
    if (rx < 0 || ry < 0) {
      corner.step = 0;
      return false;
    }
    if (rx === CORNERS[0][0] && ry === CORNERS[0][1] && !(corner.step && rx === want[0] && ry === want[1])) {
      corner.step = 1; // (top left always starts it again)
      corner.start = frame;
      return false;
    }
    if (!corner.step || rx !== want[0] || ry !== want[1] || frame - corner.start > CORNER.within) {
      corner.step = 0;
      return false;
    }
    corner.step++;
    if (corner.step < CORNERS.length) return false;
    corner.step = 0;
    if (!forceScene("party")) return false; // asleep / busy with a ghost: nothing
    if (bong.mode === "toy" && !bongCurledUp() && !bongInBox()) endBongToy(false);
    if (bong.mode === "free") startBongToy("party"); // (napping, she sleeps through it)
    return true;
  }

  // The party's lights are on (not with reduced motion: the room keeps still)
  function partyLights() {
    return scene.kind === "party" && scene.phase === "dance" && !calmMotion();
  }

  // Coloured spots sweeping the walls and the floor (drawn over the night tint, like the torch)
  function drawPartyLights() {
    if (!partyLights()) return;
    const px = PixelSprites.px;
    const t = scene.timer;
    ["255, 107, 154", "255, 209, 102", "91, 192, 235", "179, 136, 255"].forEach((rgb, i) => {
      const x = Math.round(120 + Math.sin(t * 0.035 + i * 1.7) * 92);
      const y = Math.round(118 + Math.cos(t * 0.05 + i * 2.3) * 52);
      const c = `rgba(${rgb}, 0.2)`;
      px(ctx, x - 7, y - 3, 14, 6, c);
      px(ctx, x - 4, y - 6, 8, 12, c);
    });
  }

  function moonLitNow() {
    return window.Amlich && window.Amlich.moonAge ? window.Amlich.moonAge(new Date()).lit : 0.5;
  }

  // The full moon is in the window right now (the same rule as drawWindowSky, plus ≥ 95 % lit)
  function fullMoonShowing() {
    const slot = windowSkySlot(new Date());
    const weather = window.WeatherEngine ? WeatherEngine.getWeather() : null;
    return (slot === "night" || slot === "twilight") && !(weather && weather.isRaining) && moonLitNow() >= 0.95;
  }

  // A tap on the full moon (true = it took the tap): the third within 2.5 s brings Chú Cuội
  function tapMoon(cx, cy) {
    if (Math.abs(cx - CUOI.x) > CUOI.near || Math.abs(cy - CUOI.y) > CUOI.near || !fullMoonShowing()) return false;
    if (cuoi.timer > 0) return true;
    cuoi.taps = cuoi.memory > 0 ? cuoi.taps + 1 : 1;
    cuoi.memory = 150;
    if (cuoi.taps >= 3) {
      cuoi.taps = 0;
      cuoi.memory = 0;
      cuoi.timer = 1;
      secretSay(khanh.mode === "sleep" ? "cuoiAsleep" : "cuoi");
    }
    return true;
  }

  // How close the moon is (0 = its usual place and size, 1 = big with Chú Cuội on it)
  function cuoiView() {
    const t = cuoi.timer;
    const g = CUOI.grow;
    const k = t <= 0 ? 0 : calmMotion() ? 1 : t < g ? t / g : t < g + CUOI.hold ? 1 : Math.max(0, 1 - (t - g - CUOI.hold) / g);
    return { k, x: Math.round(CUOI.x + (CUOI.cx - CUOI.x) * k), y: Math.round(CUOI.y + (CUOI.cy - CUOI.y) * k), r: Math.round(5 + (CUOI.r - 5) * k) };
  }

  // Effects of the secrets that run on their own (fixed step)
  function updateSecrets() {
    if (cuoi.memory > 0) cuoi.memory--;
    if (cuoi.timer > 0 && ++cuoi.timer > CUOI.grow * 2 + CUOI.hold) cuoi.timer = 0;
    if (wish.bedFx > 0) {
      wish.bedFx--;
      if (wish.bedFx % 16 === 0) spawnSparkle(18 + Math.random() * 40, 118, "#FFE066");
    }
  }

  // A tap starts a secret scene at once, like the couple gestures, except at bedtime or during a "Ngọc sợ ma" scene
  function forceScene(kind) {
    const offToBed = (p) => p.mode === "sleep" || p.mode === "toBed";
    if (isBedtime() || offToBed(khanh) || offToBed(ngoc) || GHOST_SCENES.includes(scene.kind)) return false;
    endScene(false);
    if (ngoc.mode !== "wander") endNgocActivity(false);
    welcome.active = false;
    welcome.long = false;
    if (khanh.mode === "stretch") khanh.mode = "free";
    khanh.puff = 0;
    khanh.puffPending = false;
    startScene(kind);
    return true;
  }

  // The milestone ribbon / balloons: a selfie on a 100th day, the cupcake on the 11th. Busy or asleep: just a line.
  function tapMilestone(ms) {
    const kind = ms.kind === "days" ? "selfie" : "candle";
    if (scene.kind === kind) return;
    if (!forceScene(kind)) {
      if (onInteractFn) onInteractFn("secret", { kind: ms.kind === "days" ? "milestone" : "monthTap", n: ms.n });
      return;
    }
    scene.n = ms.n;
    scene.side = 1;
    if (kind === "candle") {
      scene.goal = Math.max(76, Math.min(150, Math.round(ngoc.x) - CANDLE.gap));
      candleLit = true;
    }
  }

  // Khánh asks first. Once she reacts he stops or takes two steps back.
  function updateTease() {
    const t = scene.timer, s = scene.side;
    if (scene.phase === "gather") {
      if (t === 1) spawnHeart(khanh.x - s * 13, khanh.y - 34);
      if (t < 38) return;
      const gap = scene.dodge ? 26 : 19;
      if (!calmMotion() && t % 7 === 0) spawnDust(khanh.x - s * 6, khanh.y);
      if (!khanhWalkTo(ngoc.x - s * gap, calmMotion() ? 0.6 : 1.35)) return;
      scene.phase = "ask";
      scene.timer = 0;
      spawnHeart(khanh.x + s * 13, khanh.y - 33);
    } else if (scene.phase === "ask") {
      if (t < 46) return;
      scene.phase = scene.dodge ? "dodge" : "push";
      scene.timer = 0;
      scene.home = scene.dodge ? ngoc.x : khanh.x;
      secretSay(scene.phase);
      if (!scene.dodge) spawnBang(khanh.x - s * 7, khanh.y - 38);
    } else if (scene.phase === "push" || scene.phase === "dodge") {
      if (scene.dodge) {
        if (t <= 30) ngocWalkTo(scene.home + s * scene.escape, scene.escape / 30);
        else ngoc.dir = -s;
        if (t === 15) spawnSweat(khanh.x - s * 8, khanh.y - 36);
        if (!calmMotion() && t < 20 && t % 6 === 0) spawnDust(ngoc.x - s * 5, ngoc.y);
      } else if (t > 20 && t <= 48) {
        // Two little backwards steps, with a pause between them.
        const steps = Math.min(11, t - 20) + Math.max(0, t - 37);
        khanh.x = scene.home - s * steps * 0.62;
      }
      if (t >= 88) {
        scene.phase = "laugh";
        scene.timer = 0;
      }
    } else {
      if (t === 1 || t === 32) spawnHeart(t === 1 ? ngoc.x : khanh.x, khanh.y - 36);
      if (t >= 90) endScene(true);
    }
  }

  // The same coordinates drive the drawing and the touch targets.
  function playProps() {
    if (scene.phase !== "act") return [];
    const t = scene.timer, s = scene.side, mid = sceneMid();
    if (scene.kind === "bubbles") {
      const bubbles = [];
      for (let i = 0; i < 7; i++) {
        const age = t - i * 55;
        if (age < 0 || age > 150 || scene.popped.includes(i)) continue;
        const k = age / 150;
        const x = calmMotion() ? mid + (i % 3 - 1) * 23 : ngoc.x - s * (9 + k * 43) + Math.sin(age / 16 + i) * 5;
        const y = calmMotion() ? 102 : ngoc.y - 22 - k * 58;
        bubbles.push({ x, y, i, r: Math.min(7, 3 + Math.floor(age / 8)) });
      }
      return bubbles;
    }
    if (scene.kind === "plane") {
      const k = Math.max(0, Math.min(1, (t - 35) / 200));
      const x = calmMotion() ? mid : khanh.x + s * (10 + 18 * k + 27 * Math.sin(2 * Math.PI * k));
      const y = calmMotion() ? 102 : 132 - 43 * Math.sin(Math.PI * k);
      return [{ x, y, flying: k > 0 && k < 1, dir: s * (Math.cos(2 * Math.PI * k) < -0.1 ? -1 : 1) }];
    }
    if (scene.kind === "flower") {
      const k = Math.min(1, t / 95);
      return [{ x: khanh.x + s * (10 + 6 * k), y: 137 - 9 * k, pinned: k === 1 }];
    }
    if (scene.kind === "earbuds") return [{ x: mid, y: 147 }];
    return [];
  }

  function tapPlayProp(x, y) {
    const near = (p) => Math.abs(x - p.x) <= 11 && Math.abs(y - p.y) <= 11;
    if (bagHiding() && Math.abs(x - bong.x) <= 14 && Math.abs(y - (bong.y - 9)) <= 13) {
      bong.phase = "peek";
      bong.timer = 0;
      bong.state = "happy";
      spawnHeart(bong.x, bong.y - 24);
      secretSay("peek");
      return true;
    }
    const p = playProps().find(near);
    if (!p || scene.surprise) return false;
    let id;
    if (scene.kind === "bubbles") {
      scene.popped.push(p.i);
      for (let j = -1; j <= 1; j++) spawnSparkle(p.x + 4 * j, p.y + j * 3, "#A8EFFF");
      if (scene.popped.length < 3) return true;
      id = "pop";
      for (let i = -3; i <= 3; i++) spawnHeart(sceneMid() + i * 9, 117 - (i % 2) * 7);
    } else if (scene.kind === "plane" && p.flying) id = "airmail";
    else if (scene.kind === "flower" && p.pinned) id = "pollen";
    else if (scene.kind === "earbuds") id = "duet";
    if (!id) return false;
    scene.surprise = id;
    scene.surpriseAt = scene.timer;
    spawnHeart(p.x, p.y - 9);
    secretSay(id);
    return true;
  }

  function bagHiding() {
    return bong.mode === "toy" && bong.toy === "paperBag" && bong.phase === "hide";
  }

  function updateScene() {
    if (scene.flash > 0) scene.flash--;
    if (!scene.kind) {
      if (scene.cooldown > 0) scene.cooldown--;
      return;
    }
    scene.timer++;
    const phase = scene.phase;
    if (scene.kind === "tease") {
      updateTease();
    } else if (scene.kind === "stroll") {
      if (phase === "gather") {
        const a = khanhWalkTo(scene.goal, 0.5);
        const b = ngocArrive(scene.goal + 22, 0.6);
        if (a && b) {
          scene.phase = "walk";
          scene.timer = 0;
          scene.goal = khanh.x > 120 ? 84 : 158;
          sayTogether("stroll");
        }
      } else {
        // hand in hand, slowly, to one end of the room, then the other, then back to the middle: Ngọc stays 22 px to his
        // right, so their hands meet
        const arrived = khanhWalkTo(scene.goal, 0.3);
        ngoc.x = khanh.x + 22;
        khanh.state = "hold";
        ngoc.state = "hold";
        if (scene.timer % 60 === 30) spawnHeart(khanh.x + 11, khanh.y - 30);
        if (arrived) {
          if (phase === "walk") {
            scene.phase = "walk2";
            scene.goal = scene.goal === 84 ? 158 : 84;
          } else if (phase === "walk2") {
            scene.phase = "back";
            scene.goal = 120;
          } else {
            endScene(true);
          }
        }
      }
    } else if (scene.kind === "tea") {
      if (phase === "gather") {
        if (khanhWalkTo(SPOT.pourX, 0.5)) {
          scene.phase = "pour";
          scene.timer = 0;
          sayTogether("tea");
        }
      } else if (phase === "pour") {
        if (scene.timer >= 150) {
          scene.phase = "serve";
          scene.timer = 0;
        }
      } else if (phase === "serve") {
        const sit = placedHas("bean_bag");
        const a = sit ? khanhWalkTo(SPOT.seatK, 0.5) : true;
        const b = ngocArrive(sit ? SPOT.seatN : SPOT.drinkN, 0.6);
        if (a && b) {
          scene.phase = sit ? "sit" : "drink";
          scene.timer = 0;
          if (sit) maybeBongLap();
        }
      } else if (scene.timer % 120 === 100) {
        spawnHeart(sceneMid(), 140);
      }
      if ((scene.phase === "sit" || scene.phase === "drink") && scene.timer >= 480) endScene(true);
    } else if (scene.kind === "beanbag") {
      if (phase === "gather") {
        const a = khanhWalkTo(SPOT.seatK, 0.5);
        const b = ngocArrive(SPOT.seatN, 0.6);
        if (a && b) {
          scene.phase = "sit";
          scene.timer = 0;
          maybeBongLap();
          sayTogether("beanbag");
        }
      } else {
        if (scene.timer % 90 === 45) spawnHeart(170, 146);
        if (scene.timer >= 600) endScene(true);
      }
    } else if (scene.kind === "photo") {
      if (phase === "gather") {
        const a = khanhWalkTo(SPOT.photoK, 0.5);
        const b = ngocArrive(SPOT.photoN, 0.6);
        if (a && b) {
          scene.phase = "shoot";
          scene.timer = 0;
          sayTogether("photo");
        }
      } else {
        ngoc.state = "pose";
        if (scene.timer === 90 || scene.timer === 170) {
          scene.flash = 8;
          spawnSparkle(khanh.x + 1, khanh.y - 28, "#FFFFFF");
          spawnSparkle(ngoc.x, ngoc.y - 36);
        }
        if (scene.timer >= 230) endScene(true);
      }
    } else if (scene.kind === "selfie") {
      // milestone selfie: side by side facing the viewer, his phone up at arm's length, three flashes
      if (phase === "gather") {
        const a = khanhWalkTo(SELFIE.k, 0.5);
        const b = ngocArrive(SELFIE.n, 0.6);
        if (a && b) {
          scene.phase = "shoot";
          scene.timer = 0;
          secretSay("selfie");
        }
      } else {
        if (SELFIE.flashes.includes(scene.timer)) {
          scene.flash = 8;
          spawnSparkle(khanh.x - 14, khanh.y - 34, "#FFFFFF");
        }
        if (scene.timer % 60 === 30) spawnHeart(Math.round((khanh.x + ngoc.x) / 2), khanh.y - 40);
        if (scene.timer >= SELFIE.end) endScene(true);
      }
    } else if (scene.kind === "wish") {
      // 11:11 / 22:22: side by side, eyes shut, hands together; gold sparkles drift down through the room
      if (phase === "gather") {
        const a = khanhWalkTo(WISH.k, 0.5);
        const b = ngocArrive(WISH.n, 0.6);
        if (a && b) {
          scene.phase = "wish";
          scene.timer = 0;
          secretSay("wish", { t: scene.t });
        }
      } else if (phase === "wish") {
        if (scene.timer % 10 === 0) particles.push({ x: 30 + Math.random() * 180, y: 12, vy: 0.4, vx: 0, life: 110, maxLife: 110, kind: "sparkle", color: scene.timer % 20 ? "#FFE066" : "#FFF8C9" });
        if (scene.timer >= WISH.hold) {
          scene.phase = "done";
          scene.timer = 0;
          secretSay("wishDone", { t: scene.t });
          spawnHeart(ngoc.x, ngoc.y - 36);
        }
      } else if (scene.timer >= WISH.after) {
        endScene(true);
      }
    } else if (scene.kind === "party") {
      // the four-corner code: a dance party for three
      if (phase === "gather") {
        const a = khanhWalkTo(PARTY.k, 0.7);
        const b = ngocArrive(PARTY.n, 0.8);
        if (a && b) {
          scene.phase = "dance";
          scene.timer = 0;
          secretSay("party");
        }
      } else if (phase === "dance") {
        if (scene.timer % 30 === 0) {
          if (placedHas("mck_vinyl")) spawnMusicNote(180, 92); // the record player plays by itself
          spawnMusicNote(PARTY.k + 13 + ((scene.timer / 30) % 2) * 8, 118);
        }
        if (scene.timer % 45 === 20 && !calmMotion()) spawnSparkle(30 + Math.random() * 180, 20 + Math.random() * 60, ["#FF6B9A", "#FFD166", "#5BC0EB", "#B388FF"][(scene.timer / 45 | 0) % 4]);
        if (scene.timer >= PARTY.dance) {
          scene.phase = "done";
          scene.timer = 0;
          secretSay("partyDone");
          spawnHeart(Math.round((khanh.x + ngoc.x) / 2), khanh.y - 40);
        }
      } else if (scene.timer >= PARTY.after) {
        endScene(true);
      }
    } else if (scene.kind === "candle") {
      // the 11th: he brings a cupcake with a lit candle, she closes her eyes and wishes, then blows it out
      if (phase === "gather") {
        const a = khanhWalkTo(scene.goal, 0.5);
        const b = ngocArrive(scene.goal + CANDLE.gap, 0.6);
        if (a && b) {
          scene.phase = "wish";
          scene.timer = 0;
          secretSay("candle");
        }
      } else if (phase === "wish") {
        if (scene.timer >= CANDLE.wish) {
          scene.phase = "blow";
          scene.timer = 0;
        }
      } else if (phase === "blow") {
        if (scene.timer === CANDLE.blowAt) {
          candleLit = false;
          for (let i = 0; i < 3; i++) spawnDust(khanh.x + 13, khanh.y - 29 - i * 2);
        }
        if (scene.timer >= CANDLE.blowEnd) {
          scene.phase = "cheer";
          scene.timer = 0;
          secretSay("candleDone");
        }
      } else {
        if (scene.timer % 40 === 10) spawnHeart(khanh.x + 15, khanh.y - 38);
        if (scene.timer >= CANDLE.cheer) endScene(true);
      }
    } else if (scene.kind === "mirror") {
      const p = scene.who === "ngoc" ? ngoc : khanh;
      const hasMirror = placedHas("mirror");
      if (phase === "gather") {
        const arrived = !hasMirror || (p === ngoc ? ngocArrive(mirrorSpot(), 0.6) : khanhWalkTo(mirrorSpot(), 0.6));
        if (arrived) {
          scene.phase = "admire";
          scene.timer = 0;
          if (onInteractFn) onInteractFn("mirror", { person: scene.who });
        }
      } else {
        p.state = "pose";
        if (p === ngoc) ngoc.dir = 1;
        if (scene.timer % 40 === 10) spawnSparkle(hasMirror ? 229 : p.x + 8, hasMirror ? 116 : p.y - 34);
        if (scene.timer >= 200) endScene(true);
      }
    } else if (COUPLE[scene.kind]) {
      updateCouple();
    } else if (scene.kind === "banhmi" || scene.kind === "phone" || scene.kind === "cards") {
      updateReactScene();
    } else if (scene.kind === "laptop") {
      updateLaptop();
    } else if (scene.kind === "meal") {
      updateMeal();
    } else if (scene.kind === "escort") {
      updateEscort();
    } else if (scene.kind === "night") {
      updateNight();
    } else if (scene.kind === "bedcheck") {
      updateBedCheck();
    } else if (scene.kind === "fright") {
      updateFright();
    }
  }

  // ---- Daily routines ----
  function spawnDrop(x, y) {
    particles.push({ x, y, vy: 0.9, vx: 0, life: 15, maxLife: 15, kind: "drop" });
  }

  function spawnDust(x, y) {
    particles.push({ x: x + (Math.random() * 4 - 2), y, vy: -0.12, vx: 0, life: 24, maxLife: 24, kind: "dust" });
  }

  // Morning: Ngọc goes to water the shared plant (once a day)
  function canWater() {
    const h = new Date().getHours();
    return h >= WAKE_HOUR && h < 11 && routine.waterDay !== todayKey() && ngocFree() && !scene.kind && !isBedtime();
  }

  function startWater() {
    routine.waterDay = todayKey();
    ngoc.mode = "toPlant";
    ngoc.stateTimer = 0;
  }

  // Ngọc walks in a straight line (x and y), for the trip down to the plant and back
  function ngocWalkXY(gx, gy, speed) {
    const dx = gx - ngoc.x;
    const dy = gy - ngoc.y;
    const d = Math.hypot(dx, dy);
    if (d <= speed) {
      ngoc.x = gx;
      ngoc.y = gy;
      return true;
    }
    ngoc.x += (dx / d) * speed;
    ngoc.y += (dy / d) * speed;
    ngoc.state = "walk";
    if (Math.abs(dx) > 0.5) ngoc.dir = dx > 0 ? 1 : -1;
    return false;
  }

  // Afternoon: Khánh works on his laptop (once a day; an activity like the others)
  function canLaptop() {
    const h = new Date().getHours();
    return h >= 13 && h < 17 && routine.laptopDay !== todayKey() && !scene.kind && scene.cooldown === 0 && khanhFree() && !isBedtime();
  }

  function startLaptop() {
    routine.laptopDay = todayKey();
    startScene("laptop", "khanh");
    scene.home = Math.max(LAPTOP.min, Math.min(LAPTOP.max, Math.round(khanh.x)));
  }

  function laptopSeated() {
    return scene.kind === "laptop" && scene.phase !== "gather" && khanh.mode === "scene";
  }

  function updateLaptop() {
    const ph = scene.phase;
    if (ph === "gather") {
      if (khanhWalkTo(scene.home, 0.5)) {
        scene.phase = "type";
        scene.timer = 0;
      }
    } else if (ph === "type") {
      // after a while Ngọc brings him tea, if she is free; otherwise he just works on and gets up
      if (scene.timer >= LAPTOP.type && ngocFree()) {
        ngoc.mode = "scene";
        ngoc.hurry = false;
        ngoc.stateTimer = 0;
        scene.phase = placedHas("tea_table") ? "fetch" : "bring";
        scene.timer = 0;
        scene.goal = 0;
      } else if (scene.timer >= LAPTOP.type + LAPTOP.wait) {
        endScene(true);
      }
    } else if (ph === "fetch") {
      // she pours a mug at the tea table first
      if (!scene.goal) {
        if (ngocArrive(SPOT.pourX, 0.6)) {
          scene.goal = scene.timer;
          ngoc.dir = 1;
        }
      } else if (scene.timer - scene.goal >= 50) {
        scene.phase = "bring";
        scene.timer = 0;
        scene.goal = 0;
      }
    } else if (ph === "bring") {
      if (ngocArrive(khanh.x + 22, 0.6)) {
        scene.phase = "give";
        scene.timer = 0;
        ngoc.dir = -1;
        spawnHeart(khanh.x + 11, khanh.y - 30);
        if (onInteractFn) onInteractFn("routine", { kind: "tea" });
      }
    } else if (ph === "give") {
      if (scene.timer === 30) scene.lap = true; // the mug goes down on the floor beside him
      if (scene.timer >= LAPTOP.give) {
        scene.phase = "work";
        scene.timer = 0;
        endNgocActivity(true); // she leaves him to it
      }
    } else if (ph === "work") {
      if (scene.timer % 120 === 100) spawnHeart(khanh.x, khanh.y - 26);
      if (scene.timer >= LAPTOP.work) endScene(true);
    }
  }

  // ---- Meals ----
  // Lunch / dinner time right now ("" = neither)
  function mealSlot() {
    const h = new Date().getHours();
    return Object.keys(MEAL_HOURS).find((k) => h >= MEAL_HOURS[k][0] && h < MEAL_HOURS[k][1]) || "";
  }

  // Only while the room is in view: a meal nobody saw would use up the day's
  function canMeal() {
    const kind = mealSlot();
    return Boolean(kind) && routine[`${kind}Day`] !== todayKey() && !scene.kind && scene.cooldown === 0 && khanhFree() && ngocFree()
      && !isBedtime() && !isCoveredByModal();
  }

  function startMeal(kind) {
    routine[`${kind}Day`] = todayKey();
    startScene("meal");
    scene.meal = kind;
    spawnSparkle(MEAL.mid, MEAL.trayBy - 10);
    if (bongFree()) startBongToy("meal");
    if (onInteractFn) onInteractFn("routine", { kind });
  }

  function mealSeated() {
    return scene.kind === "meal" && scene.phase !== "gather";
  }

  function bongBegging() {
    return bong.mode === "toy" && bong.toy === "meal" && bong.phase === "beg";
  }

  function updateMeal() {
    const t = scene.timer;
    const next = (phase) => {
      scene.phase = phase;
      scene.timer = 0;
    };
    if (scene.phase === "gather") {
      const a = khanhWalkTo(MEAL.k, 0.5);
      const b = ngocArrive(MEAL.n, 0.6);
      if (a && b) {
        ngoc.dir = 1;
        next("sit");
      }
    } else if (scene.phase === "sit") {
      if (t >= MEAL.sit) next("eat");
    } else if (scene.phase === "eat") {
      if (t >= MEAL.eat) next("feed");
    } else if (scene.phase === "feed") {
      // gắp cho em: his chopsticks reach her bowl, she smiles
      if (t === 45) spawnHeart(MEAL.n, NGOC_Y - 30);
      if (t >= MEAL.feed) next("more");
    } else if (scene.phase === "more") {
      if (t >= MEAL.more) next(bongBegging() ? "share" : "done");
    } else if (scene.phase === "share") {
      // a bit for Bông, who has been begging at his side all along
      if (t === 45 && bongBegging()) {
        bong.state = "happy";
        bong.stateTimer = 40;
        spawnHeart(bong.x, bong.y - 20, "#F49CB8");
      }
      if (t >= MEAL.share) next("done");
    } else if (scene.phase === "done") {
      if (t === 1) spawnSparkle(MEAL.mid, MEAL.trayBy - 10);
      if (t >= MEAL.done) endScene(true);
    }
  }

  // How each of them eats while seated: bites at their own pace; Khánh feeds her, then Bông
  function mealLook(who) {
    const ph = scene.phase;
    const t = scene.timer;
    const eating = ph === "eat" || ph === "more";
    if (who === "khanh") {
      if (ph === "feed" || ph === "share") return { state: "happy", feed: t >= 15 && t < 75, side: ph === "feed" ? 1 : -1 };
      return eating ? { state: "idle", bite: t % 100 < 28 } : { state: "happy" };
    }
    if (ph === "feed") return { state: t >= 45 ? "happy" : "idle" };
    return eating ? { state: "idle", bite: (t + 50) % 110 < 28 } : { state: "happy" };
  }

  // Evening: the zoomies (once) and the cardboard box
  function startZoomies() {
    routine.zoomDay = todayKey();
    startBongToy("zoom");
    bong.phase = "run";
    bong.leg = 0;
    spawnBang(bong.x, bong.y - 24);
    if (onInteractFn) onInteractFn("routine", { kind: "zoom" });
  }

  function bongInBox() {
    return bong.mode === "toy" && bong.toy === "box" && bong.phase === "in";
  }

  function startRoutine(kind) {
    if (kind === "water" && ngocFree() && !scene.kind) startWater();
    else if (kind === "laptop" && khanhFree() && !scene.kind) startLaptop();
    else if ((kind === "lunch" || kind === "dinner") && routine[`${kind}Day`] !== todayKey() && khanhFree() && ngocFree() && !scene.kind && !isBedtime()) startMeal(kind);
    else if (kind === "zoom" && bongFree()) startZoomies();
    else if (kind === "box" && bongFree() && boxOut()) startBongToy("box");
    else return false;
    return true;
  }

  // A couple gesture from the picker (app.js has checked the level). Ends whatever they were doing, like "Ôm anh".
  // Returns { ok, reason } (reason "bedtime" when they are asleep / off to bed, "unknown" for a bad kind).
  function startCouple(kind, reason = "") {
    if (!COUPLE[kind]) return { ok: false, reason: "unknown" };
    const offToBed = (p) => p.mode === "sleep" || p.mode === "toBed";
    if (isBedtime() || offToBed(khanh) || offToBed(ngoc)) return { ok: false, reason: "bedtime" };
    endScene(false);
    if (ngoc.mode !== "wander") endNgocActivity(false);
    welcome.active = false;
    welcome.long = false;
    if (khanh.mode === "stretch") khanh.mode = "free";
    khanh.puff = 0;
    khanh.puffPending = false;
    startScene(kind);
    scene.reason = reason; // "study": a high five because she finished a study round (its own line)
    scene.side = ngoc.x >= khanh.x ? 1 : -1;
    const gap = COUPLE[kind].gap;
    const mid = Math.max(COUPLE_SPOT.min, 80 + gap / 2,
      Math.min(COUPLE_SPOT.max, 168 - gap / 2, Math.round((khanh.x + ngoc.x) / 2)));
    scene.goal = Math.round(mid - (scene.side * gap) / 2); // Khánh's spot; hers is goal + side * gap
    return { ok: true };
  }

  function coupleAct() {
    if (!onInteractFn) return;
    if (scene.reason) onInteractFn("react", { kind: scene.reason });
    else onInteractFn("couple", { kind: scene.kind });
  }

  function react(kind) {
    if (REACTS.includes(kind) && !pendingReacts.includes(kind)) pendingReacts.push(kind);
  }

  function startPendingReact() {
    if (!pendingReacts.length || isCoveredByModal()) return;
    if (isBedtime()) {
      pendingReacts.length = 0; // asleep: it waits for nobody
      return;
    }
    if (scene.kind || !khanhFree()) return;
    const kind = pendingReacts[0];
    if (kind === "hide") {
      if (!bongFree() || !ngocFree()) return;
      pendingReacts.shift();
      startBongToy("paperBag");
      return;
    }
    if (kind === "answer") {
      pendingReacts.shift();
      startScene("phone", "khanh");
      khanh.targetX = khanh.x;
      return;
    }
    if (!ngocFree()) return;
    pendingReacts.shift();
    if (kind === "study") {
      startCouple("five", "study");
    } else if (kind === "memory") {
      startScene("cards");
      scene.side = ngoc.x >= khanh.x ? 1 : -1;
    } else {
      // he brings the bánh mì over to where she stands (kept on the open floor)
      startScene("banhmi");
      scene.side = ngoc.x >= khanh.x ? 1 : -1;
      scene.home = Math.max(COUPLE_SPOT.min, Math.min(COUPLE_SPOT.max, Math.round(ngoc.x)));
    }
  }

  function updateReactScene() {
    const t = scene.timer;
    if (scene.kind === "cards") {
      if (scene.phase === "gather") {
        const a = khanhWalkTo(124 - scene.side * 16, 0.6);
        const b = ngocArrive(124 + scene.side * 16, 0.6);
        if (a && b && !isCoveredByModal()) {
          ngoc.dir = -scene.side;
          scene.phase = "flip";
          scene.timer = 0;
          if (onInteractFn) onInteractFn("react", { kind: "memory" });
        }
      } else if (t === 121) {
        spawnHeart(124, 110);
        spawnSparkle(124, 120);
      } else if (t >= 240) endScene(true);
    } else if (scene.kind === "banhmi") {
      if (scene.phase === "gather") {
        const b = ngocArrive(scene.home, 0.6);
        const a = khanhWalkTo(scene.home - scene.side * 16, 0.6);
        if (a && b) {
          scene.phase = "give";
          scene.timer = 0;
          ngoc.dir = -scene.side;
          if (onInteractFn) onInteractFn("react", { kind: "banhmi" });
        }
      } else if (scene.phase === "give") {
        if (t === 20) spawnHeart(Math.round((khanh.x + ngoc.x) / 2), khanh.y - 34);
        if (t >= 45) {
          scene.phase = "eat";
          scene.timer = 0;
        }
      } else {
        if (t % 90 === 70) spawnHeart(Math.round((khanh.x + ngoc.x) / 2), khanh.y - 36);
        if (t >= BANHMI_EAT) endScene(true);
      }
    } else if (scene.kind === "phone") {
      if (scene.phase === "gather") {
        scene.phase = "read";
        scene.timer = 0;
        if (onInteractFn) onInteractFn("react", { kind: "answer" });
      } else if (t === PHONE_READ + 10 || t === PHONE_READ + 50) {
        spawnHeart(khanh.x, khanh.y - 36);
      } else if (t >= PHONE_END) {
        endScene(true);
      }
    }
  }

  function updateCouple() {
    const c = COUPLE[scene.kind];
    const s = scene.side;
    const t = scene.timer;
    const midX = () => Math.round((khanh.x + ngoc.x) / 2);
    if (scene.phase === "gather") {
      const a = khanhWalkTo(scene.goal, 0.5);
      const b = ngocArrive(scene.goal + s * c.gap, 0.7);
      if (a && b) {
        scene.phase = scene.kind === "piggy" ? "hop" : "act";
        scene.timer = 0;
        ngoc.dir = -s;
        coupleAct();
      }
      return;
    }
    const kind = scene.kind;
    if (kind === "piggy") {
      if (scene.phase === "hop") {
        // she hops onto his back
        if (t === 1) {
          ngoc.x = khanh.x;
          scene.home = Math.round(khanh.x);
        }
        if (t >= 24) {
          scene.phase = "carry";
          scene.timer = 0;
          scene.goal = khanh.x > 124 ? COUPLE_SPOT.min : COUPLE_SPOT.max;
        }
      } else if (scene.phase === "carry" || scene.phase === "back") {
        const arrived = khanhWalkTo(scene.goal, 0.4);
        ngoc.x = khanh.x;
        if (t % 70 === 35) spawnHeart(khanh.x + 4, khanh.y - 44);
        if (arrived) {
          if (scene.phase === "carry") {
            scene.phase = "back";
            scene.goal = scene.home;
          } else {
            scene.phase = "down";
            scene.timer = 0;
            ngoc.x = Math.max(70, Math.min(180, khanh.x + (khanh.x > 130 ? -12 : 12)));
            ngoc.dir = ngoc.x > khanh.x ? -1 : 1;
          }
        }
      } else if (t >= 45) {
        endScene(true);
      }
      return;
    }
    if (kind === "earbuds") {
      if (t % 36 === 1) spawnMusicNote(t % 72 === 1 ? khanh.x : ngoc.x, 120);
    } else if (kind === "flower" && t === 95) {
      spawnHeart(ngoc.x, 119);
    } else if (kind === "plane" && t === 235) {
      spawnSparkle(ngoc.x, 120);
    } else if (kind === "five") {
      if (t === FIVE_CLAP) {
        const hx = khanh.x + s * 11;
        for (let i = 0; i < 4; i++) spawnSparkle(hx + (i - 1.5) * 3, khanh.y - 30 - (i % 2) * 3, i % 2 ? "#FFFFFF" : "#FFE066");
      }
    } else if (kind === "pat") {
      if (t % 60 === 40) spawnHeart(ngoc.x, ngoc.y - 36, "#F49CB8");
    } else if (kind === "kiss") {
      if (t === KISS_AT) for (let i = 0; i < 3; i++) spawnHeart(midX(), khanh.y - 34, i === 1 ? "#F49CB8" : "#E46B94");
    } else if (kind === "slowdance") {
      if (t % 45 === 10) spawnMusicNote(midX(), khanh.y - 40);
      if (t % 90 === 60) spawnHeart(midX(), khanh.y - 38);
    } else if (kind === "backhug") {
      if (t % 60 === 30) spawnHeart(midX(), khanh.y - 38);
    }
    if (t >= c.act) endScene(true);
  }

  // Ngọc's / Khánh's sprite drawn as one with the other's (slow dance, back hug, piggyback, the hug after the door): no
  // hats then
  function coupleCombined() {
    if (scene.kind === "escort") return scene.phase === "thanks";
    return (scene.kind === "slowdance" || scene.kind === "backhug" || scene.kind === "piggy") && scene.phase !== "gather" && scene.phase !== "down";
  }

  // ---- Ngọc sợ ma: Khánh walks her to the door with a torch and stands guard ----
  function canEscort() {
    const h = new Date().getHours();
    return h >= 19 && !isBedtime() && ghost.eveningDay !== todayKey() && !scene.kind && ngocFree() && khanhFree() && !isCoveredByModal();
  }

  function startEscort() {
    ghost.eveningDay = todayKey();
    ghost.hum = 0;
    startScene("escort");
  }

  function ghostSay(kind, extra = {}) {
    if (onInteractFn) onInteractFn("ghost", { kind, ...extra });
  }

  function updateEscort() {
    const t = scene.timer;
    const next = (phase) => {
      scene.phase = phase;
      scene.timer = 0;
    };
    if (ghost.hum > 0) {
      ghost.hum--;
      if (ghost.hum % 30 === 15) spawnMusicNote(khanh.x, khanh.y - 38);
    }
    if (scene.phase === "gather") {
      // she comes over to his left side and takes his arm
      if (ngocArrive(khanh.x - CLING_GAP, 0.6)) {
        next("ask");
        ngoc.dir = 1;
        ghostSay("ask");
      }
    } else if (scene.phase === "ask") {
      if (t === 50) {
        const lens = PixelSprites.torchLens(khanh.x, khanh.y, { dir: 1 });
        spawnSparkle(lens.x, lens.y, "#FFF3B0"); // click: the torch comes on
      }
      if (t >= ESCORT.ask) next("go");
    } else if (scene.phase === "go") {
      // to the door together, slowly, the torch lighting the way, her holding on to his arm
      const arrived = khanhWalkTo(GUARD_X, 0.45);
      ngoc.x = khanh.x - CLING_GAP;
      ngoc.dir = 1;
      if (arrived) next("out");
    } else if (scene.phase === "out") {
      if (ngocWalkTo(DOOR_X, 0.6)) next("wait");
    } else if (scene.phase === "wait") {
      // he stands guard with the light on; she calls from outside, he answers
      if (t === ESCORT.call) ghostSay("call");
      if (t === ESCORT.answer) ghostSay("answer");
      if (t >= ESCORT.wait) next("back");
    } else if (scene.phase === "back") {
      // she runs back in, straight into his arms (11 px = where the hug sprite puts her)
      if (ngocArrive(khanh.x - 11, 1.1)) {
        next("thanks");
        ngoc.dir = 1;
        ghostSay("thanks");
      }
    } else if (scene.phase === "thanks") {
      if (t % 30 === 10) spawnHeart(khanh.x - 6, khanh.y - 36);
      if (t >= ESCORT.thanks) endScene(true);
    }
  }

  // ---- Ngọc sợ ma, at night: she wakes up, shakes Khánh awake, and he walks her to the door half asleep ----
  // The night a trip belongs to: after midnight it is still the evening's date
  function nightKey() {
    const d = new Date();
    if (d.getHours() < 12) d.setDate(d.getDate() - 1);
    return d.toDateString();
  }

  // Both fast asleep in bed (not getting in, not just poked, no cuddle going on)
  function bothSoundAsleep() {
    const asleep = (p) => p.mode === "sleep" && p.fade === 0 && p.poke.show === 0 && p.poke.memory === 0;
    return asleep(ngoc) && asleep(khanh) && bedHug.timer === 0 && bedHug.t === 0 && !bedHug.pending;
  }

  function canNightTrip() {
    const h = new Date().getHours();
    return (h >= 23 || h < 5) && isBedtime() && ghost.nightKey !== nightKey() && !scene.kind && bothSoundAsleep() && !isCoveredByModal();
  }

  function startNight() {
    ghost.nightKey = nightKey();
    ghost.hum = 0;
    ghost.startle = 0;
    ghost.calm = 0;
    scene.kind = "night";
    scene.phase = "wake"; // they stay in bed (mode "sleep") until they get up
    scene.timer = 0;
    scene.who = "";
    scene.lap = false;
    scene.reason = "";
  }

  // Back in bed: both get in (fading in like at 22:00) and he cuddles her
  function finishNight() {
    putNgocToBed(BED_FADE);
    putKhanhToBed(BED_FADE);
    bedHug.pending = true; // updateBedHug starts the cuddle once both are lying down
    endScene(false);
    ghostSay("home");
  }

  // Up out of bed at the bedside (no fade, like getting up in the morning)
  function getUpForNight() {
    const side = bedside();
    ngoc.mode = "scene";
    ngoc.x = ngoc.targetX = side.ngoc;
    ngoc.y = NGOC_Y;
    ngoc.dir = 1;
    ngoc.state = "idle";
    ngoc.stateTimer = 0;
    ngoc.fade = 0;
    ngoc.hurry = false;
    ngoc.poke = newPoke();
    khanh.mode = "scene";
    khanh.x = khanh.targetX = side.khanh;
    khanh.state = "idle";
    khanh.stateTimer = 0;
    khanh.fade = 0;
    khanh.hurry = false;
    khanh.poke = newPoke();
  }

  function updateNight() {
    const t = scene.timer;
    const next = (phase) => {
      scene.phase = phase;
      scene.timer = 0;
    };
    if (ghost.hum > 0) {
      ghost.hum--;
      if (ghost.hum % 30 === 15) spawnMusicNote(khanh.x, khanh.y - 38);
    }
    if (ghost.startle > 0) ghost.startle--;
    if (scene.phase === "wake") {
      // still in bed: her eyes snap open, she lies still a moment, then shakes him; he stirs; they get up
      if (ngoc.mode !== "sleep" || khanh.mode !== "sleep" || bedHug.timer > 0 || bedHug.pending) {
        endScene(false); // a cuddle / anything else got in first: back to sleep, no trip tonight
        return;
      }
      if (t === NIGHT.open) ghostSay("wake");
      if (t >= NIGHT.wake) {
        getUpForNight();
        next("rise");
        ghostSay("rise");
      }
    } else if (scene.phase === "rise") {
      // she hurries to his left and takes his arm; he switches the torch on, yawning
      if (t === NIGHT.torch) {
        const lens = PixelSprites.torchLens(khanh.x, khanh.y, { dir: 1 });
        spawnSparkle(lens.x, lens.y, "#FFF3B0");
      }
      if (ngocArrive(khanh.x - CLING_GAP, 0.6) && t >= NIGHT.torch + 20) {
        ngoc.dir = 1;
        next("go");
      }
    } else if (scene.phase === "go") {
      // to the door, slower than in the evening (he is half asleep), the torch on the floor ahead
      const arrived = khanhWalkTo(GUARD_X, 0.35);
      ngoc.x = khanh.x - CLING_GAP;
      ngoc.dir = 1;
      if (arrived) next("out");
    } else if (scene.phase === "out") {
      if (ngocWalkTo(DOOR_X, 0.6)) next("wait");
    } else if (scene.phase === "wait") {
      // he nods off standing up; her call makes him jump; he answers
      if (t < NIGHT.call && ghost.hum === 0 && t % 90 === 45) spawnSleepZ(khanh.x + 6, khanh.y - 38);
      if (t === NIGHT.call) {
        ghostSay("callNight");
        ghost.startle = 45;
        spawnSweat(khanh.x + 7, khanh.y - 34);
      }
      if (t === NIGHT.answer) ghostSay("answerNight");
      if (t >= NIGHT.wait) next("back");
    } else if (scene.phase === "back") {
      // she runs back in and grabs his arm from behind (his right: they walk left now)
      if (ngocArrive(khanh.x + CLING_GAP, 1.1)) {
        ngoc.dir = -1;
        next("home");
      }
    } else if (scene.phase === "home") {
      const arrived = khanhWalkTo(bedside().khanh, 0.4);
      ngoc.x = khanh.x + CLING_GAP;
      ngoc.dir = -1;
      if (arrived) next("tuck");
    } else if (scene.phase === "tuck") {
      // she slips round him to her side of the bed, then they both get in
      if (ngocWalkTo(bedside().ngoc, 0.8)) finishNight();
    }
  }

  // ---- Ngọc sợ ma, at 22:00: Khánh checks under the bed and the window before she gets in ----
  // On the way to bed (the first hour of bedtime, both up and free, no cuddle asked for), rolled once a night in view
  function canBedCheck() {
    const h = new Date().getHours();
    return h === BEDTIME_HOUR && ghost.checkKey !== nightKey() && !scene.kind && !bedHug.pending && !isCoveredByModal()
      && (ngoc.mode === "wander" || ngoc.mode === "toBed") && ngoc.state !== "shy"
      && (khanh.mode === "free" || khanh.mode === "toBed") && khanh.puff === 0;
  }

  function maybeBedCheck() {
    if (!canBedCheck()) return;
    ghost.checkKey = nightKey();
    if (Math.random() < CHECK.chance) startBedCheck();
  }

  function startBedCheck() {
    ghost.checkKey = nightKey();
    startScene("bedcheck");
  }

  function updateBedCheck() {
    const t = scene.timer;
    const next = (phase) => {
      scene.phase = phase;
      scene.timer = 0;
    };
    const side = bedside();
    if (scene.phase === "gather") {
      // both to the bed: he stops at his bedside spot, she hides behind him (his right)
      const a = khanhWalkTo(side.khanh, 0.5);
      const b = ngocArrive(side.khanh + CLING_GAP, 0.6);
      if (a && b) {
        ngoc.dir = -1;
        next("under");
        ghostSay("check");
        const lens = PixelSprites.torchLens(khanh.x, khanh.y, { dir: -1 });
        spawnSparkle(lens.x, lens.y, "#FFF3B0");
      }
    } else if (scene.phase === "under") {
      if (t >= CHECK.under) next("window");
    } else if (scene.phase === "window") {
      if (t >= CHECK.window) {
        next("clear");
        ghostSay("clear");
      }
    } else if (scene.phase === "clear") {
      if (t % 40 === 20) spawnHeart(ngoc.x, ngoc.y - 34, "#F49CB8");
      if (t >= CHECK.clear) next("tuck");
    } else if (scene.phase === "tuck") {
      // she slips round him to her side of the bed, then they both get in
      if (ngocWalkTo(side.ngoc, 0.8)) {
        putNgocToBed(BED_FADE);
        putKhanhToBed(BED_FADE);
        endScene(false);
      }
    }
  }

  // ---- Ngọc sợ ma: the ghost at the window (a plastic bag), after three quick taps on the glass at night ----
  // Returns true when this was the third quick tap and the fright started
  function registerWindowTap() {
    winTaps.count = winTaps.memory > 0 ? winTaps.count + 1 : 1;
    winTaps.memory = 150;
    if (winTaps.count < 3) return false;
    winTaps.count = 0;
    winTaps.memory = 0;
    return startFright();
  }

  function canFright() {
    if (getActiveTimeOfDay() !== "night" || ghost.frightKey === nightKey() || scene.kind || bag.phase) return "";
    if (!isBedtime() && ngocFree() && khanhFree()) return "awake";
    if (isBedtime() && ngoc.mode === "sleep" && khanh.mode === "sleep" && ngoc.fade === 0 && khanh.fade === 0) return "asleep";
    return "";
  }

  function startFright() {
    const how = canFright();
    if (!how) return false;
    ghost.frightKey = nightKey();
    bag.phase = "fly";
    bag.timer = 0;
    bag.x = 150;
    bag.y = 30;
    if (how === "awake") {
      startScene("fright");
      scene.phase = "notice";
      scene.side = khanh.x < 120 ? -1 : 1; // she hides on his side away from the window
    } else {
      // both stay asleep in bed; she hides under the blanket, he cuddles her
      scene.kind = "fright";
      scene.phase = "hide";
      scene.timer = 0;
      scene.who = "asleep";
      scene.lap = false;
      scene.reason = "";
    }
    return true;
  }

  // The bag: flutters across the glass to the flame-tree branch, hangs there, then the wind takes it up and away
  function updateBag() {
    if (winTaps.memory > 0 && --winTaps.memory === 0) winTaps.count = 0;
    if (!bag.phase) return;
    bag.timer++;
    if (bag.phase === "fly") {
      const t = Math.min(1, bag.timer / FRIGHT.fly);
      bag.x = 150 + (BAG_CAUGHT.x - 150) * t;
      bag.y = 30 + (BAG_CAUGHT.y - 30) * t + (calmMotion() ? 0 : Math.sin(bag.timer * 0.2) * 4 * (1 - t));
      if (bag.timer >= FRIGHT.fly) {
        bag.phase = "caught";
        bag.x = BAG_CAUGHT.x;
        bag.y = BAG_CAUGHT.y;
      }
    } else if (bag.phase === "away") {
      bag.x += 0.5;
      bag.y -= 0.35;
      if (bag.y < WIN_GLASS.y0 - 12 || bag.x > WIN_GLASS.x1) bag.phase = "";
    }
  }

  function updateFright() {
    const t = scene.timer;
    const next = (phase) => {
      scene.phase = phase;
      scene.timer = 0;
    };
    if (scene.phase === "hide") {
      // asleep: if they are not both in bed any more (a poke is fine), it is over
      if (ngoc.mode !== "sleep" || khanh.mode !== "sleep") {
        if (bag.phase) bag.phase = "away";
        endScene(false);
        return;
      }
      if (t >= FRIGHT.cuddle) {
        startBedHug(); // he pulls her in without waking up
        ghostSay("hideAsleep");
        bag.phase = "away";
        endScene(false);
      }
    } else if (scene.phase === "notice") {
      // she sees it, jumps and screams
      if (t === FRIGHT.jump) {
        spawnBang(ngoc.x + 1, ngoc.y - 40);
        ghostSay("scream");
      }
      if (t >= FRIGHT.jump + FRIGHT.startle) next("run");
    } else if (scene.phase === "run") {
      if (ngocArrive(khanh.x + scene.side * CLING_GAP, 1.2)) {
        ngoc.dir = -scene.side;
        next("light");
      }
    } else if (scene.phase === "light") {
      // the torch on the thing in the tree: a plastic bag
      if (t === FRIGHT.reveal) ghostSay("reveal");
      if (t >= FRIGHT.light) {
        bag.phase = "away";
        next("pout");
      }
    } else if (scene.phase === "pout") {
      if (t === FRIGHT.pout) ghostSay("pout");
      if (t >= FRIGHT.end) endScene(true);
    }
  }

  // Once a night, after both have slept a minute in view: every 10 s a chance she wakes up (updateCharacters)
  function rollNightTrip() {
    ghost.calm = bothSoundAsleep() && !isCoveredByModal() && !scene.kind ? ghost.calm + 1 : 0;
    if (ghost.calm >= NIGHT.calm && ghost.calm % NIGHT.roll === 0 && canNightTrip() && Math.random() < NIGHT.chance) startNight();
  }

  // Tests: start a hidden scene now if it fits; returns whether it started
  function startGhost(kind) {
    if (kind === "escort" && canEscort()) startEscort();
    else if (kind === "night" && canNightTrip()) startNight();
    else if (kind === "bedcheck" && canBedCheck()) startBedCheck();
    else if (kind === "fright") return startFright();
    else return false;
    return true;
  }

  // Where to stand in front of the mirror: left of the tea table when the table stands in front of the mirror
  function mirrorSpot() {
    return placedHas("tea_table") ? 181 : SPOT.mirror;
  }

  // Starts an activity if it can start now (used by tests); returns whether it started
  function startActivity(kind) {
    if (!canStart(kind)) return false;
    startScene(kind);
    return true;
  }

  // Middle of the pair (for hearts)
  function sceneMid() {
    return seated() ? 170 : Math.round((khanh.x + ngoc.x) / 2);
  }

  // Someone changed clothes in the shop: they show it off in the mirror once the shop is closed
  function showOutfit(who) {
    if (!["ngoc", "khanh", "bong"].includes(who)) return;
    if (!pendingOutfits.includes(who)) pendingOutfits.push(who);
  }

  function startPendingOutfit() {
    if (!pendingOutfits.length || isCoveredByModal()) return;
    if (isBedtime()) {
      pendingOutfits.length = 0; // asleep: no fashion show tonight
      return;
    }
    const who = pendingOutfits[0];
    if (who === "bong") {
      if (!bongFree()) return;
      pendingOutfits.shift();
      startBongToy("mirror");
      return;
    }
    if (scene.kind) return;
    if (who === "ngoc" ? !ngocFree() : !khanhFree()) return;
    pendingOutfits.shift();
    startScene("mirror", who);
  }

  // ---- Bông's toys ----
  function startBongToy(toy) {
    bong.mode = "toy";
    bong.toy = toy;
    bong.phase = "walk";
    bong.timer = 0;
  }

  function endBongToy(hop) {
    const wasLap = bong.toy === "lap" && bong.phase === "lap";
    bong.mode = "free";
    bong.toy = "";
    bong.phase = "";
    bong.timer = 0;
    bong.y = 164;
    if (wasLap) bong.x = 186; // hops down beside the bean bag
    bong.state = hop ? "happy" : "idle";
    bong.stateTimer = hop ? 40 : 0;
    bong.pauseTimer = 120;
    bong.targetX = bong.x;
  }

  function bongWalkTo(goalX) {
    const dx = goalX - bong.x;
    if (Math.abs(dx) > 0.45) {
      bong.state = "walk";
      bong.dir = dx > 0 ? 1 : -1;
      bong.x += bong.dir * 0.45;
      return false;
    }
    bong.x = goalX;
    return true;
  }

  // Bông curled up on the cat tree's top perch, or on Ngọc's lap
  function bongCurledUp() {
    return bong.mode === "toy" && (((bong.toy === "tree" || bong.toy === "bed") && bong.phase === "nap") || (bong.toy === "lap" && bong.phase === "lap"));
  }

  function updateBongToy() {
    bong.timer++;
    if (bong.purr > 0) bong.purr--;
    const t = bong.toy;
    if (t === "paperBag") {
      if (bong.phase === "walk") {
        if (bongWalkTo(124) && !isCoveredByModal()) {
          bong.phase = "hide";
          bong.state = "idle";
          bong.timer = 0;
          if (onInteractFn) onInteractFn("react", { kind: "hide" });
        }
      } else if (bong.phase === "hide") {
        if (bong.timer % 80 === 25) spawnSparkle(bong.x + 10, bong.y - 20);
        if (bong.timer >= 360) endBongToy(true);
      } else if (bong.timer >= 80) endBongToy(true);
      return;
    }
    if (t === "meal") {
      // meal time: she sits at Khánh's side and begs (looks up at him, now and then paws at his knee) until it is over;
      // fed or not, she trots off happy when they finish
      if (scene.kind !== "meal" || scene.phase === "done") {
        endBongToy(scene.kind === "meal");
      } else if (bong.phase === "walk") {
        if (bongWalkTo(MEAL.bong)) {
          bong.phase = "beg";
          bong.timer = 0;
          bong.dir = 1;
        }
      } else if (bong.stateTimer === 0) {
        bong.state = bong.timer % 140 >= 100 ? "reach" : "lookUp";
      }
      return;
    }
    if (t === "bird") {
      // the sparrow on the sill: she trots under it and stares, then stands up pawing at the wall
      if (sky.kind !== "sparrow" || sky.leaving) {
        endBongToy(false);
      } else if (bong.phase === "walk") {
        if (bongWalkTo(Math.max(94, Math.min(118, Math.round(sky.tx))))) {
          bong.phase = "watch";
          bong.timer = 0;
          spawnBang(bong.x, bong.y - 24);
        }
      } else if (bong.stateTimer === 0) {
        bong.state = bong.timer % 100 >= 60 ? "reach" : "lookUp";
      }
      return;
    }
    if (t === "bed") {
      // dropped on the bed: a nap on their feet (~8 s), then a hop down to the floor
      if (bong.phase === "nap") {
        if (bong.timer % 120 === 60) spawnSleepZ(BED.feet.x + 6, BED.feet.y - 12);
        if (bong.timer >= 480) {
          bong.phase = "down";
          bong.timer = 0;
        }
      } else {
        const k = Math.min(1, bong.timer / 24);
        bong.x = BED.feet.x + 10 * k;
        bong.y = BED.feet.y + 22 * k - Math.sin(k * Math.PI) * 8;
        bong.state = "walk";
        if (k >= 1) endBongToy(true);
      }
      return;
    }
    if (t === "tree") {
      if (bong.phase === "walk") {
        if (bongWalkTo(SPOT.tree)) {
          bong.phase = "up";
          bong.timer = 0;
        }
      } else if (bong.phase === "up" || bong.phase === "down") {
        // a hop in an arc up to the top perch (or back down to the floor)
        const k = Math.min(1, bong.timer / 24);
        const from = bong.phase === "up" ? { x: SPOT.tree, y: 164 } : SPOT.perch;
        const to = bong.phase === "up" ? SPOT.perch : { x: SPOT.tree - 4, y: 164 };
        bong.x = from.x + (to.x - from.x) * k;
        bong.y = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 10;
        bong.state = "walk";
        if (k >= 1) {
          if (bong.phase === "up") {
            bong.phase = "nap";
            bong.timer = 0;
          } else {
            endBongToy(false);
          }
        }
      } else {
        if (bong.timer % 120 === 60) spawnSleepZ(SPOT.perch.x + 6, SPOT.perch.y - 12);
        if (bong.timer >= 540) {
          bong.phase = "down";
          bong.timer = 0;
        }
      }
    } else if (t === "fish") {
      if (bong.phase === "walk") {
        if (bongWalkTo(SPOT.fish)) {
          bong.phase = "watch";
          bong.timer = 0;
        }
      } else {
        // gazes up at the goldfish, then stands up on her hind legs and paws at the wall
        if (bong.stateTimer === 0) bong.state = bong.timer % 80 >= 40 ? "reach" : "lookUp";
        if (bong.timer >= 320) endBongToy(false);
      }
    } else if (t === "mirror") {
      const has = placedHas("mirror");
      if (bong.phase === "walk") {
        if (!has || bongWalkTo(mirrorSpot() + 2)) {
          bong.phase = "admire";
          bong.timer = 0;
          if (onInteractFn) onInteractFn("mirror", { person: "bong" });
        }
      } else {
        if (bong.stateTimer === 0) bong.state = bong.timer < 60 ? "lookUp" : "happy";
        if (bong.timer % 40 === 10) spawnSparkle(has ? 229 : bong.x, has ? 128 : bong.y - 20);
        if (bong.timer >= 180) endBongToy(false);
      }
    } else if (t === "zoom") {
      // full speed to one end of the room, the other, and back, galloping, dust behind her; then she flops, happy
      if (bong.phase === "run") {
        const goal = ZOOM_LEGS[bong.leg];
        const dx = goal - bong.x;
        bong.state = "walk";
        bong.dir = dx > 0 ? 1 : -1;
        bong.x += Math.max(-2, Math.min(2, dx));
        bong.y = 164 - (Math.floor(bong.timer / 4) % 2);
        if (bong.timer % 6 === 0) spawnDust(bong.x - bong.dir * 7, 163);
        if (bong.x === goal) {
          bong.leg++;
          if (bong.leg >= ZOOM_LEGS.length) {
            bong.phase = "flop";
            bong.timer = 0;
            bong.y = 164;
            bong.state = "happy";
            bong.stateTimer = 70;
          }
        }
      } else if (bong.timer >= 70) {
        endBongToy(false);
      }
    } else if (t === "box") {
      // walks up to the box, hops in, hides low (the box shuffles) and peeks out over the rim, hops out again
      if (!boxOut()) {
        endBongToy(false);
      } else if (bong.phase === "walk") {
        const side = bong.x < BOX.x ? -1 : 1;
        if (bongWalkTo(BOX.x + side * 14)) {
          bong.phase = "hopIn";
          bong.timer = 0;
          bong.leg = side;
        }
      } else if (bong.phase === "hopIn" || bong.phase === "hopOut") {
        const k = Math.min(1, bong.timer / 24);
        const outside = BOX.x + bong.leg * 14;
        const [x0, x1] = bong.phase === "hopIn" ? [outside, BOX.x] : [BOX.x, outside];
        bong.x = x0 + (x1 - x0) * k;
        bong.y = 164 - Math.sin(k * Math.PI) * 10;
        bong.state = "walk";
        if (k >= 1) {
          if (bong.phase === "hopIn") {
            bong.phase = "in";
            bong.timer = 0;
            bong.state = "idle";
            if (onInteractFn) onInteractFn("routine", { kind: "box" });
          } else {
            endBongToy(true);
          }
        }
      } else if (bong.phase === "in") {
        const hide = bong.timer % 120 >= 70;
        bong.y = hide ? 168 : 164;
        if (bong.stateTimer === 0) bong.state = hide ? "idle" : bong.timer % 120 < 35 ? "idle" : "lookUp";
        if (bong.timer >= 360) {
          bong.phase = "hopOut";
          bong.timer = 0;
        }
      }
    } else if (t === "lap") {
      if (!seated()) {
        endBongToy(true);
      } else if (bong.phase === "walk") {
        if (bongWalkTo(SPOT.seatN + 2)) {
          bong.phase = "lap";
          bong.y = 172;
          scene.lap = true;
        }
      }
    } else if (t === "laser") {
      updateBongLaser();
    } else if (t === "paw") {
      updateBongPaw();
    } else if (t === "party") {
      // she trots over between them and hops to the music, turning this way and that
      if (scene.kind !== "party") {
        endBongToy(true);
      } else if (bong.phase === "walk") {
        if (bongWalkTo(PARTY.bong)) {
          bong.phase = "wait";
          bong.state = "idle";
        }
      } else if (scene.phase === "dance") {
        bong.state = bong.timer % 40 < 24 ? "happy" : "idle";
        if (bong.timer % 40 === 0) bong.dir = -bong.dir;
      } else {
        bong.state = "idle";
      }
    } else if (t === "belly") {
      if (bong.phase === "roll") {
        // on her back, paws in the air, tail swishing slowly; she rolls back over if nobody touches her belly
        bong.state = "belly";
        if (bong.timer >= BELLY.roll) endBongToy(false);
      } else if (bong.phase === "trap") {
        bong.state = "trap";
        if (bong.timer >= BELLY.trap) {
          // springs up and dashes off to the other side
          bong.phase = "run";
          bong.timer = 0;
          const away = bong.x < 122 ? 1 : -1;
          bong.runX = Math.max(64, Math.min(179, bong.x + away * 64));
          bong.dir = away;
          spawnBang(bong.x, bong.y - 22);
        }
      } else if (bong.phase === "run") {
        const dx = bong.runX - bong.x;
        bong.state = "walk";
        bong.dir = dx >= 0 ? 1 : -1;
        bong.x += Math.max(-BELLY.run, Math.min(BELLY.run, dx));
        if (bong.timer % 5 === 0) spawnDust(bong.x - bong.dir * 7, 163);
        if (Math.abs(dx) <= BELLY.run) endBongToy(false);
      }
    }
  }

  // She rolls onto her back where she stands (only on the open floor, not at her own bed)
  function canBelly() {
    return bong.mode === "free" && bong.bellyCool === 0 && !isBedtime() && bong.x >= 64 && bong.x <= 179 && bong.y === 164;
  }

  function startBelly() {
    startBongToy("belly");
    bong.phase = "roll";
    bong.targetX = bong.x;
    bong.bellyCool = BELLY.cool;
    spawnHeart(bong.x + 4, bong.y - 12, "#F49CB8");
  }

  // Which part of her a tap at (cx, cy) touched (standing on the floor); "" = the old pet (curled up, playing…)
  function bongPart(cx, cy) {
    if (bong.mode === "toy" && bong.toy === "belly") return bong.phase === "roll" ? "belly" : "";
    if (bong.mode !== "free") return "";
    const dx = cx - bong.x;
    const dy = cy - bong.y;
    const back = bong.dir >= 0 ? -1 : 1; // her tail sticks out behind her
    if (dx * back >= 6 && dy >= -12) return "tail";
    if (dy <= -9) return "head";
    if (dy <= -5 && Math.abs(dx) <= 4) return "chin";
    return "back";
  }

  function bongPartReact(part) {
    if (part === "head" || part === "chin") {
      bong.state = part === "head" ? "headPet" : "chin";
      bong.stateTimer = 100;
      bong.targetX = bong.x;
      bong.pauseTimer = Math.max(bong.pauseTimer, 30);
      spawnHeart(bong.x, bong.y - 18, "#F49CB8");
      spawnHeart(bong.x, bong.y - 14, "#F49CB8");
    } else if (part === "tail") {
      // puffed up and lashing for 1 s, then she walks off the way she faces (or the other way near a wall)
      bong.state = "annoyed";
      bong.stateTimer = 60;
      let goal = bong.x + bong.dir * 40;
      if (goal < 64 || goal > 179) goal = bong.x - bong.dir * 40;
      bong.targetX = Math.max(64, Math.min(179, goal));
      bong.pauseTimer = 0;
      spawnBang(bong.x + (bong.dir >= 0 ? 6 : -6), bong.y - 22);
    } else if (part === "belly") {
      bong.phase = "trap";
      bong.timer = 0;
    }
  }

  // ---- The laser dot ----
  // Bông awake on the floor and free to play (not napping, in the box, doing the zoomies, being carried)
  function canLaser() {
    if (isBedtime() || laser.on) return false;
    if (bong.mode === "free") return true;
    return bong.mode === "toy" && !bongCurledUp() && !bongInBox() && !["zoom", "lap", "laser", "paw"].includes(bong.toy);
  }

  // Open floor: not on anyone, not on the plant, the tea table, the bean bag or the box
  function onOpenFloor(p) {
    if (p.x < 26 || p.x > 226 || p.y < 150 || p.y > 192) return false;
    if (onBongStanding(p) || onKhanhStanding(p) || onNgocStanding(p)) return false;
    const inBox = (b) => p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
    if (placedHas("tea_table") && inBox({ x0: 186, x1: 222, y0: 140, y1: 164 })) return false;
    if (placedHas("bean_bag") && inBox({ x0: 156, x1: 182, y0: 165, y1: 185 })) return false;
    return !(boxOut() && inBox(BOX.hit));
  }

  // The dot stays on Bông's strip of floor (she runs along it), just above the finger, so the finger never hides it
  function moveLaser(p) {
    laser.x = Math.max(30, Math.min(222, p.x));
    laser.y = Math.max(154, Math.min(165, p.y - 10));
  }

  // Her front paws reach ~6 px ahead of her middle: that is where the dot should be when she pins it
  const pawX = () => bong.x + bong.dir * 6;

  function startLaser(x, y) {
    laser.on = true;
    laser.pounced = false;
    moveLaser({ x, y });
    if (bong.mode === "toy") endBongToy(false);
    if (ngoc.mode === "toBong" || ngoc.mode === "pet") endNgocActivity(false);
    startBongToy("laser");
    bong.phase = "stalk";
    bong.blink = 0;
  }

  function updateBongLaser() {
    if (!laser.on && bong.phase !== "search") {
      bong.phase = "search"; // the dot vanished
      bong.timer = 0;
      bong.y = 164;
      spawnBang(bong.x, bong.y - 22);
    }
    const goal = Math.max(40, Math.min(214, laser.x));
    if (bong.phase === "stalk") {
      const dx = goal - bong.x;
      if (Math.abs(dx) > LASER.near) {
        bong.state = "walk";
        bong.dir = dx > 0 ? 1 : -1;
        bong.x += bong.dir * LASER.trot;
        if (bong.timer % 8 === 0) spawnDust(bong.x - bong.dir * 7, 163);
      } else {
        bong.dir = dx >= 0 ? 1 : -1;
        bong.phase = "crouch";
        bong.timer = 0;
      }
    } else if (bong.phase === "crouch") {
      bong.state = "crouch";
      if (Math.abs(goal - bong.x) > LASER.near * 2.5) {
        bong.phase = "stalk"; // it ran off: after it
        bong.timer = 0;
      } else if (bong.timer >= LASER.crouch) {
        bong.phase = "pounce";
        bong.timer = 0;
        bong.dir = goal >= bong.x ? 1 : -1;
        bong.fromX = bong.x;
        bong.runX = Math.max(24, Math.min(214, goal - bong.dir * 6)); // lands with her paws on it
      }
    } else if (bong.phase === "pounce") {
      const k = Math.min(1, bong.timer / LASER.pounce);
      bong.state = "pounce";
      bong.x = bong.fromX + (bong.runX - bong.fromX) * k;
      bong.y = 164 - Math.sin(k * Math.PI) * 10;
      if (k >= 1) {
        bong.y = 164;
        bong.timer = 0;
        if (!laser.pounced) {
          laser.pounced = true;
          if (onInteractFn) onInteractFn("bongGesture", { kind: "laser" });
        }
        // the dot still under her paws: she pins it; it slipped away: after it again
        bong.phase = Math.abs(goal - pawX()) <= 6 ? "pin" : "stalk";
        if (bong.phase === "pin") spawnSparkle(goal, laser.y - 4, "#FF6B6B");
      }
    } else if (bong.phase === "pin") {
      bong.state = "pin";
      if (bong.timer >= LASER.pin || Math.abs(goal - pawX()) > LASER.near) {
        bong.phase = "stalk";
        bong.timer = 0;
      }
    } else if (bong.phase === "search") {
      // where did it go? she looks one way, then the other
      bong.state = bong.timer % 60 < 40 ? "lookUp" : "idle";
      if (bong.timer % 50 === 25) bong.dir = -bong.dir;
      if (bong.timer >= LASER.search) endBongToy(false);
    }
  }

  // ---- Left alone: Bông paws the screen ----
  function touchedApp() {
    paw.idle = 0;
  }

  function updatePawIdle() {
    if (!isCoveredByModal()) paw.idle++; // only while the room is in view
    if (paw.idle >= PAW.idle && bongFree() && !isBedtime()) {
      paw.idle = 0;
      startBongToy("paw");
      // to the front, clear of the bean bag
      bong.runX = Math.max(60, Math.min(placedHas("bean_bag") ? 146 : 180, Math.round(bong.x)));
    }
    for (const p of paw.prints) p.life--;
    if (paw.prints.length && paw.prints[0].life <= 0) paw.prints = paw.prints.filter((p) => p.life > 0);
  }

  function updateBongPaw() {
    if (bong.phase === "walk") {
      // over to her spot, then right up to the front of the room
      if (!bongWalkTo(bong.runX)) return;
      bong.state = "walk";
      bong.y = Math.min(PAW.front, bong.y + PAW.down);
      if (bong.y >= PAW.front) {
        bong.phase = "pat";
        bong.timer = 0;
      }
    } else if (bong.phase === "pat") {
      // up on her hind legs, patting the glass: a print where each paw lands (left, right, left, right)
      bong.state = "reach";
      if (bong.timer % 30 === 20 && bong.timer < 140) {
        const left = paw.prints.length % 2 === 0;
        paw.prints.push({ x: Math.round(bong.x) + (left ? -4 : 4), y: PAW.front - 22 + (bong.timer % 60 === 20 ? 0 : 2), life: PAW.fade });
      }
      if (bong.timer === 30 && onInteractFn) onInteractFn("bongGesture", { kind: "paw" });
      if (bong.timer >= PAW.pat) bong.phase = "back";
    } else if (bong.phase === "back") {
      bong.state = "walk";
      bong.y = Math.max(164, bong.y - PAW.down);
      if (bong.y <= 164) endBongToy(false);
    }
  }

  // Paw prints on the glass: over everything, even the night tint (they are on the screen, not in the room)
  function drawPawPrints() {
    const px = PixelSprites.px;
    for (const p of paw.prints) {
      const a = (Math.min(1, p.life / 120) * 0.55).toFixed(3);
      const c = "rgba(255, 246, 250, " + a + ")";
      px(ctx, p.x - 2, p.y + 1, 5, 3, c); // pad
      px(ctx, p.x - 1, p.y + 4, 3, 1, c);
      px(ctx, p.x - 2, p.y - 1, 1, 1, c); // toes
      px(ctx, p.x, p.y - 2, 1, 1, c);
      px(ctx, p.x + 2, p.y - 1, 1, 1, c);
    }
  }

  // The red dot (drawn over everyone, under the night tint)
  function drawLaserDot() {
    if (!laser.on) return;
    const x = Math.round(laser.x);
    const y = Math.round(laser.y);
    const px = PixelSprites.px;
    px(ctx, x - 2, y - 1, 4, 2, "rgba(255, 70, 70, 0.35)");
    px(ctx, x - 1, y - 2, 2, 4, "rgba(255, 70, 70, 0.35)");
    px(ctx, x - 1, y - 1, 2, 2, "#FF2A2A");
    px(ctx, x - 1, y - 1, 1, 1, "#FFB3B3");
  }

  // Tests: a hidden Bông moment now, if it fits ("belly")
  function startBongSecret(kind) {
    if (kind === "belly" && canBelly()) {
      startBelly();
      return true;
    }
    return false;
  }

  // ---- Rare sights at the window ----
  function canSky(kind) {
    if (sky.kind) return false;
    const tod = getActiveTimeOfDay();
    const raining = isRainingNow();
    if (kind === "star") return tod === "night" && !raining;
    if (kind === "rainbow") return tod !== "night" && !raining;
    if (kind === "sparrow" || kind === "butterfly") return tod !== "night" && !raining;
    return false;
  }

  // Starts a sight if it fits now (also used by tests); returns whether it started
  function startSky(kind) {
    if (!canSky(kind)) return false;
    Object.assign(sky, { kind, phase: "in", timer: 0, leaving: false, wished: false });
    if (kind === "star") {
      sky.x = 154;
      sky.y = 44 + Math.floor(Math.random() * 5); // under the moon, sinking behind the hills
    } else if (kind === "sparrow") {
      sky.x = 86;
      sky.y = 36;
      sky.tx = 98 + Math.floor(Math.random() * 14);
      if (bong.mode === "free") startBongToy("bird");
    } else if (kind === "butterfly") {
      sky.x = 120;
      sky.y = 50;
      sky.phase = "fly";
      sky.tx = 60 + Math.floor(Math.random() * 130);
      sky.ty = 70 + Math.floor(Math.random() * 70);
    } else if (kind === "rainbow" && ngoc.mode === "wander" && ngoc.state !== "shy" && !scene.kind) {
      ngoc.mode = "toWindow"; // she goes to look at it
    }
    if (kind !== "star" && onInteractFn) onInteractFn("sky", { kind });
    return true;
  }

  function endSky() {
    sky.kind = "";
    sky.phase = "";
    sky.timer = 0;
    sky.next = skyGap(10800, 21600);
  }

  function updateSky() {
    const raining = isRainingNow();
    if (raining) {
      sky.rainSteps++;
    } else {
      if (sky.rainSteps >= 3600 && !sky.kind) startSky("rainbow");
      sky.rainSteps = 0;
    }
    if (!sky.kind) {
      if (--sky.next > 0) return;
      const options = ["star", "sparrow", "butterfly"].filter(canSky);
      if (options.length) startSky(options[Math.floor(Math.random() * options.length)]);
      else sky.next = SKY_RETRY;
      return;
    }
    sky.timer++;
    if (sky.kind === "star") {
      if (sky.timer <= STAR_FLIGHT) {
        sky.x -= 0.62;
        sky.y += 0.3;
      }
      if (sky.timer >= SKY_LEN.star) endSky();
    } else if (sky.kind === "rainbow") {
      if (sky.timer >= SKY_LEN.rainbow || raining) endSky();
    } else if (sky.kind === "sparrow") {
      if (sky.leaving) {
        // off up and away through the top right of the window
        sky.x += 1.1;
        sky.y -= 1.2;
        if (sky.y < 22) endSky();
      } else if (sky.y < 85) {
        // gliding down onto the sill
        sky.x += (sky.tx - sky.x) * 0.06;
        sky.y = Math.min(85, sky.y + 1.2);
      } else {
        // hops along the sill now and then, pecks in between
        if (sky.timer % 100 === 50) sky.tx = Math.max(92, Math.min(118, sky.tx + (Math.random() < 0.5 ? -5 : 5)));
        if (Math.abs(sky.tx - sky.x) > 0.3) sky.x += sky.tx > sky.x ? 0.5 : -0.5;
        if (sky.timer >= SKY_LEN.sparrow) sky.leaving = true;
      }
    } else if (sky.kind === "butterfly") {
      const speed = sky.phase === "out" && sky.leaving ? 1.4 : 0.55;
      const dx = sky.tx - sky.x;
      const dy = sky.ty - sky.y;
      const dist = Math.hypot(dx, dy);
      if (sky.phase === "rest") {
        if (sky.timer >= 180) {
          sky.phase = "out";
          sky.tx = 120;
          sky.ty = 38;
        }
      } else if (dist > speed) {
        sky.x += (dx / dist) * speed;
        sky.y += (dy / dist) * speed;
      } else if (sky.phase === "fly") {
        // a few random stops round the room, then the shared plant's pot
        if (sky.timer < 540) {
          sky.tx = 50 + Math.floor(Math.random() * 150);
          sky.ty = 66 + Math.floor(Math.random() * 80);
        } else {
          sky.phase = "toPlant";
          sky.tx = 11;
          sky.ty = 176;
        }
      } else if (sky.phase === "toPlant") {
        sky.phase = "rest";
        sky.timer = 0;
      } else {
        endSky(); // out through the window
      }
      if (sky.phase === "out") sky.leaving = true;
    }
  }

  // ---- Thunderstorm ----
  function isStormNow() {
    const w = window.WeatherEngine ? WeatherEngine.getWeather() : null;
    return !!(w && [95, 96, 99].includes(w.weatherCode));
  }

  function updateStorm() {
    if (storm.flash > 0) storm.flash--;
    if (!isStormNow()) {
      storm.next = 300; // the first clap comes ~5 s after a storm starts
      return;
    }
    storm.next--;
    if (storm.next > 0) return;
    storm.next = 720 + Math.floor(Math.random() * 900);
    storm.flash = 12;
    thunderClap();
  }

  function thunderClap() {
    let reacted = false;
    if (ngoc.mode === "sleep" && khanh.mode === "sleep") {
      startBedHug(); // he pulls her in for a cuddle
      reacted = true;
    } else if (!["sleep", "toBed", "toKhanh", "hug", "stretch", "startle"].includes(ngoc.mode) && (khanh.mode === "free" || khanh.mode === "scene")) {
      endScene(false);
      ngoc.mode = "startle";
      ngoc.state = "startle";
      ngoc.stateTimer = 0;
      ngoc.modeTimer = 24;
      spawnBang(ngoc.x + 1, ngoc.y - 40);
      reacted = true;
    }
    if (bong.mode === "toy" && bong.toy === "belly") endBongToy(false); // a clap of thunder: she rolls back onto her feet
    if (bong.mode === "free" || (bong.mode === "toy" && !bongCurledUp())) {
      spawnBang(bong.x, bong.y - 24);
      bong.state = "happy";
      bong.stateTimer = 30;
    }
    if (reacted && frame - storm.lastSpeech > 10800 && onInteractFn) {
      storm.lastSpeech = frame;
      onInteractFn("thunder", { asleep: ngoc.mode === "sleep" });
    }
  }

  // Hot (≥ 33 °C): they fan themselves; cold (≤ 15 °C): a mug of cocoa
  function weatherProp() {
    const w = window.WeatherEngine ? WeatherEngine.getWeather() : null;
    if (!w || typeof w.temp !== "number") return "";
    if (w.temp >= 33) return "fan";
    if (w.temp <= 15) return "mug";
    return "";
  }

  // Three quick taps on Ngọc (less than 2.5 s apart) make her shy
  function registerNgocTap() {
    ngoc.taps = ngoc.tapMemory > 0 ? ngoc.taps + 1 : 1;
    ngoc.tapMemory = 150;
    if (ngoc.taps >= 3) {
      ngoc.taps = 0;
      ngoc.tapMemory = 0;
      return true;
    }
    return false;
  }

  function updateKhanh(bedtime) {
    if (khanh.mode === "sleep") {
      if (!bedtime) {
        startKhanhStretch();
        return;
      }
      tickSleeper(khanh);
      const face = sleeperFace(khanh);
      if (frame % 120 === 60 && (face === "sleep" || face === "away")) spawnSleepZ(khanhBedX() + 5, 112);
      return;
    }
    if (khanh.mode === "stretch") {
      khanh.modeTimer--;
      if (khanh.modeTimer <= 0) {
        khanh.mode = "free";
        khanh.state = "idle";
        khanh.stateTimer = 0;
        khanh.targetX = khanh.x;
      }
      return;
    }
    if (khanh.stateTimer > 0) {
      khanh.stateTimer--;
      if (khanh.stateTimer === 0) khanh.state = "idle";
    }
    if (khanh.mode === "scene") return; // updateScene moves him
    if (khanh.state === "dance" && khanh.stateTimer % 40 === 20) spawnMusicNote(khanh.x, khanh.y - 38);
    if (khanh.puff > 0) {
      // "phù…": fans himself on the spot for a moment after too many hugs
      khanh.puff--;
      khanh.targetX = khanh.x;
      if (khanh.puff % 45 === 30) spawnSweat(khanh.x + 7, khanh.y - 34);
    }
    const heldByHug = ngoc.mode === "toKhanh" || ngoc.mode === "hug";
    if (khanh.mode === "free" && bedtime && !heldByHug) khanh.mode = "toBed";
    if (khanh.mode === "toBed") {
      if (!bedtime) {
        khanh.mode = "free";
        khanh.hurry = false;
        khanh.targetX = khanh.x;
      } else if (!heldByHug) {
        const speed = khanh.hurry ? 1 : 0.5;
        const dx = bedside().khanh - khanh.x;
        if (Math.abs(dx) > speed) khanh.x += dx > 0 ? speed : -speed;
        else putKhanhToBed(BED_FADE);
      }
      return;
    }
    if (Math.abs(khanh.targetX - khanh.x) > 1 && khanh.state === "idle") {
      khanh.x += khanh.targetX > khanh.x ? 0.5 : -0.5;
    } else if (frame % 260 === 0 && khanh.state === "idle") {
      if (canLaptop() && Math.random() < 0.35) startLaptop();
      else khanh.targetX = 88 + Math.floor(Math.random() * 68);
    }
  }

  // Bông at bedtime: walks over and curls up (their feet, or her own bed when it is placed); hops up in the morning
  // Returns true when the bedtime logic handled her this step.
  function updateBongBedtime(bedtime) {
    if (bong.mode === "sleep") {
      if (!bedtime) {
        bong.mode = "free";
        bong.x = bong.targetX = BED.bongX;
        bong.state = "happy";
        bong.stateTimer = 40;
        bong.pauseTimer = 120;
        bong.fade = 0;
        return true;
      }
      if (bong.fade > 0) bong.fade--;
      if (bong.purr > 0) bong.purr--;
      return true;
    }
    const petted = ngoc.mode === "toBong" || ngoc.mode === "pet";
    if (bong.mode === "free" && bedtime && !petted && bong.state !== "happy") {
      bong.mode = "toBed";
      bong.spot = pickBongSpot();
    }
    if (bong.mode !== "toBed") return false;
    if (!bedtime) {
      bong.mode = "free";
      bong.pauseTimer = 60;
      return false;
    }
    if (bong.state === "happy") return true;
    const dx = BED.bongX - bong.x;
    if (Math.abs(dx) > 0.45) {
      bong.state = "walk";
      bong.dir = dx > 0 ? 1 : -1;
      bong.x += bong.dir * 0.45;
    } else {
      putBongToBed(BED_FADE);
    }
    return true;
  }

  function updateBedHug() {
    if (bedHug.pending && ngoc.mode === "sleep" && khanh.mode === "sleep") startBedHug();
    if (ngoc.mode !== "sleep" || khanh.mode !== "sleep") {
      bedHug.timer = 0;
      bedHug.t = 0;
      if (ngoc.mode !== "toBed" && khanh.mode !== "toBed") bedHug.pending = false;
      return;
    }
    if (bedHug.timer > 0) {
      bedHug.timer--;
      bedHug.t = Math.min(1, bedHug.t + 0.05);
      if (bedHug.timer % 40 === 0) spawnHeart((BED.ngocX + khanhBedX()) / 2, 116);
      if (bedHug.timer === 0) {
        // they keep smiling for a while after the cuddle
        ngoc.smile = 150;
        khanh.smile = 150;
      }
    } else if (bedHug.t > 0) {
      bedHug.t = Math.max(0, bedHug.t - 0.05);
    }
  }

  function updateCharacters() {
    const bedtime = isBedtime();
    const khanhX0 = khanh.x;
    if (bedtime && scene.kind && !BEDTIME_SCENES.includes(scene.kind)) endScene(false); // 22:00: off to bed, whatever they were doing
    updateBag();
    if (bedtime && !scene.kind) maybeBedCheck();
    if (bedtime && !scene.kind) rollNightTrip();
    else ghost.calm = 0;
    // lights off while they are up in the night: the room darkens slowly, and brightens again as they get back in bed
    const darkGoal = scene.kind === "night" && scene.phase !== "wake" && scene.phase !== "tuck" ? 1 : 0;
    ghost.dark = darkGoal > ghost.dark ? Math.min(1, ghost.dark + 1 / 40) : Math.max(0, ghost.dark - 1 / 40);
    if (fishScare > 0) fishScare--;
    if (ngoc.tapMemory > 0 && --ngoc.tapMemory === 0) ngoc.taps = 0;
    if (hugStreak.memory > 0 && --hugStreak.memory === 0) hugStreak.count = 0;
    updateStorm();
    updateSky();
    // Update Khánh
    updateKhanh(bedtime);

    // Update Bé Bông
    updatePawIdle();
    if (bong.bellyCool > 0) bong.bellyCool--;
    if (bong.stateTimer > 0) {
      bong.stateTimer--;
      if (bong.stateTimer === 0) bong.state = "idle";
    }
    // a finger held still on her for 0.5 s: she slow-blinks back (on Khánh: the gesture list opens)
    if (drag.active && !drag.carrying && !drag.fired && ++drag.held >= HOLD_STEPS) {
      drag.fired = true;
      if (drag.target === "floor") {
        if (canLaser()) startLaser(drag.sx, drag.sy);
      } else if (drag.target === "khanh") {
        if (khanhHoldable()) {
          spawnHeart(khanh.x, khanh.y - 36);
          if (onInteractFn) onInteractFn("couplePicker");
        }
      } else if (bongGrabbable()) {
        bong.blink = BLINK_STEPS;
        if (bong.mode === "free") {
          bong.targetX = bong.x;
          bong.pauseTimer = Math.max(bong.pauseTimer, BLINK_STEPS);
        }
        if (onInteractFn) onInteractFn("bongGesture", { kind: "blink" });
      }
    }
    if (bong.blink > 0) {
      bong.blink--;
      if (bong.blink === 20) spawnHeart(bong.x, bong.y - 18, "#F49CB8");
      if (!bongGrabbable()) bong.blink = 0;
    }

    if (bong.mode === "toy" && bedtime) endBongToy(false);
    if (laser.on && (bedtime || bong.mode !== "toy" || bong.toy !== "laser")) laser.on = false; // she stopped playing (bed, picked up…)
    if (bong.mode === "carried") {
      // moved by the finger (handlePointerMove)
    } else if (bong.mode === "fall") {
      updateBongFall();
    } else if (updateBongBedtime(bedtime)) {
      // asleep / heading to bed / just woke up
    } else if (bong.mode === "toy") {
      updateBongToy();
    } else if (!BONG_REACT.includes(bong.state)) {
      if (bong.pauseTimer > 0) {
        bong.pauseTimer--;
        bong.state = "idle";
        if (bong.pauseTimer === 0) {
          const state = getStateFn ? getStateFn() : {};
          const placedNow = state.placedDecor || [];
          const hasBed = placedNow.includes("bong_bed");
          // she plays by herself now and then: a nap on top of the cat tree, or watching the goldfish
          const treeChance = placedNow.includes("cat_tree") ? 0.18 : 0;
          const fishChance = placedNow.includes("fish_bowl") ? 0.15 : 0;
          // evenings: the zoomies (once) and the cardboard box
          const zoomChance = boxOut() && routine.zoomDay !== todayKey() ? 0.2 : 0;
          const boxChance = boxOut() ? 0.18 : 0;
          const bellyChance = canBelly() ? BELLY.chance : 0;
          const toyRoll = Math.random();
          if (toyRoll < treeChance) {
            startBongToy("tree");
          } else if (toyRoll < treeChance + fishChance) {
            startBongToy("fish");
          } else if (toyRoll < treeChance + fishChance + zoomChance) {
            startZoomies();
          } else if (toyRoll < treeChance + fishChance + zoomChance + boxChance) {
            startBongToy("box");
          } else if (toyRoll < treeChance + fishChance + zoomChance + boxChance + bellyChance) {
            startBelly();
          } else if (hasBed && Math.random() < 0.3) {
            bong.targetX = 35;
          } else {
            bong.targetX = 64 + Math.floor(Math.random() * 115);
          }
        }
      } else {
        const dx = bong.targetX - bong.x;
        if (Math.abs(dx) > 1) {
          bong.state = "walk";
          bong.dir = dx > 0 ? 1 : -1;
          bong.x += bong.dir * 0.45;
        } else {
          bong.state = "idle";
          bong.pauseTimer = 90 + Math.floor(Math.random() * 110);
        }
      }
    }

    // Update Ngọc
    if (ngoc.stateTimer > 0) {
      ngoc.stateTimer--;
      if (ngoc.stateTimer === 0 && ngoc.mode === "wander") ngoc.state = "idle";
    }
    if (ngoc.mode === "toKhanh" || ngoc.mode === "hug") {
      // Keep Khánh in place (and smiling) while she comes over and hugs him
      khanh.targetX = khanh.x;
      khanh.state = "happy";
      khanh.stateTimer = Math.max(khanh.stateTimer, 2);
    }
    if (ngoc.mode === "sleep") {
      if (!bedtime) {
        startNgocStretch();
      } else {
        tickSleeper(ngoc);
        const face = sleeperFace(ngoc);
        if (frame % 120 === 0 && (face === "sleep" || face === "away")) spawnSleepZ(BED.ngocX + 5, 112);
      }
    } else if (ngoc.mode === "toBed") {
      if (!bedtime) endNgocActivity(false);
      else if (ngocWalkTo(bedside().ngoc, ngoc.hurry ? 1 : 0.3)) putNgocToBed(BED_FADE);
    } else if (ngoc.mode === "stretch") {
      ngoc.modeTimer--;
      if (ngoc.modeTimer <= 0) endNgocActivity(true);
    } else if (ngoc.mode === "toKhanh") {
      const side = ngoc.x <= khanh.x ? -1 : 1;
      // 11 px = where drawHugCouple places her body, so switching to the hug sprite doesn't make anyone jump
      const goal = khanh.x + side * 11;
      const dx = goal - ngoc.x;
      if (Math.abs(dx) > 1.2) {
        ngoc.state = "walk";
        ngoc.dir = dx > 0 ? 1 : -1;
        ngoc.x += ngoc.dir * 1.2;
      } else {
        ngoc.x = goal;
        ngoc.mode = "hug";
        ngoc.state = "hug";
        ngoc.dir = khanh.x > ngoc.x ? 1 : -1;
        ngoc.hugTimer = welcome.active && welcome.long ? 330 : 150;
      }
    } else if (ngoc.mode === "hug") {
      ngoc.hugTimer--;
      if (ngoc.hugTimer % 30 === 0) spawnHeart((ngoc.x + khanh.x) / 2, khanh.y - 36);
      if (welcome.active && welcome.long && ngoc.hugTimer % 50 === 25) {
        // happy tears from under both glasses (in the hug sprite each face looks towards the other)
        spawnTear(khanh.x + (ngoc.x < khanh.x ? -5 : 5), khanh.y - 24);
        spawnTear(ngoc.x + (ngoc.x < khanh.x ? 3 : -3), ngoc.y - 20);
      }
      if (ngoc.hugTimer <= 0) {
        welcome.active = false;
        welcome.long = false;
        ngoc.mode = "wander";
        ngoc.state = "happy";
        ngoc.stateTimer = 45;
        ngoc.targetX = ngoc.x;
        ngoc.pauseTimer = 120;
        if (khanh.puffPending) {
          khanh.puffPending = false;
          if (khanh.mode === "free") {
            khanh.puff = PUFF_STEPS;
            khanh.state = "idle";
            khanh.stateTimer = 0;
            spawnSweat(khanh.x + 7, khanh.y - 34);
          }
        }
      }
    } else if (ngoc.mode === "toBong") {
      // Walk to Bông's side (Bông is held in place while she comes), then pet her
      const side = ngoc.x <= bong.x ? -1 : 1;
      bong.pauseTimer = Math.max(bong.pauseTimer, 5);
      if (ngocWalkTo(Math.max(60, Math.min(190, bong.x + side * 11)), 0.6)) {
        ngoc.mode = "pet";
        ngoc.state = "happy";
        ngoc.dir = bong.x > ngoc.x ? 1 : -1;
        ngoc.modeTimer = 170;
        bong.state = "happy";
        bong.stateTimer = 170;
      }
    } else if (ngoc.mode === "pet") {
      ngoc.modeTimer--;
      if (ngoc.modeTimer % 40 === 0) spawnHeart(bong.x, bong.y - 16, "#F49CB8");
      if (ngoc.modeTimer <= 0) endNgocActivity(true);
    } else if (ngoc.mode === "toWindow") {
      if (ngocWalkTo(120, 0.5)) {
        ngoc.mode = "watch";
        ngoc.state = "idle";
        ngoc.modeTimer = 300;
      }
    } else if (ngoc.mode === "dance") {
      ngoc.modeTimer--;
      if (ngoc.modeTimer % 40 === 0) spawnMusicNote(ngoc.x, ngoc.y - 36);
      if (ngoc.modeTimer <= 0) endNgocActivity(true);
    } else if (ngoc.mode === "toShelf") {
      // Walks over to the bookshelf, then reads a book in front of it (~6 s)
      if (ngocWalkTo(172, 0.5)) {
        ngoc.mode = "read";
        ngoc.state = "read";
        ngoc.dir = 1;
        ngoc.modeTimer = 360;
        ngoc.wait = 0;
        ngoc.interrupted = false;
      }
    } else if (ngoc.mode === "read") {
      ngoc.modeTimer--;
      if (ngoc.wait > 0) ngoc.wait--;
      if (ngoc.modeTimer <= 0) {
        const called = ngoc.interrupted;
        endNgocActivity(true);
        if (called) {
          // page finished: she closes the book and turns to him ("Xong rồi nè, anh gọi em à?")
          ngoc.stateTimer = 90;
          for (let i = 0; i < 2; i++) setTimeout(() => spawnHeart(ngoc.x, ngoc.y - 32, "#F49CB8"), i * 120);
          if (onInteractFn) onInteractFn("readDone");
        }
      }
    } else if (ngoc.mode === "watch") {
      // Stands under the window and watches the rain; gives up early if the rain stops
      ngoc.modeTimer--;
      if (ngoc.modeTimer <= 0 || (!isRainingNow() && sky.kind !== "rainbow")) endNgocActivity(false);
    } else if (ngoc.mode === "toPlant") {
      if (ngocWalkXY(WATER.x, WATER.y, 0.5)) {
        ngoc.mode = "water";
        ngoc.state = "idle";
        ngoc.dir = -1;
        ngoc.modeTimer = WATER.pour;
        if (onInteractFn) onInteractFn("routine", { kind: "water" });
      }
    } else if (ngoc.mode === "water") {
      ngoc.modeTimer--;
      if (ngoc.modeTimer % 5 === 0) spawnDrop(WATER.x - 23 + (ngoc.modeTimer % 2), WATER.y - 11);
      if (ngoc.modeTimer % 80 === 40) spawnSparkle(11, 160, "#8CE99A");
      if (ngoc.modeTimer <= 0) ngoc.mode = "fromPlant";
    } else if (ngoc.mode === "fromPlant") {
      if (ngocWalkXY(WATER.back, NGOC_Y, 0.5)) endNgocActivity(true);
    } else if (ngoc.mode === "scene") {
      // moved by updateScene
    } else if (ngoc.mode === "startle") {
      // a thunderclap: she jumps, then runs to Khánh for a hug
      ngoc.modeTimer--;
      if (ngoc.modeTimer <= 0) {
        if (khanh.mode === "free" && !bedtime) ngoc.mode = "toKhanh";
        else endNgocActivity(false);
      }
    } else if (ngoc.state !== "happy" && ngoc.state !== "shy" && bedtime) {
      ngoc.mode = "toBed"; // 22:00: off to bed (she finishes a hug / petting / reading first)
    } else if (ngoc.state !== "happy" && ngoc.state !== "shy") {
      const night = getActiveTimeOfDay() === "night";
      if (ngoc.pauseTimer > 0) {
        ngoc.pauseTimer--;
        ngoc.state = night ? "sleepy" : "idle";
        if (night && frame % 90 === 0) spawnSleepZ(ngoc.x + 9, ngoc.y - 33);
        if (ngoc.pauseTimer === 0) {
          const roll = Math.random();
          const windowChance = isRainingNow() ? 0.3 : 0;
          const state = getStateFn ? getStateFn() : {};
          const shelfChance = (state.placedDecor || []).includes("bookshelf") ? 0.18 : 0;
          // something together now and then (at most one a minute); tea time counts double between 14:00 and 17:00
          const together = scene.cooldown === 0 ? ["stroll", "tea", "tea", "beanbag", "photo"].filter(canStart) : [];
          if (canMeal() && Math.random() < 0.5) {
            startMeal(mealSlot()); // lunch / dinner time
          } else if (canWater() && Math.random() < 0.4) {
            startWater();
          } else if (together.length && Math.random() < 0.25) {
            startScene(together[Math.floor(Math.random() * together.length)]);
          } else if (scene.cooldown === 0 && canEscort() && Math.random() < 0.2) {
            startEscort(); // evening: she has to go out and is scared of ghosts
          } else if (roll < windowChance) {
            ngoc.mode = "toWindow";
          } else if (roll < windowChance + 0.22 && bong.mode === "free") {
            ngoc.mode = "toBong";
          } else if (roll < windowChance + 0.22 + shelfChance) {
            ngoc.mode = "toShelf";
          } else {
            ngoc.targetX = 70 + Math.floor(Math.random() * 110);
          }
        }
      } else {
        // Sleepy at night: she shuffles around more slowly
        const dx = ngoc.targetX - ngoc.x;
        if (Math.abs(dx) > 1) {
          ngoc.state = "walk";
          ngoc.dir = dx > 0 ? 1 : -1;
          ngoc.x += ngoc.dir * (night ? 0.3 : 0.5);
        } else {
          ngoc.state = night ? "sleepy" : "idle";
          ngoc.pauseTimer = 140 + Math.floor(Math.random() * 160);
        }
      }
    }

    // off her floor line (interrupted on the way to / back from the plant): she drifts back as she goes
    if (ngoc.y !== NGOC_Y && ngoc.mode !== "toPlant" && ngoc.mode !== "water" && ngoc.mode !== "fromPlant") {
      ngoc.y = ngoc.y > NGOC_Y ? Math.max(NGOC_Y, ngoc.y - 0.5) : Math.min(NGOC_Y, ngoc.y + 0.5);
    }

    updateScene();
    updateSecrets();
    startPendingOutfit();
    startPendingReact();
    if (teaseWait > 0) {
      if (!bedtime && frame % 60 === 0 && !isCoveredByModal()) teaseWait -= 60;
    } else if (frame % 60 === 0 && scene.cooldown === 0 &&
      !drag.active && !canMeal() && canStart("tease")) {
      startScene("tease");
    }
    khanh.walking = khanh.x !== khanhX0;

    updateBedHug();

    // Window petals fall here (fixed 60Hz step) instead of inside draw(). Window box: x=82,y=24,w=76,h=62.
    petals.forEach((pt) => {
      pt.y += pt.speed;
      if (pt.y > 24 + 62 - 4) {
        pt.y = 24 + 12;
        pt.x = 82 + 4 + Math.random() * 56;
      }
    });

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.vy;
      if (p.vx) p.x += p.vx;
      p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  // Shooting star / rainbow in the window sky (behind the hills and the branch)
  function drawSkySights(tod, isRaining) {
    const px = PixelSprites.px;
    if (sky.kind === "star" && sky.timer <= STAR_FLIGHT && tod === "night" && !isRaining) {
      const hx = Math.round(sky.x);
      const hy = Math.round(sky.y);
      for (let i = 6; i >= 1; i--) {
        const tx = hx + i * 2;
        const ty = hy - i;
        if (tx <= 156 && ty >= 25) px(ctx, tx, ty, 2, 1, `rgba(255, 248, 201, ${(0.75 - i * 0.11).toFixed(2)})`);
      }
      if (hx >= 82 && hx <= 156 && hy >= 24) {
        px(ctx, hx, hy, 2, 2, "#FFFFFF");
        px(ctx, hx - 1, hy + 1, 1, 1, "#FFF8C9");
      }
    }
    if (sky.kind === "rainbow" && !isRaining) {
      const fade = Math.min(1, sky.timer / 120, (SKY_LEN.rainbow - sky.timer) / 120);
      const bands = ["#FF6B6B", "#FFA94D", "#FFE066", "#8CE99A", "#74C0FC", "#B197FC"];
      ctx.globalAlpha = Math.max(0, fade) * 0.75;
      bands.forEach((col, i) => {
        const r = 44 - i;
        for (let x = 82; x < 158; x++) {
          const d = r * r - (x - 120) * (x - 120);
          if (d < 0) continue;
          const y = Math.round(94 - Math.sqrt(d));
          if (y >= 24) px(ctx, x, y, 1, 2, col);
        }
      });
      ctx.globalAlpha = 1;
    }
  }

  // The sparrow on the sill (drawn over the window, under the decor) — brown body, darker cap, white cheek, yellow beak
  function drawSparrow() {
    if (sky.kind !== "sparrow") return;
    const px = PixelSprites.px;
    const x = Math.round(sky.x);
    const y = Math.round(sky.y); // feet
    const flying = sky.leaving || y < 85;
    const peck = !flying && sky.timer % 100 > 70 && sky.timer % 12 < 6 ? 1 : 0;
    const dir = sky.leaving || sky.tx >= sky.x ? 1 : -1;
    px(ctx, x - 2, y - 4, 5, 3, "#9A6B47"); // body
    px(ctx, x - 1, y - 3, 3, 2, "#C9A27E"); // light breast
    px(ctx, x - 2 - dir * 2, y - 4, 2, 1, "#6E4A33"); // tail
    px(ctx, x + dir * 2 - 1, y - 6 + peck, 3, 2, "#6E4A33"); // head
    px(ctx, x + dir * 2, y - 5 + peck, 1, 1, "#FFFFFF"); // cheek
    px(ctx, x + dir * 4, y - 5 + peck, 1, 1, "#F2B33D"); // beak
    if (flying) {
      const up = Math.floor(frame / 4) % 2 === 0;
      px(ctx, x - 1, up ? y - 7 : y - 3, 3, up ? 3 : 2, "#7E5638"); // flapping wing
    } else {
      px(ctx, x - 1, y - 1, 1, 1, "#6E4A33"); // feet
      px(ctx, x + 1, y - 1, 1, 1, "#6E4A33");
    }
  }

  // The butterfly (drawn over everyone): pink wings flapping, slower while it rests on the pot
  function drawButterfly() {
    if (sky.kind !== "butterfly") return;
    const px = PixelSprites.px;
    const x = Math.round(sky.x);
    const y = Math.round(sky.y + (sky.phase === "rest" ? 0 : Math.sin(frame * 0.2) * 1.5));
    const open = sky.phase === "rest" ? Math.floor(frame / 30) % 2 === 0 : Math.floor(frame / 5) % 2 === 0;
    px(ctx, x, y - 1, 1, 3, "#4A302C"); // body
    if (open) {
      px(ctx, x - 3, y - 2, 3, 2, "#FF8FB1");
      px(ctx, x + 1, y - 2, 3, 2, "#FF8FB1");
      px(ctx, x - 2, y, 2, 1, "#FFD166");
      px(ctx, x + 1, y, 2, 1, "#FFD166");
    } else {
      px(ctx, x - 1, y - 3, 1, 3, "#FF8FB1");
      px(ctx, x + 1, y - 3, 1, 3, "#FF8FB1");
    }
  }

  // ---------- The sky in the window (real clock; nothing to set) ----------
  // Slots: dawn 5–6, day 6–16, golden hour 16–17:30, dusk 17:30–19, twilight 19–20, night 20–5 (rain: grey by day,
  // mauve at sunset, slate at night). Six bands top → bottom over the 50 rows above the hills, dithered by PixelSprites.
  const WINDOW_SKY = {
    dawn: ["#232A55", "#3B3F70", "#6A5A86", "#B07A8E", "#E59E8C", "#F6C79A"],
    day: ["#6DB8EE", "#80C3F2", "#94CEF5", "#A9D8F8", "#C0E3FA", "#D9EEFC"],
    golden: ["#7DAFDF", "#9DBEDC", "#C4C6CB", "#E8CBA9", "#F8D292", "#FFE2A6"],
    dusk: ["#4E4A8C", "#7B5A9E", "#B5689C", "#E58096", "#F7A28A", "#FFC98C"],
    twilight: ["#151B40", "#232A57", "#3A3B6E", "#5D4C7E", "#8A5E84", "#B87A86"],
    night: ["#0E1330", "#141A3C", "#1A2147", "#212952", "#2A305E", "#363A6A"],
    rainDay: ["#7F97A9", "#8EA4B4", "#9DB1BF", "#AEBFCB", "#BFCDD7", "#CDD9E1"],
    rainDusk: ["#6B6E8A", "#7F7A93", "#958A9C", "#A99AA3", "#BBAAAA", "#C9B8B0"],
    rainNight: ["#1C2230", "#232A3A", "#2A3244", "#323A4D", "#3A4356", "#434C5F"]
  };
  const cloudPal = (edgeTop, top, body, under, edgeUnder) => ({ edgeTop, top, body, under, edgeUnder });
  const WINDOW_CLOUDS = {
    day: cloudPal("rgba(255, 255, 255, 0.55)", "#FFFFFF", "#F2F7FB", "#D3E2EE", "rgba(211, 226, 238, 0.55)"),
    golden: cloudPal("rgba(255, 246, 230, 0.55)", "#FFF6E6", "#F6E2CC", "#E3B79C", "rgba(227, 183, 156, 0.55)"),
    dusk: cloudPal("rgba(160, 120, 170, 0.6)", "#C28FB6", "#E99FA9", "#F7B39A", "#FFC48E"),
    twilight: cloudPal("rgba(80, 72, 120, 0.55)", "#4D4676", "#5E527D", "#7A5E84", "#9A6E86"),
    dawn: cloudPal("rgba(110, 96, 140, 0.55)", "#7A6A98", "#A07A9C", "#D69292", "#F6B48E"),
    night: cloudPal("rgba(64, 72, 120, 0.45)", "#363E6D", "#2B3260", "#252B54", "rgba(37, 43, 84, 0.5)"),
    rain: cloudPal("rgba(150, 166, 180, 0.6)", "#A3B2BE", "#8B9CA9", "#738591", "rgba(115, 133, 145, 0.6)"),
    rainNight: cloudPal("rgba(64, 74, 90, 0.6)", "#46505F", "#3A4351", "#303845", "rgba(48, 56, 69, 0.6)")
  };
  // [x, y, size, seed] inside the window (away from the moon in the top-right pane and the mullions)
  const WINDOW_STARS = [
    [30, 1, 1, 1], [34, 24, 1, 2], [3, 29, 1, 3], [41, 3, 2, 4], [44, 17, 1, 5], [48, 8, 1, 6], [50, 25, 3, 7],
    [73, 4, 1, 8], [73, 21, 2, 9], [69, 28, 1, 10], [41, 28, 1, 11], [5, 36, 2, 12], [13, 42, 1, 13], [21, 35, 1, 14],
    [28, 40, 3, 15], [33, 45, 1, 16], [43, 38, 1, 17], [52, 35, 2, 18], [58, 44, 1, 19], [66, 38, 1, 20], [71, 43, 2, 21],
    [47, 45, 1, 22]
  ];
  // City lights on the far hills at night: [x, y, seed] inside the window
  const WINDOW_LIGHTS = [[8, 53, 1], [17, 56, 2], [16, 46, 3], [26, 51, 4], [38, 47, 5], [44, 55, 6], [53, 52, 7], [57, 46, 8], [61, 57, 9], [70, 54, 10]];

  function windowSkySlot(now) {
    const t = now.getHours() + now.getMinutes() / 60;
    if (t >= 5 && t < 6) return "dawn";
    if (t >= 6 && t < 16) return "day";
    if (t >= 16 && t < 17.5) return "golden";
    if (t >= 17.5 && t < 19) return "dusk";
    if (t >= 19 && t < 20) return "twilight";
    return "night";
  }

  // The sun's path through the window from 6:00 (rising behind the hills on the right) to 19:00 (setting behind them).
  function windowSunPos(now, wx, wy) {
    const u = Math.max(0, Math.min(1, (now.getHours() + now.getMinutes() / 60 - 6) / 13));
    return { x: wx + 70 - Math.round(26 * u), y: wy + 50 - Math.round(42 * Math.sin(Math.PI * u)) };
  }

  function drawWindowSky(slot, isRaining, wx, wy, ww) {
    const clip = { x0: wx, y0: wy, x1: wx + ww, y1: wy + 50 };
    const calm = calmMotion();
    const f = calm ? 0 : frame;
    const nightish = slot === "night" || slot === "twilight" || slot === "dawn";
    const skyKey = isRaining ? (nightish ? "rainNight" : slot === "day" ? "rainDay" : "rainDusk") : slot;
    PixelSprites.drawSkyBands(ctx, wx, wy, ww, 50, WINDOW_SKY[skyKey]);
    const now = new Date();
    if (!isRaining) {
      if (nightish) {
        // the faint ones only once the sky is fully dark
        const stars = slot === "night" ? WINDOW_STARS : WINDOW_STARS.filter((st) => st[2] >= 2);
        PixelSprites.drawStars(ctx, stars, frame, calm, wx, wy);
        if (slot !== "dawn") {
          const v = cuoiView();
          if (v.k > 0) {
            PixelSprites.drawCloseMoon(ctx, v.x, v.y, v.r);
            if (v.k === 1) PixelSprites.drawCuoi(ctx, v.x, v.y);
          } else {
            PixelSprites.drawMoon(ctx, wx + 61, wy + 13, 5, moonPhaseNow());
          }
        }
      } else {
        const sun = windowSunPos(now, wx, wy);
        const pal = slot === "day"
          ? { core: "#FFFDF0", rim: "#FFF0B8", glow: "255, 246, 200" }
          : slot === "golden"
            ? { core: "#FFF3C4", rim: "#FFD77A", glow: "255, 214, 140" }
            : { core: "#FFE08A", rim: "#FFB15E", glow: "255, 170, 110" };
        PixelSprites.drawSun(ctx, sun.x, sun.y, slot === "dusk" ? 5 : 4, pal, slot === "day" ? 4 : 5, clip);
      }
    }
    // Clouds drift slowly to the right (one window width in about 2.5 min; faster in the rain) and come back round
    const cx = (start, speed, w) => PixelSprites.cloudX(start, speed, f, wx, wx + ww, w);
    if (isRaining) {
      const pal = WINDOW_CLOUDS[nightish ? "rainNight" : "rain"];
      PixelSprites.drawSoftCloud(ctx, cx(wx + 4, 1 / 40, 27), wy + 4, "puffy", pal, clip);
      PixelSprites.drawSoftCloud(ctx, cx(wx + 44, 1 / 40, 27), wy + 10, "puffy", pal, clip);
      PixelSprites.drawSoftCloud(ctx, cx(wx + 26, 1 / 55, 17), wy + 20, "small", pal, clip);
    } else if (slot === "day" || slot === "golden") {
      const pal = WINDOW_CLOUDS[slot];
      PixelSprites.drawSoftCloud(ctx, cx(wx + 6, 1 / 110, 27), wy + 7, "puffy", pal, clip);
      PixelSprites.drawSoftCloud(ctx, cx(wx + 48, 1 / 150, 17), wy + 24, "small", pal, clip);
    } else if (slot === "night") {
      PixelSprites.drawSoftCloud(ctx, cx(wx + 20, 1 / 160, 17), wy + 30, "small", WINDOW_CLOUDS.night, clip);
    } else {
      const pal = WINDOW_CLOUDS[slot];
      PixelSprites.drawSoftCloud(ctx, cx(wx + 2, 1 / 140, 34), wy + 14, "streak", pal, clip);
      PixelSprites.drawSoftCloud(ctx, cx(wx + 40, 1 / 180, 34), wy + 30, "streak", pal, clip);
    }
  }

  function drawWindow(tod) {
    const px = PixelSprites.px;
    const wx = 82, wy = 24, ww = 76, wh = 62;
    const weather = window.WeatherEngine ? WeatherEngine.getWeather() : null;
    const isRaining = weather && weather.isRaining;
    const slot = windowSkySlot(new Date());
    const dark = slot === "night" || slot === "twilight" || slot === "dawn";

    // 1. Sky: dithered gradient, sun on its daily path or tonight's moon and stars, soft drifting clouds
    drawWindowSky(slot, isRaining, wx, wy, ww);

    drawSkySights(tod, isRaining);

    // 2. Distant Hải Phòng City skyline / gentle green hills (dark at night, with a few city lights)
    const hill = dark ? "#2F4636" : slot === "dusk" ? "#6A8560" : "#7EA172";
    const hillDk = dark ? "#22362A" : slot === "dusk" ? "#4C6747" : "#5A7D54";
    px(ctx, wx, wy + 48, ww, 14, hill);
    px(ctx, wx, wy + 52, ww, 10, hillDk);
    // Tiny distant silhouette trees / rooftops
    px(ctx, wx + 14, wy + 45, 6, 4, hillDk);
    px(ctx, wx + 36, wy + 46, 5, 3, hillDk);
    px(ctx, wx + 54, wy + 44, 8, 5, hillDk);
    if (dark) {
      const calm = calmMotion();
      WINDOW_LIGHTS.forEach(([lx, ly, seed]) => {
        const period = 240 + seed * 29;
        const off = !calm && (frame + seed * 71) % period < 40 && seed % 3 === 0; // a few go out now and then
        if (!off) px(ctx, wx + lx, wy + ly, 1, 1, seed % 2 ? "#FFD98A" : "#FFE9B8");
      });
    }

    // 3. Iconic Hải Phòng Flamboyant Tree Branch (Cành Hoa Phượng Đỏ)
    // Curved branch extending naturally from left upper corner
    px(ctx, wx, wy + 12, 7, 3, "#5A3825");
    px(ctx, wx + 6, wy + 14, 9, 3, "#6E4A3A");
    px(ctx, wx + 14, wy + 16, 12, 2, "#6E4A3A");
    px(ctx, wx + 24, wy + 17, 7, 2, "#8D5B4C");
    // Upper twig
    px(ctx, wx + 11, wy + 10, 2, 5, "#6E4A3A");
    px(ctx, wx + 12, wy + 7, 6, 2, "#8D5B4C");
    // Lower twig
    px(ctx, wx + 18, wy + 18, 2, 4, "#6E4A3A");
    px(ctx, wx + 19, wy + 21, 6, 2, "#8D5B4C");

    // Feathery flamboyant leaves (lá phượng xum xuê, mềm mại)
    const leafClusters = [
      { x: wx + 4, y: wy + 7, w: 10, h: 5 },
      { x: wx + 12, y: wy + 4, w: 12, h: 5 },
      { x: wx + 20, y: wy + 8, w: 11, h: 5 },
      { x: wx + 8, y: wy + 16, w: 12, h: 6 },
      { x: wx + 18, y: wy + 14, w: 14, h: 6 },
      { x: wx + 26, y: wy + 16, w: 10, h: 5 },
      { x: wx + 15, y: wy + 22, w: 12, h: 5 }
    ];
    leafClusters.forEach((c) => {
      px(ctx, c.x, c.y + 1, c.w, c.h, "#2D6A4F");
      px(ctx, c.x + 1, c.y, c.w - 2, c.h - 1, "#40916C");
      px(ctx, c.x + 2, c.y, Math.floor(c.w / 2), 2, "#74C69D");
    });

    // Brilliant Red Flamboyant Flowers (Hoa phượng đỏ thắm nở rộ)
    const flowerClusters = [
      { x: wx + 7, y: wy + 8, col: "#E63946" },
      { x: wx + 15, y: wy + 5, col: "#D90429" },
      { x: wx + 23, y: wy + 10, col: "#E63946" },
      { x: wx + 11, y: wy + 15, col: "#FF4D6D" },
      { x: wx + 21, y: wy + 15, col: "#E63946" },
      { x: wx + 28, y: wy + 18, col: "#D90429" },
      { x: wx + 17, y: wy + 23, col: "#FF758F" }
    ];
    flowerClusters.forEach((f) => {
      px(ctx, f.x - 1, f.y, 5, 4, f.col);
      px(ctx, f.x, f.y - 1, 3, 6, f.col);
      px(ctx, f.x, f.y + 1, 2, 2, "#FFE066");
    });

    drawBag();

    // 4. Weather Effect on Window
    if (isRaining) {
      // Gentle raindrops trickling on glass
      for (let r = 0; r < 14; r++) {
        const ry = (frame * 1.8 + r * 16) % (wh - 8) + wy + 4;
        const rx = wx + 5 + (r * 19) % (ww - 10);
        px(ctx, rx, ry, 1, 3, "rgba(255, 255, 255, 0.65)");
        px(ctx, rx, ry + 3, 1, 1, "rgba(200, 230, 255, 0.4)");
      }
    } else {
      // Falling flamboyant petals in gentle breeze
      petals.forEach((pt) => {
        const ox = pt.x + Math.sin(frame * 0.04 + pt.sway) * 2.2;
        px(ctx, ox, pt.y, 2, 2, "#E63946");
      });
    }

    // 5. Subtle diagonal glass reflection gleam
    px(ctx, wx + 6, wy + 4, 18, 1, "rgba(255, 255, 255, 0.28)");
    px(ctx, wx + 10, wy + 7, 12, 1, "rgba(255, 255, 255, 0.2)");
    px(ctx, wx + 44, wy + 4, 18, 1, "rgba(255, 255, 255, 0.25)");

    // 6. Window frame, center mullions & bottom wooden sill
    px(ctx, wx - 3, wy - 3, ww + 6, 3, "#8D5B4C");
    px(ctx, wx - 3, wy, 3, wh, "#8D5B4C");
    px(ctx, wx + ww, wy, 3, wh, "#8D5B4C");
    px(ctx, wx + Math.floor(ww / 2) - 1, wy, 2, wh, "#9B6747");
    px(ctx, wx, wy + 31, ww, 2, "#9B6747");
    // Bottom window sill
    px(ctx, wx - 4, wy + wh, ww + 8, 5, "#B87E59");
    px(ctx, wx - 3, wy + wh + 4, ww + 6, 2, "#8D5B4C");
  }

  // The "ghost" at the window: a white plastic bag with its two handles up, a wavy hem fluttering. In the dark two creases
  // look like eyes; once Khánh's torch is on it, it is plainly a shopping bag (bright, a red stripe). Clipped to the glass.
  function drawBag() {
    if (!bag.phase) return;
    const clip = (x, y, w, h, c) => {
      const x0 = Math.max(x, 82);
      const y0 = Math.max(y, 24);
      const x1 = Math.min(x + w, 158);
      const y1 = Math.min(y + h, 86);
      if (x1 > x0 && y1 > y0) PixelSprites.px(ctx, x0, y0, x1 - x0, y1 - y0, c);
    };
    const x = Math.round(bag.x);
    const y = Math.round(bag.y);
    const lit = scene.kind === "fright" && scene.phase === "light";
    const wob = calmMotion() ? 0 : frame % 20 < 10 ? 0 : 1;
    const body = lit ? "#FFFFFF" : "rgba(238, 240, 250, 0.9)";
    const shade = lit ? "#DCDFEA" : "rgba(196, 200, 220, 0.9)";
    clip(x + 1, y, 2, 2, body); // handles
    clip(x + 5, y, 2, 2, body);
    clip(x + 1, y + 2, 6, 1, body);
    clip(x, y + 3, 8, 5, body);
    clip(x + 6, y + 3, 2, 5, shade);
    clip(x, y + 8, 2, 1 + wob, body); // wavy hem
    clip(x + 3, y + 8, 2, 2 - wob, body);
    clip(x + 6, y + 8, 2, 1 + wob, shade);
    if (lit) {
      clip(x + 1, y + 5, 5, 1, "#E63946"); // a red shop stripe: just a bag
    } else {
      clip(x + 2, y + 4, 1, 1, "#7C8299"); // creases that look like eyes in the dark
      clip(x + 5, y + 4, 1, 1, "#7C8299");
    }
  }

  function drawBaseRoom(state, tod) {
    const px = PixelSprites.px;

    // Cream & Pastel Pink Striped Wall
    px(ctx, 0, 0, 240, 128, "#FFF6F2");
    for (let sx = 0; sx < 240; sx += 16) {
      px(ctx, sx, 0, 8, 128, "#FDE8EF");
    }
    // Wainscoting / dado rail
    px(ctx, 0, 102, 240, 3, "#DFB79B");
    px(ctx, 0, 105, 240, 23, "#F6E4D4");

    // Warm Wooden Floor
    px(ctx, 0, 128, 240, 72, "#E3B896");
    for (let fy = 138; fy < 200; fy += 12) {
      px(ctx, 0, fy, 240, 1, "#CC9C78");
    }
    for (let fx = 24; fx < 240; fx += 44) {
      px(ctx, fx, 128, 1, 10, "#CC9C78");
      px(ctx, fx + 20, 139, 1, 11, "#CC9C78");
      px(ctx, fx - 8, 151, 1, 11, "#CC9C78");
      px(ctx, fx + 14, 163, 1, 11, "#CC9C78");
    }

    // Window
    drawWindow(tod);

    // Wall Plaque: HN <-> HP with beating heart
    px(ctx, 18, 36, 46, 20, "#B87E59");
    px(ctx, 20, 38, 42, 16, "#FFFDF7");
    ctx.fillStyle = "#4A302C";
    ctx.font = "bold 7px monospace";
    ctx.fillText("HN", 23, 48);
    ctx.fillText("HP", 50, 48);
    const beat = Math.floor(frame / 20) % 2 === 0;
    px(ctx, 38, beat ? 43 : 44, 5, 4, "#E46B94");
    px(ctx, 39, beat ? 47 : 48, 3, 1, "#E46B94");

    drawWallCalendar(state);
    drawPhotoString();

    // Cozy Bed on Left
    px(ctx, 8, 114, 56, 32, "#9B6747"); // headboard & frame
    px(ctx, 10, 118, 52, 24, "#FFFDF7"); // mattress
    px(ctx, 12, 120, 20, 9, "#F9C8D9"); // pastel pink pillow
    px(ctx, 10, 129, 52, 14, "#F7B6CC"); // cozy pink blanket
    px(ctx, 10, 129, 52, 3, "#FDE4ED"); // blanket fold

    // Right Wooden Shelf + Visual Candy Jar ("Hũ Kẹo Của Sún")
    px(ctx, 188, 116, 44, 5, "#9B6747");
    px(ctx, 192, 121, 4, 20, "#835236");
    px(ctx, 224, 121, 4, 20, "#835236");
    // Glass Jar at x:196, y:96
    px(ctx, 198, 95, 16, 3, "#E46B94"); // pink jar lid
    px(ctx, 196, 98, 20, 18, "rgba(255, 255, 255, 0.72)");
    px(ctx, 196, 98, 1, 18, "#8EAAB8");
    px(ctx, 215, 98, 1, 18, "#8EAAB8");
    px(ctx, 196, 115, 20, 1, "#8EAAB8");
    // Fill jar visually with colorful candies based on state.candy!
    const candyLevel = Math.min(12, Math.floor((state.candy || 0) / 8) + (state.candy > 0 ? 1 : 0));
    const candyColors = ["#FF85B3", "#FFE066", "#8CE09A", "#95D5FF", "#FFAD7A"];
    for (let c = 0; c < candyLevel; c++) {
      const row = Math.floor(c / 4);
      const col = c % 4;
      px(ctx, 198 + col * 4, 111 - row * 4, 3, 3, candyColors[c % candyColors.length]);
    }
  }

  function getActiveSpecialDay() {
    return window.SpecialDays.getActive();
  }

  function getMeetDays(state) {
    return window.SpecialDays ? window.SpecialDays.daysUntil(state.nextMeetDate) : null;
  }

  // Tear-off calendar under the HN ↔ HP plaque (x 32–52, y 58–82): days left until they meet, a heart on the day,
  // "?" when no date is set. Tapping it asks Khánh (onInteract("calendar")).
  function drawWallCalendar(state) {
    const px = PixelSprites.px;
    const days = getMeetDays(state);
    const x = 32, y = 60;
    px(ctx, x + 1, y + 1, 20, 22, "rgba(110, 74, 66, 0.25)"); // shadow
    px(ctx, x, y, 20, 22, "#FFFDF7");
    px(ctx, x, y, 20, 6, "#E46B94");
    px(ctx, x, y + 21, 20, 1, "#E8D5C4");
    px(ctx, x + 4, y - 2, 2, 4, "#6E4A42"); // rings
    px(ctx, x + 14, y - 2, 2, 4, "#6E4A42");
    px(ctx, x + 3, y + 2, 14, 1, "#F9C8D9");
    if (days === 0) {
      const beat = Math.floor(frame / 20) % 2 === 0 ? 0 : 1;
      px(ctx, x + 5, y + 9 + beat, 4, 3, "#E46B94");
      px(ctx, x + 11, y + 9 + beat, 4, 3, "#E46B94");
      px(ctx, x + 5, y + 11 + beat, 10, 3, "#E46B94");
      px(ctx, x + 7, y + 14 + beat, 6, 2, "#E46B94");
      px(ctx, x + 9, y + 16 + beat, 2, 1, "#E46B94");
      return;
    }
    ctx.fillStyle = days === null ? "#B8A39A" : "#4A302C";
    ctx.textAlign = "center";
    ctx.font = days !== null && days > 99 ? "bold 7px monospace" : "bold 10px monospace";
    ctx.fillText(days === null ? "?" : (days > 99 ? "99+" : String(days)), x + 10, y + 17);
    ctx.textAlign = "start";
  }

  // Shared plant in the front-left corner (pot x 4–17, y 178–189). Stage = index in GAME_DATA.plantStages reached by
  // state.visitDays; on the 11/02 anniversary it is drawn in full bloom with sparkles. Tap → onInteract("plant").
  function getPlantStage(state) {
    const stages = (window.GAME_DATA && window.GAME_DATA.plantStages) || [];
    let idx = 0;
    stages.forEach((st, i) => { if ((state.visitDays || 0) >= st.days) idx = i; });
    return idx;
  }

  function drawSharedPlant(state, specialDay) {
    const px = PixelSprites.px;
    const bloomDay = specialDay === "anniversary";
    const stage = bloomDay ? 5 : getPlantStage(state);
    const sway = Math.round(Math.sin(frame * 0.05));
    const LEAF = "#5FB36B";
    const LEAF_LT = "#7EC98A";
    const STEM = "#3F8A4B";
    // pot
    px(ctx, 5, 180, 12, 9, "#C97B5A");
    px(ctx, 4, 178, 14, 3, "#DE936F");
    px(ctx, 5, 178, 12, 1, "#6B4A3A");
    px(ctx, 6, 188, 10, 1, "#A9603F");
    px(ctx, 10, 183, 2, 2, "#F9C8D9"); // little heart on the pot
    if (stage === 0) {
      px(ctx, 10, 176, 2, 2, LEAF_LT);
      return;
    }
    const top = [0, 172, 166, 160, 160, 160][stage];
    px(ctx, 10, top, 1, 178 - top, STEM);
    // leaf pairs going up the stem
    const leafRows = { 1: [172], 2: [168, 173], 3: [162, 166, 170, 174], 4: [162, 166, 170, 174], 5: [162, 166, 170, 174] }[stage];
    leafRows.forEach((ly, i) => {
      const left = i % 2 === 0;
      px(ctx, (left ? 7 : 12) + sway, ly, 3, 2, i % 2 ? LEAF : LEAF_LT);
      if (stage >= 3) px(ctx, (left ? 12 : 7) + sway, ly + 2, 3, 2, LEAF);
    });
    if (stage === 4) {
      px(ctx, 9 + sway, 157, 3, 3, "#F49CB8"); // bud
      px(ctx, 10 + sway, 156, 1, 1, "#E46B94");
    }
    if (stage === 5) {
      const flower = (fx, fy, petal) => {
        px(ctx, fx - 1, fy, 3, 1, petal);
        px(ctx, fx, fy - 1, 1, 3, petal);
        px(ctx, fx, fy, 1, 1, "#FFD166");
      };
      flower(10 + sway, 157, "#F49CB8");
      flower(6 + sway, 163, "#FF8FAB");
      flower(15 + sway, 165, "#F9C8D9");
      if (bloomDay && Math.floor(frame / 20) % 2 === 0) {
        px(ctx, 3, 158, 1, 1, "#FFE066");
        px(ctx, 18, 155, 1, 1, "#FFE066");
        px(ctx, 14, 152, 1, 1, "#FFFFFF");
      }
    }
  }

  // Photo string on the right wall (x 160–206, y 18–35): three little polaroids with the newest photos from photos.js
  // (empty frames until Ngọc adds some). Tap → onInteract("photos").
  function drawPhotoString() {
    const px = PixelSprites.px;
    const thumbs = window.PhotoWall ? PhotoWall.getRoomThumbs() : [];
    px(ctx, 160, 19, 47, 1, "#B08968"); // string
    for (let i = 0; i < 3; i++) {
      const fx = 163 + i * 15;
      const fy = 21 + (i === 1 ? 1 : 0);
      px(ctx, fx + 1, fy + 1, 13, 15, "rgba(110, 74, 66, 0.22)"); // shadow
      px(ctx, fx, fy, 13, 15, "#FFFDF7");
      if (thumbs[i]) {
        ctx.drawImage(thumbs[i], fx + 1, fy + 1);
      } else {
        px(ctx, fx + 1, fy + 1, 11, 9, "#F3E3EA");
        if (i === 0) {
          px(ctx, fx + 6, fy + 3, 1, 5, "#E7B8C8"); // "+" invites the first photo
          px(ctx, fx + 4, fy + 5, 5, 1, "#E7B8C8");
        }
      }
      px(ctx, fx + 5, fy - 2, 3, 3, "#C9915F"); // clothespin
    }
  }

  // Meeting day: a pink suitcase on the floor at the front right
  function drawMeetSuitcase() {
    const px = PixelSprites.px;
    const sx = 206, sy = 164;
    px(ctx, sx + 4, sy - 3, 6, 1, "#6E4A42"); // handle
    px(ctx, sx + 4, sy - 3, 1, 3, "#6E4A42");
    px(ctx, sx + 9, sy - 3, 1, 3, "#6E4A42");
    px(ctx, sx, sy, 14, 14, "#F49CB8");
    px(ctx, sx + 1, sy + 1, 12, 1, "#F9C8D9");
    px(ctx, sx + 4, sy, 1, 14, "#E46B94"); // straps
    px(ctx, sx + 9, sy, 1, 14, "#E46B94");
    px(ctx, sx + 6, sy + 5, 2, 2, "#FFFFFF"); // heart sticker
    px(ctx, sx + 6, sy + 6, 2, 1, "#E46B94");
    px(ctx, sx + 1, sy + 14, 2, 2, "#4A302C"); // wheels
    px(ctx, sx + 11, sy + 14, 2, 2, "#4A302C");
  }

  function drawTetDecor() {
    const px = PixelSprites.px;

    // 1. Câu Đối Đỏ Tết trên 2 bên tường
    // Câu đối bên trái (x: 14, y: 24, w: 14, h: 54)
    px(ctx, 14, 24, 14, 54, "#C92A2A");
    px(ctx, 15, 25, 12, 52, "#D90429");
    px(ctx, 13, 23, 16, 2, "#FFD166");
    px(ctx, 13, 78, 16, 2, "#FFD166");
    px(ctx, 20, 80, 2, 6, "#E63946");
    px(ctx, 19, 86, 4, 3, "#FFD166");
    const glyphY = [28, 38, 48, 58, 68];
    glyphY.forEach((gy, i) => {
      const gcolor = (Math.floor(frame / 20) + i) % 2 === 0 ? "#FFF3B0" : "#FFD166";
      px(ctx, 18, gy, 6, 2, gcolor);
      px(ctx, 20, gy + 2, 2, 4, gcolor);
      px(ctx, 17, gy + 4, 8, 2, gcolor);
    });

    // Câu đối bên phải (x: 212, y: 24, w: 14, h: 54)
    px(ctx, 212, 24, 14, 54, "#C92A2A");
    px(ctx, 213, 25, 12, 52, "#D90429");
    px(ctx, 211, 23, 16, 2, "#FFD166");
    px(ctx, 211, 78, 16, 2, "#FFD166");
    px(ctx, 218, 80, 2, 6, "#E63946");
    px(ctx, 217, 86, 4, 3, "#FFD166");
    glyphY.forEach((gy, i) => {
      const gcolor = (Math.floor(frame / 20) + i) % 2 === 0 ? "#FFD166" : "#FFF3B0";
      px(ctx, 216, gy, 6, 2, gcolor);
      px(ctx, 218, gy + 2, 2, 4, gcolor);
      px(ctx, 215, gy + 4, 8, 2, gcolor);
    });

    // 2. Cành Đào Tết hồng thắm bên kệ nhỏ (x: 162, y: 144)
    const tx = 162, ty = 144;
    px(ctx, tx - 4, ty + 12, 24, 3, "#8D5B4C");
    px(ctx, tx + 6, ty + 15, 4, 6, "#6B3D2E");
    px(ctx, tx + 3, ty + 4, 10, 8, "#FFFDF7");
    px(ctx, tx + 4, ty + 2, 8, 2, "#FFD166");
    px(ctx, tx + 5, ty + 12, 6, 1, "#E9D8A6");
    px(ctx, tx + 7, ty - 4, 2, 6, "#5A3825");
    px(ctx, tx + 5, ty - 8, 2, 4, "#5A3825");
    px(ctx, tx + 3, ty - 12, 2, 5, "#5A3825");
    px(ctx, tx + 8, ty - 10, 2, 4, "#5A3825");
    px(ctx, tx + 10, ty - 14, 2, 5, "#5A3825");
    px(ctx, tx + 1, ty - 15, 3, 2, "#5A3825");
    const blossoms = [
      { x: tx + 2, y: ty - 16, col: "#FF758F" },
      { x: tx + 0, y: ty - 12, col: "#FF4D6D" },
      { x: tx + 6, y: ty - 14, col: "#FF758F" },
      { x: tx + 10, y: ty - 16, col: "#FF4D6D" },
      { x: tx + 12, y: ty - 11, col: "#FF758F" },
      { x: tx + 4, y: ty - 6, col: "#FFB3C1" },
      { x: tx + 9, y: ty - 7, col: "#FF4D6D" }
    ];
    blossoms.forEach((b) => {
      px(ctx, b.x - 1, b.y, 4, 3, b.col);
      px(ctx, b.x, b.y - 1, 2, 5, b.col);
      px(ctx, b.x, b.y, 2, 2, "#FFE066");
    });
    const ribbonBob = Math.round(Math.sin(frame * 0.1) * 1);
    px(ctx, tx + 9, ty - 3 + ribbonBob, 2, 5, "#E63946");
    px(ctx, tx + 9, ty + 2 + ribbonBob, 2, 2, "#FFD166");

    // 3. Đĩa Bánh Chưng xanh & dưa hấu Tết (x: 140, y: 152)
    const bx = 140, by = 152;
    px(ctx, bx - 2, by + 6, 18, 3, "#E9D8A6");
    px(ctx, bx, by, 10, 6, "#2D6A4F");
    px(ctx, bx + 1, by + 1, 8, 4, "#40916C");
    px(ctx, bx + 4, by, 2, 6, "#FEE440");
    px(ctx, bx, by + 2, 10, 2, "#FEE440");
    px(ctx, bx + 11, by + 1, 5, 5, "#E63946");
    px(ctx, bx + 11, by + 5, 5, 1, "#2D6A4F");
    px(ctx, bx + 13, by + 3, 1, 1, "#1D3557");

    // 4. Bao Lì Xì đỏ may mắn
    px(ctx, bx + 1, by + 8, 7, 4, "#D90429");
    px(ctx, bx + 3, by + 9, 3, 2, "#FFD166");

    // 5. Cánh hoa đào rơi lãng mạn trong phòng
    for (let p = 0; p < 7; p++) {
      const py = (frame * 0.4 + p * 28) % 170 + 20;
      const pxPos = 30 + p * 28 + Math.sin(frame * 0.03 + p * 1.5) * 8;
      px(ctx, pxPos, py, 3, 2, p % 2 === 0 ? "#FF758F" : "#FFCCD5");
    }
  }

  function drawAnniversaryDecor() {
    const px = PixelSprites.px;
    // Sparkling pink & gold garland on upper wall
    const garland = [18, 34, 50, 66, 174, 190, 206, 222];
    garland.forEach((gx, idx) => {
      const glow = ((Math.floor(frame / 16) + idx) % 2 === 0);
      px(ctx, gx, 8, 4, 4, glow ? "#F49CB8" : "#FFE066");
      if (glow) px(ctx, gx - 1, 7, 6, 6, "rgba(244, 156, 184, 0.28)");
    });

    // Romantic bouquet of roses & candle on small stand (x: 158, y: 152)
    const cx = 158, cy = 152;
    px(ctx, cx - 2, cy + 8, 22, 3, "#C88E68");
    px(ctx, cx + 6, cy + 11, 6, 6, "#9B6747");
    // Vase + pastel pink/red flowers
    px(ctx, cx + 2, cy + 1, 8, 7, "#FFFDF7");
    px(ctx, cx + 1, cy - 3, 4, 4, "#E46B94");
    px(ctx, cx + 5, cy - 4, 4, 4, "#F25C54");
    px(ctx, cx + 7, cy - 1, 4, 3, "#F9C8D9");
    // Warm candle beside bouquet
    px(ctx, cx + 13, cy + 2, 3, 6, "#FFFDF7");
    const fl = Math.floor(frame / 10) % 2;
    px(ctx, cx + 14, cy - 1 + fl, 2, 3, "#FFD166");

    // Gently rising pixel hearts in the room
    for (let h = 0; h < 6; h++) {
      const hy = 175 - ((frame * 0.35 + h * 30) % 155);
      const hx = 28 + h * 36 + Math.sin(frame * 0.04 + h) * 5;
      const col = h % 2 === 0 ? "#F49CB8" : "#E46B94";
      px(ctx, hx - 2, hy - 1, 2, 2, col);
      px(ctx, hx + 1, hy - 1, 2, 2, col);
      px(ctx, hx - 2, hy, 5, 2, col);
      px(ctx, hx - 1, hy + 2, 3, 1, col);
    }
  }

  function drawBirthdayDecor(bdayWho) {
    const px = PixelSprites.px;
    // Colorful pastel bunting flags across top wall
    const flagColors = ["#F49CB8", "#FFE066", "#8ED6FF", "#9EE0A8", "#FFB88C"];
    for (let fx = 10; fx < 230; fx += 18) {
      const col = flagColors[(fx / 18) % flagColors.length | 0];
      px(ctx, fx, 4, 10, 4, col);
      px(ctx, fx + 2, 8, 6, 3, col);
      px(ctx, fx + 4, 11, 2, 2, col);
    }

    // Floating balloons near bed & right corner
    const bob = Math.round(Math.sin(frame * 0.06) * 2);
    // Balloon 1 (pink)
    px(ctx, 64, 78 + bob, 10, 12, "#F49CB8");
    px(ctx, 66, 76 + bob, 6, 15, "#F49CB8");
    px(ctx, 66, 79 + bob, 2, 3, "#FFFFFF");
    px(ctx, 68, 91 + bob, 1, 18, "#8B5A42");
    // Balloon 2 (gold)
    px(ctx, 174, 82 - bob, 10, 12, "#FFE066");
    px(ctx, 176, 80 - bob, 6, 15, "#FFE066");
    px(ctx, 176, 83 - bob, 2, 3, "#FFFFFF");
    px(ctx, 178, 95 - bob, 1, 18, "#8B5A42");

    // Birthday Cake on cute little center-right stand (x: 158, y: 150)
    const cx = 158, cy = 152;
    px(ctx, cx - 2, cy + 8, 22, 3, "#C88E68");
    px(ctx, cx + 6, cy + 11, 6, 6, "#9B6747");
    px(ctx, cx, cy, 18, 8, bdayWho === "ngoc" ? "#FDE2EC" : "#E5F3FF");
    px(ctx, cx, cy, 18, 2, "#E46B94"); // frosting top
    // 2 candles + flickering flame
    px(ctx, cx + 5, cy - 5, 2, 5, "#FFFFFF");
    px(ctx, cx + 11, cy - 5, 2, 5, "#FFFFFF");
    const flicker = Math.floor(frame / 8) % 2;
    px(ctx, cx + 5, cy - 8 + flicker, 2, 3, "#FFD166");
    px(ctx, cx + 11, cy - 8 + (1 - flicker), 2, 3, "#FF8C42");

    // Gentle falling pixel confetti
    const confColors = ["#F49CB8", "#FFE066", "#8CE09A", "#8ED6FF"];
    for (let c = 0; c < 10; c++) {
      const cyPos = ((frame * 0.45 + c * 23) % 180) + 12;
      const cxPos = (c * 27 + Math.sin(frame * 0.04 + c) * 8 + 240) % 240;
      px(ctx, cxPos, cyPos, 2, 2, confColors[c % confColors.length]);
    }
  }

  // 8/3 and 20/10: a wrapped bouquet on the little stand, a ribbon banner with the date and drifting petals
  function drawFlowerDayDecor(label) {
    const px = PixelSprites.px;
    // Ribbon banner above the window (x 92–148)
    px(ctx, 92, 6, 56, 12, "#E46B94");
    px(ctx, 93, 7, 54, 10, "#F9C8D9");
    px(ctx, 88, 8, 5, 8, "#E46B94");
    px(ctx, 147, 8, 5, 8, "#E46B94");
    px(ctx, 86, 10, 3, 4, "#F9C8D9");
    px(ctx, 151, 10, 3, 4, "#F9C8D9");
    ctx.fillStyle = "#4A302C";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, 120, 15);
    ctx.textAlign = "start";

    // Bouquet on the stand (x: 158, y: 152): flowers on top of a paper cone that narrows down to the stand
    const cx = 158, cy = 152;
    px(ctx, cx - 2, cy + 8, 22, 3, "#C88E68");
    px(ctx, cx + 6, cy + 11, 6, 6, "#9B6747");
    px(ctx, cx + 2, cy - 2, 2, 3, "#52B788"); // leaves
    px(ctx, cx + 14, cy - 3, 2, 3, "#52B788");
    px(ctx, cx + 3, cy - 6, 4, 4, "#F25C54"); // roses
    px(ctx, cx + 7, cy - 8, 4, 4, "#E46B94");
    px(ctx, cx + 11, cy - 6, 4, 4, "#F25C54");
    px(ctx, cx + 4, cy - 5, 1, 1, "#FF8FA3");
    px(ctx, cx + 8, cy - 7, 1, 1, "#F9C8D9");
    px(ctx, cx + 12, cy - 5, 1, 1, "#FF8FA3");
    px(ctx, cx + 6, cy - 3, 2, 2, "#FFD166"); // little yellow buds
    px(ctx, cx + 10, cy - 3, 2, 2, "#FFD166");
    px(ctx, cx + 3, cy - 1, 12, 2, "#FFF3E0"); // paper cone
    px(ctx, cx + 4, cy + 1, 10, 2, "#FFF3E0");
    px(ctx, cx + 5, cy + 3, 8, 2, "#FFF3E0");
    px(ctx, cx + 6, cy + 5, 6, 2, "#FFF3E0");
    px(ctx, cx + 7, cy + 7, 4, 1, "#FFF3E0");
    px(ctx, cx + 10, cy - 1, 1, 8, "#EAD7C0"); // fold
    px(ctx, cx + 5, cy + 3, 8, 1, "#E46B94"); // ribbon

    // Petals drifting down
    for (let p = 0; p < 7; p++) {
      const py = (frame * 0.35 + p * 26) % 165 + 22;
      const pxPos = 22 + p * 31 + Math.sin(frame * 0.03 + p * 1.3) * 7;
      px(ctx, pxPos, py, 3, 2, p % 3 === 0 ? "#FFD166" : (p % 3 === 1 ? "#F49CB8" : "#FFFFFF"));
    }
  }

  // Milestone decor: the ribbon over the window ("300 NGÀY" / "10 THÁNG") and, on a 100th day, three heart balloons whose
  // strings are tied to the bed post (they bob gently; still under reduced motion). Tapping either: tapMilestone.
  function drawMilestoneDecor(ms) {
    const px = PixelSprites.px;
    if (msBannerShown()) {
      px(ctx, 92, 6, 56, 12, "#E46B94");
      px(ctx, 93, 7, 54, 10, "#FFF3C4");
      px(ctx, 88, 8, 5, 8, "#E46B94");
      px(ctx, 147, 8, 5, 8, "#E46B94");
      px(ctx, 86, 10, 3, 4, "#FFF3C4");
      px(ctx, 151, 10, 3, 4, "#FFF3C4");
      px(ctx, 95, 9, 2, 2, "#F49CB8"); // little hearts at the ends
      px(ctx, 143, 9, 2, 2, "#F49CB8");
      ctx.fillStyle = "#4A302C";
      ctx.font = "bold 8px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${ms.n} ${ms.kind === "days" ? "NGÀY" : "THÁNG"}`, 120, 15);
      ctx.textAlign = "start";
    }
    if (ms.kind !== "days") return;
    const knot = { x: 10, y: 113 }; // the top corner of the bed frame
    const still = calmMotion();
    [[3, 64, "#E46B94", "#F7A1C0", 0], [15, 58, "#F25C54", "#FF9A8F", 1.7], [9, 77, "#FFD166", "#FFF0B8", 3.4]].forEach(([bx, by0, color, shine, ph]) => {
      const by = by0 + (still ? 0 : Math.round(Math.sin(frame * 0.04 + ph)));
      // string: from the knot under the balloon down to the bed frame, one pixel per step
      const sx = bx + 4, sy = by + 9;
      const n = Math.max(Math.abs(knot.x - sx), Math.abs(knot.y - sy));
      for (let i = 0; i <= n; i++) px(ctx, Math.round(sx + ((knot.x - sx) * i) / n), Math.round(sy + ((knot.y - sy) * i) / n), 1, 1, "#B8A39A");
      // heart balloon (9 × 8) with a shine and a little knot
      px(ctx, bx + 1, by, 3, 1, color);
      px(ctx, bx + 5, by, 3, 1, color);
      px(ctx, bx, by + 1, 9, 3, color);
      px(ctx, bx + 1, by + 4, 7, 1, color);
      px(ctx, bx + 2, by + 5, 5, 1, color);
      px(ctx, bx + 3, by + 6, 3, 1, color);
      px(ctx, bx + 4, by + 7, 1, 1, color);
      px(ctx, bx + 1, by + 1, 2, 1, shine);
      px(ctx, bx + 1, by + 2, 1, 1, shine);
      px(ctx, bx + 3, by + 8, 3, 1, color); // knot
    });
    px(ctx, knot.x - 2, knot.y - 1, 2, 2, "#E46B94"); // a pink bow on the bed frame
    px(ctx, knot.x + 1, knot.y - 1, 2, 2, "#E46B94");
    px(ctx, knot.x, knot.y, 1, 1, "#C2457A");
  }

  // 14/02: the anniversary hearts + bouquet, plus a heart-shaped box of chocolates on the floor
  function drawValentineDecor() {
    const px = PixelSprites.px;
    drawAnniversaryDecor();
    const bx = 140, by = 160;
    px(ctx, bx, by, 4, 3, "#C9184A");
    px(ctx, bx + 5, by, 4, 3, "#C9184A");
    px(ctx, bx - 1, by + 1, 11, 3, "#C9184A");
    px(ctx, bx, by + 4, 9, 2, "#C9184A");
    px(ctx, bx + 2, by + 6, 5, 1, "#C9184A");
    px(ctx, bx + 3, by + 7, 3, 1, "#C9184A");
    px(ctx, bx + 4, by, 1, 8, "#FFD166"); // gold ribbon
    px(ctx, bx - 1, by + 2, 11, 1, "#FFD166");
    px(ctx, bx + 1, by + 1, 1, 1, "#FF8FAB");
  }

  // Trung thu (15/8 âm lịch): two star lanterns hanging from the ceiling and a plate of mooncakes on the stand
  function drawStarLantern(x, y, phase) {
    const px = PixelSprites.px;
    const sway = Math.round(Math.sin(frame * 0.04 + phase) * 1);
    const lx = x + sway;
    px(ctx, x, 0, 1, y - 1, "#6E4A42"); // string from the ceiling
    const glow = Math.floor(frame / 14 + phase) % 3 !== 0;
    if (glow) px(ctx, lx - 8, y - 3, 17, 15, "rgba(255, 209, 102, 0.22)");
    const red = "#E63946";
    px(ctx, lx - 1, y - 1, 3, 2, red); // top point
    px(ctx, lx - 2, y + 1, 5, 2, red);
    px(ctx, lx - 6, y + 3, 13, 2, red); // arms
    px(ctx, lx - 4, y + 5, 9, 2, red);
    px(ctx, lx - 3, y + 7, 7, 1, red);
    px(ctx, lx - 4, y + 8, 3, 2, red); // legs
    px(ctx, lx + 2, y + 8, 3, 2, red);
    px(ctx, lx - 5, y + 10, 2, 1, red);
    px(ctx, lx + 4, y + 10, 2, 1, red);
    px(ctx, lx - 1, y + 3, 3, 3, glow ? "#FFE066" : "#FFC24D"); // candle light in the middle
    px(ctx, lx, y + 11, 1, 4, "#FFD166"); // tassel
  }

  function drawTrungThuDecor() {
    const px = PixelSprites.px;
    drawStarLantern(70, 14, 0);
    drawStarLantern(226, 18, 2); // right corner, clear of the photo string

    // Mooncakes on a plate on the stand (x: 158, y: 152)
    const cx = 158, cy = 152;
    px(ctx, cx - 2, cy + 8, 22, 3, "#C88E68");
    px(ctx, cx + 6, cy + 11, 6, 6, "#9B6747");
    px(ctx, cx, cy + 6, 18, 2, "#FFFDF7"); // plate
    px(ctx, cx + 1, cy + 1, 7, 5, "#C77D3A"); // bánh nướng
    px(ctx, cx + 2, cy + 2, 5, 3, "#E09F5B");
    px(ctx, cx + 4, cy + 3, 1, 1, "#8C4A1F");
    px(ctx, cx + 10, cy + 1, 7, 5, "#F1E6D2"); // bánh dẻo
    px(ctx, cx + 11, cy + 2, 5, 3, "#FFF8EC");
    px(ctx, cx + 13, cy + 3, 1, 1, "#D4BFA0");
    // Small cup of tea
    px(ctx, cx + 19, cy + 3, 3, 3, "#9AD1B5");
  }

  function drawNoelDecor() {
    const px = PixelSprites.px;

    // 1. Dây đèn Giáng Sinh nhấp nháy lung linh trên mép tường trên
    const bulbColors = ["#E63946", "#FFD166", "#2EC4B6", "#3A86FF", "#FF85A1", "#52B788"];
    px(ctx, 10, 5, 220, 1, "#1B4332"); // green cord
    for (let lx = 14; lx < 228; lx += 14) {
      const bidx = Math.floor(lx / 14);
      const isLit = (Math.floor(frame / 16) + bidx) % 2 === 0;
      const bcol = isLit ? bulbColors[bidx % bulbColors.length] : "#8D5B4C";
      px(ctx, lx, 6, 3, 4, bcol);
      if (isLit) {
        px(ctx, lx - 1, 7, 5, 2, "rgba(255, 255, 255, 0.45)");
      }
    }

    // 2. Vòng Nguyệt Quế Giáng Sinh trên tường giữa 2 cửa sổ (x: 114, y: 16)
    const wx = 114, wy = 16;
    px(ctx, wx - 6, wy - 6, 14, 14, "#1B4332");
    px(ctx, wx - 5, wy - 5, 12, 12, "#2D6A4F");
    px(ctx, wx - 2, wy - 2, 6, 6, "#FFF4E6"); // center wall hole
    // Red berries on wreath
    px(ctx, wx - 4, wy - 4, 2, 2, "#E63946");
    px(ctx, wx + 4, wy - 3, 2, 2, "#E63946");
    px(ctx, wx - 3, wy + 3, 2, 2, "#E63946");
    px(ctx, wx + 3, wy + 3, 2, 2, "#E63946");
    // Red festive bow & ribbon at bottom of wreath
    px(ctx, wx - 3, wy + 6, 8, 3, "#D90429");
    px(ctx, wx - 4, wy + 9, 3, 4, "#D90429");
    px(ctx, wx + 3, wy + 9, 3, 4, "#D90429");
    px(ctx, wx, wy + 7, 2, 2, "#FFD166"); // golden bell

    // 3. Cây Thông Noel lung linh bên kệ nhỏ góc phải (tx: 166, ty: 148)
    const tx = 166, ty = 148;
    // Pot / Chậu cây đỏ viền vàng
    px(ctx, tx - 7, ty + 6, 16, 8, "#C92A2A");
    px(ctx, tx - 8, ty + 5, 18, 2, "#FFD166");
    px(ctx, tx - 5, ty + 14, 12, 2, "#9E2A2B");
    // Gốc cây nâu
    px(ctx, tx - 2, ty + 2, 6, 4, "#5A3825");

    // Tầng lá dưới cùng (Tier 3 - rộng nhất)
    px(ctx, tx - 14, ty - 8, 30, 10, "#1B4332");
    px(ctx, tx - 12, ty - 6, 26, 8, "#2D6A4F");
    px(ctx, tx - 10, ty - 4, 22, 6, "#40916C");
    // Snow dusting on tips
    px(ctx, tx - 14, ty + 1, 4, 2, "#FFFFFF");
    px(ctx, tx + 12, ty + 1, 4, 2, "#FFFFFF");
    px(ctx, tx - 6, ty + 1, 4, 1, "#E0F2FE");
    px(ctx, tx + 4, ty + 1, 4, 1, "#E0F2FE");

    // Tầng lá giữa (Tier 2)
    px(ctx, tx - 10, ty - 18, 22, 10, "#1B4332");
    px(ctx, tx - 8, ty - 16, 18, 8, "#2D6A4F");
    px(ctx, tx - 6, ty - 14, 14, 6, "#40916C");
    // Snow dusting on tips
    px(ctx, tx - 10, ty - 9, 3, 2, "#FFFFFF");
    px(ctx, tx + 9, ty - 9, 3, 2, "#FFFFFF");

    // Tầng lá trên cùng (Tier 1)
    px(ctx, tx - 6, ty - 26, 14, 8, "#1B4332");
    px(ctx, tx - 4, ty - 24, 10, 6, "#2D6A4F");
    px(ctx, tx - 2, ty - 28, 6, 4, "#40916C");
    px(ctx, tx - 6, ty - 19, 3, 2, "#FFFFFF");
    px(ctx, tx + 5, ty - 19, 3, 2, "#FFFFFF");

    // Ngôi Sao Vàng đỉnh cây thông (Golden Star)
    const starCol = frame % 30 < 15 ? "#FFE066" : "#FFF9DB";
    px(ctx, tx, ty - 33, 2, 6, starCol);
    px(ctx, tx - 2, ty - 31, 6, 2, starCol);
    px(ctx, tx - 1, ty - 32, 4, 4, starCol);

    // Trái châu trang trí nhấp nháy trên cây thông (Blinking Baubles)
    const baubles = [
      { x: tx - 8, y: ty - 4, c1: "#E63946", c2: "#FFD166" },
      { x: tx + 6, y: ty - 5, c1: "#3A86FF", c2: "#FF85A1" },
      { x: tx - 1, y: ty - 7, c1: "#FFD166", c2: "#E63946" },
      { x: tx - 5, y: ty - 13, c1: "#FF85A1", c2: "#3A86FF" },
      { x: tx + 4, y: ty - 15, c1: "#E63946", c2: "#FFD166" },
      { x: tx - 2, y: ty - 22, c1: "#FFD166", c2: "#E63946" },
      { x: tx + 2, y: ty - 24, c1: "#3A86FF", c2: "#FF85A1" }
    ];
    baubles.forEach((b, i) => {
      const lit = (Math.floor(frame / 18) + i) % 2 === 0;
      px(ctx, b.x, b.y, 2, 2, lit ? b.c1 : b.c2);
    });

    // 4. Hộp quà Giáng Sinh thắt nơ dưới gốc cây
    // Hộp quà đỏ thắt nơ vàng
    px(ctx, tx - 22, ty + 4, 12, 10, "#D90429");
    px(ctx, tx - 18, ty + 4, 4, 10, "#FFD166");
    px(ctx, tx - 22, ty + 8, 12, 2, "#FFD166");
    px(ctx, tx - 18, ty + 2, 4, 2, "#FFE066");
    // Hộp quà xanh dương thắt nơ hồng
    px(ctx, tx + 11, ty + 6, 10, 8, "#0077B6");
    px(ctx, tx + 14, ty + 6, 3, 8, "#FF85A1");
    px(ctx, tx + 11, ty + 9, 10, 2, "#FF85A1");
    px(ctx, tx + 14, ty + 4, 3, 2, "#FFAFCC");

    // 5. Bông tuyết rơi lấp lánh nhẹ nhàng khắp phòng
    for (let s = 0; s < 12; s++) {
      const sy = ((frame * 0.4 + s * 22) % 170) + 10;
      const sx = (s * 21 + Math.sin(frame * 0.05 + s) * 7 + 240) % 240;
      const sAlpha = (s % 3 === 0) ? "rgba(255, 255, 255, 0.9)" : "rgba(224, 242, 254, 0.75)";
      px(ctx, Math.round(sx), Math.round(sy), 2, 2, sAlpha);
    }
  }

  function drawParticles() {
    const px = PixelSprites.px;
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.kind === "heart") {
        px(ctx, p.x - 3, p.y - 2, 2, 2, p.color);
        px(ctx, p.x + 1, p.y - 2, 2, 2, p.color);
        px(ctx, p.x - 4, p.y - 1, 8, 2, p.color);
        px(ctx, p.x - 2, p.y + 1, 4, 2, p.color);
        px(ctx, p.x - 1, p.y + 3, 2, 1, p.color);
      } else if (p.kind === "note") {
        const c = p.color || "#FF4D6D";
        px(ctx, p.x - 2, p.y, 2, 2, c);
        px(ctx, p.x, p.y - 4, 1, 4, c);
        px(ctx, p.x + 1, p.y - 4, 2, 1, c);
        if (p.variant === 2) {
          px(ctx, p.x + 3, p.y - 1, 2, 2, c);
          px(ctx, p.x + 5, p.y - 4, 1, 3, c);
          px(ctx, p.x + 1, p.y - 4, 5, 1, c);
        }
      } else if (p.kind === "sparkle") {
        const c = p.color || "#FFE066";
        px(ctx, p.x - 1, p.y, 3, 1, c);
        px(ctx, p.x, p.y - 1, 1, 3, c);
      } else if (p.kind === "bang") {
        const bx = Math.round(p.x);
        const by = Math.round(p.y);
        px(ctx, bx - 1, by - 7, 3, 1, "#FFFFFF");
        px(ctx, bx - 1, by - 6, 3, 5, p.color);
        px(ctx, bx - 1, by, 3, 2, p.color);
      } else if (p.kind === "sweat") {
        const sx = Math.round(p.x);
        const sy = Math.round(p.y);
        px(ctx, sx, sy, 1, 1, "#D6F0FF");
        px(ctx, sx - 1, sy + 1, 3, 2, "#7EC8F2");
      } else if (p.kind === "drop") {
        px(ctx, Math.round(p.x), Math.round(p.y), 1, 2, "#7EC8F2");
      } else if (p.kind === "dust") {
        const s = p.life > 12 ? 2 : 1;
        px(ctx, Math.round(p.x), Math.round(p.y), s, s, "#D8C6B4");
      } else if (p.kind === "z") {
        const zx = Math.round(p.x);
        const zy = Math.round(p.y);
        px(ctx, zx, zy, 4, 1, p.color);
        px(ctx, zx + 3, zy + 1, 1, 1, p.color);
        px(ctx, zx + 2, zy + 2, 1, 1, p.color);
        px(ctx, zx + 1, zy + 3, 1, 1, p.color);
        px(ctx, zx, zy + 4, 4, 1, p.color);
      }
      ctx.globalAlpha = 1;
    });
  }

  // Bedtime scene on the bed (drawn after the decor: nothing else is placed on the bed, and the teddy goes to Ngọc's arms).
  // At night the bed gets Khánh's pillow; sleepers fade in over BED_FADE steps while their standing sprite fades out.
  function drawBedScene(worn, placed) {
    const px = PixelSprites.px;
    const inBed = [ngoc, khanh, bong].some((p) => p.mode === "sleep");
    if (!inBed && !isBedtime()) return;
    px(ctx, 34, 120, 20, 9, "#F9C8D9"); // Khánh's pillow
    const alphaOf = (p) => (p.fade > 0 ? 1 - p.fade / BED_FADE : 1);
    const noel = getActiveSpecialDay() === "noel";
    const nightcap = (hx) => {
      // Noel: a floppy Santa nightcap on the pillow
      px(ctx, hx - 5, 116, 9, 2, "#D90429");
      px(ctx, hx - 3, 114, 6, 2, "#D90429");
      px(ctx, hx + 3, 115, 3, 2, "#D90429");
      px(ctx, hx + 5, 116, 2, 2, "#FFFFFF");
      px(ctx, hx - 6, 118, 12, 1, "#FFFFFF");
    };
    // Cuddle: his arm under her neck (drawn first so her head covers the middle of it)
    if (bedHug.t > 0.6 && ngoc.mode === "sleep" && khanh.mode === "sleep") {
      PixelSprites.drawBedHugArm(ctx, khanhBedX(), BED.ngocX, frame, worn.khanh);
    }
    if (ngoc.mode === "sleep") {
      ctx.globalAlpha = alphaOf(ngoc);
      PixelSprites.drawFoldedGlasses(ctx, 26, 114);
      PixelSprites.drawBedSleeper(ctx, "ngoc", BED.ngocX, sleeperFace(ngoc), frame, worn.ngoc, { teddy: placed.includes("teddy") });
      if (noel && sleeperFace(ngoc) !== "away") nightcap(BED.ngocX);
      ctx.globalAlpha = 1;
    }
    if (khanh.mode === "sleep") {
      ctx.globalAlpha = alphaOf(khanh);
      PixelSprites.drawFoldedGlasses(ctx, 35, 114);
      PixelSprites.drawBedSleeper(ctx, "khanh", khanhBedX(), sleeperFace(khanh), frame, worn.khanh);
      if (noel && sleeperFace(khanh) !== "away") nightcap(khanhBedX());
      ctx.globalAlpha = 1;
    }
    if (bong.mode === "sleep") {
      const pos = bongBedPos();
      ctx.globalAlpha = alphaOf(bong);
      PixelSprites.drawBongCurled(ctx, pos.x, pos.y, frame, worn.bong, bong.purr);
      ctx.globalAlpha = 1;
    }
  }

  // Read-only view for tests (tests/run.js, tests/browser.html): modes, faces and where to tap the sleepers
  function snapshot() {
    const view = (p) => ({ mode: p.mode, state: p.state, x: p.x, y: p.y, targetX: p.targetX, fade: p.fade, poke: { ...p.poke }, face: p.mode === "sleep" ? sleeperFace(p) : null, taps: p.taps });
    const bongPos = bong.mode === "sleep" ? bongBedPos() : bongCurledUp() && bong.toy === "lap" ? { x: SPOT.seatN, y: 176 } : { x: bong.x, y: bong.y };
    return {
      bedtime: isBedtime(),
      frame,
      secret: { candleLit, milestone: getMilestone(), wish: { ...wish }, cuoi: { ...cuoi, view: cuoiView(), full: fullMoonShowing() } },
      ngoc: view(ngoc),
      khanh: view(khanh),
      laser: { ...laser },
      party: { lights: partyLights(), corner: corner.step },
      paw: { idle: paw.idle, prints: paw.prints.map((p) => ({ ...p })) },
      bong: { mode: bong.mode, state: bong.state, spot: bong.spot, x: bong.x, y: bong.y, dir: bong.dir, toy: bong.toy, phase: bong.phase, inBox: bongInBox(), curled: bongCurledUp(), blink: bong.blink, look: bongLook() },
      bedHug: { ...bedHug },
      scene: { kind: scene.kind, surprise: scene.surprise, props: playProps(), askKiss: scene.kind === "tease" && scene.askKiss, phase: scene.phase, timer: scene.timer, who: scene.who, lap: scene.lap, flash: scene.flash, cooldown: scene.cooldown, seated: seated(), side: scene.side, combined: coupleCombined() },
      look: { khanh: khanhLook(), ngoc: ngocLook() },
      storm: { flash: storm.flash, next: storm.next },
      fishScare,
      notNow: { hugStreak: hugStreak.count, puff: khanh.puff, wait: ngoc.wait, interrupted: ngoc.interrupted },
      welcome: { ...welcome },
      sky: { kind: sky.kind, phase: sky.phase, timer: sky.timer, x: sky.x, y: sky.y, leaving: sky.leaving, wished: sky.wished, next: sky.next, rainSteps: sky.rainSteps },
      pendingOutfits: [...pendingOutfits],
      pendingReacts: [...pendingReacts],
      ghost: { ...ghost, torch: Boolean(khanhLook()[1].torch), aim: (khanhLook()[1].torch || {}).aim || "" },
      bag: { ...bag },
      routine: { ...routine, boxOut: boxOut(), laptop: laptopSeated(), mugDown: scene.kind === "laptop" && scene.lap, meal: mealSeated(), mealKind: scene.meal, mealSlot: mealSlot(), begging: bongBegging() },
      tap: {
        ngoc: ngoc.mode === "sleep" ? { x: BED.ngocX, y: 124 } : { x: ngoc.x, y: ngoc.y - 15 },
        khanh: khanh.mode === "sleep" ? { x: khanhBedX(), y: 124 } : { x: khanh.x, y: khanh.y - 15 },
        bong: { x: bongPos.x, y: bongPos.y - 4 },
        clock: { x: 69, y: 66 },
        bowl: { x: 135, y: 84 },
        mirror: { x: 230, y: 125 },
        teaTable: { x: 204, y: 152 },
        beanBag: { x: 169, y: 177 },
        box: { x: BOX.x, y: BOX.by - 1 } // the box's lower half: below Ngọc's and Khánh's tap areas
      }
    };
  }

  // ---------- How the standing characters look this step (state + props), for render() and snapshot() ----------
  const MUG = { khanh: "#4EA8DE", ngoc: "#FF758F", plain: "#E8DCCB" };

  function teaMugs() {
    return placedHas("couple_mugs") ? { khanh: MUG.khanh, ngoc: MUG.ngoc } : { khanh: MUG.plain, ngoc: MUG.plain };
  }

  const teaSip = (offset) => (scene.timer + offset) % 120 < 30;

  function khanhLook() {
    const walk = khanh.walking;
    if (khanh.mode === "scene") {
      const ph = scene.phase;
      if (scene.kind === "tease") {
        if (ph === "ask" || ph === "gather") return ["happy", { walk, request: scene.askKiss ? "kiss" : "hug", side: scene.side }];
        return ph === "laugh" ? ["happy", {}] : ["kissed", { walk }];
      }
      if (scene.kind === "cards" && ph === "flip") return [scene.timer >= 120 ? "happy" : "pose", {}];
      if (scene.kind === "stroll") return ph === "gather" ? ["idle", { walk }] : ["hold", { walk }];
      if (scene.kind === "tea") {
        if (ph === "pour") return ["idle", { prop: "teapot" }];
        if (ph === "serve") return ["idle", { walk, prop: "mug", mug: teaMugs().khanh }];
        if (ph === "drink") return ["idle", { prop: "mug", mug: teaMugs().khanh, sip: teaSip(0) }];
      }
      if (scene.kind === "photo" && ph === "shoot") return ["idle", { prop: "camera" }];
      if (scene.kind === "selfie" && ph === "shoot") return ["happy", { prop: "selfie" }];
      if (scene.kind === "wish" && ph !== "gather") return [ph === "wish" ? "wish" : "happy", {}];
      if (scene.kind === "party" && ph !== "gather") return [ph === "dance" ? "dance" : "happy", {}];
      if (scene.kind === "candle") return [ph === "cheer" ? "happy" : "idle", { walk, prop: "cupcake", side: 1, lit: candleLit }];
      if (scene.kind === "mirror" && ph === "admire") return ["pose", {}];
      if (scene.kind === "banhmi") {
        if (ph === "give") return ["happy", { prop: "banhmi" }];
        return ["idle", { walk, prop: "banhmi", bite: ph === "eat" && scene.timer % 90 < 25, chew: ph === "eat" }];
      }
      if (scene.kind === "phone") return [ph === "read" && scene.timer < PHONE_READ ? "idle" : ph === "read" ? "happy" : "idle", { prop: "phone" }];
      if (scene.kind === "meal" && ph !== "gather") return ["meal", mealLook("khanh")];
      if (scene.kind === "laptop" && ph !== "gather") {
        const sip = ph === "work" && scene.timer % LAPTOP.sip >= 150 && scene.timer % LAPTOP.sip < 190;
        const happy = ph === "give" || (ph === "work" && scene.timer < 45) || khanh.state === "happy";
        return ["laptop", { happy: happy && !sip, sip, mugDown: scene.lap && !sip, mug: teaMugs().khanh }];
      }
      if (COUPLE[scene.kind] && ph !== "gather") {
        const t = scene.timer;
        if (scene.kind === "plane") return t < 60 ? ["five", { side: scene.side }] : ["happy", {}];
        if (scene.kind === "flower") return t < 125 ? ["five", { side: scene.side }] : ["happy", {}];
        if (scene.kind === "bubbles") return ["happy", {}];
        if (scene.kind === "earbuds") return ["idle", { sing: !!scene.surprise }];
        if (scene.kind === "five") return t < 60 ? ["five", { side: scene.side, clap: t >= FIVE_CLAP }] : ["happy", {}];
        if (scene.kind === "pat") return ["pat", { side: scene.side }];
        if (scene.kind === "kiss") return t < KISS_AT ? ["idle", {}] : t < 80 ? ["kissed", {}] : ["happy", {}];
        if (ph === "down") return ["happy", {}];
      }
      if (scene.kind === "escort") {
        // the torch comes on once she has asked (and lights the way to the door); he sings when tapped at the door
        const extra = { walk };
        if (ph !== "gather" && ph !== "thanks" && !(ph === "ask" && scene.timer < 50)) extra.torch = { dir: 1 };
        if (ghost.hum > 0) extra.sing = true;
        return ["idle", extra];
      }
      if (scene.kind === "night") {
        // half asleep, the torch aimed at the floor ahead (back towards the bed on the way home); dozing at the door
        // until her call makes him jump; singing when tapped
        const extra = { walk };
        const lit = (ph === "rise" && scene.timer >= NIGHT.torch) || ph === "go" || ph === "out" || ph === "wait" || ph === "back" || ph === "home";
        if (lit) extra.torch = { dir: ph === "home" ? -1 : 1, aim: "down" };
        if (ghost.hum > 0) {
          extra.sing = true;
          extra.sleepy = "half";
        } else if (ghost.startle > 0) {
          extra.startle = true;
        } else {
          extra.sleepy = ph === "wait" && scene.timer < NIGHT.call ? "shut" : "half";
        }
        return ["idle", extra];
      }
      if (scene.kind === "fright") {
        // the torch on the thing in the tree, then he laughs
        if (ph === "light") return ["idle", { torch: { dir: bag.x >= khanh.x ? 1 : -1, aim: "at", tx: Math.round(bag.x + 4), ty: Math.round(bag.y + 4) } }];
        if (ph === "pout") return ["happy", {}];
      }
      if (scene.kind === "bedcheck") {
        // the torch under the bed (sweeping about), then at the window; all clear: he smiles
        if (ph === "under") return ["idle", { torch: { dir: -1, aim: "under" } }];
        if (ph === "window") return ["idle", { torch: { dir: 1, aim: "up" } }];
        if (ph === "clear") return ["happy", {}];
      }
      return ["idle", { walk }];
    }
    const extra = { walk };
    if (khanh.mode === "free" && khanh.state === "idle" && khanh.puff > 0) return ["idle", { walk, prop: "fan" }];
    if (khanh.mode === "free" && khanh.state === "idle") {
      const prop = weatherProp();
      if (prop) {
        extra.prop = prop;
        extra.mug = MUG.khanh;
        extra.sip = prop === "mug" && frame % 300 < 40;
      }
    }
    return [khanh.state, extra];
  }

  // Bông's drawn state: dangling while carried / falling, and the slow blink (half shut → shut → half shut)
  function bongLook() {
    if (bong.mode === "carried" || bong.mode === "fall") return "dangle";
    if (bong.blink > 0 && (bong.state === "idle" || bong.state === "lookUp")) {
      const t = BLINK_STEPS - bong.blink;
      return t < 20 || (t >= 80 && t < 100) ? "blinkHalf" : t < 80 ? "blink" : bong.state;
    }
    return bong.state;
  }

  function ngocLook() {
    if (ngoc.mode === "scene") {
      const ph = scene.phase;
      if (scene.kind === "tease") {
        if (ph === "push" && scene.timer < 28) return ["happy", { push: -scene.side }];
        if (ph === "dodge" && scene.timer <= 30) {
          const hop = calmMotion() ? 0 : Math.round(3 * Math.abs(Math.sin(scene.timer * Math.PI / 15)));
          return ["walk", { hop }];
        }
        return [ph === "laugh" ? "happy" : ph === "gather" ? "idle" : "shy", {}];
      }
      if (scene.kind === "cards" && ph === "flip") return [scene.timer >= 120 ? "happy" : "pose", {}];
      if (scene.kind === "stroll" && ph !== "gather") return ["hold", { walk: khanh.walking }];
      if (scene.kind === "tea" && ph === "drink") return ["idle", { prop: "mug", mug: teaMugs().ngoc, sip: teaSip(60) }];
      if ((scene.kind === "photo" && ph === "shoot") || (scene.kind === "mirror" && ph === "admire") || (scene.kind === "selfie" && ph === "shoot")) return ["pose", {}];
      if (scene.kind === "wish" && ph !== "gather") return [ph === "wish" ? "wish" : "happy", {}];
      if (scene.kind === "party" && ph !== "gather") return [ph === "dance" ? "dance" : "happy", {}];
      if (scene.kind === "candle") {
        if (ph === "wish") return ["wish", {}];
        if (ph === "blow") return ["idle", { blow: scene.timer < CANDLE.blowAt + 10, side: -1 }];
        if (ph === "cheer") return ["happy", {}];
      }
      if (scene.kind === "meal" && ph !== "gather") return ["meal", mealLook("ngoc")];
      if (scene.kind === "laptop") {
        if (ph === "bring") return [ngoc.state === "walk" ? "walk" : "idle", { prop: "mug", mug: teaMugs().khanh }];
        if (ph === "give") return scene.timer < 30 ? ["happy", { prop: "mug", mug: teaMugs().khanh }] : ["happy", {}];
      }
      if (scene.kind === "banhmi") {
        if (ph === "give") return ["happy", {}];
        if (ph === "eat") return ["idle", { prop: "banhmi", bite: (scene.timer + 45) % 90 < 25, chew: true }];
      }
      if (COUPLE[scene.kind] && ph !== "gather") {
        const t = scene.timer;
        if (scene.kind === "plane") return t >= 185 && t <= 250 ? ["five", { side: -scene.side }] : ["happy", {}];
        if (scene.kind === "flower") return [t < 95 ? "idle" : "shy", {}];
        if (scene.kind === "bubbles") return ["idle", { blow: t % 55 < 20, side: -scene.side }];
        if (scene.kind === "earbuds") return [scene.surprise && !calmMotion() ? "dance" : "happy", {}];
        if (scene.kind === "five") return t < 60 ? ["five", { side: -scene.side, clap: t >= FIVE_CLAP }] : ["happy", {}];
        if (scene.kind === "pat") return ["patted", {}];
        if (scene.kind === "kiss") return t < 80 ? ["kiss", { side: -scene.side }] : ["shy", {}];
        if (ph === "down") return ["happy", {}];
      }
      if (scene.kind === "escort") {
        // holding on to his arm while she asks and on the way to the door (shivering when she stands still)
        if (ph === "ask") return ["cling", { side: 1, tremble: !calmMotion() }];
        if (ph === "go") return ["cling", { side: 1, walk: khanh.walking }];
      }
      if (scene.kind === "night") {
        // up in the dark: hands at her chest, then his arm on the way out, and from behind him on the way back
        if (ph === "rise" && ngoc.state !== "walk") return ["cling", { side: 0, tremble: !calmMotion() }];
        if (ph === "go") return ["cling", { side: 1, walk: khanh.walking }];
        if (ph === "home") return ["cling", { side: -1, walk: khanh.walking }];
      }
      if (scene.kind === "fright") {
        // jumps at the sight, runs to him and holds on while he looks, then covers her cheeks
        if (ph === "notice" && scene.timer >= FRIGHT.jump) return ["startle", {}];
        if (ph === "light") return ["cling", { side: -scene.side, tremble: !calmMotion() }];
        if (ph === "pout") return ["shy", {}];
      }
      if (scene.kind === "bedcheck") {
        // behind him while he checks (peeking round his arm), happy once it's all clear
        if (ph === "under" || ph === "window") return ["cling", { side: -1, tremble: !calmMotion() }];
        if (ph === "clear") return ["happy", {}];
      }
      return [ngoc.state === "walk" ? "walk" : "idle", {}];
    }
    if (ngoc.mode === "read") return ["read", { wait: ngoc.wait > 0 }];
    if (ngoc.mode === "toPlant" || ngoc.mode === "water" || ngoc.mode === "fromPlant") {
      return [ngoc.state === "walk" ? "walk" : "idle", { prop: "can", pour: ngoc.mode === "water" }];
    }
    const extra = {};
    if (ngoc.mode === "wander" && (ngoc.state === "idle" || ngoc.state === "walk")) {
      const prop = weatherProp();
      if (prop) {
        extra.prop = prop;
        extra.mug = MUG.ngoc;
        extra.sip = prop === "mug" && (frame + 150) % 300 < 40;
      }
    }
    return [ngoc.state, extra];
  }

  // Lightning in the window (drawn over the sky, under the decor) and the photo flash / thunder flash over the room.
  // Nothing flashes when the player asks for reduced motion.
  const calmMotion = () => Boolean(reduceMotion && reduceMotion.matches);

  function drawLightning() {
    if (storm.flash <= 0 || calmMotion()) return;
    const px = PixelSprites.px;
    px(ctx, 84, 26, 72, 58, "rgba(235, 240, 255, " + (0.12 + storm.flash * 0.025).toFixed(2) + ")");
    if (storm.flash > 5) {
      const c = "#FFF6B0";
      px(ctx, 124, 27, 2, 6, c);
      px(ctx, 121, 32, 4, 2, c);
      px(ctx, 120, 33, 2, 7, c);
      px(ctx, 120, 39, 5, 2, c);
      px(ctx, 123, 40, 2, 6, c);
      px(ctx, 121, 45, 3, 2, c);
      px(ctx, 120, 46, 2, 5, c);
    }
  }

  // A torch beam (đèn pin): a soft cone of warm light from the lens towards (tx, ty), widening as it goes and fading
  // out, with a brighter core. Drawn in 1-px strips across the beam, so it stays pixel art.
  function drawTorchBeam(lx, ly, tx, ty, spread = 0.3) {
    const dx = tx - lx;
    const dy = ty - ly;
    const len = Math.max(1, Math.round(Math.max(Math.abs(dx), Math.abs(dy))));
    const across = Math.abs(dx) >= Math.abs(dy); // mostly sideways: vertical strips; mostly up / down: horizontal ones
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const bx = lx + dx * t;
      const by = ly + dy * t;
      const fade = 1 - t * 0.6;
      [[1 + i * spread, 0.15], [0.5 + i * spread * 0.45, 0.17]].forEach(([half, a]) => {
        ctx.fillStyle = "rgba(255, 238, 170, " + (a * fade).toFixed(3) + ")";
        const w = Math.max(1, Math.round(half * 2));
        if (across) ctx.fillRect(Math.round(bx), Math.round(by - half), 1, w);
        else ctx.fillRect(Math.round(bx - half), Math.round(by), w, 1);
      });
    }
  }

  function drawFlashes() {
    if (calmMotion()) return;
    if (storm.flash > 0) {
      ctx.fillStyle = "rgba(255, 255, 240, " + (storm.flash * 0.016).toFixed(3) + ")";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (scene.flash > 0) {
      ctx.fillStyle = "rgba(255, 255, 255, " + (scene.flash * 0.06).toFixed(2) + ")";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function drawPlayProps() {
    const px = (x, y, w, h, color) => PixelSprites.px(ctx, x, y, w, h, color);
    const ink = "#553346", white = "#FFFDF5", rose = "#EA5683", gold = "#FFD361";
    const heart = (x, y) => {
      px(x - 3, y - 2, 2, 1, rose);
      px(x + 1, y - 2, 2, 1, rose);
      for (let j = 0; j < 3; j++) px(x - 3 + j, y - 1 + j, 6 - 2 * j, 1, rose);
    };
    const t = scene.timer, s = scene.side;
    if (scene.kind === "tease" && (scene.phase === "gather" || scene.phase === "ask")) {
      // A tiny thought balloon follows him, with kiss marks or a heart in open arms.
      const x = Math.round(khanh.x), y = khanh.y - 44;
      px(x - 9, y - 5, 18, 11, ink);
      px(x - 8, y - 6, 16, 13, ink);
      px(x - 8, y - 4, 16, 9, white);
      px(x - 7, y - 5, 14, 11, white);
      px(x, y + 6, 3, 2, white);
      if (scene.askKiss) {
        px(x - 4, y - 2, 3, 2, rose);
        px(x + 1, y - 2, 3, 2, rose);
        px(x - 5, y, 10, 1, "#BD3C6B");
        px(x - 3, y + 1, 6, 2, rose);
      } else {
        heart(x, y);
        for (const d of [-1, 1]) {
          px(x + d * 6, y - 2, 1, 5, "#C77D52");
          px(x + d * 4 - 1, y + 2, 3, 2, "#F5C198");
        }
      }
    }
    if (scene.kind === "tease" && scene.phase === "push" && t >= 20 && t < 68 && !calmMotion()) {
      // The little heart bounces back and lands on his hair.
      const k = (t - 20) / 48;
      heart(scene.home + s * (10 - 24 * k), khanh.y - 22 - 14 * k - 18 * Math.sin(Math.PI * k));
    }
    if (scene.kind === "tease" && scene.phase === "laugh") {
      for (const [person, d] of [[ngoc, s], [khanh, -s]]) {
        if (!calmMotion() && (t + d * 8) % 34 > 24) continue;
        for (let i = 0; i < 4; i++) {
          px(person.x + d * (10 + i), person.y - 32 - i, 2, 2, "#F19237");
          px(person.x + d * (12 + i), person.y - 27, 2, 2, "#F19237");
        }
      }
    }
    if (scene.kind === "cards" && scene.phase === "flip") {
      for (const d of [-1, 1]) {
        const turn = t - (d < 0 ? 55 : 95);
        const w = calmMotion() ? 6 : Math.min(6, 1 + Math.floor(Math.abs(turn) / 2));
        const x = 124 + d * (t < 120 ? 15 : Math.max(6, 15 - Math.floor((t - 120) / 3)));
        const y = t < 120 ? 108 : 105;
        px(x - w, y, w * 2, 16, ink);
        px(x - w + 1, y + 1, w * 2 - 2, 14, turn < 0 ? "#9581DF" : white);
        if (w >= 5) {
          if (turn >= 0) heart(x, y + 8);
          else for (let j = 3; j <= 12; j += 4) px(x - 3, y + j, 6, 1, "#E8D9FF");
        }
      }
    }
    for (const p of playProps()) {
      const x = Math.round(p.x), y = Math.round(p.y);
      if (scene.kind === "bubbles") {
        const r = p.r;
        for (let dy = -r; dy <= r; dy++) {
          const w = Math.round(Math.sqrt(r * r - dy * dy));
          px(x - w, y + dy, 2 * w + 1, 1, "#89DCFF66");
          for (const d of [-1, 1]) px(x + d * w, y + dy, 1, 1, dy < 0 ? white : "#92E6FA");
        }
        px(x - 2, y - r, 5, 1, white);
        px(x - 2, y + r, 5, 1, "#FDAADB");
        px(x - r + 2, y - 2, 2, 2, white);
      } else if (scene.kind === "plane") {
        if (scene.surprise) {
          px(x - 8, y - 5, 16, 11, ink);
          px(x - 7, y - 4, 14, 9, white);
          for (let i = 0; i < 5; i++) for (const d of [-1, 1]) px(x + (6 - i) * d, y - 4 + i, 1, 1, "#E5ABA7");
          heart(x, y + 1);
        } else {
          for (let j = -7; j <= 7; j++) {
            const h = Math.round((7 - j) / 3);
            px(x + j * p.dir, y - h, 1, h + 1, white);
            px(x + j * p.dir, y + 1, 1, h, "#8AC5F3");
          }
          px(x - 5, y, 10, 1, "#597CA5");
        }
      } else if (scene.kind === "flower") {
        if (!p.pinned) {
          px(x, y, 1, 8, "#397741");
          px(x - 3, y + 5, 3, 2, "#6CA757");
        }
        for (const [dx, dy] of [[0,-3],[3,0],[0,3],[-3,0]]) px(x + dx - 1, y + dy - 1, 3, 3, white);
        px(x - 1, y - 1, 3, 3, "#FFB632");
        if (scene.surprise) {
          const k = calmMotion() ? 1 : Math.min(1, (t - scene.surpriseAt) / 80);
          const bx = x + s * (8 + 32 * (1 - k)), by = y - 5 - (1 - k) * 18;
          const w = calmMotion() || t % 16 < 8 ? 4 : 2;
          px(bx - w, by - 2, w, 4, "#D574F1");
          px(bx + 1, by - 2, w, 4, "#FA83BF");
          px(bx, by - 1, 1, 4, ink);
        }
      } else if (scene.kind === "earbuds") {
        for (const d of [-1, 1]) {
          const ey = d === s ? ngoc.y - 22 : khanh.y - 23;
          px(x + 5 * d - 1, ey - 1, 3, 3, white);
          for (let j = 0; j < y - ey; j++) px(x + d * (5 - 4 * (j / (y - ey)) ** 2), ey + j, 1, 1, white);
        }
        px(x - 5, y - 5, 11, 13, ink);
        px(x - 4, y - 4, 9, 11, scene.surprise ? gold : "#92E6FA");
        px(x - 3, y - 3, 7, 4, ink);
        for (let j = 0; j < 3; j++) {
          const h = 1 + (calmMotion() ? 1 : (Math.floor(t / 10) + j) % 3);
          px(x - 2 + 2 * j, y - h, 1, h, gold);
        }
        px(x - 1, y + 3, 3, 3, white);
      }
    }
    if (scene.kind === "bubbles" && scene.phase === "act") {
      const x = ngoc.x - 9 * s, y = ngoc.y - 21;
      px(x, y + 3, 2, 7, rose);
      px(x - 2, y - 3, 6, 7, "#B44276");
      px(x - 1, y - 2, 4, 5, "#BAEFFE");
    }
  }

  function drawPaperBag() {
    const px = PixelSprites.px;
    const x = Math.round(bong.x), y = bong.y;
    const wiggle = calmMotion() ? 0 : Math.round(2 * Math.sin(bong.timer / 7));
    px(ctx, x + 9, y - 6, 8, 3, "#EF9638");
    px(ctx, x + 14, y - 11 + wiggle, 3, 6 - wiggle, "#E98935");
    px(ctx, x + 14, y - 13 + wiggle, 3, 3, "#FFFBEF");
    px(ctx, x - 11, y - 20, 22, 21, "#734331");
    px(ctx, x - 10, y - 19, 20, 19, "#FFCB87");
    px(ctx, x - 10, y - 19, 20, 4, "#DE9255");
    px(ctx, x - 10, y - 15, 3, 15, "#EDA767");
    for (const dx of [-4, 4]) {
      px(ctx, x + dx - 2, y - 12, 5, 5, "#583A39");
      if (bong.timer % 90 < 80) px(ctx, x + dx, y - 11, 2, 2, "#FFF9BA");
    }
    px(ctx, x - 1, y - 7, 3, 2, "#EC7884");
  }

  function render() {
    if (!ctx) return;
    const state = getStateFn ? getStateFn() : { placedDecor: [], candy: 0 };
    const tod = getActiveTimeOfDay();
    const specialDay = getActiveSpecialDay();
    const placed = state.placedDecor || [];

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const worn = state.wornOutfits || {};
    const teaPhase = scene.kind === "tea" ? scene.phase : "";
    const teapotHeld = teaPhase === "pour";
    const laptopTea = scene.kind === "laptop" && ["bring", "give", "work"].includes(scene.phase);
    const cupsHeld = teaPhase === "serve" || teaPhase === "drink" || teaPhase === "sit" || laptopTea;

    // 1. Base Room
    drawBaseRoom(state, tod);
    drawLightning();
    drawSparrow();

    // 2. Background & Wall Decor
    if (placed.includes("fairy_lights")) PixelSprites.drawDecor(ctx, "fairy_lights", frame, placed, { party: partyLights() });
    if (placed.includes("photo")) PixelSprites.drawDecor(ctx, "photo", frame, placed);
    if (placed.includes("bookshelf")) PixelSprites.drawDecor(ctx, "bookshelf", frame, placed);
    if (placed.includes("plant")) PixelSprites.drawDecor(ctx, "plant", frame, placed);
    if (placed.includes("succulent")) PixelSprites.drawDecor(ctx, "succulent", frame, placed);
    if (placed.includes("fish_bowl")) PixelSprites.drawDecor(ctx, "fish_bowl", frame, placed, { fishScare });
    if (placed.includes("wall_clock")) PixelSprites.drawDecor(ctx, "wall_clock", frame, placed);
    if (placed.includes("lamp")) PixelSprites.drawDecor(ctx, "lamp", frame, placed);
    if (placed.includes("mck_vinyl")) PixelSprites.drawDecor(ctx, "mck_vinyl", frame, placed);
    // (at night Ngọc takes the teddy to bed and cuddles it, see drawBedScene)
    if (placed.includes("teddy") && ngoc.mode !== "sleep") PixelSprites.drawDecor(ctx, "teddy", frame, placed);
    if (placed.includes("cat_tree")) PixelSprites.drawDecor(ctx, "cat_tree", frame, placed);
    if (placed.includes("mirror")) {
      PixelSprites.drawDecor(ctx, "mirror", frame, placed);
      // whoever is admiring their (new) clothes shows up in the glass
      if (scene.kind === "mirror" && scene.phase === "admire") PixelSprites.drawMirrorReflection(ctx, scene.who, frame, worn[scene.who]);
      else if (bong.mode === "toy" && bong.toy === "mirror" && bong.phase === "admire") PixelSprites.drawMirrorReflection(ctx, "bong", frame, worn.bong);
    }
    if (placed.includes("rug")) PixelSprites.drawDecor(ctx, "rug", frame, placed);
    if (placed.includes("bong_bed")) PixelSprites.drawDecor(ctx, "bong_bed", frame, placed);
    if (placed.includes("tea_table")) PixelSprites.drawDecor(ctx, "tea_table", frame, placed, { teapotHeld, cupsHeld });
    if (placed.includes("bean_bag")) PixelSprites.drawDecor(ctx, "bean_bag", frame, placed);
    if (placed.includes("couple_mugs") && !cupsHeld) PixelSprites.drawDecor(ctx, "couple_mugs", frame, placed);

    // Hidden Special Day Decorations (birthdays, 11/02, 14/02, 8/3, 20/10, Trung thu, Noel, Tết)
    if (specialDay === "ngoc" || specialDay === "khanh") {
      drawBirthdayDecor(specialDay);
    } else if (specialDay === "anniversary") {
      drawAnniversaryDecor();
    } else if (specialDay === "tet") {
      drawTetDecor();
    } else if (specialDay === "noel") {
      drawNoelDecor();
    } else if (specialDay === "valentine") {
      drawValentineDecor();
    } else if (specialDay === "women83") {
      drawFlowerDayDecor("8 - 3");
    } else if (specialDay === "women2010") {
      drawFlowerDayDecor("20 - 10");
    } else if (specialDay === "trungthu") {
      drawTrungThuDecor();
    }

    const milestoneNow = getMilestone();
    if (milestoneNow) drawMilestoneDecor(milestoneNow);
    if (getMeetDays(state) === 0) drawMeetSuitcase();
    drawSharedPlant(state, specialDay);

    drawBedScene(worn, placed);

    // 3. Depth-sorted characters (Khánh, Ngọc, Bông). While hugging, Khánh + Ngọc become ONE face-to-face sprite
    //    (pixel-game convention), mirrored when Ngọc is on his left. Someone asleep is drawn in the bed instead; while
    //    getting in, the standing sprite fades out at the bedside as the sleeper fades in.
    const hugging = ngoc.mode === "hug";
    const thanking = scene.kind === "escort" && scene.phase === "thanks"; // back from the door, she hugs him
    const sitting = seated();
    const combined = coupleCombined();
    const onLap = bong.mode === "toy" && bong.toy === "lap" && bong.phase === "lap";
    const onPerch = bong.mode === "toy" && (bong.toy === "tree" || bong.toy === "bed") && bong.phase === "nap";
    const [kState, kExtra] = khanhLook();
    const [nState, nExtra] = ngocLook();
    const nDir = scene.kind === "photo" && scene.phase === "shoot" ? -1 : ngoc.dir;
    const standingAlpha = (p) => (p.mode !== "sleep" ? 1 : p.fade / BED_FADE);
    const withAlpha = (a, fn) => {
      if (a <= 0) return;
      ctx.globalAlpha = a;
      fn();
      ctx.globalAlpha = 1;
    };
    const s = scene.side;
    const coupleSprite = !COUPLE[scene.kind] || scene.phase === "gather" ? null
      : scene.kind === "slowdance"
      ? () => {
        // the hug sprite, swaying slowly from side to side
        const sway = Math.round(Math.sin(scene.timer * 0.045));
        PixelSprites.drawHugCouple(ctx, Math.round(khanh.x + s * 5 + sway), khanh.y + 1, frame, s < 0, worn.khanh, worn.ngoc);
      }
      : scene.kind === "backhug"
      ? () => PixelSprites.drawBackHug(ctx, ngoc.x, ngoc.y, frame, -s, worn.khanh, worn.ngoc)
      : scene.kind === "piggy" && scene.phase !== "down"
      ? () => PixelSprites.drawPiggyback(ctx, khanh.x, khanh.y, frame, worn.khanh, worn.ngoc, { walk: khanh.walking })
      : scene.kind === "pat"
      ? () => {
        // his arm goes over her: Khánh, Ngọc, then his hand on her head
        PixelSprites.drawKhanh(ctx, khanh.x, khanh.y, kState, frame, worn.khanh, kExtra);
        PixelSprites.drawNgoc(ctx, ngoc.x, ngoc.y, nDir, nState, frame, worn.ngoc, nExtra);
        PixelSprites.drawPatHand(ctx, khanh.x, khanh.y, s, frame, worn.khanh);
      }
      : null;
    const people = coupleSprite
      ? [{ y: ngoc.y, draw: coupleSprite }]
      : sitting
      ? [{
        // squeezed together on the bean bag (one sprite, like the hug); tea in their hands at tea time
        y: 181,
        draw: () => PixelSprites.drawBeanBagCouple(ctx, frame, worn.khanh, worn.ngoc, {
          mugs: scene.kind === "tea" ? teaMugs() : null,
          sipK: teaSip(0),
          sipN: teaSip(60),
          bong: onLap,
          bongAcc: worn.bong,
          purr: bong.purr
        })
      }]
      : hugging || thanking
      ? [{
        y: ngoc.y,
        draw: () => {
          const side = ngoc.x >= khanh.x ? 1 : -1;
          const cx = Math.round(khanh.x + side * 5);
          // flip = true is a proper mirrored redraw (watch / braid / strap on the right sides), not a flipped copy
          PixelSprites.drawHugCouple(ctx, cx, khanh.y + 1, frame, side < 0, worn.khanh, worn.ngoc);
        }
      }]
      : [
        {
          y: khanh.y,
          draw: () => withAlpha(standingAlpha(khanh), () => (kState === "laptop"
            ? PixelSprites.drawKhanhLaptop(ctx, khanh.x, khanh.y, frame, worn.khanh, kExtra)
            : kState === "meal"
            ? PixelSprites.drawSeatedMeal(ctx, "khanh", khanh.x, khanh.y, frame, worn.khanh, kExtra)
            : PixelSprites.drawKhanh(ctx, khanh.x, khanh.y, kState, frame, worn.khanh, kExtra)))
        },
        {
          y: ngoc.y,
          draw: () => withAlpha(standingAlpha(ngoc), () => (nState === "meal"
            ? PixelSprites.drawSeatedMeal(ctx, "ngoc", ngoc.x, ngoc.y, frame, worn.ngoc, nExtra)
            : PixelSprites.drawNgoc(ctx, ngoc.x, ngoc.y, nDir, nState, frame, worn.ngoc, nExtra)))
        }
      ];
    // the meal tray on the rug, in front of them while they eat
    const traySprite = mealSeated()
      ? [{ y: MEAL.trayBy, draw: () => PixelSprites.drawMealTray(ctx, MEAL.mid, MEAL.trayBy, scene.meal || "lunch", frame, calmMotion()) }]
      : [];
    const inBoxNow = bongInBox();
    // the cardboard box (evenings): Bông inside it is drawn between its back wall and its front
    const boxSprite = boxOut()
      ? [{
        y: BOX.by,
        draw: () => PixelSprites.drawCardboardBox(ctx, BOX.x, BOX.by, frame, {
          bong: inBoxNow ? { by: Math.round(bong.y), state: bongLook(), accessory: worn.bong } : null,
          wiggle: inBoxNow && bong.timer % 120 >= 70 && bong.timer % 120 < 90 ? (frame % 8 < 4 ? -1 : 1) : 0
        })
      }]
      : [];
    const bongSprite = bagHiding()
      ? [{ y: bong.y, draw: drawPaperBag }]
      : onLap || inBoxNow
      ? [] // drawn on her lap inside the bean-bag sprite / inside the box
      : onPerch
      ? [{ y: bong.y, draw: () => PixelSprites.drawBongCurled(ctx, bong.x, bong.y, frame, worn.bong, bong.purr) }]
      : bong.mode === "carried" || bong.mode === "fall"
      ? [{
        y: 999, // held up in front of everyone; her shadow stays on the floor below
        draw: () => {
          const lift = Math.max(0, 164 - bong.y);
          PixelSprites.px(ctx, bong.x - 6 + Math.min(3, lift / 30), 162, 12 - Math.min(6, lift / 15), 2, "rgba(74, 48, 44, 0.18)");
          PixelSprites.drawBong(ctx, bong.x, bong.y, bong.dir, "dangle", frame, worn.bong);
        }
      }]
      : [{ y: bong.y, draw: () => withAlpha(standingAlpha(bong), () => PixelSprites.drawBong(ctx, bong.x, bong.y, bong.dir, bongLook(), frame, worn.bong)) }];
    [...people, ...bongSprite, ...boxSprite, ...traySprite]
      .sort((a, b) => a.y - b.y)
      .forEach((c) => c.draw());
    drawButterfly();
    drawPlayProps();

    // Thought bubble with a raindrop while Ngọc watches the rain from under the window
    if (ngoc.mode === "watch") {
      const px = PixelSprites.px;
      const bx = Math.round(ngoc.x);
      const byy = Math.round(ngoc.y - 52);
      px(ctx, bx - 6, byy, 12, 8, "#FFFFFF");
      px(ctx, bx - 5, byy - 1, 10, 1, "#FFFFFF");
      px(ctx, bx - 5, byy + 8, 10, 1, "#FFFFFF");
      px(ctx, bx - 1, byy + 9, 2, 2, "#FFFFFF");
      if (sky.kind === "rainbow") {
        // a little rainbow in the bubble
        ["#FF6B6B", "#FFE066", "#8CE99A", "#74C0FC"].forEach((col, i) => {
          px(ctx, bx - 4 + i, byy + 1 + i, 8 - i * 2, 1, col);
          px(ctx, bx - 4 + i, byy + 2 + i, 1, 5 - i, col);
          px(ctx, bx + 3 - i, byy + 2 + i, 1, 5 - i, col);
        });
      } else {
        px(ctx, bx - 1, byy + 1, 2, 1, "#5B9BD5");
        px(ctx, bx - 2, byy + 2, 4, 3, "#5B9BD5");
        px(ctx, bx - 1, byy + 5, 2, 1, "#5B9BD5");
      }
    }

    // Ngọc's festive hat (birthdays & Noel), placed on top of her hair (not while she is in bed)
    if (!hugging && !sitting && !combined && ngoc.mode !== "sleep" && nState !== "meal" && (specialDay === "ngoc" || specialDay === "khanh" || specialDay === "noel")) {
      const px = PixelSprites.px;
      const nbob = PixelSprites.ngocBob(nState, frame, nExtra);
      const nx = Math.round(ngoc.x + PixelSprites.ngocSway(nState, frame));
      const ny = Math.round(ngoc.y - 33 + nbob);
      if (specialDay === "noel") {
        px(ctx, nx - 4, ny + 1, 8, 2, "#FFFFFF");
        px(ctx, nx - 3, ny - 2, 6, 3, "#D90429");
        px(ctx, nx - 2, ny - 5, 4, 3, "#D90429");
        px(ctx, nx + 2, ny - 6, 2, 2, "#FFFFFF");
      } else {
        px(ctx, nx - 3, ny, 6, 2, "#F49CB8");
        px(ctx, nx - 2, ny - 2, 4, 2, "#FFE066");
        px(ctx, nx - 1, ny - 4, 2, 2, "#8ED6FF");
      }
    }

    // Cute tiny party hat on Khánh Mini during birthdays! During a hug his head is the profile one in drawHugCouple
    // (centre 2 px towards Ngọc, same 48-frame squeeze bob), so the hat follows that head instead.
    const khanhStanding = khanh.mode !== "sleep" && !sitting && !combined && !laptopSeated() && kState !== "meal";
    const kSway = PixelSprites.khanhSway(kState, frame);
    const kBob = PixelSprites.khanhBob(kState, frame, kExtra);
    if ((specialDay === "ngoc" || specialDay === "khanh") && khanhStanding) {
      const px = PixelSprites.px;
      const hugSide = ngoc.x >= khanh.x ? 1 : -1;
      const hx = Math.round(khanh.x + (hugging ? hugSide * 2 : kSway));
      const kbob = hugging ? (frame % 48 < 24 ? 0 : 1) + 1 : kBob;
      const hy = Math.round(khanh.y - 34 + kbob);
      px(ctx, hx - 3, hy, 6, 2, "#E46B94");
      px(ctx, hx - 2, hy - 2, 4, 2, "#FFE066");
      px(ctx, hx - 1, hy - 4, 2, 2, "#8ED6FF");
    }

    // Bông curled up (asleep, on the cat tree, on her lap) or up on her hind legs goes without
    const bongStanding = bong.mode !== "sleep" && !onLap && !onPerch && !inBoxNow && bong.state !== "reach" && !BONG_LOW.includes(bong.state);

    // Festive red accessories during Lunar New Year (Tết); sleepers in bed go without
    if (specialDay === "tet") {
      const px = PixelSprites.px;
      // Khanh's festive red scarf
      if (khanhStanding && !hugging) {
        const kx = Math.round(khanh.x + kSway);
        const ky = Math.round(khanh.y - 32 + kBob);
        px(ctx, kx - 5, ky + 12, 10, 3, "#D90429");
        px(ctx, kx - 2, ky + 15, 4, 4, "#BA181B");
        px(ctx, kx - 1, ky + 19, 2, 1, "#FFD166");
      }

      // Bong's cute red collar with tiny golden bell
      if (bongStanding) {
        const bhop = bong.state === "happy" ? Math.abs(Math.round(Math.sin(frame * 0.3) * 3)) : 0;
        const bx = Math.round(bong.x);
        const by = Math.round(bong.y - 14 - bhop);
        px(ctx, bx - 2, by + 6, 6, 2, "#D90429");
        px(ctx, bx, by + 7, 2, 2, "#FFD166");
      }
    }

    // Festive Santa hats & Christmas accessories during Noel! (sleepers wear a nightcap version, see drawBedScene)
    if (specialDay === "noel") {
      const px = PixelSprites.px;
      if (khanhStanding && !hugging) {
        const kx = Math.round(khanh.x + kSway);
        const ky = Math.round(khanh.y - 34 + kBob);

        // Khanh's Santa Hat
        px(ctx, kx - 4, ky, 8, 2, "#FFFFFF"); // white fur trim
        px(ctx, kx - 3, ky - 3, 6, 3, "#D90429"); // red cap
        px(ctx, kx - 2, ky - 6, 4, 3, "#D90429");
        px(ctx, kx + 1, ky - 7, 3, 2, "#D90429"); // tip bend
        px(ctx, kx + 3, ky - 6, 2, 2, "#FFFFFF"); // pom-pom

        // Khanh's cozy winter scarf
        px(ctx, kx - 5, ky + 14, 10, 3, "#D90429");
        px(ctx, kx - 3, ky + 14, 2, 3, "#FFFFFF");
        px(ctx, kx + 1, ky + 14, 2, 3, "#FFFFFF");
        px(ctx, kx - 2, ky + 17, 4, 4, "#BA181B");
        px(ctx, kx - 1, ky + 21, 2, 1, "#FFFFFF");
      }

      // Bong's cute mini Santa hat & holiday collar
      if (bongStanding) {
        const bhop = bong.state === "happy" ? Math.abs(Math.round(Math.sin(frame * 0.3) * 3)) : 0;
        const bx = Math.round(bong.x);
        const by = Math.round(bong.y - 14 - bhop);
        px(ctx, bx - 1, by - 3, 6, 2, "#FFFFFF"); // white trim
        px(ctx, bx, by - 6, 4, 3, "#D90429"); // red hat
        px(ctx, bx + 3, by - 7, 2, 2, "#FFFFFF"); // pom-pom
        px(ctx, bx - 2, by + 6, 6, 2, "#D90429"); // collar
        px(ctx, bx, by + 7, 2, 2, "#FFD166"); // golden bell
      }
    }

    // 4. Particles
    drawLaserDot();
    drawParticles();

    // 5. Cozy Night Tint (softer when lamp or fairy lights are on!)
    if (tod === "night") {
      const hasLight = placed.includes("lamp") || placed.includes("fairy_lights");
      ctx.fillStyle = hasLight ? "rgba(38, 32, 68, 0.14)" : "rgba(30, 28, 60, 0.28)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Up in the night: the big light stays off, so the room is darker while they are out of bed
    if (ghost.dark > 0) {
      ctx.fillStyle = "rgba(12, 10, 32, " + (ghost.dark * 0.34).toFixed(3) + ")";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Khánh's torch: the light is drawn over the night tint, so it really lights up the way to the door (at night it is
    // aimed at the floor a step ahead)
    if (kExtra.torch && khanh.mode !== "sleep" && !combined) {
      const lens = PixelSprites.torchLens(khanh.x, khanh.y, kExtra.torch);
      const aim = kExtra.torch.aim || "";
      const sweep = Math.round(Math.sin(scene.timer * 0.06) * 7); // checking: the light moves about
      if (aim === "under") drawTorchBeam(lens.x, lens.y, lens.x - 30 + sweep, lens.y + 9, 0.32); // into the dark under the bed
      else if (aim === "up") drawTorchBeam(lens.x, lens.y, 120 + sweep * 2, 58, 0.22); // up at the window
      else if (aim === "at") drawTorchBeam(lens.x, lens.y, kExtra.torch.tx, kExtra.torch.ty, 0.2); // on the bag in the tree
      else if (aim === "down") drawTorchBeam(lens.x, lens.y, lens.x + lens.dir * 34, lens.y + 20, 0.36);
      else drawTorchBeam(lens.x, lens.y, lens.x + lens.dir * 46, lens.y + 10);
    }

    drawPartyLights();
    drawPawPrints();

    // 6. Thunder / camera flash
    drawFlashes();
  }

  const FIXED_STEP = 1000 / 60;
  let lastTime = 0;
  let acc = 0;

  let lastPaint = -Infinity;

  // The room sits behind a translucent modal most of the time; render it at ~15fps then to save battery.
  function isCoveredByModal() {
    return Boolean(document.querySelector(".modal-backdrop:not(.hidden)"));
  }

  function loop(now = performance.now()) {
    // Use elapsed time rather than the display refresh rate (60/90/120 Hz).
    const covered = isCoveredByModal();
    if (document.hidden || (covered && now - lastPaint < 1000 / 15 - 0.5)) {
      rafId = requestAnimationFrame(loop);
      return;
    }
    if (!lastTime) lastTime = now || performance.now();
    const dt = Math.min(80, Math.max(0, (now || performance.now()) - lastTime));
    lastTime = now || performance.now();
    acc += dt;
    while (acc >= FIXED_STEP) {
      frame++;
      updateCharacters();
      acc -= FIXED_STEP;
    }
    if (now - lastPaint >= FIXED_STEP - 0.5) {
      render();
      lastPaint = now;
    }
    rafId = requestAnimationFrame(loop);
  }

  return {
    init,
    triggerKhanhHappy,
    triggerBongHappy,
    triggerNgocHappy,
    triggerHug,
    spawnHeart,
    isBedtime,
    welcomeBack,
    snapshot,
    startSky, // tests: a rare sight now, if it fits
    startCouple, // a couple gesture from the picker: { ok, reason }
    react, // app.js: Ngọc finished a study round / a good Bánh Mì run / answered today's question
    startRoutine, // tests: a daily routine now (water / laptop / zoom / box / lunch / dinner), if it fits
    startGhost, // tests: a hidden "Ngọc sợ ma" scene now (escort / night), if it fits
    startBongSecret, // tests: Bông rolls onto her back now ("belly"), if she can
    COUPLE_KINDS: Object.keys(COUPLE),
    showOutfit,
    startActivity
  };
})();
