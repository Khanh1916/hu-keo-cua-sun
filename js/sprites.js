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

  // Draw Khánh Mini (approx 22w x 32h logical pixels, anchor at bottom-center x, y). outfitId = worn wardrobe item or "".
  // stretch = vươn vai after getting out of bed: both arms up in a V, eyes shut, a yawn.
  function drawKhanh(ctx, cx, by, state = "idle", frame = 0, outfitId = "") {
    const o = outfitStyle(outfitId);
    const TOP = o.top || "#242229";
    const TOP_HI = o.hi || "#3D3A45";
    const PANTS = o.pants || "#6D737E";
    const PANTS_DK = o.pantsDk || "#5E646F";
    const stretching = state === "stretch";
    const bob = stretching ? -1 : (state === "happy" ? Math.round(Math.sin(frame * 0.25) * 1.5) : (frame % 40 < 20 ? 0 : 1));
    const x = Math.round(cx - 11);
    const y = Math.round(by - 32 + bob);

    // Shadow on floor
    px(ctx, cx - 8, by - 2, 16, 3, "rgba(74, 48, 44, 0.18)");

    // Shoes (dark)
    px(ctx, x + 5, y + 29, 5, 3, "#2A2224");
    px(ctx, x + 12, y + 29, 5, 3, "#2A2224");

    // Trousers (default: quần âu xám ghi) - sturdy legs
    px(ctx, x + 5, y + 23, 5, 6, PANTS);
    px(ctx, x + 12, y + 23, 5, 6, PANTS);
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
    if (stretching) {
      // Vươn vai: upper arm up from the shoulder, forearm leaning out, hands above the head (arm length stays ~10 px)
      const FORE = o.longSleeve ? TOP : "#F5C6A5";
      px(ctx, x + 1, y + 10, 3, 4, TOP);
      px(ctx, x + 0, y + 6, 3, 4, FORE);
      px(ctx, x - 1, y + 4, 3, 2, "#F5C6A5"); // hand
      if (!o.longSleeve) px(ctx, x + 0, y + 6, 3, 1, "#DCE3EC"); // the watch on his right wrist
      px(ctx, x + 18, y + 10, 3, 4, TOP);
      px(ctx, x + 19, y + 6, 3, 4, FORE);
      px(ctx, x + 20, y + 4, 3, 2, "#F5C6A5");
    } else {
      // Viewer's LEFT = Khánh's RIGHT arm (wears silver metal watch!)
      px(ctx, x + 1, y + 14 + armRaise, 3, sleeveLen, TOP);
      px(ctx, x + 1, y + 14 + sleeveLen + armRaise, 3, 9 - sleeveLen, "#F5C6A5"); // forearm/hand
      if (!o.longSleeve) {
        // Silver metal watch on Khánh's RIGHT wrist (viewer's left)
        px(ctx, x + 1, y + 20 + armRaise, 3, 2, "#DCE3EC");
        px(ctx, x + 2, y + 20 + armRaise, 1, 1, "#FFFFFF"); // watch gleam
      }

      // Viewer's RIGHT = Khánh's LEFT arm
      px(ctx, x + 18, y + 14 + armRaise, 3, sleeveLen, TOP);
      px(ctx, x + 18, y + 14 + sleeveLen + armRaise, 3, 9 - sleeveLen, "#F5C6A5");
    }

    // Neck
    px(ctx, x + 9, y + 11, 4, 3, "#E7B491");

    // Head (warm skin tone)
    px(ctx, x + 5, y + 3, 12, 9, "#F6C9AA");
    px(ctx, x + 4, y + 5, 1, 5, "#F6C9AA"); // left ear (viewer left = right ear)
    px(ctx, x + 17, y + 5, 1, 5, "#F6C9AA");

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
    if (state === "happy" || stretching) {
      // Happy curved eyes behind glasses (eyes squeezed shut while stretching)
      px(ctx, x + 6, y + 7, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 7, 3, 1, "#2B1E1C");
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

    // Mouth
    if (stretching || (state === "eating" && frame % 12 < 6)) {
      px(ctx, x + 10, y + 10, 2, 2, "#C65D6B"); // yawn / chewing
    } else if (state === "happy") {
      px(ctx, x + 9, y + 10, 4, 1, "#C65D6B");
      px(ctx, x + 10, y + 11, 2, 1, "#C65D6B");
    } else {
      px(ctx, x + 10, y + 10, 2, 1, "#B86B63");
    }
  }

  // Draw Ngọc: tóc đen tết đuôi sam vắt qua vai trái của Ngọc (bên phải màn hình), kính gọng đen to, má hồng, áo phông kem rộng trễ một bên vai (lộ dây áo đen),
  // quần đùi jean nhạt, dép lê hồng. States: idle | walk | happy | sleepy | dance | read ("hug" is drawn like "happy": the
  // room swaps both characters for drawHugCouple during a hug). dir = side she faces (-1 left, 1 right).
  // dance = sways and raises one arm, then the other (to the vinyl music); read = holds an open book, eyes down.
  // stretch = vươn vai after getting out of bed: both arms up in a V, eyes shut, a yawn.
  function drawNgoc(ctx, cx, by, dir = 1, state = "idle", frame = 0, outfitId = "") {
    const o = outfitStyle(outfitId);
    const dancing = state === "dance";
    const reading = state === "read";
    const stretching = state === "stretch";
    const lively = state === "happy" || state === "hug" || dancing;
    const bob = stretching ? -1 : (lively ? Math.round(Math.sin(frame * 0.25) * 1.5) : (frame % 40 < 20 ? 0 : 1));
    const x = Math.round(cx - 11 + ngocSway(state, frame));
    const y = Math.round(by - 30 + bob);
    const SKIN = "#F8D2B8";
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
    const step = state === "walk" ? (frame % 16 < 8 ? 1 : -1) : 0;
    const lUp = step > 0 ? 1 : 0;
    const rUp = step < 0 ? 1 : 0;
    px(ctx, x + 7, y + 22 - lUp, 3, 6, LEGS);
    px(ctx, x + 12, y + 22 - rUp, 3, 6, LEGS);
    px(ctx, x + 6, y + 28 - lUp, 5, 2, SLIPPER);
    px(ctx, x + 11, y + 28 - rUp, 5, 2, SLIPPER);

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
    const raise = lively && !dancing ? -2 : 0;
    const armUp = dancing ? (frame % 24 < 12 ? "left" : "right") : null;
    if (stretching) {
      // Vươn vai: sleeve up from the shoulder, forearm leaning out, hands above the head
      px(ctx, x + 2, y + 12, 2, 1, o.covered ? TEE : SKIN);
      px(ctx, x + 1, y + 9, 3, 3, TEE);
      px(ctx, x + 0, y + 5, 2, 4, FOREARM);
      px(ctx, x - 1, y + 3, 2, 2, "#EDBB9C");
      px(ctx, x + 18, y + 9, 3, 3, TEE);
      px(ctx, x + 20, y + 5, 2, 4, FOREARM);
      px(ctx, x + 21, y + 3, 2, 2, "#EDBB9C");
    } else if (armUp === "left") {
      px(ctx, x + 2, y + 12, 2, 1, o.covered ? TEE : SKIN);
      px(ctx, x + 1, y + 10, 3, 3, TEE);
      px(ctx, x + 1, y + 5, 2, 5, FOREARM);
      px(ctx, x + 1, y + 4, 2, 1, "#EDBB9C"); // hand
    } else {
      // Viewer-left arm: the sleeve has slipped down below the bare shoulder (default tee only)
      px(ctx, x + 2, y + 12 + raise, 2, 2, o.covered ? TEE : SKIN);
      px(ctx, x + 1, y + 13 + raise, 3, 4, TEE);
      px(ctx, x + 1, y + 17 + raise, 3, 4, FOREARM);
      if (o.longSleeve) px(ctx, x + 1, y + 20 + raise, 3, 1, SKIN); // hand peeking out of the sleeve
    }
    if (stretching) {
      // right arm drawn with the left one above
    } else if (armUp === "right") {
      px(ctx, x + 18, y + 10, 3, 3, TEE);
      px(ctx, x + 19, y + 5, 2, 5, FOREARM);
      px(ctx, x + 19, y + 4, 2, 1, "#EDBB9C");
    } else {
      px(ctx, x + 18, y + 12 + raise, 3, 5, TEE);
      px(ctx, x + 18, y + 17 + raise, 3, 4, FOREARM);
      if (o.longSleeve) px(ctx, x + 18, y + 20 + raise, 3, 1, SKIN);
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
      px(ctx, x + 3, y + 16, 2, 2, SKIN); // hands
      px(ctx, x + 17, y + 16, 2, 2, SKIN);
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
    if (lively) {
      px(ctx, x + 6, y + 5, 3, 1, "#2B1E1C");
      px(ctx, x + 13, y + 5, 3, 1, "#2B1E1C");
    } else if (reading) {
      // looking down at the book
      px(ctx, x + 7, y + 6, 2, 1, "#2B1E1C");
      px(ctx, x + 13, y + 6, 2, 1, "#2B1E1C");
    } else if (state === "sleepy" || stretching || frame % 130 > 125) {
      // sleepy / stretching = eyes closed (blink pose held)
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

    // Blush (má hồng), just under the frames
    px(ctx, x + 6, y + 8, 2, 1, "#F49CB8");
    px(ctx, x + 14, y + 8, 2, 1, "#F49CB8");

    // Mouth
    if (lively) {
      px(ctx, x + 9, y + 9, 4, 1, "#C65D6B");
      px(ctx, x + 10, y + 10, 2, 1, "#C65D6B");
    } else if (state === "sleepy" || stretching) {
      px(ctx, x + 10, y + 9, 2, 2, "#C9707A"); // small yawn
    } else {
      px(ctx, x + 10, y + 10, 2, 1, "#C9707A");
    }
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

  // ---------- Bedtime: the pair asleep in the bed on the left of the room ----------
  // Bed (room.js drawBaseRoom): frame x 8–63 / y 114–145, mattress y 118–141, Ngọc's pillow x 12–31 / y 120–128, blanket
  // y 129–142 (light fold 129–131). A sleeper = head on the pillow (hair top at y 118, face front-on, glasses taken off and
  // left on the headboard), the collar of what they wear, and a body-shaped bump under the blanket (x cx-7..cx+7).
  // face: sleep | smile (a hug, or smiling in a dream) | drowsy (1st poke: one eye half open, a yawn) | grumpy (2nd poke:
  // squeezed eyes, pout, anger mark) | away (3rd poke: turned over, back of the head, blanket pulled up to the ears).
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
    if (isNgoc) braid();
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

  // Draw Bé mèo Bông: lông trắng với vàng trộn lẫn, mũi mồm trắng rõ nét
  function drawBong(ctx, cx, by, dir = 1, state = "idle", frame = 0, accessoryId = "") {
    const hop = state === "happy" ? Math.abs(Math.round(Math.sin(frame * 0.3) * 3)) : 0;
    const x = Math.round(cx - 8);
    const y = Math.round(by - 14 - hop);

    // Shadow
    px(ctx, cx - 6, by - 2, 12, 2, "rgba(74, 48, 44, 0.18)");

    // Wagging tail (yellow-gold & white tip)
    const tailWag = Math.round(Math.sin(frame * 0.14) * 1.5);
    if (dir >= 0) {
      px(ctx, x + 1, y + 7 + tailWag, 3, 2, "#EE9E42");
      px(ctx, x + 0, y + 5 + tailWag, 2, 3, "#FFFDF7");
    } else {
      px(ctx, x + 12, y + 7 + tailWag, 3, 2, "#EE9E42");
      px(ctx, x + 14, y + 5 + tailWag, 2, 3, "#FFFDF7");
    }

    // Body (white base + golden-yellow mixed patches)
    px(ctx, x + 3, y + 7, 10, 6, "#FFFDF7");
    // Golden patch on back
    px(ctx, x + 5, y + 7, 5, 3, "#F1A245");
    px(ctx, x + 7, y + 9, 4, 2, "#E38B2D");
    // Cute little paws (white)
    const step = state === "walk" && frame % 12 < 6 ? 1 : 0;
    px(ctx, x + 4, y + 12 - step, 2, 2, "#FFFDF7");
    px(ctx, x + 10, y + 12 + (step ? -1 : 0), 2, 2, "#FFFDF7");

    // Head (white + golden ear/forehead patch)
    px(ctx, x + 3, y + 2, 10, 6, "#FFFDF7");
    // Ears
    px(ctx, x + 3, y + 0, 3, 2, "#EE9E42"); // left ear golden
    px(ctx, x + 10, y + 0, 3, 2, "#FFFDF7"); // right ear white
    px(ctx, x + 11, y + 1, 1, 1, "#F6A8BE"); // inner pink ear
    px(ctx, x + 4, y + 1, 1, 1, "#F6A8BE");
    // Golden mixed patch on top-left of head
    px(ctx, x + 3, y + 2, 4, 2, "#EE9E42");
    px(ctx, x + 9, y + 2, 3, 1, "#F5B864");

    // Eyes
    if (state === "happy") {
      px(ctx, x + 5, y + 4, 2, 1, "#4A302C");
      px(ctx, x + 9, y + 4, 2, 1, "#4A302C");
    } else {
      px(ctx, x + 5, y + 4, 1, 2, "#3B2420");
      px(ctx, x + 10, y + 4, 1, 2, "#3B2420");
    }

    // Mũi mồm trắng rõ nét (pure white muzzle patch + tiny pink nose)
    px(ctx, x + 6, y + 5, 4, 3, "#FFFFFF");
    px(ctx, x + 7, y + 5, 2, 1, "#F48CA8"); // tiny pink nose
    px(ctx, x + 7, y + 7, 1, 1, "#D6828E"); // cute mouth hint
    px(ctx, x + 9, y + 7, 1, 1, "#D6828E");

    // Wardrobe accessory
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
  function drawDecor(ctx, id, frame, placed = []) {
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
        px(ctx, tx + 8, ty, 10, 6, "#FFFDF7");
        px(ctx, tx + 10, ty - 2, 6, 2, "#F6C957");
        px(ctx, tx + 18, ty + 2, 3, 2, "#FFFDF7");
        // Two little cups (the couple mugs take their place when they are placed too)
        if (!placed.includes("couple_mugs")) {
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
        bulbs.forEach((bx, idx) => {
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
        const swim = Math.sin(frame * 0.04);
        const gx = fx + 4 + Math.round(swim * 2);
        const facingRight = Math.cos(frame * 0.04) > 0;
        px(ctx, gx, fy + 5, 3, 2, "#FF8C42");
        px(ctx, facingRight ? gx - 1 : gx + 3, fy + 5, 1, 2, "#F76707"); // tail
        px(ctx, facingRight ? gx + 2 : gx, fy + 5, 1, 1, "#2B1E1C"); // eye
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

  return {
    drawKhanh,
    OUTFIT_IDS: Object.keys(OUTFITS),
    drawNgoc,
    ngocSway,
    drawHugCouple,
    drawBedSleeper,
    drawBedHugArm,
    drawFoldedGlasses,
    drawBongCurled,
    drawBong,
    drawDecor,
    drawCatchItem,
    px
  };
})();
