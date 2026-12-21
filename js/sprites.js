window.PixelSprites = (() => {
  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Wardrobe (shop "Tủ quần áo"): palette swaps + small shape flags for the room sprites. Ids must match GAME_DATA.outfits.
  //   top/fold or hi = shirt colours, longSleeve = sleeves down to the hand, covered = no bare off-shoulder (Ngọc),
  //   skirt = skirt instead of shorts, panel = áo dài front flap over the legs, legs/pants = trouser colour, trim = gold edging.
  const OUTFITS = {
    n_sweater: { top: "#F7A8C4", fold: "#E68BAD", longSleeve: true, covered: true },
    n_sundress: { top: "#FFE58A", fold: "#F2CF5B", covered: true, skirt: "#FFE58A", skirtDk: "#EBC24E" },
    n_hoodie: { top: "#B9A6E8", fold: "#9F8BD6", longSleeve: true, covered: true, pocket: true },
    n_aodai: { top: "#D9264A", fold: "#B81C3C", longSleeve: true, covered: true, panel: true, trim: "#FFD166", legs: "#FFFDF7" },
    k_sweater: { top: "#3B5A8C", hi: "#4D6EA3", longSleeve: true },
    k_shirt: { top: "#F4F2EC", hi: "#D9D5CC", pants: "#3A4660", pantsDk: "#2F3A52" },
    k_hoodie: { top: "#9AA3AE", hi: "#B3BBC5", longSleeve: true },
    k_aodai: { top: "#2B6CB0", hi: "#FFD166", longSleeve: true, panel: true, pants: "#FFFDF7", pantsDk: "#E8E2D8" },
    b_bow: { accessory: "bow" },
    b_scarf: { accessory: "scarf" },
    b_frog: { accessory: "frog" },
    n_coat: { top: "#C9A37A", fold: "#B08A62", longSleeve: true, covered: true, pocket: true },
    n_blue: { top: "#BFE3F2", fold: "#9FCDE3", covered: true, skirt: "#BFE3F2", skirtDk: "#9FCDE3" },
    k_jacket: { top: "#6B4226", hi: "#8A5A3A", longSleeve: true },
    k_polo_red: { top: "#8E2A35", hi: "#A8404B" },
    b_bell: { accessory: "bell" },
    b_crown: { accessory: "crown" }
  };
  const outfitStyle = (id) => OUTFITS[id] || {};

  // Meals (bữa trưa / bữa tối): a rice bowl, chopsticks and a morsel
  const CHOPSTICK = "#C98B4A";
  const MORSEL = "#E8A33D";
  // A rice bowl 6 wide, 5 tall: x / y = top-left of the rice mound
  function drawRiceBowl(ctx, x, y) {
    px(ctx, x + 1, y, 4, 1, "#FFFFFF"); // rice
    px(ctx, x, y + 1, 6, 1, "#F3EEE4");
    px(ctx, x, y + 2, 6, 1, "#7FB2D9"); // blue band
    px(ctx, x + 1, y + 3, 4, 1, "#FFFDF7");
    px(ctx, x + 2, y + 4, 2, 1, "#D9D2C5"); // foot
  }
  // Chopsticks held in a hand at x / y (its top-right corner), dipping up and right into a bowl 3 px away
  function drawChopsticks(ctx, x, y) {
    for (let i = 0; i < 3; i++) {
      px(ctx, x + i, y - i, 1, 1, CHOPSTICK);
      px(ctx, x + i, y + 1 - i, 1, 1, CHOPSTICK);
    }
  }

  // Draw Khánh Mini (approx 22w x 32h logical pixels, anchor at bottom-center x, y). outfitId = worn wardrobe item or "".
  // stretch = vươn vai after getting out of bed: both arms up in a V, eyes shut, a yawn.
  // dance = sways and throws one arm up, then the other (vinyl); hold = holds Ngọc's hand (she stands 22 px to his right,
  // their hands meet at x+20..22 / y+22..23); pose = straightens his collar in the mirror; point = points up-left at the
  // wall clock. extra.prop: fan (paper fan by his face) | mug (both hands, extra.sip lifts it, extra.mug = colour) |
  // camera (held up to his eyes) | teapot (arm out to the right, pouring: the stream lands 29 px right of cx).
  // extra.walk = legs step (walking hand in hand). extra.prop banhmi = a bánh mì in both hands (extra.bite lifts it to
  // his mouth, extra.chew = chewing) | phone = reading his phone at his chest, eyes down (a heart on the screen when
  // happy: she answered today's question).
  // Couple gestures (cử chỉ thân mật): five = high five, the arm on Ngọc's side (extra.side +1 = she is on his right)
  // goes up, palm open (extra.clap = their hands touch); pat = only the arm away from her (drawPatHand draws the
  // other one up beside her head, the hand on top, over her); kissed = she just kissed his cheek: eyes wide, deep blush, a small "o";
  // embrace = no arms (drawBackHug / drawPiggyback draw them round her), eyes closed, smiling.
  // laptop = only used by drawKhanhLaptop (sitting at his laptop): no arms, eyes down at the screen (extra.happy = looks
  // up and smiles, extra.sip = eyes shut behind the mug).
  // Ngọc sợ ma: extra.torch { dir } = a torch held out at chest height (torchLens says where the light leaves it; room.js
  // draws the beam); extra.sing = singing out loud; extra.sleepy "half" (heavy lids, a yawn now and then) | "shut"
  // (dozing off standing up); extra.startle = jolted awake, eyes wide.
  function drawKhanh(ctx, cx, by, state = "idle", frame = 0, outfitId = "", extra = {}) {
    const o = outfitStyle(outfitId);
    const TOP = o.top || "#242229";
    const TOP_HI = o.hi || "#3D3A45";
    const PANTS = o.pants || "#6D737E";
    const PANTS_DK = o.pantsDk || "#5E646F";
    const SKIN = "#F5C6A5";
    const FACE = "#F6C9AA";
    const FORE = o.longSleeve ? TOP : SKIN;
    const stretching = state === "stretch";
    const dancing = state === "dance";
    const holding = state === "hold";
    const posing = state === "pose";
    const pointing = state === "point";
    const fiving = state === "five";
    const patting = state === "pat";
    const kissed = state === "kissed";
    const embracing = state === "embrace";
    const working = state === "laptop";
    const wishing = state === "wish"; // making a wish: eyes shut, hands together under his chin
    const toRight = (extra.side || 1) > 0; // Ngọc is on his right (viewer's right)
    const prop = extra.prop || "";
    const lively = state === "happy" || dancing || posing || fiving || patting || embracing || (working && extra.happy);
    const bob = khanhBob(state, frame, extra);
    const x = Math.round(cx - 11 + khanhSway(state, frame));
    const y = Math.round(by - 32 + bob);
    const step = extra.walk ? (frame % 16 < 8 ? 1 : -1) : 0;
    const lUp = step > 0 ? 1 : 0;
    const rUp = step < 0 ? 1 : 0;

    // Shadow on floor
    px(ctx, cx - 8, by - 2, 16, 3, "rgba(74, 48, 44, 0.18)");

    // Shoes (dark)
    px(ctx, x + 5, y + 29 - lUp, 5, 3, "#2A2224");
    px(ctx, x + 12, y + 29 - rUp, 5, 3, "#2A2224");

    // Trousers (default: quần âu xám ghi) - sturdy legs
    px(ctx, x + 5, y + 23 - lUp, 5, 6, PANTS);
    px(ctx, x + 12, y + 23 - rUp, 5, 6, PANTS);
    px(ctx, x + 5, y + 22, 12, 2, PANTS_DK); // waist/belt area
    px(ctx, x + 10, y + 22, 2, 1, "#B8BFC9"); // belt buckle

    // Torso (default: black polo, áo polo đen)
    px(ctx, x + 4, y + 14, 14, 9, TOP);
    px(ctx, x + 5, y + 13, 12, 2, TOP);
    if (o.panel) {
      // áo dài: long front flap over the trousers, mandarin collar and gold edging
      px(ctx, x + 6, y + 22, 10, 6, TOP);
      px(ctx, x + 6, y + 27, 10, 1, TOP_HI);
      px(ctx, x + 8, y + 13, 6, 1, TOP_HI);
      px(ctx, x + 10, y + 14, 1, 8, TOP_HI);
    } else {
      // Collar (polo / shirt)
      px(ctx, x + 7, y + 13, 3, 2, TOP_HI);
      px(ctx, x + 12, y + 13, 3, 2, TOP_HI);
      px(ctx, x + 10, y + 14, 2, 3, o.top ? TOP_HI : "#36333D");
      px(ctx, x + 10, y + 15, 1, 1, "#8B8794"); // collar button
    }

    // Arms (sleeves + skin forearms; long sleeves cover the forearm and the watch)
    const armRaise = state === "happy" ? -2 : 0;
    const sleeveLen = o.longSleeve ? 8 : 5;
    const watch = (wx, wy, w = 3) => { if (!o.longSleeve) px(ctx, wx, wy, w, 1, "#DCE3EC"); };
    // viewer's LEFT = Khánh's RIGHT arm (silver watch); viewer's RIGHT = his LEFT arm
    const leftDown = () => {
      px(ctx, x + 1, y + 14 + armRaise, 3, sleeveLen, TOP);
      px(ctx, x + 1, y + 14 + sleeveLen + armRaise, 3, 9 - sleeveLen, SKIN);
      if (!o.longSleeve) {
        px(ctx, x + 1, y + 20 + armRaise, 3, 2, "#DCE3EC");
        px(ctx, x + 2, y + 20 + armRaise, 1, 1, "#FFFFFF"); // watch gleam
      }
    };
    const rightDown = () => {
      px(ctx, x + 18, y + 14 + armRaise, 3, sleeveLen, TOP);
      px(ctx, x + 18, y + 14 + sleeveLen + armRaise, 3, 9 - sleeveLen, SKIN);
    };
    let armsAfterHead = null; // hands that go in front of the face (camera, sip, fan)
    if (extra.request === "hug") {
      // Open arms, palms turned up.
      for (const d of [-1, 1]) {
        px(ctx, x + 10 + d * 8, y + 13, 3, 4, TOP);
        px(ctx, x + 10 + d * 11, y + 12, 3, 3, FORE);
        px(ctx, x + 10 + d * 13, y + 10, 3, 3, SKIN);
      }
    } else if (stretching) {
      // Vươn vai: upper arm up from the shoulder, forearm leaning out, hands above the head (arm length stays ~10 px)
      px(ctx, x + 1, y + 10, 3, 4, TOP);
      px(ctx, x + 0, y + 6, 3, 4, FORE);
      px(ctx, x - 1, y + 4, 3, 2, SKIN); // hand
      watch(x + 0, y + 6);
      px(ctx, x + 18, y + 10, 3, 4, TOP);
      px(ctx, x + 19, y + 6, 3, 4, FORE);
      px(ctx, x + 20, y + 4, 3, 2, SKIN);
    } else if (dancing) {
      // one arm straight up, switching with the sway
      if (frame % 24 < 12) {
        px(ctx, x + 1, y + 10, 3, 4, TOP);
        px(ctx, x + 1, y + 5, 3, 5, FORE);
        px(ctx, x + 1, y + 3, 3, 2, SKIN);
        watch(x + 1, y + 6);
        rightDown();
      } else {
        leftDown();
        px(ctx, x + 18, y + 10, 3, 4, TOP);
        px(ctx, x + 18, y + 5, 3, 5, FORE);
        px(ctx, x + 18, y + 3, 3, 2, SKIN);
      }
    } else if (posing) {
      // both hands at the collar, straightening it
      px(ctx, x + 1, y + 14, 3, 4, TOP);
      px(ctx, x + 3, y + 13, 3, 2, FORE);
      px(ctx, x + 6, y + 12, 3, 2, SKIN);
      watch(x + 3, y + 14, 2);
      px(ctx, x + 18, y + 14, 3, 4, TOP);
      px(ctx, x + 16, y + 13, 3, 2, FORE);
      px(ctx, x + 13, y + 12, 3, 2, SKIN);
    } else if (pointing) {
      // right arm (viewer left) up and out towards the wall clock
      px(ctx, x + 0, y + 12, 3, 3, TOP);
      px(ctx, x - 2, y + 8, 3, 4, FORE);
      px(ctx, x - 3, y + 6, 2, 2, SKIN);
      px(ctx, x - 4, y + 5, 1, 1, SKIN); // finger
      watch(x - 2, y + 10);
      rightDown();
    } else if (fiving) {
      // high five: upper arm up from the shoulder, forearm and open palm above it; on the clap it leans 1 px to her hand
      const c = extra.clap ? 1 : 0;
      if (toRight) {
        leftDown();
        px(ctx, x + 18, y + 11, 3, 3, TOP);
        px(ctx, x + 18 + c, y + 8, 3, 3, FORE);
        px(ctx, x + 18 + c, y + 5, 3, 3, SKIN);
      } else {
        rightDown();
        px(ctx, x + 1, y + 11, 3, 3, TOP);
        px(ctx, x + 1 - c, y + 8, 3, 3, FORE);
        watch(x + 1 - c, y + 9);
        px(ctx, x + 1 - c, y + 5, 3, 3, SKIN);
      }
    } else if (patting) {
      // the other arm hangs down; the one on her side is drawn over her by drawPatHand
      if (toRight) leftDown();
      else rightDown();
    } else if (wishing) {
      // upper arms at his sides, forearms up to the middle, hands together under his chin (drawn after the head)
      px(ctx, x + 1, y + 14, 3, 3, TOP);
      px(ctx, x + 3, y + 16, 3, 2, FORE);
      watch(x + 3, y + 16, 2);
      px(ctx, x + 18, y + 14, 3, 3, TOP);
      px(ctx, x + 16, y + 16, 3, 2, FORE);
      armsAfterHead = () => {
        px(ctx, x + 6, y + 14, 3, 2, FORE);
        px(ctx, x + 13, y + 14, 3, 2, FORE);
        px(ctx, x + 9, y + 12, 4, 3, SKIN);
        px(ctx, x + 10, y + 12, 2, 1, "#FBDCC6"); // fingertips
      };
    } else if (embracing || working) {
      // arms round Ngọc: drawn by drawBackHug / drawPiggyback (at the laptop: by drawKhanhLaptop)
    } else if (extra.torch) {
      // Đèn pin: held out at chest height on the torch.dir side (+1 = viewer right), the other arm hangs down. The arm
      // stays ~8 px long like every other pose; torchLens() says where the light comes out (room.js draws the beam).
      if (extra.torch.dir < 0) {
        rightDown();
        px(ctx, x + 1, y + 14, 3, 3, TOP);
        px(ctx, x - 2, y + 15, 3, 2, FORE);
        watch(x - 1, y + 15, 1);
        px(ctx, x - 4, y + 14, 2, 3, SKIN);
        px(ctx, x - 8, y + 14, 4, 3, "#4A4A55");
        px(ctx, x - 8, y + 14, 4, 1, "#6A6A78");
        px(ctx, x - 10, y + 13, 2, 5, "#4A4A55");
        px(ctx, x - 11, y + 14, 1, 3, "#FFF3B0");
      } else {
        leftDown();
        px(ctx, x + 18, y + 14, 3, 3, TOP);
        px(ctx, x + 21, y + 15, 3, 2, FORE);
        px(ctx, x + 24, y + 14, 2, 3, SKIN);
        px(ctx, x + 26, y + 14, 4, 3, "#4A4A55");
        px(ctx, x + 26, y + 14, 4, 1, "#6A6A78");
        px(ctx, x + 30, y + 13, 2, 5, "#4A4A55");
        px(ctx, x + 32, y + 14, 1, 3, "#FFF3B0");
      }
    } else if (holding) {
      // left arm (viewer right) down and out: his hand holds hers
      leftDown();
      px(ctx, x + 18, y + 14, 3, sleeveLen, TOP);
      px(ctx, x + 19, y + 14 + sleeveLen, 3, 8 - sleeveLen, FORE);
      px(ctx, x + 20, y + 22, 3, 2, SKIN);
    } else if (prop === "teapot") {
      // arm stretched out to the right over the table, pouring tea from the teapot
      leftDown();
      px(ctx, x + 18, y + 14, 4, 3, TOP);
      px(ctx, x + 22, y + 15, 6, 2, FORE);
      px(ctx, x + 28, y + 14, 2, 3, SKIN);
      px(ctx, x + 30, y + 12, 1, 5, "#FFFDF7"); // handle
      px(ctx, x + 31, y + 12, 8, 6, "#FFFDF7"); // pot (tilted: lid side up-left)
      px(ctx, x + 32, y + 11, 5, 1, "#F6C957"); // lid
      px(ctx, x + 33, y + 10, 2, 1, "#F6C957");
      px(ctx, x + 31, y + 17, 8, 1, "#E8DCCB");
      px(ctx, x + 39, y + 14, 1, 2, "#FFFDF7"); // spout
      px(ctx, x + 40, y + 15, 1, 1, "#FFFDF7");
      const flow = frame % 6 < 3 ? 0 : 1;
      px(ctx, x + 40, y + 16, 1, 5, "#C98B4A"); // tea stream into the cup
      px(ctx, x + 39 + flow, y + 20, 2, 1, "#E0A867");
    } else if (prop === "fan") {
      leftDown();
      armsAfterHead = () => {
        px(ctx, x + 18, y + 13, 3, 3, TOP);
        px(ctx, x + 18, y + 8, 3, 5, FORE);
        px(ctx, x + 18, y + 7, 3, 2, SKIN);
        drawHandFan(ctx, x + 19 + (frame % 16 < 8 ? 0 : 1), y + 6, "#9AD0F5", "#FFFFFF");
      };
    } else if (prop === "banhmi") {
      if (!extra.bite) {
        px(ctx, x + 1, y + 14, 3, 4, TOP);
        px(ctx, x + 3, y + 17, 3, 2, FORE);
        px(ctx, x + 18, y + 14, 3, 4, TOP);
        px(ctx, x + 16, y + 17, 3, 2, FORE);
        drawBanhMi(ctx, x + 6, y + 16);
        px(ctx, x + 5, y + 16, 2, 3, SKIN);
        px(ctx, x + 15, y + 16, 2, 3, SKIN);
        watch(x + 3, y + 18, 2);
      } else {
        armsAfterHead = () => {
          px(ctx, x + 1, y + 13, 3, 3, TOP);
          px(ctx, x + 3, y + 10, 3, 4, FORE);
          px(ctx, x + 18, y + 13, 3, 3, TOP);
          px(ctx, x + 16, y + 10, 3, 4, FORE);
          drawBanhMi(ctx, x + 7, y + 9); // a bite
          px(ctx, x + 6, y + 9, 2, 3, SKIN);
          px(ctx, x + 15, y + 9, 2, 3, SKIN);
          watch(x + 3, y + 12, 2);
        };
      }
    } else if (prop === "bowl") {
      // a rice bowl in the viewer-right hand at his chest, chopsticks in the other (the watch hand) dipping into it.
      // extra.bite = bowl up by his chin, chopsticks at his mouth; extra.feed = the chopsticks held out to his side with a
      // morsel (extra.side +1 = to Ngọc on his right, -1 = down to Bông on his left), the bowl in the other hand.
      if (extra.feed && toRight) {
        px(ctx, x + 1, y + 14, 3, 4, TOP);
        px(ctx, x + 3, y + 17, 3, 2, FORE);
        watch(x + 3, y + 18, 2);
        drawRiceBowl(ctx, x + 5, y + 13);
        px(ctx, x + 6, y + 17, 2, 1, SKIN);
        px(ctx, x + 18, y + 14, 3, 3, TOP);
        px(ctx, x + 21, y + 15, 3, 2, FORE);
        px(ctx, x + 24, y + 15, 2, 2, SKIN);
        px(ctx, x + 26, y + 15, 4, 1, CHOPSTICK);
        px(ctx, x + 26, y + 17, 4, 1, CHOPSTICK);
        px(ctx, x + 29, y + 15, 2, 2, MORSEL);
      } else if (extra.feed) {
        px(ctx, x + 18, y + 14, 3, 4, TOP);
        px(ctx, x + 16, y + 17, 3, 2, FORE);
        drawRiceBowl(ctx, x + 11, y + 13);
        px(ctx, x + 15, y + 17, 2, 1, SKIN);
        px(ctx, x + 1, y + 14, 3, 3, TOP);
        px(ctx, x - 2, y + 15, 3, 2, FORE);
        watch(x - 2, y + 15, 1);
        px(ctx, x - 4, y + 15, 2, 2, SKIN);
        px(ctx, x - 8, y + 16, 4, 1, CHOPSTICK);
        px(ctx, x - 8, y + 18, 4, 1, CHOPSTICK);
        px(ctx, x - 9, y + 16, 2, 2, MORSEL);
      } else if (!extra.bite) {
        px(ctx, x + 18, y + 14, 3, 4, TOP);
        px(ctx, x + 16, y + 17, 3, 2, FORE);
        drawRiceBowl(ctx, x + 11, y + 13);
        px(ctx, x + 15, y + 17, 2, 1, SKIN);
        px(ctx, x + 1, y + 14, 3, 4, TOP);
        px(ctx, x + 3, y + 17, 3, 2, FORE);
        watch(x + 3, y + 18, 2);
        px(ctx, x + 6, y + 16, 2, 2, SKIN);
        drawChopsticks(ctx, x + 8, y + 16);
      } else {
        armsAfterHead = () => {
          px(ctx, x + 18, y + 13, 3, 3, TOP);
          px(ctx, x + 16, y + 13, 3, 3, FORE);
          drawRiceBowl(ctx, x + 11, y + 11);
          px(ctx, x + 15, y + 15, 2, 1, SKIN);
          px(ctx, x + 1, y + 13, 3, 3, TOP);
          px(ctx, x + 3, y + 11, 3, 3, FORE);
          watch(x + 3, y + 13, 2);
          px(ctx, x + 5, y + 10, 2, 2, SKIN);
          px(ctx, x + 7, y + 10, 3, 1, CHOPSTICK);
          px(ctx, x + 7, y + 11, 3, 1, CHOPSTICK);
          px(ctx, x + 9, y + 10, 1, 1, "#FFFFFF"); // a bite of rice
        };
      }
    } else if (prop === "selfie") {
      // selfie: the viewer-left arm (watch) up and out, the phone held high at arm's length facing the two of them
      rightDown();
      px(ctx, x + 1, y + 11, 3, 3, TOP);
      px(ctx, x - 1, y + 7, 3, 4, FORE);
      watch(x - 1, y + 9);
      px(ctx, x - 2, y + 5, 3, 2, SKIN); // hand
      px(ctx, x - 5, y + 0, 4, 7, "#2E2E38"); // phone (its back to the viewer)
      px(ctx, x - 4, y + 1, 1, 1, "#9AD0F5"); // camera lens
      px(ctx, x - 3, y + 1, 1, 1, "#FFFDF7"); // flash
    } else if (prop === "cupcake") {
      // a cupcake with one candle held out on his palm towards Ngọc (extra.side: +1 = she is on his right); the arm stays
      // ~8 px long like the torch pose. extra.lit = the candle is burning (room.js puffs the smoke when she blows it out)
      const cake = (cx0) => drawCupcake(ctx, cx0, y + 10, extra.lit, frame);
      if (toRight) {
        leftDown();
        px(ctx, x + 18, y + 14, 3, 3, TOP);
        px(ctx, x + 21, y + 15, 2, 2, FORE);
        px(ctx, x + 22, y + 15, 6, 2, SKIN); // palm up under the cupcake
        cake(x + 21);
      } else {
        rightDown();
        px(ctx, x + 1, y + 14, 3, 3, TOP);
        px(ctx, x - 1, y + 15, 2, 2, FORE);
        watch(x - 1, y + 15, 1);
        px(ctx, x - 6, y + 15, 6, 2, SKIN);
        cake(x - 7);
      }
    } else if (prop === "phone") {
      // reading his phone at his chest: the viewer-right arm bent up, the phone in that hand
      leftDown();
      px(ctx, x + 18, y + 14, 3, 4, TOP);
      px(ctx, x + 15, y + 17, 4, 2, FORE);
      px(ctx, x + 11, y + 13, 4, 6, "#2E2E38");
      px(ctx, x + 12, y + 14, 2, 4, state === "happy" ? "#FFD6E5" : "#9AD0F5");
      if (state === "happy") px(ctx, x + 12, y + 15, 2, 1, "#E46B94"); // a heart on the screen
      px(ctx, x + 14, y + 16, 2, 3, SKIN);
    } else if (prop === "mug" || prop === "camera") {
      const lift = prop === "camera" || extra.sip;
      if (!lift) {
        // holding the mug at the chest with both hands, steam rising
        px(ctx, x + 1, y + 14, 3, 4, TOP);
        px(ctx, x + 3, y + 17, 4, 2, FORE);
        px(ctx, x + 18, y + 14, 3, 4, TOP);
        px(ctx, x + 15, y + 17, 4, 2, FORE);
        drawMug(ctx, x + 9, y + 15, extra.mug || "#4EA8DE", frame, true);
        px(ctx, x + 7, y + 16, 2, 3, SKIN);
        px(ctx, x + 13, y + 16, 2, 3, SKIN);
        watch(x + 3, y + 18, 2);
      } else {
        armsAfterHead = () => {
          px(ctx, x + 1, y + 13, 3, 3, TOP);
          px(ctx, x + 3, y + 10, 3, 4, FORE);
          px(ctx, x + 18, y + 13, 3, 3, TOP);
          px(ctx, x + 16, y + 10, 3, 4, FORE);
          if (prop === "camera") {
            px(ctx, x + 6, y + 5, 10, 6, "#3A3A44"); // camera up to his eyes
            px(ctx, x + 7, y + 4, 3, 1, "#3A3A44");
            px(ctx, x + 9, y + 6, 4, 4, "#1A1A22"); // lens
            px(ctx, x + 10, y + 7, 1, 1, "#9AD0F5");
            px(ctx, x + 14, y + 5, 2, 1, "#FFFDF7"); // flash
            px(ctx, x + 5, y + 7, 2, 3, SKIN);
            px(ctx, x + 15, y + 7, 2, 3, SKIN);
          } else {
            drawMug(ctx, x + 9, y + 8, extra.mug || "#4EA8DE", frame, false); // sipping
            px(ctx, x + 7, y + 9, 2, 3, SKIN);
            px(ctx, x + 13, y + 9, 2, 3, SKIN);
          }
          watch(x + 3, y + 12, 2);
        };
      }
    } else {
      leftDown();
      rightDown();
    }

    // Neck
    px(ctx, x + 9, y + 11, 4, 3, "#E7B491");

    // Head (warm skin tone)
    px(ctx, x + 5, y + 3, 12, 9, FACE);
    px(ctx, x + 4, y + 5, 1, 5, FACE); // left ear (viewer left = right ear)
    px(ctx, x + 17, y + 5, 1, 5, FACE);

    // Cheek blush (soft pastel pink)
    px(ctx, x + 5, y + 9, 2, 1, "#F49CB8");
    px(ctx, x + 15, y + 9, 2, 1, "#F49CB8");

    // Hair: Side part 2-8 (part 2 on Khánh's LEFT side -> viewer's RIGHT side!)
    // Top volume + sweeping 8-part to viewer's left, shorter 2-part on viewer's right
    px(ctx, x + 4, y + 1, 13, 3, "#2A2124");
    px(ctx, x + 6, y + 0, 9, 2, "#2A2124");
    px(ctx, x + 4, y + 3, 2, 3, "#2A2124"); // sideburns right of Khánh
    px(ctx, x + 16, y + 3, 2, 2, "#2A2124"); // sideburns left of Khánh
    // 8-part fringe sweeping towards viewer's left (columns 5..12)
    px(ctx, x + 5, y + 3, 7, 2, "#2A2124");
    px(ctx, x + 6, y + 4, 4, 1, "#2A2124");
    // Visible hair part line on Khánh's left (viewer's right, col 13)
    px(ctx, x + 13, y + 2, 1, 2, "#4B3B3E");
    // 2-part neat hair on viewer's right (col 14..16)
    px(ctx, x + 14, y + 3, 3, 1, "#2A2124");
    // Subtle hair highlight
    px(ctx, x + 7, y + 1, 4, 1, "#3F3236");

    // Eyes & Black-rimmed Glasses (Kính gọng đen)
    if (extra.sleepy === "shut") {
      // dozing off standing up: eyes shut, drooping
      px(ctx, x + 6, y + 8, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 8, 3, 1, "#2B1E1C");
    } else if (extra.sleepy === "half") {
      // half asleep: heavy lids over the pupils
      px(ctx, x + 6, y + 7, 3, 1, "#2B1E1C");
      px(ctx, x + 7, y + 8, 2, 1, "#2B1E1C");
      px(ctx, x + 13, y + 7, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 8, 2, 1, "#2B1E1C");
    } else if (extra.startle) {
      // jolted awake: eyes wide, tiny pupils
      px(ctx, x + 6, y + 7, 3, 2, "#FFFFFF");
      px(ctx, x + 13, y + 7, 3, 2, "#FFFFFF");
      px(ctx, x + 7, y + 7, 1, 2, "#2B1E1C");
      px(ctx, x + 14, y + 7, 1, 2, "#2B1E1C");
    } else if (lively || stretching || wishing) {
      // Happy curved eyes behind glasses (eyes squeezed shut while stretching / wishing)
      px(ctx, x + 6, y + 7, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 7, 3, 1, "#2B1E1C");
    } else if (kissed) {
      // wide eyes behind the glasses
      px(ctx, x + 6, y + 7, 3, 2, "#2B1E1C");
      px(ctx, x + 13, y + 7, 3, 2, "#2B1E1C");
      px(ctx, x + 7, y + 7, 1, 1, "#FFFFFF");
      px(ctx, x + 14, y + 7, 1, 1, "#FFFFFF");
    } else if (working && extra.sip) {
      px(ctx, x + 6, y + 7, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 7, 3, 1, "#2B1E1C");
    } else if (prop === "phone" || working) {
      // looking down at the screen
      px(ctx, x + 7, y + 8, 2, 1, "#2B1E1C");
      px(ctx, x + 13, y + 8, 2, 1, "#2B1E1C");
    } else if (frame % 110 > 105) {
      // Blink
      px(ctx, x + 6, y + 7, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 7, 3, 1, "#2B1E1C");
    } else {
      // Eyes
      px(ctx, x + 7, y + 7, 2, 2, "#2B1E1C");
      px(ctx, x + 13, y + 7, 2, 2, "#2B1E1C");
      px(ctx, x + 7, y + 7, 1, 1, "#FFFFFF"); // eye sparkle
      px(ctx, x + 13, y + 7, 1, 1, "#FFFFFF");
    }

    // Black Glasses Frame (gọng đen)
    px(ctx, x + 5, y + 6, 5, 1, "#181518");  // left top rim
    px(ctx, x + 5, y + 9, 5, 1, "#181518");  // left bottom rim
    px(ctx, x + 5, y + 6, 1, 4, "#181518");  // left outer
    px(ctx, x + 9, y + 6, 1, 4, "#181518");  // left inner
    px(ctx, x + 10, y + 7, 2, 1, "#181518"); // bridge
    px(ctx, x + 12, y + 6, 5, 1, "#181518"); // right top rim
    px(ctx, x + 12, y + 9, 5, 1, "#181518"); // right bottom rim
    px(ctx, x + 12, y + 6, 1, 4, "#181518"); // right inner
    px(ctx, x + 16, y + 6, 1, 4, "#181518"); // right outer

    if (kissed) {
      // blushing all the way to the ears
      px(ctx, x + 5, y + 10, 3, 1, "#F27BA0");
      px(ctx, x + 14, y + 10, 3, 1, "#F27BA0");
      px(ctx, x + 4, y + 6, 1, 3, "#F27BA0"); // pink ears
      px(ctx, x + 17, y + 6, 1, 3, "#F27BA0");
    }

    // Mouth
    if (extra.request === "kiss") {
      px(ctx, x + 9 + extra.side * 2, y + 10, 3, 1, "#CA516B");
      px(ctx, x + 10 + extra.side * 3, y + 11, 1, 1, "#CA516B");
    } else if (kissed) {
      px(ctx, x + 10, y + 10, 2, 2, "#C65D6B"); // "ơ…"
    } else if (stretching || ((state === "eating" || extra.chew) && frame % 12 < 6) || (pointing && frame % 20 < 10)) {
      px(ctx, x + 10, y + 10, 2, 2, "#C65D6B"); // yawn / chewing / talking
    } else if (lively || wishing) {
      px(ctx, x + 9, y + 10, 4, 1, "#C65D6B");
      px(ctx, x + 10, y + 11, 2, 1, "#C65D6B");
    } else if (extra.sing && frame % 20 < 10) {
      px(ctx, x + 10, y + 10, 2, 2, "#C65D6B"); // singing out loud ("la la la, anh vẫn ở đây")
    } else if (extra.startle) {
      px(ctx, x + 10, y + 10, 2, 2, "#C65D6B"); // "hả?!"
    } else if (extra.sleepy && frame % 240 < 50) {
      px(ctx, x + 10, y + 10, 2, 2, "#C65D6B"); // a yawn now and then
    } else {
      px(ctx, x + 10, y + 10, 2, 1, "#B86B63");
    }
    if (armsAfterHead) armsAfterHead();
  }

  // Where the light leaves Khánh's torch (extra.torch of drawKhanh), so room.js can draw the beam from it
  function torchLens(cx, by, torch) {
    const d = torch && torch.dir < 0 ? -1 : 1;
    return { x: Math.round(cx) + (d > 0 ? 22 : -23), y: Math.round(by) - 17, dir: d }; // the first pixel past the lens
  }

  // Up/down bob of the standing sprites (the room's festive hats follow it): lively states bounce, holding hands / a mug /
  // the teapot / the camera keep still, stretching lifts 1 px, a startle jumps 3 px
  function khanhBob(state, frame, extra = {}) {
    const prop = extra.prop || "";
    if (state === "stretch") return -1;
    if (state === "hold" || prop === "teapot" || prop === "camera" || prop === "mug" || extra.torch) return 0;
    if (state === "five" || state === "pat" || state === "kissed" || state === "embrace" || state === "laptop" || state === "wish") return 0;
    if (prop === "banhmi" || prop === "phone" || prop === "selfie" || prop === "cupcake" || prop === "bowl") return 0;
    if (state === "happy" || state === "dance" || state === "pose") return Math.round(Math.sin(frame * 0.25) * 1.5);
    return frame % 40 < 20 ? 0 : 1;
  }

  function ngocBob(state, frame, extra = {}) {
    if (extra.hop) return -extra.hop;
    if (state === "startle") return -3;
    if (state === "kiss") return -2;
    if (state === "five" || state === "patted" || state === "backhugged") return 0;
    if (state === "stretch") return -1;
    if (state === "hold" || state === "cling" || state === "wish" || extra.blow || extra.prop === "mug" || extra.prop === "banhmi" || extra.prop === "bowl") return 0;
    if (state === "happy" || state === "hug" || state === "dance" || state === "pose") return Math.round(Math.sin(frame * 0.25) * 1.5);
    return frame % 40 < 20 ? 0 : 1;
  }

  // Sideways sway while dancing (the room's festive hats follow it)
  function khanhSway(state, frame) {
    return state === "dance" ? (frame % 24 < 12 ? -1 : 1) : 0;
  }

  // A cupcake (7 wide) whose wrapper bottom sits at y + 5: pink frosting, a striped candle, a flickering flame when lit.
  // x = left edge, y = top of the frosting; the candle and flame stand above it.
  function drawCupcake(ctx, x, y, lit, frame) {
    px(ctx, x + 1, y + 2, 5, 3, "#F2A65A"); // paper wrapper
    px(ctx, x + 2, y + 2, 1, 3, "#E08A3C");
    px(ctx, x + 4, y + 2, 1, 3, "#E08A3C");
    px(ctx, x, y, 7, 2, "#FF9EC4"); // frosting
    px(ctx, x + 1, y - 1, 5, 1, "#FFC2DA");
    px(ctx, x + 1, y + 1, 1, 1, "#FFFFFF"); // sprinkles
    px(ctx, x + 5, y, 1, 1, "#8CE09A");
    px(ctx, x + 3, y - 4, 1, 3, "#9AD0F5"); // candle
    px(ctx, x + 3, y - 3, 1, 1, "#FFFFFF");
    if (lit) {
      const f = frame % 12 < 6 ? 0 : 1;
      px(ctx, x + 3, y - 6 - f, 1, 2 + f, "#FFD166"); // flame
      px(ctx, x + 3, y - 5, 1, 1, "#FF8C42");
      px(ctx, x + 2, y - 6, 3, 2, "rgba(255, 224, 102, 0.35)"); // glow
    }
  }

  // A bánh mì (9×3, crust with the filling peeking out of the slit) at (x, y)
  function drawBanhMi(ctx, x, y) {
    px(ctx, x + 1, y, 7, 1, "#F2C27B"); // light top crust
    px(ctx, x, y + 1, 9, 2, "#D9963F");
    px(ctx, x + 2, y + 1, 5, 1, "#7CC36B"); // dưa góp / rau
    px(ctx, x + 3, y + 1, 1, 1, "#E5533D"); // ớt, chả
    px(ctx, x + 6, y + 1, 1, 1, "#E5533D");
    px(ctx, x, y + 2, 1, 1, "#B8772E"); // darker ends
    px(ctx, x + 8, y + 2, 1, 1, "#B8772E");
  }

  // Small mug (4×5 + handle) at (x, y); steam = two wisps above it
  function drawMug(ctx, x, y, color, frame, steam) {
    px(ctx, x, y, 4, 5, color);
    px(ctx, x, y, 4, 1, "#FFFDF7"); // rim / tea
    px(ctx, x + 1, y, 2, 1, "#C98B4A");
    px(ctx, x + 4, y + 1, 1, 3, color); // handle
    if (steam) {
      const s = Math.floor(frame / 20) % 2;
      px(ctx, x + 1, y - 3 + s, 1, 2, "rgba(255,255,255,0.75)");
      px(ctx, x + 2, y - 4 + (1 - s), 1, 2, "rgba(255,255,255,0.75)");
    }
  }

  // Paper fan (quạt giấy), handle at (hx, hy): 7×4 striped blade above the handle
  function drawHandFan(ctx, hx, hy, color, stripe) {
    px(ctx, hx, hy, 1, 2, "#8B5A42"); // handle
    px(ctx, hx - 2, hy - 4, 5, 1, color);
    px(ctx, hx - 3, hy - 3, 7, 2, color);
    px(ctx, hx - 2, hy - 1, 5, 1, color);
    px(ctx, hx - 2, hy - 3, 1, 2, stripe);
    px(ctx, hx, hy - 4, 1, 3, stripe);
    px(ctx, hx + 2, hy - 3, 1, 2, stripe);
  }

  // Draw Ngọc: tóc đen tết đuôi sam vắt qua vai trái của Ngọc (bên phải màn hình), kính gọng đen to, má hồng, áo phông kem rộng trễ một bên vai (lộ dây áo đen),
  // quần đùi jean nhạt, dép lê hồng. States: idle | walk | happy | sleepy | dance | read ("hug" is drawn like "happy": the
  // room swaps both characters for drawHugCouple during a hug). dir = side she faces (-1 left, 1 right).
  // dance = sways and raises one arm, then the other (to the vinyl music); read = holds an open book, eyes down
  // (extra.wait: one hand up with a finger raised, "đợi em đọc nốt trang").
  // stretch = vươn vai after getting out of bed: both arms up in a V, eyes shut, a yawn.
  // hold = holds Khánh's hand (he stands 22 px to her left; her hand at x-2..0 / y+17..18); shy = hands over her cheeks,
  // blushing (tapped three times); extra.prop banhmi = a bánh mì in both hands (extra.bite / extra.chew); startle = jumps at a thunderclap, eyes wide; pose = hand on her hip and a V sign by
  // her face, winking (mirror, photo). extra.prop: fan | mug (extra.sip lifts it, extra.mug = colour); extra.walk = steps.
  // cling = scared of ghosts (sợ ma): one hand on Khánh's arm (extra.side +1 = he is on her right, 0 = both hands at her
  // chest), wide eyes glancing about, a drop of cold sweat; extra.tremble = a small shiver.
  // Couple gestures: five = high five, the arm towards Khánh (extra.side -1 = he is on her left) up, palm open
  // (extra.clap = hands touch); patted = he pats her head: eyes shut, deep blush; kiss = on tiptoe, eyes shut, lips
  // pursed towards him (extra.side); backhugged = he hugs her from behind: forearms come in front of her (drawBackHug
  // lays his arms across and puts her hands on them).
  // extra.prop can = a watering can in the viewer-left hand (morning routine): hanging at her side, or held out and
  // tipped when she pours (extra.pour; the water falls from 23 px left of cx, 12 px above her feet).
  function drawNgoc(ctx, cx, by, dir = 1, state = "idle", frame = 0, outfitId = "", extra = {}) {
    const o = outfitStyle(outfitId);
    const dancing = state === "dance";
    const reading = state === "read";
    const stretching = state === "stretch";
    const holding = state === "hold";
    const shy = state === "shy";
    const startled = state === "startle";
    const posing = state === "pose";
    const fiving = state === "five";
    const patted = state === "patted";
    const kissing = state === "kiss";
    const backhugged = state === "backhugged";
    const clinging = state === "cling";
    const wishing = state === "wish"; // making a wish: eyes closed, hands clasped under her chin
    const toLeft = (extra.side || -1) < 0; // Khánh is on her left (viewer's left)
    const prop = extra.prop || "";
    const lively = state === "happy" || state === "hug" || dancing || posing || fiving || patted || backhugged;
    const bob = ngocBob(state, frame, extra);
    // scared (sợ ma): a 1 px shiver now and then (room.js leaves it out when reduced motion is asked for)
    const shiver = extra.tremble && frame % 8 < 2 ? 1 : 0;
    const x = Math.round(cx - 11 + ngocSway(state, frame)) + shiver;
    const y = Math.round(by - 30 + bob);
    const SKIN = "#F8D2B8";
    const HAND = "#EDBB9C";
    const HAIR = "#1B1416";
    const HAIR_HI = "#3A2D31";
    const TEE = o.top || "#FFF6EA"; // default: cream tee
    const TEE_FOLD = o.fold || "#EADCC8";
    const FOREARM = o.longSleeve ? TEE : SKIN;
    const LEGS = o.legs || SKIN;
    const SHORTS = "#7FA7C9"; // light denim shorts
    const SHORTS_DK = "#6890B3";
    const FRAME = "#181518"; // black frames, same size as Khánh's
    const SLIPPER = "#F7B6CC";

    // Shadow on floor
    px(ctx, cx - 8, by - 2, 16, 3, "rgba(74, 48, 44, 0.18)");

    // Back of the head (all hair goes into one braid, so nothing hangs down behind the shoulders)
    px(ctx, x + 4, y + 0, 14, 8, HAIR);

    // Legs + pink slippers (simple walk cycle)
    const step = state === "walk" || extra.walk ? (frame % 16 < 8 ? 1 : -1) : 0;
    const lUp = step > 0 ? 1 : 0;
    const rUp = step < 0 ? 1 : 0;
    px(ctx, x + 7, y + 22 - lUp, 3, 6, LEGS);
    px(ctx, x + 12, y + 22 - rUp, 3, 6, LEGS);
    px(ctx, x + 6, y + 28 - lUp, 5, 2, SLIPPER);
    px(ctx, x + 11, y + 28 - rUp, 5, 2, SLIPPER);
    if (kissing) {
      // on tiptoe (the whole sprite is 2 px up): only the toes reach the floor
      px(ctx, x + 7, y + 30, 3, 2, SLIPPER);
      px(ctx, x + 12, y + 30, 3, 2, SLIPPER);
    }

    if (o.skirt) {
      // Flared skirt (váy) instead of shorts
      px(ctx, x + 5, y + 18, 12, 5, o.skirt);
      px(ctx, x + 4, y + 21, 14, 2, o.skirt);
      px(ctx, x + 4, y + 22, 14, 1, o.skirtDk);
    } else if (!o.panel) {
      // Short light-denim shorts (quần đùi jean nhạt)
      px(ctx, x + 6, y + 18, 10, 3, SHORTS);
      px(ctx, x + 6, y + 21, 4, 2, SHORTS);
      px(ctx, x + 12, y + 21, 4, 2, SHORTS);
      px(ctx, x + 6, y + 18, 10, 1, SHORTS_DK);
    } else {
      px(ctx, x + 6, y + 18, 10, 4, LEGS); // áo dài trousers
    }

    if (o.covered) {
      // Wardrobe tops cover both shoulders; a little skin at the neck
      px(ctx, x + 5, y + 11, 12, 1, TEE);
      px(ctx, x + 9, y + 11, 4, 1, o.panel ? o.trim : SKIN);
      px(ctx, x + 3, y + 12, 15, 1, TEE);
    } else {
      // Oversized cream tee, worn off the viewer-left shoulder: bare shoulder with a thin black strap
      // Neckline slants from the neck down to the bare shoulder (reads as off-shoulder, not as a hand)
      px(ctx, x + 5, y + 11, 6, 1, SKIN);
      px(ctx, x + 3, y + 12, 6, 1, SKIN);
      px(ctx, x + 6, y + 11, 1, 2, "#2A2224"); // strap
      px(ctx, x + 11, y + 11, 6, 1, TEE);
      px(ctx, x + 9, y + 12, 9, 1, TEE);
    }
    px(ctx, x + 4, y + 13, 14, 7, TEE); // loose hem covers the top of the shorts
    px(ctx, x + 8, y + 15, 1, 4, TEE_FOLD);
    px(ctx, x + 13, y + 14, 1, 5, TEE_FOLD);
    if (o.pocket) px(ctx, x + 7, y + 17, 8, 2, TEE_FOLD); // hoodie pocket
    if (o.panel) {
      // áo dài: long front flap down over the white trousers, gold edging
      px(ctx, x + 7, y + 20, 8, 7, TEE);
      px(ctx, x + 7, y + 26, 8, 1, o.trim);
      px(ctx, x + 10, y + 12, 1, 8, o.trim);
    }

    // Arms (dancing: one arm straight up, switching with the sway)
    const raise = startled ? -3 : lively && !dancing && !posing ? -2 : 0;
    const armUp = dancing ? (frame % 24 < 12 ? "left" : "right") : null;
    const shoulderL = o.covered ? TEE : SKIN;
    const leftDown = () => {
      // Viewer-left arm: the sleeve has slipped down below the bare shoulder (default tee only)
      px(ctx, x + 2, y + 12 + raise, 2, 2, shoulderL);
      px(ctx, x + 1, y + 13 + raise, 3, 4, TEE);
      px(ctx, x + 1, y + 17 + raise, 3, 4, FOREARM);
      if (o.longSleeve) px(ctx, x + 1, y + 20 + raise, 3, 1, SKIN); // hand peeking out of the sleeve
    };
    const rightDown = () => {
      px(ctx, x + 18, y + 12 + raise, 3, 5, TEE);
      px(ctx, x + 18, y + 17 + raise, 3, 4, FOREARM);
      if (o.longSleeve) px(ctx, x + 18, y + 20 + raise, 3, 1, SKIN);
    };
    let afterHead = null; // hands in front of the face (shy, V sign, fan, sip)
    if (extra.push) {
      // Near hand, then the farther hand across her chest. Both palms face him.
      const d = extra.push;
      for (const [dy, reach] of [[12, 13], [16, 11]]) {
        px(ctx, x + 9 + d * 6, y + dy, 5, 3, TEE);
        px(ctx, x + (d > 0 ? 18 : 11 - reach), y + dy, reach - 6, 2, FOREARM);
        px(ctx, x + 10 + d * reach, y + dy - 1, 2, 4, HAND);
      }
    } else if (stretching) {
      // Vươn vai: sleeve up from the shoulder, forearm leaning out, hands above the head
      px(ctx, x + 2, y + 12, 2, 1, shoulderL);
      px(ctx, x + 1, y + 9, 3, 3, TEE);
      px(ctx, x + 0, y + 5, 2, 4, FOREARM);
      px(ctx, x - 1, y + 3, 2, 2, HAND);
      px(ctx, x + 18, y + 9, 3, 3, TEE);
      px(ctx, x + 20, y + 5, 2, 4, FOREARM);
      px(ctx, x + 21, y + 3, 2, 2, HAND);
    } else if (armUp) {
      if (armUp === "left") {
        px(ctx, x + 2, y + 12, 2, 1, shoulderL);
        px(ctx, x + 1, y + 10, 3, 3, TEE);
        px(ctx, x + 1, y + 5, 2, 5, FOREARM);
        px(ctx, x + 1, y + 4, 2, 1, HAND); // hand
        rightDown();
      } else {
        leftDown();
        px(ctx, x + 18, y + 10, 3, 3, TEE);
        px(ctx, x + 19, y + 5, 2, 5, FOREARM);
        px(ctx, x + 19, y + 4, 2, 1, HAND);
      }
    } else if (fiving) {
      // high five: sleeve up from the shoulder, forearm and open palm above her head; on the clap it leans 1 px to him
      const back = extra.clap ? 0 : 1;
      if (toLeft) {
        px(ctx, x + 2, y + 12, 2, 1, shoulderL);
        px(ctx, x + 1, y + 8, 3, 4, TEE);
        px(ctx, x + 1 + back, y + 3, 2, 5, FOREARM);
        px(ctx, x + 0 + back, y + 0, 3, 3, HAND);
        rightDown();
      } else {
        leftDown();
        px(ctx, x + 18, y + 8, 3, 4, TEE);
        px(ctx, x + 19 - back, y + 3, 2, 5, FOREARM);
        px(ctx, x + 19 - back, y + 0, 3, 3, HAND);
      }
    } else if (backhugged) {
      // upper arms at her sides, forearms bent in front of her (his arms go across them)
      px(ctx, x + 2, y + 12, 2, 1, shoulderL);
      px(ctx, x + 1, y + 13, 3, 3, TEE);
      px(ctx, x + 3, y + 15, 3, 2, FOREARM);
      px(ctx, x + 18, y + 12, 3, 4, TEE);
      px(ctx, x + 16, y + 15, 3, 2, FOREARM);
    } else if (holding) {
      // viewer-left arm out to the side: her hand in his
      px(ctx, x + 2, y + 12, 2, 1, shoulderL);
      px(ctx, x + 1, y + 13, 3, 3, TEE);
      px(ctx, x + 0, y + 16, 2, 2, FOREARM);
      px(ctx, x - 2, y + 17, 3, 2, SKIN);
      rightDown();
    } else if (wishing) {
      // upper arms at her sides, forearms up to the middle, hands together under her chin (drawn after the head)
      px(ctx, x + 2, y + 12, 2, 1, shoulderL);
      px(ctx, x + 1, y + 13, 3, 3, TEE);
      px(ctx, x + 3, y + 14, 3, 2, FOREARM);
      px(ctx, x + 18, y + 12, 3, 4, TEE);
      px(ctx, x + 16, y + 14, 3, 2, FOREARM);
      afterHead = () => {
        px(ctx, x + 6, y + 12, 3, 2, FOREARM);
        px(ctx, x + 13, y + 12, 3, 2, FOREARM);
        px(ctx, x + 9, y + 11, 4, 3, HAND);
        px(ctx, x + 10, y + 11, 2, 1, SKIN); // fingertips
      };
    } else if (clinging) {
      // sợ ma: the hand on Khánh's side clutches his arm (extra.side +1 = he is on her right), the other one is pressed
      // to her chest; side 0 = both hands at her chest
      const s = extra.side || 0;
      const chestL = () => {
        px(ctx, x + 2, y + 12, 2, 1, shoulderL);
        px(ctx, x + 1, y + 13, 3, 3, TEE);
        px(ctx, x + 3, y + 15, 3, 2, FOREARM);
        px(ctx, x + 6, y + 14, 2, 2, HAND);
      };
      const chestR = () => {
        px(ctx, x + 18, y + 12, 3, 3, TEE);
        px(ctx, x + 16, y + 15, 3, 2, FOREARM);
        px(ctx, x + 14, y + 14, 2, 2, HAND);
      };
      if (s > 0) {
        chestL();
        px(ctx, x + 18, y + 12, 3, 3, TEE);
        px(ctx, x + 20, y + 14, 2, 2, FOREARM);
        px(ctx, x + 22, y + 14, 2, 3, HAND);
      } else if (s < 0) {
        chestR();
        px(ctx, x + 2, y + 12, 2, 1, shoulderL);
        px(ctx, x + 1, y + 13, 3, 3, TEE);
        px(ctx, x + 0, y + 14, 2, 2, FOREARM);
        px(ctx, x - 2, y + 14, 2, 3, HAND);
      } else {
        chestL();
        chestR();
      }
    } else if (shy) {
      afterHead = () => {
        // hands up over her cheeks
        px(ctx, x + 1, y + 12, 3, 4, TEE);
        px(ctx, x + 2, y + 8, 3, 4, FOREARM);
        px(ctx, x + 4, y + 6, 3, 4, HAND);
        px(ctx, x + 18, y + 12, 3, 4, TEE);
        px(ctx, x + 17, y + 8, 3, 4, FOREARM);
        px(ctx, x + 15, y + 6, 3, 4, HAND);
      };
    } else if (posing) {
      // hand on her hip (viewer left), V sign by her face (viewer right)
      px(ctx, x + 2, y + 12, 2, 1, shoulderL);
      px(ctx, x + 1, y + 13, 3, 3, TEE);
      px(ctx, x + 2, y + 16, 2, 2, FOREARM);
      px(ctx, x + 4, y + 17, 2, 2, HAND);
      afterHead = () => {
        px(ctx, x + 18, y + 11, 3, 3, TEE);
        px(ctx, x + 19, y + 6, 2, 5, FOREARM);
        px(ctx, x + 18, y + 4, 3, 2, HAND);
        px(ctx, x + 18, y + 2, 1, 2, HAND); // the V
        px(ctx, x + 20, y + 2, 1, 2, HAND);
      };
    } else if (reading && extra.wait) {
      // "đợi em đọc nốt trang": the viewer-right hand leaves the book and goes up, one finger raised
      leftDown();
      afterHead = () => {
        px(ctx, x + 18, y + 12, 3, 3, TEE);
        px(ctx, x + 19, y + 8, 2, 4, FOREARM);
        px(ctx, x + 18, y + 6, 3, 2, HAND);
        px(ctx, x + 19, y + 3, 1, 3, HAND); // the finger
      };
    } else if (prop === "can") {
      rightDown();
      const CAN = "#6CC4B8";
      const CAN_DK = "#4C9E93";
      if (extra.pour) {
        // arm out in front, the can tipped forward over the plant
        px(ctx, x + 2, y + 12, 2, 1, shoulderL);
        px(ctx, x + 1, y + 13, 3, 3, TEE);
        px(ctx, x - 1, y + 15, 3, 2, FOREARM);
        px(ctx, x - 7, y + 13, 1, 2, CAN_DK); // handle
        px(ctx, x - 6, y + 12, 4, 1, CAN_DK);
        px(ctx, x - 3, y + 13, 1, 2, CAN_DK);
        px(ctx, x - 7, y + 15, 6, 3, CAN); // body
        px(ctx, x - 8, y + 16, 1, 3, CAN);
        px(ctx, x - 7, y + 18, 5, 1, CAN_DK);
        px(ctx, x - 6, y + 16, 2, 1, "#F49CB8"); // a little heart sticker
        px(ctx, x - 10, y + 17, 2, 1, CAN); // spout, pointing down
        px(ctx, x - 12, y + 18, 2, 1, CAN);
        px(ctx, x - 13, y + 18, 1, 1, CAN_DK); // rose
        px(ctx, x - 2, y + 14, 2, 3, HAND); // hand on the handle
      } else {
        // carried at her side
        px(ctx, x + 2, y + 12, 2, 1, shoulderL);
        px(ctx, x + 1, y + 13, 3, 4, TEE);
        px(ctx, x + 1, y + 17, 3, 3, FOREARM);
        px(ctx, x - 4, y + 19, 1, 2, CAN_DK); // handle
        px(ctx, x - 3, y + 18, 5, 1, CAN_DK);
        px(ctx, x + 1, y + 19, 1, 2, CAN_DK);
        px(ctx, x - 4, y + 21, 6, 4, CAN); // body
        px(ctx, x - 4, y + 24, 6, 1, CAN_DK);
        px(ctx, x - 3, y + 22, 2, 1, "#F49CB8");
        px(ctx, x - 6, y + 21, 2, 1, CAN); // spout, up and out
        px(ctx, x - 7, y + 20, 1, 1, CAN_DK);
        px(ctx, x + 1, y + 20, 2, 2, HAND);
      }
    } else if (prop === "fan") {
      leftDown();
      afterHead = () => {
        px(ctx, x + 18, y + 12, 3, 3, TEE);
        px(ctx, x + 18, y + 8, 3, 4, FOREARM);
        px(ctx, x + 18, y + 7, 3, 2, HAND);
        drawHandFan(ctx, x + 19 + (frame % 16 < 8 ? 0 : 1), y + 6, "#F7A8C4", "#FFFFFF");
      };
    } else if (prop === "banhmi") {
      if (!extra.bite) {
        px(ctx, x + 1, y + 13, 3, 3, TEE);
        px(ctx, x + 3, y + 16, 3, 2, FOREARM);
        px(ctx, x + 18, y + 13, 3, 3, TEE);
        px(ctx, x + 16, y + 16, 3, 2, FOREARM);
        drawBanhMi(ctx, x + 6, y + 15);
        px(ctx, x + 5, y + 15, 2, 3, HAND);
        px(ctx, x + 15, y + 15, 2, 3, HAND);
      } else {
        afterHead = () => {
          px(ctx, x + 1, y + 12, 3, 3, TEE);
          px(ctx, x + 3, y + 9, 3, 4, FOREARM);
          px(ctx, x + 18, y + 12, 3, 3, TEE);
          px(ctx, x + 16, y + 9, 3, 4, FOREARM);
          drawBanhMi(ctx, x + 7, y + 8); // a bite
          px(ctx, x + 6, y + 8, 2, 3, HAND);
          px(ctx, x + 15, y + 8, 2, 3, HAND);
        };
      }
    } else if (prop === "bowl") {
      // meals: a rice bowl in the viewer-right hand at her chest, chopsticks in the other dipping into it; extra.bite =
      // the bowl up by her chin, chopsticks at her mouth. Drawn after the head so the bowl sits in front of her braid.
      if (!extra.bite) {
        afterHead = () => {
          px(ctx, x + 18, y + 13, 3, 3, TEE);
          px(ctx, x + 16, y + 16, 3, 2, FOREARM);
          drawRiceBowl(ctx, x + 11, y + 13);
          px(ctx, x + 15, y + 17, 2, 1, HAND);
          px(ctx, x + 2, y + 12, 2, 1, shoulderL);
          px(ctx, x + 1, y + 13, 3, 3, TEE);
          px(ctx, x + 3, y + 16, 3, 2, FOREARM);
          px(ctx, x + 6, y + 15, 2, 2, HAND);
          drawChopsticks(ctx, x + 8, y + 15);
        };
      } else {
        afterHead = () => {
          px(ctx, x + 18, y + 12, 3, 3, TEE);
          px(ctx, x + 16, y + 12, 3, 3, FOREARM);
          drawRiceBowl(ctx, x + 11, y + 10);
          px(ctx, x + 15, y + 14, 2, 1, HAND);
          px(ctx, x + 2, y + 12, 2, 1, shoulderL);
          px(ctx, x + 1, y + 12, 3, 3, TEE);
          px(ctx, x + 3, y + 10, 3, 3, FOREARM);
          px(ctx, x + 5, y + 9, 2, 2, HAND);
          px(ctx, x + 7, y + 9, 3, 1, CHOPSTICK);
          px(ctx, x + 7, y + 10, 3, 1, CHOPSTICK);
          px(ctx, x + 9, y + 9, 1, 1, "#FFFFFF"); // a bite of rice
        };
      }
    } else if (prop === "mug") {
      if (!extra.sip) {
        px(ctx, x + 1, y + 13, 3, 3, TEE);
        px(ctx, x + 3, y + 16, 4, 2, FOREARM);
        px(ctx, x + 18, y + 13, 3, 3, TEE);
        px(ctx, x + 15, y + 16, 4, 2, FOREARM);
        drawMug(ctx, x + 9, y + 14, extra.mug || "#FF758F", frame, true);
        px(ctx, x + 7, y + 15, 2, 3, HAND);
        px(ctx, x + 13, y + 15, 2, 3, HAND);
      } else {
        afterHead = () => {
          px(ctx, x + 1, y + 12, 3, 3, TEE);
          px(ctx, x + 3, y + 9, 3, 4, FOREARM);
          px(ctx, x + 18, y + 12, 3, 3, TEE);
          px(ctx, x + 16, y + 9, 3, 4, FOREARM);
          drawMug(ctx, x + 9, y + 7, extra.mug || "#FF758F", frame, false);
          px(ctx, x + 7, y + 8, 2, 3, HAND);
          px(ctx, x + 13, y + 8, 2, 3, HAND);
        };
      }
    } else {
      leftDown();
      rightDown();
    }

    // Side braid (tóc tết đuôi sam) over Ngọc's LEFT shoulder = viewer's right, drawn over the tee
    px(ctx, x + 15, y + 7, 3, 12, HAIR);
    for (let i = 0; i < 6; i++) {
      px(ctx, x + 15 + (i % 2), y + 7 + i * 2, 2, 1, HAIR_HI); // woven strands
    }
    px(ctx, x + 15, y + 19, 3, 1, "#F49CB8"); // pink hair tie
    px(ctx, x + 15, y + 20, 3, 1, HAIR);
    px(ctx, x + 16, y + 21, 1, 1, HAIR); // tuft

    // Open book held in front of her (over the braid), hands on both edges; a page lifts now and then
    if (reading) {
      px(ctx, x + 4, y + 14, 14, 6, "#E46B94"); // pink cover
      px(ctx, x + 5, y + 14, 6, 5, "#FFFDF7"); // left page
      px(ctx, x + 11, y + 14, 6, 5, "#FFFDF7"); // right page
      px(ctx, x + 11, y + 14, 1, 5, "#D9C6B3"); // spine
      px(ctx, x + 6, y + 15, 4, 1, "#C9B8A8"); // lines of text
      px(ctx, x + 6, y + 17, 3, 1, "#C9B8A8");
      px(ctx, x + 13, y + 15, 3, 1, "#C9B8A8");
      px(ctx, x + 13, y + 17, 3, 1, "#C9B8A8");
      if (frame % 150 < 12) px(ctx, x + 12, y + 12, 4, 3, "#FFFDF7"); // page turning
      px(ctx, x + 3, y + 16, 2, 2, SKIN); // hands (one is up while she asks him to wait)
      if (!extra.wait) px(ctx, x + 17, y + 16, 2, 2, SKIN);
    }

    // Head: rounded (narrower forehead row, tapered cheeks and chin); the back hair shows around the jaw
    px(ctx, x + 6, y + 1, 10, 1, SKIN);
    px(ctx, x + 5, y + 2, 12, 7, SKIN);
    px(ctx, x + 6, y + 9, 10, 1, SKIN);
    px(ctx, x + 8, y + 10, 6, 1, SKIN);

    // Hair: rounded crown, pulled back; short side sections down to ear level
    px(ctx, x + 7, y - 2, 8, 1, HAIR);
    px(ctx, x + 5, y - 1, 12, 1, HAIR);
    px(ctx, x + 4, y + 0, 14, 2, HAIR);
    px(ctx, x + 10, y - 2, 2, 1, HAIR_HI);
    px(ctx, x + 7, y - 1, 3, 1, HAIR_HI);
    px(ctx, x + 4, y + 1, 2, 6, HAIR);
    px(ctx, x + 16, y + 1, 2, 6, HAIR);

    // Eyes (behind glasses)
    if (clinging) {
      // wide and glancing about (left, ahead, right), a drop of cold sweat at her temple
      const look = [0, -1, 0, 1][Math.floor(frame / 45) % 4];
      px(ctx, x + 6, y + 5, 3, 2, "#FFFFFF");
      px(ctx, x + 13, y + 5, 3, 2, "#FFFFFF");
      px(ctx, x + 7 + look, y + 5, 1, 2, "#2B1E1C");
      px(ctx, x + 14 + look, y + 5, 1, 2, "#2B1E1C");
      px(ctx, (extra.side || 0) > 0 ? x + 3 : x + 18, y + 3, 1, 2, "#9AD0F5"); // on the temple away from Khánh
    } else if (startled) {
      // wide open
      px(ctx, x + 6, y + 5, 3, 2, "#2B1E1C");
      px(ctx, x + 13, y + 5, 3, 2, "#2B1E1C");
      px(ctx, x + 7, y + 5, 1, 1, "#FFFFFF");
      px(ctx, x + 14, y + 5, 1, 1, "#FFFFFF");
    } else if (posing) {
      // wink: left eye shut, right eye open
      px(ctx, x + 6, y + 6, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 5, 2, 2, "#2B1E1C");
      px(ctx, x + 13, y + 5, 1, 1, "#FFFFFF");
    } else if (lively || shy || kissing) {
      px(ctx, x + 6, y + 5, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 5, 3, 1, "#2B1E1C");
    } else if (reading) {
      // looking down at the book
      px(ctx, x + 7, y + 6, 2, 1, "#2B1E1C");
      px(ctx, x + 13, y + 6, 2, 1, "#2B1E1C");
    } else if (state === "sleepy" || stretching || wishing || extra.blow || (prop === "mug" && extra.sip) || frame % 130 > 125) {
      // sleepy / stretching / wishing / blowing / sipping = eyes closed (blink pose held)
      px(ctx, x + 6, y + 6, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 6, 3, 1, "#2B1E1C");
    } else {
      px(ctx, x + 7, y + 5, 2, 2, "#2B1E1C");
      px(ctx, x + 13, y + 5, 2, 2, "#2B1E1C");
      px(ctx, x + 7, y + 5, 1, 1, "#FFFFFF");
      px(ctx, x + 13, y + 5, 1, 1, "#FFFFFF");
    }

    // Big black glasses, same frame size as Khánh's (5×4 lenses), sitting over the hair at the temples
    px(ctx, x + 5, y + 4, 5, 1, FRAME); // left top rim
    px(ctx, x + 5, y + 7, 5, 1, FRAME); // left bottom rim
    px(ctx, x + 5, y + 4, 1, 4, FRAME); // left outer
    px(ctx, x + 9, y + 4, 1, 4, FRAME); // left inner
    px(ctx, x + 10, y + 5, 2, 1, FRAME); // bridge
    px(ctx, x + 12, y + 4, 5, 1, FRAME); // right top rim
    px(ctx, x + 12, y + 7, 5, 1, FRAME); // right bottom rim
    px(ctx, x + 12, y + 4, 1, 4, FRAME); // right inner
    px(ctx, x + 16, y + 4, 1, 4, FRAME); // right outer

    // Blush (má hồng), just under the frames; deeper when shy
    if (shy || patted || kissing || backhugged) {
      px(ctx, x + 5, y + 8, 3, 2, "#F27BA0");
      px(ctx, x + 14, y + 8, 3, 2, "#F27BA0");
    } else {
      px(ctx, x + 6, y + 8, 2, 1, "#F49CB8");
      px(ctx, x + 14, y + 8, 2, 1, "#F49CB8");
    }

    // Mouth
    if (kissing) {
      // lips pursed towards his cheek
      px(ctx, toLeft ? x + 8 : x + 12, y + 9, 2, 1, "#D9566E");
      px(ctx, toLeft ? x + 8 : x + 13, y + 10, 1, 1, "#D9566E");
    } else if (startled) {
      px(ctx, x + 10, y + 9, 2, 2, "#C65D6B"); // "ối!"
    } else if (extra.blow) {
      // cheeks puffed, lips rounded: "phù…"
      px(ctx, toLeft ? x + 9 : x + 11, y + 9, 2, 2, "#C65D6B");
      px(ctx, x + 5, y + 8, 3, 2, "#F49CB8");
      px(ctx, x + 14, y + 8, 3, 2, "#F49CB8");
    } else if (clinging) {
      // a wobbly, worried little mouth
      px(ctx, x + 9, y + 10, 1, 1, "#C9707A");
      px(ctx, x + 10, y + 9, 2, 1, "#C9707A");
      px(ctx, x + 12, y + 10, 1, 1, "#C9707A");
    } else if (lively || wishing) {
      px(ctx, x + 9, y + 9, 4, 1, "#C65D6B");
      px(ctx, x + 10, y + 10, 2, 1, "#C65D6B");
    } else if (shy) {
      px(ctx, x + 10, y + 10, 2, 1, "#C65D6B");
    } else if (state === "sleepy" || stretching || (extra.chew && frame % 12 < 6)) {
      px(ctx, x + 10, y + 9, 2, 2, "#C9707A"); // small yawn / chewing
    } else {
      px(ctx, x + 10, y + 10, 2, 1, "#C9707A");
    }
    if (afterHead) afterHead();
  }

  // Sideways sway while dancing (shared with the room so her festive hat sways along)
  function ngocSway(state, frame) {
    return state === "dance" ? (frame % 24 < 12 ? -1 : 1) : 0;
  }

  // Combined hug sprite (pixel-game convention, e.g. RPG Maker "couple behaviors"): instead of two front-facing
  // sprites, the pair turn to FACE EACH OTHER in profile and become one sprite. Khánh (left, facing right) wraps his near
  // arm around Ngọc's shoulders; Ngọc (right, facing left) rests her head on his chest and wraps her near arm around his
  // back; both close their eyes. Khánh's body centre = cx - 5, Ngọc's = cx + 6 (the room anchors cx from Khánh), by = floor.
  // flip = true draws the mirror image for when Ngọc stands on Khánh's LEFT. It is a proper redraw, not just a flipped
  // copy: Khánh then shows his left arm (his silver watch is on the far, right wrist, so it is hidden) and Ngọc shows her
  // right side (bare off-shoulder with its black strap; her braid, which lies over her left shoulder, hangs behind her back).
  function drawHugCouple(realCtx, cx, by, frame = 0, flip = false, khanhOutfit = "", ngocOutfit = "") {
    const ko = outfitStyle(khanhOutfit);
    const no = outfitStyle(ngocOutfit);
    // Mirror every rectangle around x = cx when flipped
    const ctx = flip
      ? {
        set fillStyle(v) { realCtx.fillStyle = v; },
        fillRect: (x, y, w, h) => realCtx.fillRect(2 * cx - x - w, y, w, h)
      }
      : realCtx;
    const squeeze = frame % 48 < 24 ? 0 : 1; // gentle "squeeze" bob
    const POLO = ko.top || "#242229";
    const POLO_HI = ko.hi || "#3D3A45";
    const PANTS = ko.pants || "#6D737E";
    const K_SKIN = "#F6C9AA";
    const K_HAIR = "#2A2124";
    const N_SKIN = "#F8D2B8";
    const N_HAIR = "#1B1416";
    const N_HAIR_HI = "#3A2D31";
    const TEE = no.top || "#FFF6EA";
    const TEE_FOLD = no.fold || "#EADCC8";
    const SHORTS = no.skirt || no.legs || "#7FA7C9";
    const N_LEGS = no.legs || N_SKIN;
    const BLACK = "#181518";
    const EYE = "#2B1E1C";

    // Shadows
    px(ctx, cx - 18, by - 2, 30, 3, "rgba(74, 48, 44, 0.18)");

    // ---------- Khánh, profile facing right ----------
    const kx = cx - 12;
    const ky = by - 32 + squeeze;
    px(ctx, kx + 2, ky + 30, 4, 2, "#2A2224"); // back shoe
    px(ctx, kx + 4, ky + 29, 7, 3, "#2A2224"); // front shoe (toe to the right)
    px(ctx, kx + 3, ky + 22, 7, 7, PANTS);
    px(ctx, kx + 3, ky + 22, 7, 1, ko.pantsDk || "#5E646F");
    if (ko.panel) px(ctx, kx + 2, ky + 21, 9, 6, POLO); // áo dài flap
    px(ctx, kx + 2, ky + 13, 10, 9, POLO); // chest
    px(ctx, kx + 8, ky + 12, 3, 2, POLO_HI); // collar
    px(ctx, kx + 8, ky + 10, 3, 3, "#E7B491"); // neck
    // ---------- Ngọc, profile facing left (shorter, head resting on his chest) ----------
    const nx = cx;
    const ny = by - 30 + squeeze;
    const hy = ny + 6; // head tucked under his chin, cheek against his chest
    px(ctx, nx + 6, ny + 23, 3, 5, no.legs ? "#E8E2D8" : "#EDBB9C"); // back leg
    px(ctx, nx + 3, ny + 22, 3, 6, N_LEGS); // front leg
    px(ctx, nx + 5, ny + 28, 4, 2, "#E9A3BB"); // back slipper
    px(ctx, nx + 1, ny + 28, 5, 2, "#F7B6CC"); // front slipper (toe to the left)
    px(ctx, nx + 2, ny + 18, 8, 5, SHORTS);
    px(ctx, nx + 2, ny + 18, 8, 1, no.skirtDk || (no.legs ? "#E8E2D8" : "#6890B3"));
    px(ctx, nx + 1, ny + 11, 10, 8, TEE);
    px(ctx, nx + 5, ny + 13, 1, 5, TEE_FOLD);
    if (no.panel) px(ctx, nx + 2, ny + 18, 7, 8, TEE); // áo dài flap
    if (!no.covered) px(ctx, nx + 8, ny + 11, 3, 1, N_SKIN); // a little bare shoulder at the back (off-shoulder tee)
    // head
    px(ctx, nx + 1, hy + 1, 9, 8, N_SKIN);
    px(ctx, nx + 2, hy + 9, 6, 1, N_SKIN); // chin
    px(ctx, nx + 0, hy + 5, 1, 2, N_SKIN); // nose
    px(ctx, nx + 1, hy - 1, 9, 3, N_HAIR); // top (normal hairline)
    px(ctx, nx + 6, hy + 1, 5, 7, N_HAIR); // back of head
    px(ctx, nx + 3, hy - 1, 3, 1, N_HAIR_HI);
    if (!flip) {
      // braid over her LEFT shoulder (the side facing the viewer here), down the front of the tee
      px(ctx, nx + 6, hy + 8, 3, 10, N_HAIR);
      for (let i = 0; i < 5; i++) px(ctx, nx + 6 + (i % 2), hy + 8 + i * 2, 2, 1, N_HAIR_HI);
      px(ctx, nx + 6, hy + 18, 3, 1, "#F49CB8");
      px(ctx, nx + 7, hy + 19, 1, 1, N_HAIR);
    } else {
      // her left side faces away: the braid hangs down her back, just peeking out behind the tee
      px(ctx, nx + 10, hy + 8, 2, 8, N_HAIR);
      for (let i = 0; i < 4; i++) px(ctx, nx + 10 + (i % 2), hy + 8 + i * 2, 1, 1, N_HAIR_HI);
      px(ctx, nx + 10, hy + 16, 2, 1, "#F49CB8");
      px(ctx, nx + 10, hy + 17, 1, 1, N_HAIR);
      // near shoulder is her right one: bare, with the black strap (default off-shoulder tee only)
      if (!no.covered) {
        px(ctx, nx + 8, ny + 11, 3, 1, N_SKIN);
        px(ctx, nx + 9, ny + 12, 1, 2, "#2A2224");
      }
    }
    // big black glasses (side view)
    px(ctx, nx + 0, hy + 3, 4, 1, BLACK);
    px(ctx, nx + 0, hy + 6, 4, 1, BLACK);
    px(ctx, nx + 0, hy + 3, 1, 4, BLACK);
    px(ctx, nx + 3, hy + 3, 1, 4, BLACK);
    px(ctx, nx + 4, hy + 4, 3, 1, BLACK); // temple arm to the ear
    px(ctx, nx + 1, hy + 5, 2, 1, EYE); // closed eye
    px(ctx, nx + 1, hy + 7, 2, 1, "#F49CB8"); // blush
    px(ctx, nx + 0, hy + 8, 1, 1, "#C65D6B"); // smile

    // Khánh's head goes in front of her hair: he rests his chin on top of her head
    px(ctx, kx + 5, ky + 3, 9, 8, K_SKIN);
    px(ctx, kx + 14, ky + 6, 1, 2, K_SKIN); // nose
    px(ctx, kx + 6, ky + 6, 2, 3, "#E7B491"); // ear
    px(ctx, kx + 4, ky + 1, 10, 3, K_HAIR); // top
    px(ctx, kx + 4, ky + 3, 3, 4, K_HAIR); // back of head
    px(ctx, kx + 11, ky + 3, 3, 1, K_HAIR); // fringe
    px(ctx, kx + 6, ky + 0, 6, 1, K_HAIR);
    // glasses (side view): lens frame + temple arm to the ear
    px(ctx, kx + 10, ky + 5, 4, 1, BLACK);
    px(ctx, kx + 10, ky + 8, 4, 1, BLACK);
    px(ctx, kx + 10, ky + 5, 1, 4, BLACK);
    px(ctx, kx + 13, ky + 5, 1, 4, BLACK);
    px(ctx, kx + 8, ky + 6, 2, 1, BLACK);
    px(ctx, kx + 11, ky + 7, 2, 1, EYE); // closed eye
    px(ctx, kx + 11, ky + 9, 2, 1, "#F49CB8"); // blush
    px(ctx, kx + 13, ky + 10, 1, 1, "#C65D6B"); // smile


    // ---------- Arms around each other (drawn last so they sit on top) ----------
    // Arms keep their normal length (~9 px, as in the standing sprites): each one reaches the partner's side and the
    // hand rests there, as if the rest of the arm goes round behind the body. Never stretch an arm across a whole body.
    // Khánh's near arm round her shoulders: sleeve, short forearm with the watch, hand on her shoulder blade
    px(ctx, kx + 8, ky + 15, 3, 3, POLO);
    px(ctx, kx + 11, ky + 17, 5, 2, ko.longSleeve ? POLO : K_SKIN);
    if (!ko.longSleeve) px(ctx, kx + 14, ky + 17, 2, 2, flip ? K_SKIN : "#DCE3EC"); // silver watch (right wrist: only visible unflipped)
    px(ctx, kx + 16, ky + 17, 2, 2, K_SKIN); // hand, flush with the forearm (a taller block reads as a bump)
    px(ctx, kx + 17, ky + 17, 1, 2, "#E7B491"); // fingertips
    // Ngọc's near arm round his waist: sleeve, short forearm, hand on his side
    px(ctx, nx + 4, ny + 17, 3, 2, TEE);
    px(ctx, nx + 4, ny + 19, 3, 1, TEE_FOLD); // sleeve hem, so it reads apart from the tee
    px(ctx, nx - 2, ny + 19, 6, 2, no.longSleeve ? TEE : N_SKIN);
    px(ctx, nx - 3, ny + 19, 1, 2, "#EDBB9C"); // fingertips, flush with the forearm
  }

  // ---------- Couple gestures (cử chỉ thân mật, unlocked by intimacy level) ----------
  // Like drawHugCouple, a rectangle mirror around x = cx for the side-swapped version (the room never flips a whole canvas)
  function mirrorCtx(realCtx, cx) {
    return {
      set fillStyle(v) { realCtx.fillStyle = v; },
      fillRect: (x, y, w, h) => realCtx.fillRect(2 * cx - x - w, y, w, h)
    };
  }

  // Xoa đầu: Khánh's arm goes up beside Ngọc's head and his hand rests on top of it (drawn after her). kcx / by =
  // Khánh's feet, side +1 = she stands 16 px to his right (her floor line is 3 px lower). The hand rubs to and fro.
  function drawPatHand(realCtx, kcx, by, side = 1, frame = 0, outfitId = "") {
    const o = outfitStyle(outfitId);
    const ctx = side < 0 ? mirrorCtx(realCtx, kcx) : realCtx;
    const SKIN = "#F5C6A5";
    const FORE = o.longSleeve ? (o.top || "#242229") : SKIN;
    const x = Math.round(kcx - 11);
    const y = Math.round(by - 32);
    const rub = frame % 20 < 10 ? 0 : 1;
    px(ctx, x + 18, y + 9, 3, 5, o.top || "#242229"); // sleeve, up from the shoulder
    px(ctx, x + 19, y + 3, 3, 6, FORE); // forearm up past her temple
    if (!o.longSleeve && side < 0) px(ctx, x + 19, y + 6, 3, 1, "#DCE3EC"); // his watch (right wrist) on this side
    px(ctx, x + 21 + rub, y + 1, 7, 2, SKIN); // hand flat on top of her head
    px(ctx, x + 27 + rub, y + 2, 1, 2, "#E7B491"); // fingertips curling over
    px(ctx, x + 22 + rub, y + 1, 4, 1, "#F9D5BC"); // knuckle light
  }

  // Ôm từ phía sau: Ngọc in front (ncx), Khánh just behind her and 7 px to one side (side -1 = his head peeks out on
  // the viewer's left), 2 px further back; his forearms cross in front of her, her hands rest on them. Eyes closed.
  function drawBackHug(ctx, ncx, by, frame = 0, side = -1, khanhOutfit = "", ngocOutfit = "") {
    const ko = outfitStyle(khanhOutfit);
    const no = outfitStyle(ngocOutfit);
    const kcx = ncx + side * 7;
    drawKhanh(ctx, kcx, by - 2, "embrace", frame, khanhOutfit, {});
    drawNgoc(ctx, ncx, by, side, "backhugged", frame, ngocOutfit, {});
    const SLEEVE = ko.top || "#242229";
    const FORE = ko.longSleeve ? SLEEVE : "#F5C6A5";
    const x = Math.round(ncx - 11);
    const y = Math.round(by - 30);
    const sway = frame % 60 < 30 ? 0 : 1; // a slow rock
    // the arm on the far side first, the one on his side on top; each forearm ~8 px, hands clasped at her middle
    const leftArm = () => {
      px(ctx, x + 1, y + 12, 3, 3, SLEEVE); // sleeve coming round her side
      px(ctx, x + 3, y + 14 + sway, 8, 2, FORE);
      if (!ko.longSleeve) px(ctx, x + 5, y + 14 + sway, 2, 2, "#DCE3EC"); // the watch: his right arm is on the viewer's left
      px(ctx, x + 10, y + 14 + sway, 2, 2, "#F5C6A5");
    };
    const rightArm = () => {
      px(ctx, x + 18, y + 12, 3, 3, SLEEVE);
      px(ctx, x + 11, y + 15 + sway, 8, 2, FORE);
      px(ctx, x + 10, y + 15 + sway, 2, 2, "#F5C6A5");
    };
    if (side < 0) { rightArm(); leftArm(); } else { leftArm(); rightArm(); }
    // her hands on his forearms
    const HAND = no.longSleeve ? (no.top || "#FFF6EA") : "#EDBB9C";
    px(ctx, x + 5, y + 15 + sway, 2, 2, HAND);
    px(ctx, x + 15, y + 16 + sway, 2, 2, HAND);
    px(ctx, x + 5, y + 16 + sway, 2, 1, "#EDBB9C");
    px(ctx, x + 15, y + 17 + sway, 2, 1, "#EDBB9C");
  }

  // Cõng: Khánh carries Ngọc on his back. Her head peeks over his right shoulder (viewer's right), her arms come over
  // his shoulders and her hands meet on his chest, her knees stick out at his hips with the shins hanging (they swing
  // while he walks), his hands hold her under the knees. kcx / by = Khánh's feet; extra.walk = his legs step.
  function drawPiggyback(ctx, kcx, by, frame = 0, khanhOutfit = "", ngocOutfit = "", extra = {}) {
    const ko = outfitStyle(khanhOutfit);
    const no = outfitStyle(ngocOutfit);
    const x = Math.round(kcx - 11);
    const y = Math.round(by - 32 + (extra.walk && frame % 16 >= 8 ? 1 : 0));
    const N_SKIN = "#F8D2B8";
    const N_HAND = "#EDBB9C";
    const N_HAIR = "#1B1416";
    const N_HAIR_HI = "#3A2D31";
    const TEE = no.top || "#FFF6EA";
    const N_FORE = no.longSleeve ? TEE : N_SKIN;
    const N_LEGS = no.legs || N_SKIN;
    const SHORTS = no.skirt || (no.panel ? TEE : "#7FA7C9");
    const K_TOP = ko.top || "#242229";
    const BLACK = "#181518";
    const swing = extra.walk ? (frame % 16 < 8 ? 1 : -1) : 0;

    // ---- Ngọc behind him: head above his right shoulder, tee behind his shoulders ----
    const hx = x + 9; // her head's left edge: its centre is 6 px right of his, over his right shoulder
    const hy = y - 6; // her chin rests on his shoulder, just beside his hair
    px(ctx, x + 8, y + 8, 17, 7, TEE); // her shoulders behind his
    px(ctx, hx + 2, hy + 0, 10, 1, N_SKIN);
    px(ctx, hx + 1, hy + 1, 12, 7, N_SKIN);
    px(ctx, hx + 2, hy + 8, 10, 1, N_SKIN);
    px(ctx, hx + 4, hy + 9, 6, 1, N_SKIN);
    px(ctx, hx + 3, hy - 3, 8, 1, N_HAIR); // rounded crown
    px(ctx, hx + 1, hy - 2, 12, 1, N_HAIR);
    px(ctx, hx + 0, hy - 1, 14, 2, N_HAIR);
    px(ctx, hx + 6, hy - 3, 2, 1, N_HAIR_HI);
    px(ctx, hx + 0, hy + 0, 2, 6, N_HAIR);
    px(ctx, hx + 12, hy + 0, 2, 6, N_HAIR);
    // braid over her left shoulder, peeking out behind his
    px(ctx, hx + 11, hy + 6, 3, 9, N_HAIR);
    for (let i = 0; i < 4; i++) px(ctx, hx + 11 + (i % 2), hy + 6 + i * 2, 2, 1, N_HAIR_HI);
    px(ctx, hx + 11, hy + 15, 3, 1, "#F49CB8");
    // happy closed eyes, big glasses, blush, smile
    px(ctx, hx + 2, hy + 4, 3, 1, "#2B1E1C");
    px(ctx, hx + 9, hy + 4, 3, 1, "#2B1E1C");
    px(ctx, hx + 1, hy + 3, 5, 1, BLACK);
    px(ctx, hx + 1, hy + 6, 5, 1, BLACK);
    px(ctx, hx + 1, hy + 3, 1, 4, BLACK);
    px(ctx, hx + 5, hy + 3, 1, 4, BLACK);
    px(ctx, hx + 6, hy + 4, 2, 1, BLACK);
    px(ctx, hx + 8, hy + 3, 5, 1, BLACK);
    px(ctx, hx + 8, hy + 6, 5, 1, BLACK);
    px(ctx, hx + 8, hy + 3, 1, 4, BLACK);
    px(ctx, hx + 12, hy + 3, 1, 4, BLACK);
    px(ctx, hx + 2, hy + 7, 2, 1, "#F49CB8");
    px(ctx, hx + 10, hy + 7, 2, 1, "#F49CB8");
    px(ctx, hx + 5, hy + 8, 4, 1, "#C65D6B");

    // ---- Khánh in front, arms drawn below ----
    drawKhanh(ctx, kcx, by, "embrace", frame, khanhOutfit, { walk: extra.walk });

    // ---- his upper arms at his sides (the forearms are under her thighs) ----
    px(ctx, x + 1, y + 14, 3, 4, K_TOP);
    px(ctx, x + 18, y + 14, 3, 4, K_TOP);

    // ---- her legs round his waist: thighs out over his arms, knees bent, shins hanging (they swing as he walks) ----
    const leg = (thighX, kneeX, s) => {
      px(ctx, thighX, y + 17, 5, 3, SHORTS); // thigh in her shorts / skirt
      px(ctx, thighX + (s < 0 ? 1 : 0), y + 19, 4, 1, no.skirtDk || "#6890B3"); // hem shadow
      px(ctx, kneeX, y + 17, 3, 3, N_LEGS); // knee
      px(ctx, kneeX + s * Math.max(0, swing * s), y + 20, 3, 5, N_LEGS); // shin
      px(ctx, kneeX + s * Math.max(0, swing * s) + (s < 0 ? -1 : 0), y + 25, 4, 2, "#F7B6CC"); // slipper, toe out
    };
    leg(x - 1, x - 4, -1);
    leg(x + 18, x + 23, 1);
    // his hands just under her knees
    px(ctx, x - 4, y + 20, 4, 1, "#F5C6A5");
    px(ctx, x + 22, y + 20, 4, 1, "#F5C6A5");
    if (!ko.longSleeve) px(ctx, x + 0, y + 20, 2, 1, "#DCE3EC"); // his watch peeking out

    // ---- her arms over his shoulders, hands meeting on his chest ----
    px(ctx, x + 4, y + 12, 3, 2, TEE); // sleeves on his shoulders
    px(ctx, x + 15, y + 12, 3, 2, TEE);
    px(ctx, x + 6, y + 14, 4, 2, N_FORE);
    px(ctx, x + 12, y + 14, 4, 2, N_FORE);
    px(ctx, x + 9, y + 14, 4, 2, N_HAND); // clasped hands
  }

  // Drops everything a sprite draws from row maxY down (Khánh's legs, hidden under the laptop)
  function clipCtx(realCtx, maxY) {
    return {
      set fillStyle(v) { realCtx.fillStyle = v; },
      fillRect: (x, y, w, h) => {
        const h2 = Math.min(h, maxY - y);
        if (h2 > 0) realCtx.fillRect(x, y, w, h2);
      }
    };
  }

  // Khánh sitting cross-legged on the floor with his laptop on his lap (afternoon routine). cx / by = where his feet stood
  // (the floor line). The lid's back faces us (a pink heart sticker) and his head peeks over it; his forearms go behind
  // the lid and take turns typing. extra.happy = looks up and smiles (Ngọc brought tea, or a tap), extra.sip = the mug at
  // his lips, extra.mugDown = the mug on the floor at his right (extra.mug = its colour).
  function drawKhanhLaptop(ctx, cx, by, frame = 0, outfitId = "", extra = {}) {
    const o = outfitStyle(outfitId);
    const TOP = o.top || "#242229";
    const PANTS = o.pants || "#6D737E";
    const PANTS_DK = o.pantsDk || "#5E646F";
    const SKIN = "#F5C6A5";
    const FORE = o.longSleeve ? TOP : SKIN;
    cx = Math.round(cx);
    by = Math.round(by);
    const x = cx - 11;
    const y = by - 24; // the standing sprite's top-left, 8 px lower
    px(ctx, cx - 12, by - 2, 24, 3, "rgba(74, 48, 44, 0.18)");
    // upper body (cut at the hips) and head
    drawKhanh(clipCtx(ctx, by - 3), cx, by + 8, "laptop", frame, outfitId, { happy: extra.happy, sip: extra.sip });
    // crossed legs, feet tucked under the knees
    px(ctx, cx - 10, by - 5, 20, 4, PANTS);
    px(ctx, cx - 11, by - 4, 1, 3, PANTS);
    px(ctx, cx + 10, by - 4, 1, 3, PANTS);
    px(ctx, cx - 1, by - 5, 2, 4, PANTS_DK);
    px(ctx, cx - 7, by - 2, 4, 2, "#2A2224");
    px(ctx, cx + 3, by - 2, 4, 2, "#2A2224");
    // arms in to the keyboard behind the lid, one tapping, then the other (still while he looks up or sips)
    const typing = !extra.happy && !extra.sip;
    const tap = typing && frame % 16 < 8 ? 1 : 0;
    const tap2 = typing && frame % 16 >= 8 ? 1 : 0;
    px(ctx, x + 1, y + 14, 3, 4, TOP);
    px(ctx, x + 2, y + 17 - tap, 3, 2, FORE);
    if (!o.longSleeve) px(ctx, x + 2, y + 17 - tap, 1, 2, "#DCE3EC"); // his watch
    if (!extra.sip) {
      px(ctx, x + 18, y + 14, 3, 4, TOP);
      px(ctx, x + 17, y + 17 - tap2, 3, 2, FORE);
    }
    // the laptop: lid back, hinge, the base on his knees, a heart sticker
    px(ctx, cx - 7, by - 13, 14, 9, "#C3C9D3");
    px(ctx, cx - 7, by - 13, 14, 1, "#DDE2EA");
    px(ctx, cx - 7, by - 5, 14, 1, "#9AA2AE");
    px(ctx, cx - 8, by - 4, 16, 1, "#7E8692");
    px(ctx, cx - 2, by - 10, 1, 1, "#F49CB8");
    px(ctx, cx + 1, by - 10, 1, 1, "#F49CB8");
    px(ctx, cx - 2, by - 9, 4, 1, "#F49CB8");
    px(ctx, cx - 1, by - 8, 2, 1, "#F49CB8");
    if (extra.sip) {
      // the viewer-right hand brings the mug up to his lips
      px(ctx, x + 18, y + 13, 3, 3, TOP);
      px(ctx, x + 16, y + 10, 3, 4, FORE);
      drawMug(ctx, x + 11, y + 7, extra.mug || "#4EA8DE", frame, false);
      px(ctx, x + 15, y + 8, 2, 3, SKIN);
    } else if (extra.mugDown) {
      drawMug(ctx, cx + 12, by - 6, extra.mug || "#4EA8DE", frame, true);
    }
  }

  // Sitting cross-legged on the floor behind the meal tray (mâm cơm), a rice bowl and chopsticks in hand (lunch / dinner).
  // who = "khanh" | "ngoc"; cx / by = where the feet stood (the floor line). extra.state = the standing sprite's state
  // ("idle" / "happy"), extra.bite / feed / side go to its "bowl" prop. The standing sprite is drawn 8 px lower and cut at
  // the hips (like drawKhanhLaptop), then the crossed legs.
  function drawSeatedMeal(ctx, who, cx, by, frame = 0, outfitId = "", extra = {}) {
    const o = outfitStyle(outfitId);
    cx = Math.round(cx);
    by = Math.round(by);
    const look = { bite: extra.bite, feed: extra.feed, side: extra.side, prop: "bowl" };
    px(ctx, cx - 12, by - 2, 24, 3, "rgba(74, 48, 44, 0.18)");
    if (who === "khanh") {
      const PANTS = o.pants || "#6D737E";
      const PANTS_DK = o.pantsDk || "#5E646F";
      drawKhanh(clipCtx(ctx, by - 3), cx, by + 8, extra.state || "idle", frame, outfitId, look);
      px(ctx, cx - 10, by - 5, 20, 4, PANTS);
      px(ctx, cx - 11, by - 4, 1, 3, PANTS);
      px(ctx, cx + 10, by - 4, 1, 3, PANTS);
      px(ctx, cx - 1, by - 5, 2, 4, PANTS_DK);
      px(ctx, cx - 7, by - 2, 4, 2, "#2A2224");
      px(ctx, cx + 3, by - 2, 4, 2, "#2A2224");
    } else {
      const LEGS = o.legs || "#F8D2B8";
      const LAP = o.skirt || (o.panel ? o.legs : "#7FA7C9");
      drawNgoc(clipCtx(ctx, by - 3), cx, by + 8, 1, extra.state || "idle", frame, outfitId, look);
      px(ctx, cx - 9, by - 5, 18, 3, LEGS); // crossed shins
      px(ctx, cx - 10, by - 4, 1, 2, LEGS);
      px(ctx, cx + 9, by - 4, 1, 2, LEGS);
      px(ctx, cx - 5, by - 6, 10, 2, LAP);
      if (o.skirt) px(ctx, cx - 10, by - 7, 20, 3, o.skirt); // the skirt over her knees
      px(ctx, cx - 7, by - 2, 4, 2, "#F7B6CC"); // slippers
      px(ctx, cx + 3, by - 2, 4, 2, "#F7B6CC");
    }
  }

  // The meal tray (mâm cơm) on the floor: a low round red-brown lacquer tray seen from the front, 34 wide; cx = its
  // middle, by = its bottom edge. kind "lunch" = trứng rán, rau muống, a dish of nước mắm; "dinner" = cá kho, rau and a
  // bowl of canh in the middle that steams (still when calm).
  function drawMealTray(ctx, cx, by, kind = "lunch", frame = 0, calm = false) {
    cx = Math.round(cx);
    by = Math.round(by);
    const y = by - 8;
    const PLATE = "#FFFDF7";
    px(ctx, cx - 16, by - 1, 32, 2, "rgba(74, 48, 44, 0.18)");
    px(ctx, cx - 15, y + 1, 30, 6, "#8E4524");
    px(ctx, cx - 17, y + 2, 34, 4, "#8E4524");
    px(ctx, cx - 14, y + 2, 28, 4, "#C2703C");
    px(ctx, cx - 16, y + 3, 32, 2, "#C2703C");
    px(ctx, cx - 13, y + 2, 26, 1, "#D68A52"); // light on the far side
    px(ctx, cx - 15, y + 6, 30, 1, "#6E341B"); // front edge
    // greens on the right (both meals)
    px(ctx, cx + 5, y + 2, 8, 2, PLATE);
    px(ctx, cx + 6, y + 1, 6, 2, "#5E9E43");
    px(ctx, cx + 7, y + 1, 2, 1, "#7FC25B");
    px(ctx, cx + 10, y + 2, 1, 1, "#467A31");
    if (kind === "dinner") {
      // cá kho on the left
      px(ctx, cx - 13, y + 2, 8, 2, PLATE);
      px(ctx, cx - 12, y + 1, 6, 2, "#8B4A24");
      px(ctx, cx - 11, y + 1, 2, 1, "#A65E32");
      // the bowl of canh, steaming
      px(ctx, cx - 3, y - 1, 6, 4, PLATE);
      px(ctx, cx - 2, y - 1, 4, 1, "#E9C46A");
      px(ctx, cx - 1, y - 1, 1, 1, "#6BAA4E");
      px(ctx, cx - 3, y + 1, 6, 1, "#7FB2D9");
      const rise = calm ? 0 : Math.floor(frame / 10) % 3;
      const sway = calm ? 0 : (Math.floor(frame / 15) % 2 ? 1 : 0);
      px(ctx, cx - 2 + sway, y - 3 - rise, 1, 2, "rgba(255, 255, 255, 0.75)");
      px(ctx, cx + 1 - sway, y - 4 - rise, 1, 2, "rgba(255, 255, 255, 0.6)");
    } else {
      // trứng rán on the left, a little dish of nước mắm in the middle
      px(ctx, cx - 13, y + 2, 8, 2, PLATE);
      px(ctx, cx - 12, y + 1, 6, 2, "#FFF4D6");
      px(ctx, cx - 10, y + 1, 2, 2, "#F6B93B");
      px(ctx, cx - 2, y + 2, 4, 2, PLATE);
      px(ctx, cx - 1, y + 2, 2, 1, "#C9822F");
    }
  }

  // Cardboard box (hộp các-tông) on the floor in the evening, flaps open; cx / by = the middle of its bottom edge. opts.bong
  // = { by, state, accessory } draws Bông inside, between the inner back wall and the front: low she shows only her ears,
  // higher her eyes too. opts.wiggle = the box shuffles sideways (she turns round inside).
  function drawCardboardBox(ctx, cx, by, frame = 0, opts = {}) {
    const w = 16;
    const x = Math.round(cx - 8 + (opts.wiggle || 0));
    const top = by - 10;
    px(ctx, x - 1, by - 1, w + 2, 2, "rgba(74, 48, 44, 0.18)");
    px(ctx, x + 1, top - 3, w - 2, 3, "#8E6236"); // inside, back wall
    px(ctx, x - 3, top - 4, 4, 2, "#D9A86C"); // flaps, folded open
    px(ctx, x - 2, top - 2, 2, 2, "#C48F55");
    px(ctx, x + w - 1, top - 4, 4, 2, "#D9A86C");
    px(ctx, x + w, top - 2, 2, 2, "#C48F55");
    if (opts.bong) drawBong(ctx, Math.round(cx + (opts.wiggle || 0)), opts.bong.by, -1, opts.bong.state || "idle", frame, opts.bong.accessory || "");
    px(ctx, x, top, w, 10, "#C98E52"); // front
    px(ctx, x, top, w, 1, "#E0B077"); // rim
    px(ctx, x + 7, top, 2, 5, "#E8C99A"); // tape
    px(ctx, x + 2, top + 5, 4, 1, "#A8743F"); // a scribbled arrow
    px(ctx, x + 3, top + 4, 2, 1, "#A8743F");
    px(ctx, x, by - 1, w, 1, "#A8743F"); // bottom edge
  }

  // ---------- Bedtime: the pair asleep in the bed on the left of the room ----------
  // Bed (room.js drawBaseRoom): frame x 8–63 / y 114–145, mattress y 118–141, Ngọc's pillow x 12–31 / y 120–128, blanket
  // y 129–142 (light fold 129–131). A sleeper = head on the pillow (hair top at y 118, face front-on, glasses taken off and
  // left on the headboard), the collar of what they wear, and a body-shaped bump under the blanket (x cx-7..cx+7).
  // face: sleep | smile (a hug, or smiling in a dream) | drowsy (1st poke: one eye half open, a yawn) | grumpy (2nd poke:
  // squeezed eyes, pout, anger mark) | away (3rd poke: turned over, back of the head, blanket pulled up to the ears) |
  // scared (Ngọc sợ ma, woken in the night: eyes wide open glancing about, a worried mouth, a drop of cold sweat) |
  // hide (something white at the window: the blanket pulled up to her eyes, which peek out wide).
  // opts.teddy = Ngọc cuddles the teddy (when it is placed, room.js stops drawing it on the bed). For a cuddle Khánh
  // scoots over and drawBedHugArm puts his arm under her neck.
  const BED_HEAD_Y = 118;
  function drawBedSleeper(ctx, who, cx, face = "sleep", frame = 0, outfitId = "", opts = {}) {
    const o = outfitStyle(outfitId);
    const isNgoc = who === "ngoc";
    const SKIN = isNgoc ? "#F8D2B8" : "#F6C9AA";
    const HAIR = isNgoc ? "#1B1416" : "#2A2124";
    const HAIR_HI = isNgoc ? "#3A2D31" : "#3F3236";
    const TOP = o.top || (isNgoc ? "#FFF6EA" : "#242229");
    const TOP_HI = o.hi || o.fold || (isNgoc ? "#EADCC8" : "#3D3A45");
    const ARM = o.longSleeve ? TOP : SKIN;
    const EYE = "#2B1E1C";
    const MOUTH = isNgoc ? "#C9707A" : "#B86B63";
    const BL = "#F7B6CC";
    const BL_DK = "#EEA6C0";
    const BL_LT = "#FDE4ED";
    cx = Math.round(cx);
    const x = cx - 6;
    const y = BED_HEAD_Y;
    const breathe = frame % 120 < 60 ? 0 : 1;

    // Body under the blanket: a soft raised shape (lighter on top, shaded sides, two feet) that rises and falls
    px(ctx, cx - 5, 132, 11, 6, "#F9C0D3");
    px(ctx, cx - 3, 133 - breathe, 7, 1, BL_LT);
    px(ctx, cx - 6, 133, 1, 5, BL_DK);
    px(ctx, cx + 6, 133, 1, 5, BL_DK);
    px(ctx, cx - 4, 139, 3, 2, "#F9C0D3");
    px(ctx, cx + 2, 139, 3, 2, "#F9C0D3");
    px(ctx, cx - 4, 141, 3, 1, BL_DK);
    px(ctx, cx + 2, 141, 3, 1, BL_DK);

    const braid = () => {
      // Ngọc's braid lies over her left shoulder (viewer's right) and down onto the blanket
      px(ctx, x + 10, y + 6, 3, 4, HAIR);
      px(ctx, x + 11, y + 10, 3, 7, HAIR);
      for (let i = 0; i < 4; i++) px(ctx, x + 11 + (i % 2), y + 10 + i * 2, 2, 1, HAIR_HI);
      px(ctx, x + 11, y + 17, 3, 1, "#F49CB8"); // pink hair tie
      px(ctx, x + 12, y + 18, 1, 1, HAIR);
    };

    if (face === "away") {
      // Turned over: the back of the head, one ear, the blanket pulled up to the ears
      px(ctx, x + 1, y, 10, 1, HAIR);
      px(ctx, x, y + 1, 12, 8, HAIR);
      px(ctx, x + 1, y + 9, 10, 1, HAIR);
      if (isNgoc) {
        px(ctx, x - 1, y + 2, 1, 6, HAIR);
        px(ctx, x + 12, y + 2, 1, 6, HAIR);
      }
      px(ctx, x + 3, y + 2, 4, 1, HAIR_HI);
      px(ctx, x + 2, y + 4, 2, 1, HAIR_HI);
      px(ctx, x + 10, y + 5, 1, 2, SKIN); // ear
      px(ctx, cx - 7, 127, 15, 3, BL_LT);
      px(ctx, cx - 7, 130, 15, 1, BL);
      if (isNgoc) braid();
      drawAngerMark(ctx, x + 9, y - 1);
      return;
    }

    // Collar / shoulders just above the blanket
    px(ctx, x - 1, y + 10, 14, 1, TOP);
    if (isNgoc) {
      px(ctx, x + 4, y + 10, 4, 1, SKIN);
      if (!o.covered) {
        px(ctx, x - 1, y + 10, 4, 1, SKIN); // the off-shoulder tee: bare shoulder with its thin black strap
        px(ctx, x + 1, y + 10, 1, 1, "#2A2224");
      }
    } else {
      px(ctx, x + 4, y + 10, 4, 1, "#E7B491");
      px(ctx, x + 3, y + 10, 1, 1, TOP_HI);
      px(ctx, x + 8, y + 10, 1, 1, TOP_HI);
    }

    let eyeY;
    if (isNgoc) {
      px(ctx, x + 1, y, 10, 1, HAIR);
      px(ctx, x, y + 1, 12, 1, HAIR);
      px(ctx, x - 1, y + 2, 14, 1, HAIR); // normal hairline
      px(ctx, x - 1, y + 3, 2, 5, HAIR); // side sections down to the ears
      px(ctx, x + 11, y + 3, 2, 5, HAIR);
      px(ctx, x + 3, y, 3, 1, HAIR_HI);
      px(ctx, x + 1, y + 3, 10, 6, SKIN);
      px(ctx, x + 2, y + 9, 8, 1, SKIN); // chin
      eyeY = y + 5;
    } else {
      px(ctx, x + 1, y, 10, 1, HAIR);
      px(ctx, x, y + 1, 12, 2, HAIR);
      px(ctx, x + 3, y + 1, 4, 1, HAIR_HI);
      px(ctx, x + 8, y + 1, 1, 2, "#4B3B3E"); // side parting
      px(ctx, x + 1, y + 3, 10, 6, SKIN);
      px(ctx, x + 2, y + 9, 8, 1, SKIN); // chin
      px(ctx, x, y + 3, 1, 2, HAIR); // sideburns
      px(ctx, x + 11, y + 3, 1, 2, HAIR);
      px(ctx, x, y + 5, 1, 3, SKIN); // ears
      px(ctx, x + 11, y + 5, 1, 3, SKIN);
      px(ctx, x + 1, y + 3, 6, 1, HAIR); // fringe swept to the viewer's left
      px(ctx, x + 2, y + 4, 3, 1, HAIR);
      eyeY = y + 6;
    }
    const lx = x + 2;
    const rx = x + 7;
    const mouthY = y + 8;
    const blush = face === "smile" || face === "grumpy" ? "#F28AAE" : "#F49CB8";
    px(ctx, x + 1, mouthY - 1, 2, 1, blush);
    px(ctx, x + 9, mouthY - 1, 2, 1, blush);

    if (face === "smile") {
      // ^ ^ happy closed eyes and a smile
      [lx, rx].forEach((ex) => {
        px(ctx, ex, eyeY, 1, 1, EYE);
        px(ctx, ex + 1, eyeY - 1, 1, 1, EYE);
        px(ctx, ex + 2, eyeY, 1, 1, EYE);
      });
      px(ctx, x + 4, mouthY, 4, 1, MOUTH);
      px(ctx, x + 5, mouthY + 1, 2, 1, MOUTH);
    } else if (face === "drowsy") {
      // one eye half open, the other still shut, a yawn
      px(ctx, lx, eyeY - 1, 3, 1, EYE);
      px(ctx, lx, eyeY, 3, 1, "#FFFFFF");
      px(ctx, lx + 1, eyeY, 1, 1, EYE);
      px(ctx, rx, eyeY, 3, 1, EYE);
      px(ctx, x + 5, mouthY, 2, 2, MOUTH);
    } else if (face === "scared") {
      // eyes wide open in the dark, glancing about; a wobbly mouth; cold sweat at the temple
      const look = [0, -1, 0, 1][Math.floor(frame / 45) % 4];
      [lx, rx].forEach((ex) => {
        px(ctx, ex, eyeY - 1, 3, 2, "#FFFFFF");
        px(ctx, ex + 1 + look, eyeY - 1, 1, 2, EYE);
      });
      px(ctx, x + 4, mouthY + 1, 1, 1, MOUTH);
      px(ctx, x + 5, mouthY, 2, 1, MOUTH);
      px(ctx, x + 7, mouthY + 1, 1, 1, MOUTH);
      px(ctx, x + 11, y + 3, 1, 2, "#9AD0F5");
    } else if (face === "hide") {
      // wide eyes peeking over the blanket, pulled up over her nose and mouth (and the collar)
      [lx, rx].forEach((ex) => {
        px(ctx, ex, eyeY - 1, 3, 2, "#FFFFFF");
        px(ctx, ex + 1, eyeY - 1, 1, 2, EYE);
      });
      px(ctx, cx - 7, y + 7, 15, 5, BL_LT);
      px(ctx, cx - 7, y + 12, 15, 1, BL);
      px(ctx, cx - 5, y + 7, 2, 1, BL_DK); // her fingers clutching the edge
      px(ctx, cx + 3, y + 7, 2, 1, BL_DK);
    } else if (face === "grumpy") {
      // eyes squeezed shut (> <), a pout and an anger mark
      px(ctx, lx, eyeY - 1, 1, 1, EYE);
      px(ctx, lx + 1, eyeY, 2, 1, EYE);
      px(ctx, lx, eyeY + 1, 1, 1, EYE);
      px(ctx, rx + 2, eyeY - 1, 1, 1, EYE);
      px(ctx, rx, eyeY, 2, 1, EYE);
      px(ctx, rx + 2, eyeY + 1, 1, 1, EYE);
      px(ctx, x + 4, mouthY + 1, 1, 1, MOUTH);
      px(ctx, x + 5, mouthY, 2, 1, MOUTH);
      px(ctx, x + 7, mouthY + 1, 1, 1, MOUTH);
      drawAngerMark(ctx, x + 9, y - 1);
    } else {
      px(ctx, lx, eyeY, 3, 1, EYE);
      px(ctx, rx, eyeY, 3, 1, EYE);
      px(ctx, x + 5, mouthY, 2, 1, MOUTH);
    }

    if (isNgoc && opts.teddy) {
      // the teddy from the shop, cuddled on top of the blanket
      const tx = cx - 3;
      px(ctx, tx, 129, 2, 2, "#B87A4B");
      px(ctx, tx + 5, 129, 2, 2, "#B87A4B");
      px(ctx, tx, 130, 7, 5, "#CE8D5A");
      px(ctx, tx + 2, 132, 3, 2, "#F5D7B8");
      px(ctx, tx + 3, 132, 1, 1, "#4A302C");
      px(ctx, tx + 1, 131, 1, 1, "#2A1B18");
      px(ctx, tx + 5, 131, 1, 1, "#2A1B18");
      px(ctx, tx + 1, 135, 5, 2, "#CE8D5A");
      px(ctx, tx + 2, 135, 3, 1, "#E46B94");
      px(ctx, cx - 7, 130, 2, 3, ARM); // her arms round it
      px(ctx, cx - 6, 133, 3, 2, SKIN);
      px(ctx, cx + 6, 130, 2, 3, ARM);
      px(ctx, cx + 4, 133, 3, 2, SKIN);
    }
    if (isNgoc && face !== "hide") braid(); // hiding: the braid is under the blanket too
  }

  // Cuddle in bed ("gối tay"): Khánh's arm goes under Ngọc's neck and his hand rests on her far shoulder. Drawn BEFORE
  // Ngọc's sleeper so her head and collar hide the middle of the arm: only the sleeve between them, a bit of arm either
  // side of her chin and the hand show, so the arm never looks stretched. kcx / ncx = head centres.
  function drawBedHugArm(ctx, kcx, ncx, frame = 0, outfitId = "") {
    const o = outfitStyle(outfitId);
    kcx = Math.round(kcx);
    ncx = Math.round(ncx);
    const TOP = o.top || "#242229";
    const ARM = o.longSleeve ? TOP : "#F6C9AA";
    px(ctx, ncx - 7, 127, kcx - ncx - 2, 2, ARM);
    px(ctx, kcx - 9, 127, 3, 2, TOP); // sleeve at his shoulder
    px(ctx, ncx - 9, 127, 2, 2, "#F6C9AA"); // hand on her far shoulder
    px(ctx, ncx - 9, 128, 1, 1, "#E7B491");
  }

  // Little red anger mark (the anime "vein" cross) for a grumpy sleeper, 5×5 at (x, y)
  function drawAngerMark(ctx, x, y) {
    const R = "#E63946";
    px(ctx, x + 1, y, 1, 2, R);
    px(ctx, x, y + 1, 1, 1, R);
    px(ctx, x + 3, y, 1, 2, R);
    px(ctx, x + 4, y + 1, 1, 1, R);
    px(ctx, x, y + 3, 2, 1, R);
    px(ctx, x + 1, y + 4, 1, 1, R);
    px(ctx, x + 3, y + 3, 2, 1, R);
    px(ctx, x + 3, y + 4, 1, 1, R);
  }

  // Glasses taken off for the night, folded on the headboard (7×3 at x, y)
  function drawFoldedGlasses(ctx, x, y) {
    const F = "#181518";
    px(ctx, x, y, 3, 1, F);
    px(ctx, x, y + 2, 3, 1, F);
    px(ctx, x, y + 1, 1, 1, F);
    px(ctx, x + 2, y + 1, 1, 1, F);
    px(ctx, x + 3, y + 1, 1, 1, F);
    px(ctx, x + 4, y, 3, 1, F);
    px(ctx, x + 4, y + 2, 3, 1, F);
    px(ctx, x + 4, y + 1, 1, 1, F);
    px(ctx, x + 6, y + 1, 1, 1, F);
  }

  // Bông asleep, curled up in a round loaf (about 14×8, anchor bottom-centre): head tucked on her paws on the left, tail
  // wrapped round the front, the back rises and falls. purr > 0 (just stroked) = the tail tip flicks. Wears her accessory.
  function drawBongCurled(ctx, cx, by, frame = 0, accessoryId = "", purr = 0) {
    const x = Math.round(cx - 7);
    const y = Math.round(by - 8);
    const W = "#FFFDF7";
    const breathe = frame % 100 < 50 ? 0 : 1;
    px(ctx, x + 1, y + 7, 13, 1, "rgba(74, 48, 44, 0.18)"); // shadow
    // body
    px(ctx, x + 5, y + 1 + breathe, 7, 1, W);
    px(ctx, x + 3, y + 2 + breathe, 11, 5 - breathe, W);
    px(ctx, x + 6, y + 2 + breathe, 5, 2, "#F1A245"); // golden patch on the back
    px(ctx, x + 8, y + 4, 3, 1, "#E38B2D");
    // tail round the front with its white tip (flicks while purring)
    const flick = purr > 0 && frame % 16 < 8 ? 1 : 0;
    px(ctx, x + 5, y + 6, 8, 1, "#EE9E42");
    px(ctx, x + 3, y + 6 - flick, 2, 1, W);
    // head on the paws
    px(ctx, x, y + 2, 6, 5, W);
    px(ctx, x, y + 2, 3, 1, "#EE9E42"); // golden forehead patch
    px(ctx, x, y + 1, 2, 1, "#EE9E42"); // golden ear
    px(ctx, x + 4, y + 1, 2, 1, W); // white ear
    px(ctx, x + 1, y + 4, 1, 1, "#3B2420"); // closed eyes
    px(ctx, x + 4, y + 4, 1, 1, "#3B2420");
    px(ctx, x + 2, y + 5, 2, 1, "#F48CA8"); // nose
    px(ctx, x, y + 6, 2, 1, W); // front paw
    const acc = outfitStyle(accessoryId).accessory;
    if (acc === "bow") {
      px(ctx, x + 3, y, 1, 2, "#FF6FA3");
      px(ctx, x + 5, y, 1, 2, "#FF6FA3");
      px(ctx, x + 4, y + 1, 1, 1, "#E0457F");
    } else if (acc === "scarf") {
      px(ctx, x + 5, y + 2, 2, 4, "#D9264A");
      px(ctx, x + 5, y + 3, 2, 1, "#FFFDF7");
    } else if (acc === "frog") {
      px(ctx, x - 1, y + 1, 8, 2, "#6CC070");
      px(ctx, x, y, 2, 1, "#6CC070");
      px(ctx, x + 4, y, 2, 1, "#6CC070");
      px(ctx, x, y, 1, 1, "#FFFFFF");
      px(ctx, x + 5, y, 1, 1, "#FFFFFF");
    } else if (acc === "bell") {
      px(ctx, x + 5, y + 2, 1, 4, "#D9264A");
      px(ctx, x + 5, y + 4, 2, 2, "#FFD166");
    } else if (acc === "crown") {
      px(ctx, x + 1, y, 4, 1, "#FFD166");
      px(ctx, x + 1, y - 1, 1, 1, "#FFD166");
      px(ctx, x + 3, y - 2, 1, 2, "#FFD166");
      px(ctx, x + 4, y - 1, 1, 1, "#FFD166");
      px(ctx, x + 3, y, 1, 1, "#E46B94");
    }
  }

  // ---------- Mirror and bean bag ----------
  // A small reflection in the floor mirror's glass (decor "mirror": glass x 226–233, y 108–139), drawn half-transparent.
  // who = ngoc | khanh | bong, wearing what they wear.
  function drawMirrorReflection(ctx, who, frame = 0, outfitId = "") {
    const o = outfitStyle(outfitId);
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = 0.7;
    const bob = frame % 40 < 20 ? 0 : 1;
    if (who === "ngoc") {
      const y = 120 + bob;
      px(ctx, 227, y, 6, 3, "#1B1416"); // hair
      px(ctx, 228, y + 2, 4, 3, "#F8D2B8"); // face
      px(ctx, 228, y + 3, 4, 1, "#181518"); // glasses
      px(ctx, 227, y + 5, 6, 5, o.top || "#FFF6EA");
      px(ctx, 226, y + 3, 1, 6, "#1B1416"); // braid (mirrored: on the other side)
      px(ctx, 228, y + 10, 4, 2, o.skirt || (o.panel ? o.legs : "#7FA7C9"));
      px(ctx, 228, y + 12, 1, 4, o.legs || "#F8D2B8");
      px(ctx, 231, y + 12, 1, 4, o.legs || "#F8D2B8");
      px(ctx, 227, y + 16, 2, 1, "#F7B6CC");
      px(ctx, 231, y + 16, 2, 1, "#F7B6CC");
    } else if (who === "khanh") {
      const y = 117 + bob;
      px(ctx, 227, y, 6, 3, "#2A2124");
      px(ctx, 228, y + 2, 4, 3, "#F6C9AA");
      px(ctx, 228, y + 3, 4, 1, "#181518");
      px(ctx, 227, y + 5, 6, 6, o.top || "#242229");
      px(ctx, 228, y + 11, 4, 6, o.pants || "#6D737E");
      px(ctx, 227, y + 17, 3, 1, "#2A2224");
      px(ctx, 230, y + 17, 3, 1, "#2A2224");
    } else {
      const y = 130 + (frame % 30 < 15 ? 0 : 1);
      px(ctx, 227, y + 3, 6, 4, "#FFFDF7");
      px(ctx, 228, y, 4, 4, "#FFFDF7");
      px(ctx, 228, y - 1, 1, 1, "#EE9E42");
      px(ctx, 231, y - 1, 1, 1, "#FFFDF7");
      px(ctx, 229, y + 3, 3, 2, "#F1A245");
      px(ctx, 229, y + 1, 1, 1, "#3B2420");
      px(ctx, 231, y + 1, 1, 1, "#3B2420");
      // her accessory, tiny: a colour on the head (bow, frog hat, crown) or the neck (scarf, bell collar)
      const acc = o.accessory;
      const accColor = { bow: "#FF6FA3", frog: "#6CC070", crown: "#FFD166", scarf: "#D9264A", bell: "#D9264A" }[acc];
      if (accColor) px(ctx, 228, acc === "scarf" || acc === "bell" ? y + 4 : y - 2, 4, 1, accColor);
    }
    ctx.globalAlpha = prev;
  }

  // Khánh and Ngọc squeezed together on the bean bag (decor "bean_bag" at x 158–180, y 168–181), which spreads out
  // under them. Khánh on the left (cx 163), his arm round her back; Ngọc (cx 176) rests her head on his shoulder, eyes
  // closed. opts.mugs = { khanh, ngoc } colours (tea), opts.sipK / sipN lift a mug, opts.bong = Bông curled on her lap
  // (opts.bongAcc, opts.purr). Drawn as one sprite like drawHugCouple.
  function drawBeanBagCouple(ctx, frame = 0, khanhOutfit = "", ngocOutfit = "", opts = {}) {
    const ko = outfitStyle(khanhOutfit);
    const no = outfitStyle(ngocOutfit);
    const TOP = ko.top || "#242229";
    const TOP_HI = ko.hi || "#3D3A45";
    const PANTS = ko.pants || "#6D737E";
    const K_SKIN = "#F5C6A5";
    const K_FACE = "#F6C9AA";
    const K_HAIR = "#2A2124";
    const N_SKIN = "#F8D2B8";
    const N_HAND = "#EDBB9C";
    const N_HAIR = "#1B1416";
    const N_HAIR_HI = "#3A2D31";
    const TEE = no.top || "#FFF6EA";
    const TEE_FOLD = no.fold || "#EADCC8";
    const N_LEGS = no.legs || N_SKIN;
    const SHORTS = no.skirt || (no.panel ? no.legs : "#7FA7C9");
    const BLACK = "#181518";
    const EYE = "#2B1E1C";
    const breathe = frame % 90 < 45 ? 0 : 1;
    const kcx = 163;
    const ncx = 176;

    // the bean bag squashed out wider under the two of them
    px(ctx, 150, 181, 40, 2, "rgba(74, 48, 44, 0.18)");
    px(ctx, 153, 165, 34, 6, "#F7A8C4");
    px(ctx, 150, 169, 40, 9, "#F28DB2");
    px(ctx, 152, 177, 36, 4, "#E46B94");
    px(ctx, 155, 166, 6, 2, "#FFD1E1");

    // ---------- Khánh ----------
    px(ctx, kcx - 7, 179, 5, 3, "#2A2224"); // shoes
    px(ctx, kcx + 1, 179, 5, 3, "#2A2224");
    px(ctx, kcx - 6, 173, 4, 6, PANTS); // shins
    px(ctx, kcx + 1, 173, 4, 6, PANTS);
    px(ctx, kcx - 7, 169, 14, 4, PANTS); // lap
    px(ctx, kcx - 7, 169, 14, 1, ko.pantsDk || "#5E646F");
    px(ctx, kcx - 7, 159 + breathe, 14, 10 - breathe, TOP); // chest
    if (ko.panel) px(ctx, kcx - 5, 168, 10, 3, TOP);
    px(ctx, kcx - 4, 158 + breathe, 3, 2, TOP_HI); // collar
    px(ctx, kcx + 1, 158 + breathe, 3, 2, TOP_HI);
    px(ctx, kcx - 2, 156, 4, 3, "#E7B491"); // neck
    // right arm (viewer left): resting on his knee, or holding his mug
    const kMug = opts.mugs && opts.mugs.khanh;
    if (kMug && opts.sipK) {
      px(ctx, kcx - 10, 160, 3, 4, TOP);
      px(ctx, kcx - 8, 156, 3, 4, ko.longSleeve ? TOP : K_SKIN);
    } else if (kMug) {
      px(ctx, kcx - 10, 160, 3, 5, TOP);
      px(ctx, kcx - 8, 164, 4, 2, ko.longSleeve ? TOP : K_SKIN);
      drawMug(ctx, kcx - 4, 162, kMug, frame, true);
      px(ctx, kcx - 5, 163, 2, 3, K_SKIN);
    } else {
      px(ctx, kcx - 10, 160, 3, ko.longSleeve ? 8 : 5, TOP);
      px(ctx, kcx - 10, ko.longSleeve ? 168 : 165, 3, ko.longSleeve ? 1 : 4, K_SKIN);
      px(ctx, kcx - 8, 168, 3, 2, K_SKIN); // hand on his knee
      if (!ko.longSleeve) px(ctx, kcx - 10, 166, 3, 1, "#DCE3EC"); // watch
    }
    // head (same face as standing, eyes closed and smiling)
    const kx = kcx - 11;
    const ky = 146;
    px(ctx, kx + 5, ky + 3, 12, 9, K_FACE);
    px(ctx, kx + 4, ky + 5, 1, 5, K_FACE);
    px(ctx, kx + 17, ky + 5, 1, 5, K_FACE);
    px(ctx, kx + 5, ky + 9, 2, 1, "#F49CB8");
    px(ctx, kx + 15, ky + 9, 2, 1, "#F49CB8");
    px(ctx, kx + 4, ky + 1, 13, 3, K_HAIR);
    px(ctx, kx + 6, ky + 0, 9, 2, K_HAIR);
    px(ctx, kx + 4, ky + 3, 2, 3, K_HAIR);
    px(ctx, kx + 16, ky + 3, 2, 2, K_HAIR);
    px(ctx, kx + 5, ky + 3, 7, 2, K_HAIR);
    px(ctx, kx + 6, ky + 4, 4, 1, K_HAIR);
    px(ctx, kx + 13, ky + 2, 1, 2, "#4B3B3E");
    px(ctx, kx + 14, ky + 3, 3, 1, K_HAIR);
    px(ctx, kx + 7, ky + 1, 4, 1, "#3F3236");
    px(ctx, kx + 6, ky + 7, 3, 1, EYE); // content, eyes closed
    px(ctx, kx + 13, ky + 7, 3, 1, EYE);
    [[5, 6, 5, 1], [5, 9, 5, 1], [5, 6, 1, 4], [9, 6, 1, 4], [10, 7, 2, 1], [12, 6, 5, 1], [12, 9, 5, 1], [12, 6, 1, 4], [16, 6, 1, 4]]
      .forEach(([dx, dy, w, h]) => px(ctx, kx + dx, ky + dy, w, h, BLACK));
    if (!(kMug && opts.sipK)) {
      px(ctx, kx + 9, ky + 10, 4, 1, "#C65D6B");
      px(ctx, kx + 10, ky + 11, 2, 1, "#C65D6B");
    }

    // ---------- Ngọc ----------
    px(ctx, ncx - 6, 179, 5, 2, "#F7B6CC"); // slippers
    px(ctx, ncx + 1, 179, 5, 2, "#F7B6CC");
    px(ctx, ncx - 5, 172, 3, 7, N_LEGS);
    px(ctx, ncx + 2, 172, 3, 7, N_LEGS);
    px(ctx, ncx - 6, 168, 12, 4, SHORTS); // lap
    px(ctx, ncx - 7, 161 + breathe, 14, 8 - breathe, TEE);
    px(ctx, ncx - 3, 163, 1, 4, TEE_FOLD);
    if (no.panel) px(ctx, ncx - 4, 168, 8, 4, TEE);
    // his hand round her far shoulder
    px(ctx, ncx + 6, 161, 2, 3, ko.longSleeve ? TOP : K_SKIN);
    px(ctx, ncx + 7, 161, 1, 2, "#E7B491");
    // her arms: hands on her lap / on Bông / round her mug
    const nMug = opts.mugs && opts.mugs.ngoc;
    if (nMug && opts.sipN) {
      // drawn after her head
    } else if (nMug) {
      px(ctx, ncx - 9, 162, 3, 4, TEE);
      px(ctx, ncx - 7, 165, 4, 2, no.longSleeve ? TEE : N_SKIN);
      px(ctx, ncx + 7, 162, 3, 4, TEE);
      px(ctx, ncx + 4, 165, 4, 2, no.longSleeve ? TEE : N_SKIN);
    } else {
      px(ctx, ncx - 9, 162, 3, 4, TEE);
      px(ctx, ncx - 9, 166, 3, 2, no.longSleeve ? TEE : N_SKIN);
      px(ctx, ncx + 7, 162, 3, 4, TEE);
      px(ctx, ncx + 7, 166, 3, 2, no.longSleeve ? TEE : N_SKIN);
    }
    if (opts.bong) {
      drawBongCurled(ctx, ncx, 172, frame, opts.bongAcc || "", opts.purr || 0);
      if (!nMug) {
        px(ctx, ncx - 6, 166, 3, 2, N_HAND); // stroking Bông
        px(ctx, ncx + 4, 165 + (frame % 60 < 30 ? 0 : 1), 3, 2, N_HAND);
      }
    } else if (!nMug) {
      px(ctx, ncx - 7, 168, 2, 2, N_HAND);
      px(ctx, ncx + 6, 168, 2, 2, N_HAND);
    }
    if (nMug && !opts.sipN) {
      drawMug(ctx, ncx - 2, 162, nMug, frame, true);
      px(ctx, ncx - 4, 163, 2, 3, N_HAND);
      px(ctx, ncx + 2, 163, 2, 3, N_HAND);
    }
    // head leaning on his shoulder (1 px left, 4 px lower than sitting upright): her cheek against his shoulder
    const hx = ncx - 12;
    const hy = 152;
    px(ctx, hx + 4, hy + 0, 14, 8, N_HAIR);
    px(ctx, hx + 6, hy + 1, 10, 1, N_SKIN);
    px(ctx, hx + 5, hy + 2, 12, 7, N_SKIN);
    px(ctx, hx + 6, hy + 9, 10, 1, N_SKIN);
    px(ctx, hx + 8, hy + 10, 6, 1, N_SKIN);
    px(ctx, hx + 7, hy - 2, 8, 1, N_HAIR);
    px(ctx, hx + 5, hy - 1, 12, 1, N_HAIR);
    px(ctx, hx + 4, hy + 0, 14, 2, N_HAIR);
    px(ctx, hx + 10, hy - 2, 2, 1, N_HAIR_HI);
    px(ctx, hx + 4, hy + 1, 2, 6, N_HAIR);
    px(ctx, hx + 16, hy + 1, 2, 6, N_HAIR);
    // braid down over her front (viewer right)
    px(ctx, hx + 17, hy + 7, 3, 11, N_HAIR);
    for (let i = 0; i < 5; i++) px(ctx, hx + 17 + (i % 2), hy + 7 + i * 2, 2, 1, N_HAIR_HI);
    px(ctx, hx + 17, hy + 18, 3, 1, "#F49CB8");
    px(ctx, hx + 6, hy + 6, 3, 1, EYE); // eyes closed, content
    px(ctx, hx + 13, hy + 6, 3, 1, EYE);
    [[5, 4, 5, 1], [5, 7, 5, 1], [5, 4, 1, 4], [9, 4, 1, 4], [10, 5, 2, 1], [12, 4, 5, 1], [12, 7, 5, 1], [12, 4, 1, 4], [16, 4, 1, 4]]
      .forEach(([dx, dy, w, h]) => px(ctx, hx + dx, hy + dy, w, h, BLACK));
    px(ctx, hx + 6, hy + 8, 2, 1, "#F49CB8");
    px(ctx, hx + 14, hy + 8, 2, 1, "#F49CB8");
    if (nMug && opts.sipN) {
      px(ctx, ncx - 9, 161, 3, 3, TEE);
      px(ctx, ncx - 7, 158, 3, 4, no.longSleeve ? TEE : N_SKIN);
      px(ctx, ncx + 7, 161, 3, 3, TEE);
      px(ctx, ncx + 4, 158, 3, 4, no.longSleeve ? TEE : N_SKIN);
      drawMug(ctx, hx + 9, hy + 7, nMug, frame, false);
      px(ctx, hx + 7, hy + 8, 2, 3, N_HAND);
      px(ctx, hx + 13, hy + 8, 2, 3, N_HAND);
    } else {
      px(ctx, hx + 9, hy + 9, 4, 1, "#C65D6B");
      px(ctx, hx + 10, hy + 10, 2, 1, "#C65D6B");
    }
    if (kMug && opts.sipK) {
      // his mug up at his mouth (drawn last, in front of his chin)
      drawMug(ctx, kx + 9, ky + 8, kMug, frame, false);
      px(ctx, kx + 7, ky + 9, 2, 3, K_SKIN);
    }
  }

  // Draw Bé mèo Bông: lông trắng với vàng trộn lẫn, mũi mồm trắng rõ nét
  // States: idle | walk | happy | lookUp (sits gazing up at the goldfish bowl) | reach (up on her hind legs, front paws
  // reaching up the wall towards the bowl) | blinkHalf / blink (a slow blink back at Ngọc: eyes half shut, then shut) |
  // dangle (picked up under her front legs: hangs long, hind legs and tail swinging; no floor shadow — the room draws it).
  function drawBong(ctx, cx, by, dir = 1, state = "idle", frame = 0, accessoryId = "") {
    const hop = state === "happy" ? Math.abs(Math.round(Math.sin(frame * 0.3) * 3)) : 0;
    const x = Math.round(cx - 8);
    const y = Math.round(by - 14 - hop);
    const W = "#FFFDF7";

    if (state === "dangle") {
      const dy = y - 8; // the head sits 8 px higher: she hangs from the hands holding her
      const swing = Math.round(Math.sin(frame * 0.18) * 1);
      // tail hanging down, tip swinging
      px(ctx, x + 7 + swing, dy + 18, 2, 4, "#EE9E42");
      px(ctx, x + 7 + swing * 2, dy + 22, 2, 2, W);
      // long body
      px(ctx, x + 4, dy + 8, 8, 10, W);
      px(ctx, x + 5, dy + 9, 4, 4, "#F1A245");
      px(ctx, x + 8, dy + 12, 3, 2, "#E38B2D");
      // front legs out to the sides (held under them), hind legs dangling
      px(ctx, x + 1, dy + 7, 3, 2, W);
      px(ctx, x + 12, dy + 7, 3, 2, W);
      px(ctx, x + 4 - swing, dy + 18, 2, 3, W);
      px(ctx, x + 10 + swing, dy + 18, 2, 3, W);
      // head
      px(ctx, x + 3, dy + 2, 10, 6, W);
      px(ctx, x + 3, dy + 0, 3, 2, "#EE9E42");
      px(ctx, x + 10, dy + 0, 3, 2, W);
      px(ctx, x + 11, dy + 1, 1, 1, "#F6A8BE");
      px(ctx, x + 4, dy + 1, 1, 1, "#F6A8BE");
      px(ctx, x + 3, dy + 2, 4, 2, "#EE9E42");
      px(ctx, x + 9, dy + 2, 3, 1, "#F5B864");
      px(ctx, x + 5, dy + 4, 2, 2, "#3B2420"); // round, surprised eyes
      px(ctx, x + 9, dy + 4, 2, 2, "#3B2420");
      px(ctx, x + 5, dy + 4, 1, 1, "#FFFFFF");
      px(ctx, x + 9, dy + 4, 1, 1, "#FFFFFF");
      px(ctx, x + 7, dy + 5, 2, 3, "#FFFFFF");
      px(ctx, x + 7, dy + 5, 2, 1, "#F48CA8");
      px(ctx, x + 7, dy + 7, 2, 1, "#D6828E"); // a small "o"
      drawBongAccessory(ctx, x, dy, accessoryId, dir);
      return;
    }

    if (state === "belly" || state === "trap") {
      // On her back, paws in the air, the head on the side she was facing. "trap": a hand on her belly → the front
      // paws clasp it and the hind legs kick (a real cat's belly trap). The wardrobe accessory is left off lying down.
      const m = (dx, dy, w, h, c) => px(ctx, dir >= 0 ? x + dx : x + 16 - dx - w, y + dy, w, h, c);
      const trap = state === "trap";
      const D = "#3B2420";
      px(ctx, cx - 8, by - 2, 16, 2, "rgba(74, 48, 44, 0.18)");
      const swish = Math.round(Math.sin(frame * (trap ? 0.5 : 0.08)));
      m(-3, 11 + swish, 4, 2, "#EE9E42"); // tail along the floor
      m(-5, 10 + swish, 2, 2, W);
      m(1, 8, 11, 5, W); // body, belly up
      m(2, 7, 9, 1, W);
      m(3, 12, 8, 1, "#F1A245"); // the golden back shows against the floor
      m(4, 8, 5, 2, "#FCE7E4"); // soft belly
      m(5, 7, 1, 1, "#FCE7E4");
      m(7, 7, 1, 1, "#FCE7E4");
      const kick = trap ? (frame % 8 < 4 ? 1 : -1) : 0;
      m(2, 3 + kick, 2, 4, W); // hind legs up, pink toe beans on top
      m(2, 3 + kick, 2, 1, "#F6A8BE");
      m(5, 4 - kick, 2, 3, W);
      m(5, 4 - kick, 2, 1, "#F6A8BE");
      if (trap) {
        m(7, 2, 5, 2, W); // front paws clasped round the hand
        m(7, 4, 1, 3, W);
        m(11, 4, 1, 3, W);
        m(8, 2, 1, 1, "#F6A8BE");
        m(10, 2, 1, 1, "#F6A8BE");
      } else {
        m(8, 5, 2, 3, W); // front paws curled on her chest
        m(9, 4, 2, 1, W);
        m(10, 6, 1, 2, W);
      }
      m(11, 7, 6, 6, W); // head upside down: chin up, ears on the floor
      m(11, 11, 3, 2, "#EE9E42");
      m(16, 12, 1, 1, "#F5B864");
      m(11, 13, 2, 1, "#EE9E42");
      m(15, 13, 2, 1, W);
      m(15, 13, 1, 1, "#F6A8BE");
      m(12, 8, 4, 2, "#FFFFFF"); // muzzle
      m(13, 9, 2, 1, "#F48CA8"); // nose (under the mouth now)
      m(13, 7, 1, 1, "#D6828E");
      m(14, 7, 1, 1, "#D6828E");
      if (trap) {
        m(12, 10, 1, 2, D); // eyes wide open
        m(15, 10, 1, 2, D);
        m(12, 10, 1, 1, "#FFFFFF");
        m(15, 10, 1, 1, "#FFFFFF");
      } else {
        m(12, 10, 2, 1, D); // content, half shut
        m(14, 10, 2, 1, D);
        m(14, 10, 1, 1, "#FFFFFF");
      }
      return;
    }

    if (state === "crouch" || state === "pounce" || state === "pin") {
      // Chasing the laser dot, seen from the side, head towards dir. "crouch": low at the front, bottom up and wiggling,
      // tail twitching; "pounce": stretched out in the air, front paws reaching; "pin": landed, both paws on the dot.
      const m = (dx, dy, w, h, c) => px(ctx, dir >= 0 ? x + dx : x + 16 - dx - w, y + dy, w, h, c);
      const D = "#3B2420";
      if (state !== "pounce") px(ctx, cx - 8, by - 2, 16, 2, "rgba(74, 48, 44, 0.18)");
      if (state === "crouch") {
        const ox = frame % 12 < 6 ? 0 : -1; // the wiggle
        const flick = frame % 16 < 8 ? 0 : 1;
        m(-1 + ox, 2, 2, 5, "#EE9E42"); // tail up, the tip flicking
        m(-2 + ox + flick, 1, 2, 2, W);
        m(1 + ox, 5, 6, 6, W); // bottom up
        m(2 + ox, 5, 4, 2, "#F1A245");
        m(1 + ox, 11, 2, 3, W); // hind legs
        m(5 + ox, 11, 2, 3, W);
        m(6, 8, 6, 4, W); // chest low
        m(6, 8, 3, 1, "#E38B2D");
        m(10, 12, 5, 2, W); // front paws flat on the floor
      } else if (state === "pounce") {
        m(-5, 6, 2, 2, W); // tail straight back
        m(-3, 6, 5, 2, "#EE9E42");
        m(-1, 9, 4, 2, W); // hind legs pushing off
        m(2, 6, 11, 4, W); // stretched out
        m(4, 6, 6, 2, "#F1A245");
        m(13, 7, 4, 2, W); // front paws reaching
        m(16, 7, 1, 2, "#F6A8BE");
      } else {
        m(-3, 11, 4, 2, "#EE9E42"); // tail on the floor
        m(-4, 10, 2, 2, W);
        m(1, 8, 12, 5, W); // flat, pressed down
        m(3, 8, 6, 2, "#F1A245");
        m(12, 12, 5, 2, W); // both paws on the dot
        m(16, 12, 1, 1, "#F6A8BE");
      }
      const hy = state === "pounce" ? 1 : 6; // head low (crouch / pin), up front in the air (pounce)
      m(11, hy, 6, 6, W);
      m(11, hy - 2, 2, 2, "#EE9E42");
      m(15, hy - 2, 2, 2, W);
      m(15, hy - 1, 1, 1, "#F6A8BE");
      m(11, hy, 3, 2, "#EE9E42");
      if (state === "pin") {
        m(14, hy + 3, 2, 1, D); // looking down at her paws
      } else {
        m(14, hy + 2, 2, 2, D); // big, round, locked on
        m(14, hy + 2, 1, 1, "#FFFFFF");
      }
      m(16, hy + 3, 1, 1, "#F48CA8");
      m(15, hy + 4, 2, 1, "#FFFFFF");
      return;
    }

    // Shadow
    px(ctx, cx - 6, by - 2, 12, 2, "rgba(74, 48, 44, 0.18)");

    // Wagging tail (yellow-gold & white tip); annoyed (tail touched): puffed up and lashing
    const lash = state === "annoyed";
    const tailWag = Math.round(Math.sin(frame * 0.14) * 1.5);
    if (state === "reach") {
      // up on her hind legs: tail on the floor, tip curling up; front paws take turns patting the wall
      px(ctx, x + 11, y + 11, 4, 2, "#EE9E42");
      px(ctx, x + 14, y + 8 + tailWag, 2, 3, W);
      px(ctx, x + 4, y + 12, 3, 2, W);
      px(ctx, x + 9, y + 12, 3, 2, W);
      px(ctx, x + 4, y + 3, 8, 10, W);
      px(ctx, x + 5, y + 6, 4, 3, "#F1A245");
      px(ctx, x + 8, y + 8, 3, 2, "#E38B2D");
      const pat = frame % 30 < 15 ? 1 : 0;
      px(ctx, x + 3, y - 9 - pat, 2, 5, W);
      px(ctx, x + 11, y - 9 - (1 - pat), 2, 5, W);
      px(ctx, x + 3, y - 4, 10, 7, W); // head, tipped up
      px(ctx, x + 3, y - 6, 3, 2, "#EE9E42");
      px(ctx, x + 10, y - 6, 3, 2, W);
      px(ctx, x + 11, y - 5, 1, 1, "#F6A8BE");
      px(ctx, x + 4, y - 5, 1, 1, "#F6A8BE");
      px(ctx, x + 3, y - 4, 4, 2, "#EE9E42");
      px(ctx, x + 5, y - 3, 1, 1, "#3B2420"); // eyes looking up
      px(ctx, x + 10, y - 3, 1, 1, "#3B2420");
      px(ctx, x + 6, y - 2, 4, 3, "#FFFFFF");
      px(ctx, x + 7, y - 2, 2, 1, "#F48CA8");
      drawBongAccessory(ctx, x, y - 4, accessoryId, dir);
      return;
    }
    if (lash) {
      // sticks out from her side, then straight up, puffed; lashes a pixel side to side
      const t = (dx, dy, w, h, c) => px(ctx, dir >= 0 ? x + dx : x + 16 - dx - w, y + dy, w, h, c);
      const out = frame % 10 < 5 ? -1 : 0;
      t(-2, 8, 5, 2, "#EE9E42");
      t(-3 + out, 3, 3, 7, "#EE9E42");
      t(-3 + out, 1, 3, 2, W);
    } else if (dir >= 0) {
      px(ctx, x + 1, y + 7 + tailWag, 3, 2, "#EE9E42");
      px(ctx, x + 0, y + 5 + tailWag, 2, 3, W);
    } else {
      px(ctx, x + 12, y + 7 + tailWag, 3, 2, "#EE9E42");
      px(ctx, x + 14, y + 5 + tailWag, 2, 3, W);
    }

    // Body (white base + golden-yellow mixed patches)
    px(ctx, x + 3, y + 7, 10, 6, W);
    // Golden patch on back
    px(ctx, x + 5, y + 7, 5, 3, "#F1A245");
    px(ctx, x + 7, y + 9, 4, 2, "#E38B2D");
    // Cute little paws (white)
    const step = state === "walk" && frame % 12 < 6 ? 1 : 0;
    px(ctx, x + 4, y + 12 - step, 2, 2, W);
    px(ctx, x + 10, y + 12 + (step ? -1 : 0), 2, 2, W);

    // Head (white + golden ear/forehead patch). A hand on her head presses it down a pixel and her ears go flat; a chin
    // scratch lifts it and she rubs side to side; annoyed, the ears go flat too.
    const hy = y + (state === "headPet" ? 1 : state === "chin" ? -1 : 0);
    const hx = x + (state === "chin" && frame % 24 >= 12 ? 1 : 0);
    px(ctx, hx + 3, hy + 2, 10, 6, W);
    if (state === "headPet" || lash) {
      px(ctx, hx + 1, hy + 2, 3, 1, "#EE9E42"); // ears flat out to the sides
      px(ctx, hx + 12, hy + 2, 3, 1, W);
      px(ctx, hx + 12, hy + 2, 1, 1, "#F6A8BE");
    } else {
      px(ctx, hx + 3, hy + 0, 3, 2, "#EE9E42"); // left ear golden
      px(ctx, hx + 10, hy + 0, 3, 2, W); // right ear white
      px(ctx, hx + 11, hy + 1, 1, 1, "#F6A8BE"); // inner pink ear
      px(ctx, hx + 4, hy + 1, 1, 1, "#F6A8BE");
    }
    // Golden mixed patch on top-left of head
    px(ctx, hx + 3, hy + 2, 4, 2, "#EE9E42");
    px(ctx, hx + 9, hy + 2, 3, 1, "#F5B864");

    // Eyes
    if (state === "headPet" || state === "chin" || lash) {
      if (lash) {
        px(ctx, hx + 5, hy + 5, 2, 1, "#3B2420"); // narrowed
        px(ctx, hx + 9, hy + 5, 2, 1, "#3B2420");
        px(ctx, hx + 6, hy + 4, 1, 1, "#3B2420");
        px(ctx, hx + 9, hy + 4, 1, 1, "#3B2420");
      } else if (state === "chin") {
        px(ctx, hx + 5, hy + 4, 2, 1, "#4A302C"); // ^^
        px(ctx, hx + 9, hy + 4, 2, 1, "#4A302C");
      } else {
        px(ctx, hx + 4, hy + 5, 3, 1, "#3B2420"); // shut, content
        px(ctx, hx + 9, hy + 5, 3, 1, "#3B2420");
      }
      px(ctx, hx + 6, hy + 5, 4, 3, "#FFFFFF");
      px(ctx, hx + 7, hy + 5, 2, 1, "#F48CA8");
      if (lash) px(ctx, hx + 7, hy + 7, 2, 1, "#B5475E"); // a little hiss
      else {
        px(ctx, hx + 7, hy + 7, 1, 1, "#D6828E");
        px(ctx, hx + 9, hy + 7, 1, 1, "#D6828E");
      }
      if (state === "chin") px(ctx, hx + 6, hy + 8, 4, 1, "#FFFFFF"); // chin up
      drawBongAccessory(ctx, hx, hy, accessoryId, dir);
      return;
    }
    if (state === "happy") {
      px(ctx, x + 5, y + 4, 2, 1, "#4A302C");
      px(ctx, x + 9, y + 4, 2, 1, "#4A302C");
    } else if (state === "lookUp") {
      px(ctx, x + 5, y + 3, 1, 2, "#3B2420");
      px(ctx, x + 10, y + 3, 1, 2, "#3B2420");
    } else if (state === "blinkHalf") {
      px(ctx, x + 5, y + 5, 1, 1, "#3B2420");
      px(ctx, x + 10, y + 5, 1, 1, "#3B2420");
    } else if (state === "blink") {
      // calm, shut eyes (lower than the happy ^^ eyes)
      px(ctx, x + 4, y + 5, 3, 1, "#3B2420");
      px(ctx, x + 9, y + 5, 3, 1, "#3B2420");
    } else {
      px(ctx, x + 5, y + 4, 1, 2, "#3B2420");
      px(ctx, x + 10, y + 4, 1, 2, "#3B2420");
    }

    // Mũi mồm trắng rõ nét (pure white muzzle patch + tiny pink nose)
    px(ctx, x + 6, y + 5, 4, 3, "#FFFFFF");
    px(ctx, x + 7, y + 5, 2, 1, "#F48CA8"); // tiny pink nose
    px(ctx, x + 7, y + 7, 1, 1, "#D6828E"); // cute mouth hint
    px(ctx, x + 9, y + 7, 1, 1, "#D6828E");

    drawBongAccessory(ctx, x, y, accessoryId, dir);
  }

  // Wardrobe accessory on Bông's head / neck (x, y = her sprite's top-left, head at y..y+7)
  function drawBongAccessory(ctx, x, y, accessoryId, dir) {
    const acc = outfitStyle(accessoryId).accessory;
    if (acc === "bow") {
      px(ctx, x + 9, y - 1, 2, 3, "#FF6FA3");
      px(ctx, x + 12, y - 1, 2, 3, "#FF6FA3");
      px(ctx, x + 11, y, 1, 1, "#E0457F");
    } else if (acc === "scarf") {
      px(ctx, x + 3, y + 7, 10, 2, "#D9264A");
      px(ctx, x + 5, y + 7, 1, 2, "#FFFDF7");
      px(ctx, x + 9, y + 7, 1, 2, "#FFFDF7");
      px(ctx, x + (dir >= 0 ? 10 : 4), y + 9, 2, 3, "#D9264A");
    } else if (acc === "frog") {
      px(ctx, x + 2, y + 0, 12, 3, "#6CC070");
      px(ctx, x + 3, y - 2, 3, 2, "#6CC070");
      px(ctx, x + 10, y - 2, 3, 2, "#6CC070");
      px(ctx, x + 4, y - 2, 1, 1, "#FFFFFF");
      px(ctx, x + 11, y - 2, 1, 1, "#FFFFFF");
      px(ctx, x + 4, y - 1, 1, 1, "#2B1E1C");
      px(ctx, x + 11, y - 1, 1, 1, "#2B1E1C");
      px(ctx, x + 2, y + 3, 1, 3, "#6CC070"); // ear flaps
      px(ctx, x + 13, y + 3, 1, 3, "#6CC070");
    } else if (acc === "bell") {
      px(ctx, x + 3, y + 8, 10, 1, "#D9264A"); // red collar
      px(ctx, x + 7, y + 9, 2, 2, "#FFD166"); // golden bell
      px(ctx, x + 7, y + 11, 2, 1, "#D4A017");
      px(ctx, x + 7, y + 9, 1, 1, "#FFF3B8");
    } else if (acc === "crown") {
      px(ctx, x + 5, y - 1, 6, 2, "#FFD166");
      px(ctx, x + 5, y - 3, 1, 2, "#FFD166");
      px(ctx, x + 7, y - 4, 2, 3, "#FFD166");
      px(ctx, x + 10, y - 3, 1, 2, "#FFD166");
      px(ctx, x + 7, y - 1, 2, 1, "#E46B94"); // pink gem
      px(ctx, x + 5, y, 6, 1, "#D4A017");
    }
  }

  // Draw small decorative pixel items inside the room. `placed` = ids of all placed decor, for items that sit on another
  // item when it is there (the couple mugs go on the tea table and replace its two little cups).
  // opts (room activities): teapotHeld / cupsHeld = Khánh is pouring / they are drinking (not drawn on the table);
  // fishScare > 0 = the goldfish was startled by a tap and hides behind the weed.
  function drawDecor(ctx, id, frame, placed = [], opts = {}) {
    switch (id) {
      case "rug": {
        // Soft pastel pink oval rug in center floor
        px(ctx, 78, 152, 84, 22, "#F9C5D6");
        px(ctx, 84, 149, 72, 28, "#F9C5D6");
        px(ctx, 86, 152, 68, 22, "#FDE4ED");
        px(ctx, 94, 156, 52, 14, "#F7B3C9");
        break;
      }
      case "bong_bed": {
        // Cozy pink cat bed near left corner
        px(ctx, 20, 152, 30, 11, "#E88AA8");
        px(ctx, 22, 149, 26, 12, "#F7B6CC");
        px(ctx, 25, 152, 20, 7, "#FFF6EA");
        break;
      }
      case "teddy": {
        // Cute Teddy bear on the bed
        const bx = 24, by = 114;
        px(ctx, bx + 1, by, 3, 3, "#B87A4B"); // ears
        px(ctx, bx + 9, by, 3, 3, "#B87A4B");
        px(ctx, bx + 2, by + 2, 9, 7, "#CE8D5A"); // head
        px(ctx, bx + 4, by + 5, 5, 3, "#F5D7B8"); // muzzle
        px(ctx, bx + 6, by + 5, 1, 1, "#4A302C"); // nose
        px(ctx, bx + 4, by + 4, 1, 1, "#2A1B18"); // eyes
        px(ctx, bx + 8, by + 4, 1, 1, "#2A1B18");
        px(ctx, bx + 2, by + 9, 9, 8, "#CE8D5A"); // body
        px(ctx, bx + 4, by + 10, 5, 5, "#F5D7B8"); // belly
        px(ctx, bx + 5, by + 11, 3, 2, "#E46B94"); // tiny pink heart
        break;
      }
      case "plant": {
        // Potted succulent/flower on window sill
        const sx = 148, sy = 76;
        px(ctx, sx, sy + 7, 10, 7, "#D68265"); // terracotta pot
        px(ctx, sx - 1, sy + 6, 12, 2, "#E5987B");
        px(ctx, sx + 2, sy + 1, 6, 5, "#67B374");
        px(ctx, sx + 0, sy + 3, 3, 3, "#7EC98A");
        px(ctx, sx + 7, sy + 2, 3, 4, "#579C63");
        px(ctx, sx + 4, sy - 1, 2, 2, "#FF80A4"); // tiny pink flower
        break;
      }
      case "photo": {
        // 11/02/2026 framed photo on wall
        const fx = 180, fy = 42;
        px(ctx, fx - 1, fy - 1, 22, 18, "#8B5A42");
        px(ctx, fx + 1, fy + 1, 18, 14, "#FFFDF7");
        px(ctx, fx + 3, fy + 3, 14, 10, "#FDE2EC");
        // Tiny pixel heart inside
        px(ctx, fx + 7, fy + 6, 2, 2, "#E46B94");
        px(ctx, fx + 11, fy + 6, 2, 2, "#E46B94");
        px(ctx, fx + 8, fy + 7, 4, 3, "#E46B94");
        px(ctx, fx + 9, fy + 10, 2, 1, "#E46B94");
        break;
      }
      case "tea_table": {
        // Low wooden tea table + teapot on right side
        const tx = 186, ty = 144;
        px(ctx, tx, ty + 6, 36, 4, "#B87C56");
        px(ctx, tx + 3, ty + 10, 4, 10, "#945C3B");
        px(ctx, tx + 29, ty + 10, 4, 10, "#945C3B");
        // Teapot (trà cúc)
        if (!opts.teapotHeld) {
          px(ctx, tx + 8, ty, 10, 6, "#FFFDF7");
          px(ctx, tx + 10, ty - 2, 6, 2, "#F6C957");
          px(ctx, tx + 18, ty + 2, 3, 2, "#FFFDF7");
        }
        // Two little cups (the couple mugs take their place when they are placed too)
        if (!placed.includes("couple_mugs") && !opts.cupsHeld) {
          px(ctx, tx + 23, ty + 3, 4, 3, "#F9C8D9");
          px(ctx, tx + 29, ty + 3, 4, 3, "#F9C8D9");
        }
        break;
      }
      case "lamp": {
        // Glowing moon lamp on the left end of the jar shelf (it used to sit inside the candy jar), under the vinyl player
        const lx = 186, ly = 105;
        px(ctx, lx - 6, ly - 6, 22, 22, "rgba(255, 234, 156, 0.28)");
        px(ctx, lx + 2, ly + 10, 6, 3, "#8B5A42");
        px(ctx, lx + 1, ly + 2, 8, 8, "#FFE787");
        px(ctx, lx + 2, ly + 1, 6, 10, "#FFF3B8");
        px(ctx, lx + 3, ly + 3, 2, 2, "#FFFFFF");
        break;
      }
      case "fairy_lights": {
        // Hanging string of twinkling fairy lights along top wall
        const bulbs = [14, 30, 46, 62, 78, 166, 182, 198, 214, 228];
        px(ctx, 8, 12, 74, 1, "#6E4A42");
        px(ctx, 162, 12, 70, 1, "#6E4A42");
        const PARTY = ["#FF6B9A", "#FFD166", "#7AE582", "#5BC0EB", "#B388FF"]; // the four-corner party: every colour, fast
        bulbs.forEach((bx, idx) => {
          if (opts.party) {
            const col = PARTY[(Math.floor(frame / 8) + idx) % PARTY.length];
            px(ctx, bx - 1, 12, 5, 5, "rgba(255, 255, 255, 0.3)");
            px(ctx, bx, 13, 3, 3, col);
            return;
          }
          const glow = ((Math.floor(frame / 18) + idx) % 2 === 0);
          const col = glow ? "#FFE680" : "#FFC2D8";
          if (glow) {
            px(ctx, bx - 1, 12, 5, 5, "rgba(255, 232, 130, 0.35)");
          }
          px(ctx, bx, 13, 3, 3, col);
        });
        break;
      }
      case "cat_tree": {
        // Cute 3-tier cat climbing post & scratching tree for bé Bông, just right of the bed (it used to overlap the bed
        // frame) and left of the rug
        const cx = 66, cy = 121;
        px(ctx, cx, cy + 24, 18, 4, "#D4A373");
        px(ctx, cx + 7, cy + 6, 4, 18, "#E6CCB2");
        // Sisal rope wrapping
        px(ctx, cx + 7, cy + 9, 4, 1, "#B08968");
        px(ctx, cx + 7, cy + 14, 4, 1, "#B08968");
        px(ctx, cx + 7, cy + 19, 4, 1, "#B08968");
        // Middle perch
        px(ctx, cx - 2, cy + 14, 12, 3, "#D4A373");
        px(ctx, cx - 1, cy + 13, 10, 2, "#F7B6CC");
        // Top perch
        px(ctx, cx + 3, cy + 4, 14, 3, "#D4A373");
        px(ctx, cx + 4, cy + 3, 12, 2, "#FDE2EC");
        // Dangling tiny toy mouse
        px(ctx, cx + 1, cy + 17, 1, 4, "#6E4A3A");
        px(ctx, cx, cy + 21, 3, 2, "#ADB5BD");
        px(ctx, cx + 2, cy + 20, 1, 1, "#E46B94");
        break;
      }
      case "mck_vinyl": {
        // Retro vinyl record player spinning Album 99% - MCK with floating beats
        const vx = 170, vy = 92;
        // Turntable cabinet (vintage warm wood)
        px(ctx, vx, vy + 4, 22, 10, "#5C3D2E");
        px(ctx, vx + 1, vy + 2, 20, 3, "#C89666");
        // Vinyl record (spinning black disk)
        px(ctx, vx + 2, vy, 14, 4, "#1A1A1A");
        px(ctx, vx + 4, vy - 1, 10, 6, "#2B2B2B");
        px(ctx, vx + 6, vy, 6, 4, "#1A1A1A");
        // MCK 99% pink center label
        px(ctx, vx + 7, vy + 1, 4, 2, "#FF4D6D");
        px(ctx, vx + 8, vy + 1, 2, 1, "#FFFFFF");
        // Golden tonearm
        px(ctx, vx + 18, vy - 1, 2, 3, "#FFE066");
        px(ctx, vx + 14, vy + 1, 5, 1, "#FFE066");
        // Floating musical beats
        const noteBob1 = (frame * 0.4) % 18;
        px(ctx, vx + 9, vy - 4 - noteBob1, 2, 3, "#E46B94");
        px(ctx, vx + 10, vy - 4 - noteBob1, 3, 1, "#E46B94");
        const noteBob2 = (frame * 0.4 + 9) % 18;
        px(ctx, vx + 16, vy - 3 - noteBob2, 2, 3, "#9D4EDD");
        px(ctx, vx + 17, vy - 3 - noteBob2, 3, 1, "#9D4EDD");
        break;
      }
      case "succulent": {
        // Twin succulent rosettes on window sill (left side)
        const sx = 86, sy = 76;
        px(ctx, sx, sy + 7, 12, 7, "#FFFDF7");
        px(ctx, sx - 1, sy + 6, 14, 2, "#FDE2EC");
        px(ctx, sx + 5, sy + 9, 2, 2, "#E46B94"); // tiny heart
        px(ctx, sx + 1, sy + 6, 10, 1, "#5A3825"); // soil
        // Rosette 1 (minty with pink tips)
        px(ctx, sx + 1, sy + 3, 5, 3, "#52B788");
        px(ctx, sx + 2, sy + 1, 3, 2, "#74C69D");
        px(ctx, sx + 3, sy, 1, 1, "#FF758F");
        // Rosette 2
        px(ctx, sx + 6, sy + 2, 5, 4, "#40916C");
        px(ctx, sx + 7, sy + 1, 3, 2, "#52B788");
        px(ctx, sx + 8, sy, 1, 1, "#FF758F");
        break;
      }
      case "bookshelf": {
        // Wooden bookshelf with colorful books
        const bx = 174, by = 62;
        px(ctx, bx - 2, by + 12, 28, 2, "#8D5B4C");
        px(ctx, bx - 1, by + 13, 26, 1, "#6E4A3A");
        px(ctx, bx, by + 14, 2, 3, "#6E4A3A");
        px(ctx, bx + 22, by + 14, 2, 3, "#6E4A3A");
        // Colorful book spines
        px(ctx, bx + 2, by + 2, 3, 10, "#FF6B6B");
        px(ctx, bx + 5, by + 3, 3, 9, "#FFE66D");
        px(ctx, bx + 8, by + 1, 4, 11, "#4ECDC4");
        px(ctx, bx + 13, by + 4, 3, 8, "#B392AC");
        px(ctx, bx + 14, by + 3, 2, 2, "#B392AC");
        px(ctx, bx + 18, by + 5, 4, 7, "#95D5B2");
        break;
      }
      case "mirror": {
        // Floor-standing arched mirror with pastel pink trim
        const mx = 224, my = 106;
        px(ctx, mx + 1, my, 10, 2, "#E46B94");
        px(ctx, mx, my + 2, 12, 34, "#E46B94");
        px(ctx, mx + 2, my + 34, 8, 4, "#8D5B4C");
        px(ctx, mx - 1, my + 37, 14, 2, "#6E4A3A");
        // Mirror glass reflection
        px(ctx, mx + 2, my + 2, 8, 32, "#DDF2FF");
        px(ctx, mx + 3, my + 3, 6, 30, "#EDF7FF");
        // Glass shine
        px(ctx, mx + 5, my + 7, 3, 1, "rgba(255,255,255,0.7)");
        px(ctx, mx + 4, my + 8, 3, 1, "rgba(255,255,255,0.7)");
        px(ctx, mx + 6, my + 14, 2, 1, "rgba(255,255,255,0.5)");
        break;
      }
      case "wall_clock": {
        // Round wooden clock on the wall strip between the calendar and the window; shows the real time
        const wx = 63, wy = 62;
        px(ctx, wx + 5, wy - 3, 2, 3, "#8B5A42"); // hook
        const wood = "#C9874F";
        px(ctx, wx + 3, wy, 6, 1, wood);
        px(ctx, wx + 1, wy + 1, 10, 2, wood);
        px(ctx, wx, wy + 3, 12, 6, wood);
        px(ctx, wx + 1, wy + 9, 10, 2, wood);
        px(ctx, wx + 3, wy + 11, 6, 1, wood);
        const face = "#FFFDF7";
        px(ctx, wx + 3, wy + 2, 6, 1, face);
        px(ctx, wx + 2, wy + 3, 8, 6, face);
        px(ctx, wx + 3, wy + 9, 6, 1, face);
        px(ctx, wx + 6, wy + 2, 1, 1, wood); // 12
        px(ctx, wx + 9, wy + 6, 1, 1, wood); // 3
        px(ctx, wx + 6, wy + 9, 1, 1, wood); // 6
        px(ctx, wx + 2, wy + 6, 1, 1, wood); // 9
        const now = new Date();
        const hand = (turns, len, color) => {
          const a = turns * Math.PI * 2 - Math.PI / 2;
          for (let i = 1; i <= len; i++) px(ctx, wx + 6 + Math.round(Math.cos(a) * i), wy + 6 + Math.round(Math.sin(a) * i), 1, 1, color);
        };
        hand(now.getMinutes() / 60, 3, "#4A302C");
        hand(((now.getHours() % 12) + now.getMinutes() / 60) / 12, 2, "#E46B94");
        px(ctx, wx + 6, wy + 6, 1, 1, "#4A302C");
        break;
      }
      case "fish_bowl": {
        // Round goldfish bowl on the window sill, between the couple mugs' sill spot and the potted plant
        const fx = 129, fy = 79;
        px(ctx, fx + 2, fy, 8, 1, "#DDF2FA");
        px(ctx, fx + 1, fy + 1, 10, 1, "#BFE6F5");
        px(ctx, fx, fy + 2, 12, 7, "#BFE6F5");
        px(ctx, fx + 1, fy + 9, 10, 1, "#BFE6F5");
        px(ctx, fx + 3, fy + 10, 6, 1, "#9AD3EA");
        px(ctx, fx + 1, fy + 3, 10, 6, "#8FD0F0"); // water
        px(ctx, fx + 2, fy + 8, 8, 1, "#E9C46A"); // gravel
        px(ctx, fx + 9, fy + 4, 1, 4, "#52B788"); // weed
        px(ctx, fx + 8, fy + 5, 1, 2, "#40916C");
        const scared = opts.fishScare > 0;
        const swim = Math.sin(frame * 0.04);
        // startled: darts behind the weed (tail sticking out) and blows a stream of bubbles
        const gx = scared ? fx + 7 : fx + 4 + Math.round(swim * 2);
        const facingRight = scared ? true : Math.cos(frame * 0.04) > 0;
        if (scared) {
          const b = Math.floor(frame / 6) % 4;
          px(ctx, fx + 6, fy + 6 - b, 1, 1, "#FFFFFF");
          px(ctx, fx + 5, fy + 8 - ((b + 2) % 4), 1, 1, "#FFFFFF");
        }
        px(ctx, gx, fy + 5, 3, 2, "#FF8C42");
        px(ctx, facingRight ? gx - 1 : gx + 3, fy + 5, 1, 2, "#F76707"); // tail
        px(ctx, facingRight ? gx + 2 : gx, fy + 5, 1, 1, "#2B1E1C"); // eye
        if (scared) {
          px(ctx, fx + 9, fy + 4, 1, 4, "#52B788"); // the weed in front of her
          px(ctx, fx + 8, fy + 5, 1, 2, "#40916C");
        }
        const bub = Math.floor(frame / 30) % 3;
        px(ctx, fx + 6, fy + 4 - bub, 1, 1, "#FFFFFF");
        px(ctx, fx + 2, fy + 1, 2, 1, "rgba(255,255,255,0.8)"); // glass shine
        break;
      }
      case "bean_bag": {
        // Pink bean bag on the front-right floor, below the tea table
        const bx = 158, by = 168;
        px(ctx, bx + 1, by + 13, 22, 2, "rgba(74, 48, 44, 0.18)");
        px(ctx, bx + 4, by, 14, 3, "#F7A8C4");
        px(ctx, bx + 1, by + 3, 20, 8, "#F7A8C4");
        px(ctx, bx, by + 6, 22, 6, "#F28DB2");
        px(ctx, bx + 2, by + 12, 18, 2, "#E46B94");
        px(ctx, bx + 5, by + 2, 6, 2, "#FFD1E1"); // highlight
        px(ctx, bx + 13, by + 5, 5, 4, "#FFFDF7"); // little heart cushion
        px(ctx, bx + 14, by + 6, 1, 1, "#E46B94");
        px(ctx, bx + 16, by + 6, 1, 1, "#E46B94");
        px(ctx, bx + 14, by + 7, 3, 1, "#E46B94");
        px(ctx, bx + 15, by + 8, 1, 1, "#E46B94");
        break;
      }
      case "couple_mugs": {
        // Interlocking couple mugs (HN Blue - HP Pink with steaming heart): on the tea table where its cups were, or on the
        // window sill when there is no table (they used to float in the air over the teapot)
        const onTable = placed.includes("tea_table");
        const kx = onTable ? 208 : 114;
        const ky = onTable ? 143 : 83;
        // Blue Hanoi mug (Khánh)
        px(ctx, kx, ky + 2, 5, 5, "#4EA8DE");
        px(ctx, kx - 1, ky + 3, 1, 3, "#4EA8DE");
        px(ctx, kx + 1, ky + 1, 3, 1, "#72EFDD");
        px(ctx, kx + 2, ky + 3, 2, 2, "#FFFFFF");
        // Pink Haiphong mug (Ngọc)
        px(ctx, kx + 6, ky + 2, 5, 5, "#FF758F");
        px(ctx, kx + 11, ky + 3, 1, 3, "#FF758F");
        px(ctx, kx + 7, ky + 1, 3, 1, "#FFCCD5");
        px(ctx, kx + 7, ky + 3, 2, 2, "#FFFFFF");
        // Cozy steam rising
        const sBob = Math.floor(frame / 20) % 2;
        px(ctx, kx + 2, ky - 2 + sBob, 1, 2, "rgba(255,255,255,0.6)");
        px(ctx, kx + 8, ky - 2 + (1 - sBob), 1, 2, "rgba(255,255,255,0.6)");
        px(ctx, kx + 5, ky - 4, 2, 2, "#FF80A4");
        break;
      }
    }
  }

  // Draw Catch Mini-Game items crisply
  function drawCatchItem(ctx, item, frame) {
    const x = Math.round(item.x);
    const y = Math.round(item.y);

    if (item.kind === "poop") {
      // Cục cứt xoắn hài hước (classic pixel poop swirl + tiny stink lines)
      px(ctx, x - 1, y - 8, 2, 2, "#8C583A");
      px(ctx, x - 3, y - 6, 6, 3, "#7A4B2E");
      px(ctx, x - 5, y - 3, 10, 4, "#8C583A");
      px(ctx, x - 7, y + 1, 14, 5, "#6E4126");
      px(ctx, x - 6, y + 5, 12, 1, "#4A2B18");
      // Highlight swirl
      px(ctx, x - 4, y - 2, 3, 1, "#A8704D");
      px(ctx, x - 5, y + 2, 4, 1, "#A8704D");
      // Funny eyes
      px(ctx, x - 3, y + 1, 2, 2, "#FFFFFF");
      px(ctx, x + 1, y + 1, 2, 2, "#FFFFFF");
      px(ctx, x - 2, y + 2, 1, 1, "#1A1210");
      px(ctx, x + 2, y + 2, 1, 1, "#1A1210");
      // Tiny stink waves
      const wave = Math.floor(frame / 10) % 2;
      px(ctx, x - 6, y - 8 + wave, 1, 3, "#A3B86C");
      px(ctx, x + 5, y - 9 - wave, 1, 3, "#A3B86C");
      return;
    }

    if (item.kind === "star") {
      // Gold points-only pickup, outlined for both the day sky and dark roads.
      const edge = "#914318", gold = "#FFCB32";
      px(ctx, x - 1, y - 7, 3, 3, edge);
      px(ctx, x - 2, y - 4, 5, 3, edge);
      px(ctx, x - 7, y - 2, 15, 2, edge);
      px(ctx, x - 5, y, 11, 2, edge);
      px(ctx, x - 4, y + 2, 9, 3, edge);
      px(ctx, x - 5, y + 5, 4, 2, edge);
      px(ctx, x + 2, y + 5, 4, 2, edge);
      px(ctx, x, y - 6, 1, 3, gold);
      px(ctx, x - 1, y - 3, 3, 3, gold);
      px(ctx, x - 5, y - 1, 11, 1, gold);
      px(ctx, x - 3, y, 7, 4, gold);
      px(ctx, x - 3, y + 4, 2, 2, gold);
      px(ctx, x + 2, y + 4, 2, 2, gold);
      px(ctx, x - 2, y - 1, 3, 2, "#FFF6BB");
      return;
    }

    if (item.kind === "heart") {
      px(ctx, x - 5, y - 4, 4, 4, "#F05D8E");
      px(ctx, x + 1, y - 4, 4, 4, "#F05D8E");
      px(ctx, x - 6, y - 2, 12, 4, "#F05D8E");
      px(ctx, x - 4, y + 2, 8, 2, "#F05D8E");
      px(ctx, x - 2, y + 4, 4, 2, "#F05D8E");
      px(ctx, x - 4, y - 3, 2, 1, "#FFC2D6");
      return;
    }

    if (item.kind === "candy") {
      // Cute wrapped candy
      px(ctx, x - 8, y - 3, 3, 6, "#FF9EC0");
      px(ctx, x + 5, y - 3, 3, 6, "#FF9EC0");
      px(ctx, x - 5, y - 4, 10, 8, "#FFE066");
      px(ctx, x - 3, y - 4, 2, 8, "#FF7AA8");
      px(ctx, x + 1, y - 4, 2, 8, "#FF7AA8");
      return;
    }

    if (item.kind === "banhmi") {
      // Bánh mì cay HP
      px(ctx, x - 8, y - 3, 16, 6, "#E09A4B");
      px(ctx, x - 6, y - 4, 12, 2, "#F4BD70");
      px(ctx, x - 4, y - 1, 8, 2, "#C84B31"); // pate & chí chương
      return;
    }

    // Matcha / Trà cúc cup
    px(ctx, x - 5, y - 5, 10, 11, "#FFFDF7");
    px(ctx, x - 4, y - 2, 8, 7, "#82C985"); // matcha green
    px(ctx, x - 6, y - 6, 12, 2, "#F9C8D9"); // lid
    px(ctx, x + 1, y - 10, 2, 5, "#4A302C"); // straw
  }

  // ---------- Sky kit: the moon ----------
  // A shaded pixel sphere lit from the sun's side: phase 0 = new, 0.25 = first quarter (lit on the right), 0.5 = full,
  // 0.75 = last quarter (lit on the left); as seen from Vietnam the lit side also leans a little downward. Dark seas
  // (maria) where they are on the real face, Tycho and Copernicus as bright specks, a faint earthshine on the dark side and
  // a banded halo that grows with the lit part. r = disc radius in px (5 → 11 px wide). Near new moon a thin rim is kept
  // so there is always a moon to see. Cells are worked out once per (r, phase step) and cached as runs of one colour.
  const MOON_SEAS = [
    // [x, y, rx, ry, depth] in disc units (x right, y down)
    [-0.3, -0.38, 0.3, 0.26, 2], // Mare Imbrium
    [0.16, -0.36, 0.19, 0.17, 2], // Serenitatis
    [0.32, -0.06, 0.23, 0.2, 2], // Tranquillitatis
    [0.66, -0.26, 0.13, 0.12, 2], // Crisium
    [-0.58, 0.02, 0.24, 0.46, 1], // Oceanus Procellarum
    [-0.16, 0.36, 0.2, 0.15, 1], // Nubium
    [0.55, 0.18, 0.14, 0.15, 1], // Fecunditatis
    [0.36, 0.38, 0.1, 0.09, 1], // Nectaris
    [-0.05, -0.68, 0.38, 0.08, 1], // Frigoris
    [-0.46, 0.44, 0.1, 0.09, 1] // Humorum
  ];
  const MOON_CRATERS = [[-0.12, 0.7], [-0.32, -0.1]];
  const MOON_LIT = ["#FFF8DE", "#F1E6C2", "#D8CA9E", "#C2B48A"]; // bright highland, highland / limb, sea, deep sea
  const MOON_TERMINATOR = ["#CFC29B", "#C2B590", "#B0A381", "#A29574"];
  const MOON_EARTHSHINE = "rgba(178, 192, 236, 0.2)";
  const MOON_HALO = [0.24, 0.15, 0.09, 0.05];
  const MOON_STEPS = 120;
  const moonCache = new Map();

  function moonRuns(r, phase, halo) {
    const step = ((Math.round((Number(phase) || 0) * MOON_STEPS) % MOON_STEPS) + MOON_STEPS) % MOON_STEPS;
    const key = `${r}|${step}|${halo ? 1 : 0}`;
    if (moonCache.has(key)) return moonCache.get(key);
    const rr = r + 0.5;
    const minLit = Math.min(0.3, 0.75 / rr); // about a 1.5 px rim at the thinnest
    const thetaMin = Math.acos(1 - 2 * minLit);
    let theta = (step / MOON_STEPS) * Math.PI * 2;
    if (theta < thetaMin) theta = thetaMin;
    if (theta > Math.PI * 2 - thetaMin) theta = Math.PI * 2 - thetaMin;
    const lit = (1 - Math.cos(theta)) / 2;
    const lean = 0.35;
    const s = Math.sin(theta);
    const L = [s * Math.cos(lean), Math.abs(s) * Math.sin(lean), -Math.cos(theta)];
    const H = halo ? (lit > 0.5 ? 4 : 3) : 0;
    const haloK = 0.35 + 0.65 * lit;
    const runs = [];
    for (let j = -r - H; j <= r + H; j++) {
      let run = null;
      for (let i = -r - H; i <= r + H; i++) {
        const x = i / rr;
        const y = j / rr;
        const d2 = x * x + y * y;
        let col = null;
        if (d2 <= 1) {
          const z = Math.sqrt(1 - d2);
          let depth = 0;
          MOON_SEAS.forEach(([sx, sy, rx, ry, dp]) => {
            const e = ((x - sx) / rx) ** 2 + ((y - sy) / ry) ** 2;
            if (e <= 1 && dp > depth) depth = dp;
          });
          let idx = depth === 2 ? 3 : depth === 1 ? 2 : z > 0.5 ? 0 : 1;
          if (MOON_CRATERS.some(([cx, cy]) => Math.abs(x - cx) * rr < 0.55 && Math.abs(y - cy) * rr < 0.55)) idx = 0;
          const dot = x * L[0] + y * L[1] + z * L[2];
          col = dot > 0.16 ? MOON_LIT[idx] : dot > -0.05 ? MOON_TERMINATOR[idx] : MOON_EARTHSHINE;
        } else if (H) {
          const beyond = Math.sqrt(d2) * rr - rr;
          const band = Math.ceil(beyond);
          if (band >= 1 && band <= H) col = `rgba(255, 244, 206, ${(MOON_HALO[band - 1] * haloK).toFixed(3)})`;
        }
        if (col && run && run[3] === col && run[0] + run[2] === i) run[2]++;
        else if (col) { run = [i, j, 1, col]; runs.push(run); }
        else run = null;
      }
    }
    if (moonCache.size > 48) moonCache.clear();
    moonCache.set(key, runs);
    return runs;
  }

  // (cx, cy) = the centre pixel. opts.halo = false leaves the glow out.
  function drawMoon(ctx, cx, cy, r, phase, opts = {}) {
    const runs = moonRuns(Math.max(2, Math.round(r)), phase, opts.halo !== false);
    for (const [dx, dy, len, col] of runs) px(ctx, cx + dx, cy + dy, len, 1, col);
  }

  // The full moon brought close (Chú Cuội): a plain bright disc with a darker rim and a faint glow, so the banyan tree
  // and Chú Cuội (drawCuoi) are its only shadows, as in the folk picture. Stays within r + 2 of the centre.
  function drawCloseMoon(ctx, cx, cy, r) {
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      const g = Math.floor(Math.sqrt(Math.max(0, (r + 2) * (r + 2) - dy * dy)) + 0.5);
      px(ctx, cx - g, cy + dy, g * 2 + 1, 1, "rgba(255, 244, 200, 0.16)");
    }
    for (let dy = -r; dy <= r; dy++) {
      const h = Math.floor(Math.sqrt(r * r - dy * dy) + 0.5);
      px(ctx, cx - h, cy + dy, h * 2 + 1, 1, "#F3DE9E");
      if (h > 1) px(ctx, cx - h + 1, cy + dy, h * 2 - 1, 1, Math.abs(dy) < r - 1 ? "#FFF3C6" : "#F8E8B2");
    }
    px(ctx, cx - Math.round(r * 0.5), cy - Math.round(r * 0.6), 2, 1, "#FFFBEA"); // a bright glint
  }

  // Chú Cuội under the banyan tree (cây đa), the shadow Vietnamese children see on the full moon: a soft silhouette laid
  // over drawCloseMoon (r ≥ 12) centred at (cx, cy); everything stays within 11 px of the centre.
  function drawCuoi(ctx, cx, cy) {
    const TREE = "rgba(150, 124, 78, 0.6)";
    const MAN = "rgba(110, 86, 52, 0.75)";
    // canopy
    px(ctx, cx - 6, cy - 9, 6, 1, TREE);
    px(ctx, cx - 8, cy - 8, 10, 1, TREE);
    px(ctx, cx - 9, cy - 7, 12, 1, TREE);
    px(ctx, cx - 10, cy - 6, 13, 1, TREE);
    px(ctx, cx - 9, cy - 5, 11, 1, TREE);
    px(ctx, cx - 7, cy - 4, 3, 1, TREE);
    px(ctx, cx - 3, cy - 4, 4, 1, TREE);
    // trunk, hanging roots, the ground
    px(ctx, cx - 4, cy - 4, 2, 11, TREE);
    px(ctx, cx - 6, cy - 3, 1, 5, TREE);
    px(ctx, cx - 1, cy - 3, 1, 4, TREE);
    px(ctx, cx - 9, cy + 7, 18, 1, TREE);
    px(ctx, cx - 6, cy + 6, 2, 1, TREE);
    // Chú Cuội sitting against the trunk, knees up, facing it
    px(ctx, cx + 3, cy - 1, 2, 1, MAN); // head
    px(ctx, cx + 2, cy, 4, 2, MAN);
    px(ctx, cx + 2, cy + 3, 3, 3, MAN); // body (a gap of moonlight under the head)
    px(ctx, cx + 1, cy + 4, 1, 2, MAN); // arm round his knees
    px(ctx, cx - 1, cy + 4, 2, 2, MAN); // knees up
    px(ctx, cx - 1, cy + 6, 6, 1, MAN); // legs
  }

  // ---------- Sky kit: gradient, stars, clouds, sun ----------
  // Every piece below draws only (no state, no Math.random); anything that moves takes the caller's fixed-step frame.

  // One row with every `every`-th pixel in col (ordered dither).
  function ditherRow(ctx, x, y, w, col, every, offset) {
    for (let i = offset % every; i < w; i += every) px(ctx, x + i, y, 1, 1, col);
  }

  // A pixel-art gradient: equal bands top → bottom; each boundary is softened by four dither rows (25 / 50 / 50 / 25 %,
  // the two middle rows making one checkerboard). Bands under 6 px keep only the checkerboard.
  function paintBands(ctx, x, y, w, h, colors, dither = true) {
    const n = colors.length;
    const edges = [];
    for (let k = 0; k <= n; k++) edges.push(Math.round((h * k) / n));
    for (let k = 0; k < n; k++) px(ctx, x, y + edges[k], w, edges[k + 1] - edges[k], colors[k]);
    for (let k = 1; dither && k < n; k++) {
      const above = edges[k] - edges[k - 1];
      const below = edges[k + 1] - edges[k];
      if (above < 2 || below < 2) continue;
      const b = y + edges[k];
      const wide = above >= 6 && below >= 6;
      if (wide) ditherRow(ctx, x, b - 2, w, colors[k], 4, 0);
      ditherRow(ctx, x, b - 1, w, colors[k], 2, 1);
      ditherRow(ctx, x, b, w, colors[k - 1], 2, 0);
      if (wide) ditherRow(ctx, x, b + 1, w, colors[k - 1], 4, 3);
    }
  }

  // The same gradient, painted once into an offscreen canvas when the page has one and copied from then on. Without one
  // (headless tests) only the plain bands are painted: the dither rows are hundreds of 1-px rects per frame.
  const bandCache = new Map();
  function drawSkyBands(ctx, x, y, w, h, colors) {
    const key = `${w}x${h}|${colors.join(",")}`;
    let off = bandCache.get(key);
    if (off === undefined) {
      off = null;
      try {
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
          off = document.createElement("canvas");
          off.width = w;
          off.height = h;
          const octx = off.getContext && off.getContext("2d");
          if (octx) paintBands(octx, 0, 0, w, h, colors);
          else off = null;
        }
      } catch (e) {
        off = null;
      }
      if (bandCache.size > 40) bandCache.clear();
      bandCache.set(key, off);
    }
    if (off) ctx.drawImage(off, Math.round(x), Math.round(y));
    else paintBands(ctx, x, y, w, h, colors, false);
  }

  // Stars: [x, y, size, seed] (size 1 faint, 2 bright, 3 bright with a cross glint). Each dims for a moment on its own
  // beat (period 2.5–4.3 s); calm (prefers-reduced-motion) = no twinkle. (ox, oy) shifts the whole list.
  function drawStars(ctx, stars, frame, calm, ox = 0, oy = 0) {
    for (const [sx, sy, size, seed] of stars) {
      const x = ox + sx;
      const y = oy + sy;
      const period = 150 + ((seed * 37) % 110);
      const t = calm ? period - 1 : (frame + seed * 53) % period;
      const dim = t < 16;
      if (size >= 3) {
        px(ctx, x, y, 1, 1, dim ? "#DDE3FF" : "#FFFFFF");
        if (!dim) {
          const arm = t % 90 < 45 || calm ? "rgba(255, 248, 225, 0.6)" : "rgba(255, 248, 225, 0.35)";
          px(ctx, x - 1, y, 1, 1, arm);
          px(ctx, x + 1, y, 1, 1, arm);
          px(ctx, x, y - 1, 1, 1, arm);
          px(ctx, x, y + 1, 1, 1, arm);
        }
      } else if (size === 2) {
        px(ctx, x, y, 1, 1, dim ? "#AEB8E6" : "#FFF8E1");
      } else {
        px(ctx, x, y, 1, 1, dim ? "#565F92" : "#8F9AD0");
      }
    }
  }

  // Soft clouds: puffs [cx, cy, r] and ellipses [cx, cy, rx, ry] on a flat base [x0, y0, x1, y1], in px. Drawn as runs per
  // row: half-transparent edge pixels, a lit top, the body and a shaded underside. pal = { edgeTop, top, body, under,
  // edgeUnder }. "streak" is a long thin sunset / dawn cloud (its underside is the edgeUnder colour).
  const CLOUD_SHAPES = {
    puffy: { w: 27, h: 11, puffs: [[7, 6.5, 4.2], [13.5, 5, 5], [19.5, 6.6, 3.9], [3.6, 8, 2.8], [23.2, 8.2, 2.7]], base: [2, 7.5, 25, 10] },
    small: { w: 17, h: 8, puffs: [[5, 4.6, 3.1], [9.6, 3.6, 3.5], [13, 5, 2.5]], base: [1.6, 5, 15.4, 7] },
    streak: { w: 34, h: 5, puffs: [], ellipses: [[17, 3, 16.5, 1.7], [12, 1.9, 7.5, 1.4], [23.5, 2.2, 5, 1.2]] }
  };
  const cloudCache = new Map();
  function cloudRuns(name) {
    if (cloudCache.has(name)) return cloudCache.get(name);
    const sh = CLOUD_SHAPES[name] || CLOUD_SHAPES.puffy;
    const inside = (i, j) => {
      if (i < 0 || j < 0 || i >= sh.w || j >= sh.h) return false;
      const cx = i + 0.5;
      const cy = j + 0.5;
      if (sh.base) {
        const [x0, y0, x1, y1] = sh.base;
        if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) return true;
      }
      if ((sh.ellipses || []).some(([ex, ey, rx, ry]) => ((cx - ex) / rx) ** 2 + ((cy - ey) / ry) ** 2 <= 1)) return true;
      return sh.puffs.some(([px0, py0, r]) => (cx - px0) ** 2 + (cy - py0) ** 2 <= r * r);
    };
    const runs = [];
    for (let j = 0; j < sh.h; j++) {
      let run = null;
      for (let i = 0; i < sh.w; i++) {
        let cls = null;
        if (inside(i, j)) {
          let top = j;
          while (inside(i, top - 1)) top--;
          let bot = j;
          while (inside(i, bot + 1)) bot++;
          const edge = !inside(i - 1, j) || !inside(i + 1, j) || !inside(i, j - 1) || !inside(i, j + 1);
          if (edge) cls = j - top <= bot - j ? "edgeTop" : "edgeUnder";
          else if (j - top <= 1) cls = "top";
          else if (bot - j <= 1) cls = "under";
          else cls = "body";
        }
        if (cls && run && run[3] === cls && run[0] + run[2] === i) run[2]++;
        else if (cls) { run = [i, j, 1, cls]; runs.push(run); }
        else run = null;
      }
    }
    cloudCache.set(name, runs);
    return runs;
  }

  // clip = { x0, y0, x1, y1 } (x1 / y1 exclusive): nothing is painted outside it (a window, the sky above a roof).
  function drawSoftCloud(ctx, x, y, name, pal, clip) {
    const X = Math.round(x);
    const Y = Math.round(y);
    for (const [i, j, len, cls] of cloudRuns(name)) {
      let x0 = X + i;
      let x1 = x0 + len;
      const yy = Y + j;
      if (clip) {
        if (yy < clip.y0 || yy >= clip.y1) continue;
        x0 = Math.max(x0, clip.x0);
        x1 = Math.min(x1, clip.x1);
        if (x1 <= x0) continue;
      }
      px(ctx, x0, yy, x1 - x0, 1, pal[cls]);
    }
  }

  // Where a drifting cloud is now: from `start`, `speed` px per step, wrapping so it re-enters on the left after leaving
  // on the right of [left, right).
  function cloudX(start, speed, frame, left, right, w) {
    const span = right - left + w;
    return left - w + ((((start - left + w + frame * speed) % span) + span) % span);
  }

  // A sun: core, rim and a banded glow. pal = { core, rim, glow: "r, g, b", strength }.
  const SUN_GLOW = [0.32, 0.2, 0.12, 0.07, 0.04, 0.02];
  const sunCache = new Map();
  function sunRuns(r, g) {
    const key = `${r}|${g}`;
    if (sunCache.has(key)) return sunCache.get(key);
    const rr = r + 0.5;
    const runs = [];
    for (let j = -r - g; j <= r + g; j++) {
      let run = null;
      for (let i = -r - g; i <= r + g; i++) {
        const d = Math.sqrt(i * i + j * j);
        let cls = null;
        if (d <= rr - 1.2) cls = "core";
        else if (d <= rr) cls = "rim";
        else if (Math.ceil(d - rr) <= g) cls = Math.ceil(d - rr);
        if (cls !== null && run && run[3] === cls && run[0] + run[2] === i) run[2]++;
        else if (cls !== null) { run = [i, j, 1, cls]; runs.push(run); }
        else run = null;
      }
    }
    sunCache.set(key, runs);
    return runs;
  }

  function drawSun(ctx, cx, cy, r, pal, glow = 4, clip) {
    const k = pal.strength == null ? 1 : pal.strength;
    for (const [i, j, len, cls] of sunRuns(Math.round(r), glow)) {
      let x0 = Math.round(cx) + i;
      let x1 = x0 + len;
      const yy = Math.round(cy) + j;
      if (clip) {
        if (yy < clip.y0 || yy >= clip.y1) continue;
        x0 = Math.max(x0, clip.x0);
        x1 = Math.min(x1, clip.x1);
        if (x1 <= x0) continue;
      }
      const col = cls === "core" ? pal.core : cls === "rim" ? pal.rim : `rgba(${pal.glow}, ${(SUN_GLOW[cls - 1] * k).toFixed(3)})`;
      px(ctx, x0, yy, x1 - x0, 1, col);
    }
  }

  return {
    drawKhanh,
    OUTFIT_IDS: Object.keys(OUTFITS),
    drawNgoc,
    ngocSway,
    khanhSway,
    khanhBob,
    ngocBob,
    torchLens,
    drawHugCouple,
    drawPatHand,
    drawBackHug,
    drawPiggyback,
    drawKhanhLaptop,
    drawSeatedMeal,
    drawMealTray,
    drawCardboardBox,
    drawMirrorReflection,
    drawBeanBagCouple,
    drawBedSleeper,
    drawBedHugArm,
    drawFoldedGlasses,
    drawBongCurled,
    drawBong,
    drawDecor,
    drawCatchItem,
    drawMoon,
    drawCuoi,
    drawCloseMoon,
    drawSkyBands,
    drawStars,
    drawSoftCloud,
    cloudX,
    drawSun,
    px
  };
})();
