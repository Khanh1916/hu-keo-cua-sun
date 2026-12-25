window.GAME_DATA = {
  anniversary: "2026-02-11",

  timeGreetings: {
    morning: [
      "Dậy chưa em? Nhớ ăn sáng rồi hẵng đi làm ná.",
      "Sáng nay đi làm đi chậm thôi đấy, Sún nhé.",
      "Dậy đi thôi Cục ba rọi ơi, Bông còn dậy trước cả em rồi kìa.",
      "Ngày mới của em cứ nhẹ nhàng thôi là anh vui rồi."
    ],
    noon: [
      "Trưa rồi, nghỉ tay đi ăn cơm đi em.",
      "Em ăn trưa chưa ý? Đừng có nhịn đấy nhé.",
      "Nghỉ một lát cho lại sức đi em, việc còn đó cơ mà."
    ],
    afternoon: [
      "Sắp hết giờ làm rồi, ráng tí nữa rồi về nghỉ ná.",
      "Chiều nay ở chỗ làm mệt lắm không em?",
      "Rảnh tay thì vào đây chơi với anh với Bông một lúc cho khuây khỏa nhé."
    ],
    evening: [
      "Về đến nhà chưa em? Ăn uống đầy đủ rồi hẵng nghỉ đấy.",
      "Hôm nay đi làm có chuyện gì không, kể anh nghe với.",
      "Tối nay nghỉ sớm đi em, cả ngày bận rộn rồi cơ mà."
    ],
    night: [
      "Khuya rồi đấy Ngọc ơi, cất điện thoại đi ngủ thôi.",
      "Ngủ sớm đi em, thức khuya mệt người lắm. Ngủ ngon ná.",
      "Muộn rồi, mai còn dậy đi làm cơ mà. Ngủ ngoan nhé."
    ]
  },

  khanhDialogues: [
    "Hôm nay đi làm thế nào rồi em?",
    "Lại đang cắn môi nghĩ ngợi linh tinh gì đấy?",
    "Có gì ấm ức ở chỗ làm cứ kể anh, anh nghe hết.",
    "Đi đường đi chậm thôi đấy nhé, anh lo thật đấy.",
    "Anh vẫn ngồi đây chờ em vào nghịch nè.",
    "Thèm gì ở Hải Phòng thì ghi vào ná, hôm nào anh xuống mình đi ăn.",
    "Ai bảo hiểu chuyện thì không được chiều? Ở đây em thích gì cứ bảo anh.",
    "Bông đang nằm dòm em kìa, lại sắp đòi ăn đấy.",
    "Mệt thì nghỉ tí đi em, đừng cố quá nhé.",
    "Em cứ kể đi, chuyện bé tí anh cũng muốn nghe cơ.",
    "Hôm nay em nghe MCK chưa? Anh nghe 'Chìm Sâu' lại nhớ em cực.",
    "Bật đĩa than góc phòng lên nghe 99% với anh đi.",
    "Thấy em thích MCK nên anh nghe theo, giờ nghiện luôn rồi, ngại ghê.",
    "Hôm nào anh xuống, hai đứa bật nhạc rồi lượn phố Hải Phòng ná."
  ],

  // Khánh's lines when the player taps Ngọc in the room
  ngocCompliments: [
    "Hôm nay em đeo kính nhìn trí thức ghê, anh phải cố lên mới xứng ý.",
    "Tóc dài đen óng thế kia, cho anh vuốt một cái được không?",
    "Mặc đồ ở nhà thôi mà sao vẫn xinh cực thế hả em?",
    "Đi cả ngày mỏi chân chưa? Ngồi xuống đây anh bóp vai cho.",
    "Em chạm vào một cái là anh hết mệt luôn, ngầu đấy.",
    "Má hồng thế kia, đang nghĩ đến anh đúng không? Nè, nói thật đi.",
    "Trong mắt anh em xinh cực kì, mà anh thương em đâu chỉ vì thế.",
    "Cả phòng này em đáng yêu nhất, Bông cũng phải nhường đấy."
  ],

  // Bedtime in the room (22:00–06:00). Tapping a sleeper: [level 1 drowsy, level 2 grumpy, level 3 turns over] — taps less
  // than 8 s apart go up a level. hug = "Ôm anh" while they are in bed; bong = stroking Bông while she sleeps. No candy.
  // Agent-written copy (northern style): the owner should proofread it (section 18 of noi-dung-can-duyet.md).
  sleepLines: {
    ngoc: [
      ["Ưm… để em ngủ thêm tí nữa…", "Ư… ai đấy… em buồn ngủ lắm…", "Hửm… em đang mơ đẹp mà… zzz"],
      ["Khuya rồi mà… đừng trêu em nữa…", "Em dỗi đấy nhé… cho em ngủ đi mà 😤", "Ứ… chọc nữa là em cắn đấy… zzz"],
      ["Hứ! Em quay đi ngủ đây, không chơi nữa 😤💤", "Thêm cái nữa là mai em dỗi cả ngày đấy… zzz", "Hừm… mai tính sổ sau nhé, giờ em ngủ đã 💤"]
    ],
    khanh: [
      [
        "Ưm… anh ngủ rồi mà em…",
        "Hử… Ngọc đấy à… mai anh kể cho ná… zzz",
        "Ừm… anh vẫn nghe đây ý… zzz"
      ],
      [
        "Khuya rồi mà em, ngủ đi không mai lại mệt đấy…",
        "Muộn thế này mà em còn thức à? Ngủ đi nhé…",
        "Em lại trêu anh đấy à… cho anh ngủ năm phút thôi…"
      ],
      [
        "Anh dỗi đấy nhé… mà vẫn thương em cực… zzz",
        "Thôi anh quay đi ngủ đây, mai đền em sau ná… zzz",
        "Chọc nữa là anh ôm chặt không cho dậy đâu đấy… zzz"
      ]
    ],
    hug: [
      "Ngủ ngon ná, mơ thấy anh đấy.",
      "Ngủ đi em, anh ôm thế này cho ấm…",
      "Suỵt… nhắm mắt vào, anh ở đây cơ mà.",
      "Khuya rồi, rúc vào đây anh ôm đi Cục ba rọi…"
    ],
    bong: [
      "Rừ rừ… (Bông cuộn tròn ngủ say, chỉ ve vẩy đuôi một cái)",
      "Meo… (Bông hé một mắt nhìn em rồi lại ngủ tiếp 😴)",
      "(Bông duỗi chân một cái rồi rúc đầu vào đuôi ngủ khò khò)",
      "Ư… meo… (Bông kêu khe khẽ trong mơ, chắc đang mơ thấy cá 🐟)"
    ]
  },
  // Welcome back (2026-12-06): the app is opened after 2–6 days away (short), 7+ days (long) or at night (night, they are
  // in bed). Warm, never a guilt trip; pays nothing. {days} = days since the last visit. Agent-written (section 20 of
  // noi-dung-can-duyet.md).
  welcomeLines: {
    short: [
      "Em về rồi! Mấy hôm nay bận gì thế, kể anh nghe với.",
      "A, Ngọc đây rồi! Anh nhớ em cực, ôm cái nào.",
      "Mấy hôm không thấy em, chắc bận lắm nhỉ. Nghỉ tay với anh tí ná.",
      "Em về đúng lúc anh đang nhớ em luôn ý."
    ],
    long: [
      "Lâu lắm mới thấy em, anh vui cực. Ôm lâu lâu tí nhé.",
      "{days} ngày rồi đấy… anh với Bông nhớ em lắm. Em về là tốt rồi.",
      "Bận thế nào cũng được, miễn em vẫn ổn là anh vui.",
      "Ôm một cái thật lâu cho bù nào. Cây của hai đứa vẫn đợi em đấy."
    ],
    night: [
      "Em về rồi à… ôm anh ngủ đi, mai kể anh nghe ná…",
      "Ưm… nhớ em quá, vào đây anh ôm tí nào…",
      "Khuya rồi mà em vẫn ghé, thương thế… ngủ ngon nhé…"
    ]
  },
  // Rare sights at the window (2026-12-06): wish = the window tapped while a shooting star flies (wishAsleep: at bedtime);
  // rainbow / sparrow / butterfly = said when one arrives (shooing one away has no line: it just flies off). The room's
  // scenes say one line at most and not every time (app.js wantsLine). Nothing pays. Agent-written (section 20 of noi-dung-can-duyet.md).
  skyLines: {
    wish: [
      "Sao băng kìa! Em kịp ước chưa? Ước gì thế, kể anh nghe đi.",
      "Nè! Em vừa ước gì đấy? Có anh trong đấy không?",
      "Nhanh thế mà em vẫn kịp ước à? Ngầu đấy."
    ],
    wishAsleep: [
      "Ưm… sao băng à… ước cho cả hai đứa ná… zzz",
      "Ngủ đi em… điều em ước… anh giữ cho… zzz"
    ],
    rainbow: [
      "Tạnh mưa rồi, có cầu vồng kìa em!",
      "Cầu vồng đẹp chưa kìa, ra cửa sổ ngắm với anh đi.",
      "Mưa xong là có cầu vồng, em nhỉ."
    ],
    sparrow: [
      "Có chim sẻ đậu bậu cửa kìa em! Bông nhìn không chớp luôn.",
      "Chim sẻ ghé chơi kìa, Bông sắp ngồi không yên rồi đấy.",
      "Suỵt… chú chim sẻ đang nhảy lò cò ngoài cửa kìa."
    ],
    butterfly: [
      "Ơ, con bướm bay vào nhà kìa em!",
      "Bướm vào nhà là sắp có tin vui ý, em nhỉ.",
      "Con bướm xinh thế, chắc nó thích phòng mình."
    ]
  },
  // Couple gestures (2026-12-06): hold a finger on Khánh in the room → a list; each one unlocks at an intimacy level
  // (ascending; ids are the room's RoomScene.COUPLE_KINDS). Nothing pays. who = who speaks when it starts.
  // Agent-written copy (section 20 of noi-dung-can-duyet.md).
  coupleActions: [
    { id: "five", name: "Đập tay", emoji: "🙌", level: 1 },
    { id: "bubbles", name: "Thổi bong bóng", emoji: "🫧", level: 2 },
    { id: "pat", name: "Xoa đầu", emoji: "🤲", level: 3 },
    { id: "plane", name: "Máy bay giấy", emoji: "🛩️", level: 4 },
    { id: "kiss", name: "Thơm má", emoji: "💋", level: 5 },
    { id: "flower", name: "Tặng hoa", emoji: "🌼", level: 6 },
    { id: "slowdance", name: "Nhảy chậm", emoji: "💃", level: 8 },
    { id: "earbuds", name: "Chung tai nghe", emoji: "🎧", level: 10 },
    { id: "backhug", name: "Ôm từ phía sau", emoji: "🫂", level: 12 },
    { id: "piggy", name: "Cõng em", emoji: "🎒", level: 16 }
  ],
  coupleLines: {
    bubbles: [
      "Em thổi đi, anh bắt cho. Ơ, dính kính anh rồi!",
      "Thi xem ai thổi được quả to hơn ná.",
      "Khoan, còn một quả đậu trên tóc em kìa."
    ],
    plane: [
      "Chuyến này bay thẳng từ Hà Nội xuống chỗ em đấy.",
      "Em đón hộ anh nhé, bên trong có thư.",
      "Anh gấp hơi lệch. May mà nó vẫn bay về phía em."
    ],
    flower: [
      "Đi qua hàng hoa thấy bông này, anh nghĩ ngay đến em.",
      "Đứng yên tí, anh cài lên tóc cho.",
      "Em cúi xuống một tí nào. Ừ, xinh rồi đấy."
    ],
    earbuds: [
      "Tai bên này của em, đừng kéo anh đi xa quá ná.",
      "Đợi đến điệp khúc nhé, đoạn này anh thích nhất.",
      "Hôm nay em chọn bài đi, anh nghe cùng."
    ],
    five: [
      "Đập tay cái nào! Hai đứa mình ngầu đấy.",
      "Bộp! Tay em bé tí mà đập đau phết ý.",
      "Hôm nay em giỏi lắm, đập tay ăn mừng đi."
    ],
    pat: [
      "Ngoan nào, để anh xoa đầu cái.",
      "Đầu tròn tròn, anh xoa mãi không chán ý.",
      "Em vất vả rồi, anh xoa đầu cho đỡ mệt ná."
    ],
    kiss: [
      "Ơ… tự nhiên thơm má anh à? Anh ngại lắm đấy.",
      "Má anh đỏ hết lên rồi đây này.",
      "Thơm thế này thì anh đứng im cả ngày cũng được."
    ],
    slowdance: [
      "Nhạc chậm kìa, nhảy với anh một bài ná.",
      "Cứ giẫm chân anh thoải mái, anh không kêu đâu.",
      "Nhảy với em thì bài nào anh cũng thích cực."
    ],
    backhug: [
      "Bắt được em rồi nhé, đứng im cho anh ôm tí.",
      "Ôm từ đằng sau thế này là em hết đường chạy đấy.",
      "Cho anh tựa tí ná, hôm nay anh nhớ em cực."
    ],
    piggy: [
      "Lên đây anh cõng một vòng! Bám chắc vào đấy.",
      "Em nhẹ tênh ý, cõng cả ngày cũng được.",
      "Đi đâu cũng được, miễn là em ở trên lưng anh."
    ],
    // asked while they are asleep / off to bed
    bedtime: [
      "Khuya rồi, mai mình làm ná.",
      "Hai đứa đi ngủ rồi, mai anh chiều em nhé."
    ]
  },
  // Khánh reacts in the room to what Ngọc just did in the app (2026-12-06): study = finished a study round (a high five),
  // banhmi = a good Quán Bánh Mì run (he brings two bánh mì), answer = answered today's question (reads it on his phone).
  // Nothing pays. Agent-written copy (section 20 of noi-dung-can-duyet.md).
  // Sổ khoảnh khắc (📔 Kỷ niệm, first tab): the first time each of these is seen in the room it is written in the
  // book; unseen ones show "???" with the hint. app.js momentOf() maps the room's events to these ids. Only the
  // moments_20 achievement pays (once); seeing a moment pays nothing.
  moments: [
    { id: "hug", group: "Hai đứa", emoji: "🤗", name: "Cái ôm", hint: "Bấm “Ôm anh”" },
    { id: "smother", group: "Hai đứa", emoji: "😵", name: "Ngộp vì được ôm", hint: "Ôm anh liền mấy lần thật nhanh" },
    { id: "shy", group: "Hai đứa", emoji: "🙈", name: "Ngọc ngại ngùng", hint: "Chạm vào Ngọc ba lần thật nhanh" },
    { id: "readWait", group: "Hai đứa", emoji: "📖", name: "Đợi em đọc nốt trang", hint: "Chạm vào Ngọc lúc Ngọc đang đọc sách" },
    { id: "dodge", group: "Hai đứa", emoji: "💨", name: "Chạy trước một bước", hint: "Lúc hai đứa đứng xa nhau ban ngày, xem Ngọc có chạy né anh không" },
    { id: "push", group: "Hai đứa", emoji: "👐", name: "Lùi hai bước nhé", hint: "Đợi lúc Khánh chạy tới làm nũng mà Ngọc lại chìa hai tay ra" },
    { id: "stroll", group: "Hai đứa", emoji: "👫", name: "Dạo bước tay trong tay", hint: "Ghé phòng ban ngày và đợi một lát" },
    { id: "tea", group: "Hai đứa", emoji: "🍵", name: "Trà chiều", hint: "Có bàn trà, ghé phòng lúc 14–17 giờ" },
    { id: "beanbag", group: "Hai đứa", emoji: "🛋️", name: "Ngồi ghế lười cùng nhau", hint: "Đặt một chiếc ghế lười trong phòng" },
    { id: "photo", group: "Hai đứa", emoji: "📸", name: "Chụp ảnh cho em", hint: "Ghé phòng ban ngày và đợi một lát" },
    { id: "mirror", group: "Hai đứa", emoji: "🪞", name: "Ngắm đồ mới trong gương", hint: "Mặc một bộ đồ mới trong tủ quần áo" },
    { id: "dance", group: "Hai đứa", emoji: "🎵", name: "Nhảy theo đĩa than", hint: "Bật đĩa than trong phòng" },
    { id: "thunder", group: "Hai đứa", emoji: "⛈️", name: "Sợ sấm", hint: "Một hôm trời có giông" },
    { id: "welcome", group: "Hai đứa", emoji: "🏃‍♀️", name: "Mừng em về", hint: "Vắng nhà vài hôm rồi quay lại" },
    { id: "stretch", group: "Hai đứa", emoji: "🙆", name: "Vươn vai buổi sáng", hint: "Mở app thật sớm, trước 9 giờ sáng" },
    { id: "sleepyPoke", group: "Hai đứa", emoji: "😴", name: "Chọc người đang ngủ", hint: "Ghé phòng sau 22 giờ" },
    { id: "bedHug", group: "Hai đứa", emoji: "🛏️", name: "Ôm nhau ngủ", hint: "Bấm “Ôm anh” lúc hai đứa đã đi ngủ" },
    { id: "c_five", group: "Cử chỉ thân mật", emoji: "🙌", name: "Đập tay", hint: "Giữ tay lên anh Khánh (cấp 1)" },
    { id: "c_bubbles", group: "Cử chỉ thân mật", emoji: "🫧", name: "Thổi bong bóng", hint: "Giữ tay lên anh Khánh (cấp 2)" },
    { id: "c_pat", group: "Cử chỉ thân mật", emoji: "🤲", name: "Xoa đầu", hint: "Giữ tay lên anh Khánh (cấp 3)" },
    { id: "c_plane", group: "Cử chỉ thân mật", emoji: "🛩️", name: "Máy bay giấy", hint: "Giữ tay lên anh Khánh (cấp 4)" },
    { id: "c_kiss", group: "Cử chỉ thân mật", emoji: "💋", name: "Thơm má", hint: "Giữ tay lên anh Khánh (cấp 5)" },
    { id: "c_flower", group: "Cử chỉ thân mật", emoji: "🌼", name: "Tặng hoa", hint: "Giữ tay lên anh Khánh (cấp 6)" },
    { id: "c_slowdance", group: "Cử chỉ thân mật", emoji: "💃", name: "Nhảy chậm", hint: "Giữ tay lên anh Khánh (cấp 8)" },
    { id: "c_earbuds", group: "Cử chỉ thân mật", emoji: "🎧", name: "Chung tai nghe", hint: "Giữ tay lên anh Khánh (cấp 10)" },
    { id: "c_backhug", group: "Cử chỉ thân mật", emoji: "🫂", name: "Ôm từ phía sau", hint: "Giữ tay lên anh Khánh (cấp 12)" },
    { id: "c_piggy", group: "Cử chỉ thân mật", emoji: "🎒", name: "Cõng em", hint: "Giữ tay lên anh Khánh (cấp 16)" },
    { id: "water", group: "Mỗi ngày", emoji: "🌱", name: "Tưới cây buổi sáng", hint: "Ghé phòng buổi sáng" },
    { id: "laptop", group: "Mỗi ngày", emoji: "☕", name: "Trà cho anh lúc làm việc", hint: "Ghé phòng buổi chiều" },
    { id: "lunch", group: "Mỗi ngày", emoji: "🍚", name: "Cơm trưa có nhau", hint: "Ghé phòng buổi trưa" },
    { id: "dinner", group: "Mỗi ngày", emoji: "🍲", name: "Cơm tối có nhau", hint: "Ghé phòng lúc cơm tối" },
    { id: "r_study", group: "Mỗi ngày", emoji: "📚", name: "Học xong đập tay", hint: "Học xong một lượt ngoại ngữ" },
    { id: "r_banhmi", group: "Mỗi ngày", emoji: "🥖", name: "Bánh mì ăn chung", hint: "Bán đắt hàng ở Quán Bánh Mì" },
    { id: "r_hide", group: "Mỗi ngày", emoji: "🛍️", name: "Bông đòi chơi tiếp", hint: "Đạt 50 điểm ở Bông Trốn Tìm rồi quay về phòng lúc cả nhà còn thức" },
    { id: "r_memory", group: "Mỗi ngày", emoji: "🃏", name: "Cặp thẻ cuối cùng", hint: "Ghép đủ tám cặp thẻ rồi về phòng trước giờ ngủ" },
    { id: "r_answer", group: "Mỗi ngày", emoji: "📱", name: "Anh đọc câu trả lời", hint: "Trả lời “Câu hỏi hôm nay”" },
    { id: "blink", group: "Bé Bông", emoji: "😽", name: "Bông chớp mắt chậm", hint: "Giữ tay lên Bông một lúc" },
    { id: "pickup", group: "Bé Bông", emoji: "🐈", name: "Bế Bông lên", hint: "Kéo Bông đi chỗ khác" },
    { id: "zoom", group: "Bé Bông", emoji: "💨", name: "Bông chạy loạn buổi tối", hint: "Ghé phòng buổi tối" },
    { id: "box", group: "Bé Bông", emoji: "📦", name: "Bông trốn trong hộp", hint: "Buổi tối, chạm vào chiếc hộp các-tông" },
    { id: "star", group: "Ngoài cửa sổ", emoji: "🌠", name: "Ước sao băng", hint: "Ngắm trời đêm thật kỹ" },
    { id: "rainbow", group: "Ngoài cửa sổ", emoji: "🌈", name: "Cầu vồng sau mưa", hint: "Đợi một cơn mưa tạnh" },
    { id: "sparrow", group: "Ngoài cửa sổ", emoji: "🐦", name: "Chim sẻ ghé thăm", hint: "Thỉnh thoảng nhìn bậu cửa sổ" },
    { id: "butterfly", group: "Ngoài cửa sổ", emoji: "🦋", name: "Bướm đậu chậu cây", hint: "Có một vị khách nhỏ hay ghé chậu cây" },
    { id: "escort", group: "Ngọc sợ ma", emoji: "🔦", name: "Anh canh cửa cho em", hint: "Buổi tối, ghé phòng và đợi một lát" },
    { id: "hum", group: "Ngọc sợ ma", emoji: "🎶", name: "Hát cho em đỡ sợ", hint: "Chạm vào anh Khánh lúc anh đang đứng canh cửa" },
    { id: "nightTrip", group: "Ngọc sợ ma", emoji: "🌙", name: "Nửa đêm có anh dậy cùng", hint: "Quá nửa đêm, để hai đứa ngủ yên một lúc trong phòng" },
    { id: "bedCheck", group: "Ngọc sợ ma", emoji: "🛏️", name: "Soi gầm giường", hint: "Ghé phòng lúc 10 giờ tối, khi hai đứa đi ngủ" },
    { id: "fright", group: "Ngọc sợ ma", emoji: "👻", name: "Con ma túi ni lông", hint: "Buổi tối, gõ khẽ vào cửa sổ ba lần liền" },
    { id: "pop", group: "Bí mật", emoji: "🫧", name: "Mưa tim tí hon", hint: "Làm vỡ ba bong bóng trong cùng một lần thổi" },
    { id: "airmail", group: "Bí mật", emoji: "💌", name: "Thư bay Hà Nội – Hải Phòng", hint: "Chạm vào máy bay giấy khi nó còn ở trên không" },
    { id: "pollen", group: "Bí mật", emoji: "🦋", name: "Bướm tìm hoa", hint: "Chạm vào bông hoa khi anh vừa cài lên tóc em" },
    { id: "duet", group: "Bí mật", emoji: "🎤", name: "Song ca lệch tông", hint: "Thử bấm máy nghe nhạc khi đang chung tai nghe" },
    { id: "peek", group: "Bí mật", emoji: "🐾", name: "Lộ cái đuôi rồi!", hint: "Sau ván trốn tìm, chạm vào chiếc túi đang ngọ nguậy" },
    { id: "milestone", group: "Bí mật", emoji: "📸", name: "Ảnh tròn trăm ngày", hint: "Ngày tròn 100, 200, 300… ngày bên nhau, chạm vào chùm bóng bay" },
    { id: "monthCandle", group: "Bí mật", emoji: "🕯️", name: "Thổi nến tròn tháng", hint: "Ngày 11 hằng tháng, chạm vào dải ruy băng trên cửa sổ" },
    { id: "wish1111", group: "Bí mật", emoji: "✨", name: "Điều ước 11:11", hint: "Đúng 11:11 hoặc 22:22, chạm vào đồng hồ hay cửa sổ" },
    { id: "cuoi", group: "Bí mật", emoji: "🌕", name: "Chú Cuội trên cung trăng", hint: "Đêm trăng tròn, chạm khẽ vào mặt trăng ba lần" },
    { id: "bellyTrap", group: "Bí mật", emoji: "🐾", name: "Cái bẫy bụng mèo", hint: "Lúc Bông nằm ngửa phơi bụng, thử xoa bụng xem" },
    { id: "laser", group: "Bí mật", emoji: "🔴", name: "Chấm đỏ bí ẩn", hint: "Giữ yên ngón tay trên sàn nhà một lúc rồi kéo đi" },
    { id: "paw", group: "Bí mật", emoji: "🪟", name: "Dấu chân trên màn hình", hint: "Để yên không chạm gì chừng hai phút xem Bông làm gì" },
    { id: "party", group: "Bí mật", emoji: "🪩", name: "Tiệc nhảy bí mật", hint: "Chạm lần lượt bốn góc phòng: trên trái → trên phải → dưới phải → dưới trái" }
  ],
  // Ngọc sợ ma (2026-12-07, hidden; nothing pays). One line per scene, the one that says what is going on (the rest is
  // shown, not said; app.js wantsLine decides whether it is said this time): ask = the evening escort, she tugs his arm;
  // hum = he is tapped while he stands guard and sings so she knows he is there; wake = the night trip, she wakes him;
  // check = the bed check at 22:00, she won't get in until he has looked; reveal = the ghost at the window, his torch shows
  // a plastic bag; hideAsleep = the same while asleep, she hides under the blanket and he cuddles her.
  // Agent-written (section 22 of noi-dung-can-duyet.md).
  ghostLines: {
    ask: [
      "Anh ơi… đi ra ngoài với em tí được không? Tối om thế này em sợ ma lắm 🥺",
      "Anh đứng canh cửa cho em nhé, em đi tí thôi… đừng bỏ em đấy 🥺",
      "Anh cầm đèn đi cùng em ra ngoài với, em không dám đi một mình đâu…"
    ],
    hum: [
      "♪ La la la… anh vẫn đứng đây này… ♪",
      "♪ Tò te tí te… ♪ Anh hát dở thế này ma cũng chạy mất, em đừng cười.",
      "♪ Hừm hừm… ♪ Nghe thấy không? Anh vẫn đứng đây ná."
    ],
    wake: [
      "Anh ơi… anh ơi dậy đi… em buồn đi vệ sinh mà tối thế này em sợ ma lắm 🥺",
      "Anh ơi, dậy tí thôi… đưa em ra ngoài với, em không dám đi một mình đâu 🥺",
      "Anh… anh ngủ chưa? Em vừa mơ thấy ma, giờ lại buồn đi vệ sinh… đi với em nhé 🥺"
    ],
    check: [
      "Khoan, anh soi gầm giường hộ em cái đã, nhỡ có ma nấp dưới đấy thì sao 🥺",
      "Anh ơi, soi cả gầm giường với cửa sổ đi rồi em mới dám lên giường…",
      "Anh xem hộ em dưới gầm có gì không… em không dám nhìn đâu 🥺"
    ],
    reveal: [
      "Cái túi ni lông mắc trên cành phượng thôi mà em.",
      "Ma đâu mà ma, túi ni lông gió thổi bay đấy, nhìn này.",
      "Nè! Anh soi rồi nhé: túi đi chợ nhà ai bay lên thôi."
    ],
    hideAsleep: [
      "Ừm… lại đây anh ôm… không có gì đâu ý…",
      "Gió thôi mà… có anh đây rồi…",
      "Chui vào chăn rồi à… lại đây anh ôm cho hết sợ…"
    ]
  },
  // Hidden secrets (2026-12-07; nothing pays). Milestones (SpecialDays.milestone): every 100th day together and the 11th
  // of each month. banner = the greeting banner, greet = Khánh once per milestone ({n} = days / months), milestone = a
  // tap on the balloons while they are busy or asleep (monthTap: the ribbon on the 11th), selfie = the milestone photo starts, candle = Khánh brings a
  // cupcake on the 11th (she blows it out without a word). wish = 11:11 / 22:22 ({t}), they wish together; wishAsleep =
  // 22:22 with both asleep, Khánh mumbles. cuoi = three taps on the full moon (cuoiAsleep: Khánh is asleep). party = the
  // four-corner dance starts. One line per secret, not said every time (app.js wantsLine).
  // Agent-written (section 23 of noi-dung-can-duyet.md).
  secretLines: {
    dodge: ["Ơ kìa, chân ngắn mà chạy nhanh thế!", "Anh còn chưa kịp giơ tay cơ mà.", "Thôi anh đứng đây. Sao em cứ quay lại cười anh thế?"],
    push: ["Rồi rồi, anh lùi hai bước đây. Đủ chưa em?", "Tay bé tí mà đẩy anh đi rõ xa.", "Thôi, anh xin thua. Đừng cười anh nữa mà."],
    pop: [
      "Ơ, em làm mưa tim luôn rồi kìa!"
    ],
    airmail: [
      "Thư có mỗi một dòng thôi. Anh nhớ em."
    ],
    pollen: [
      "Có bạn cũng thích hoa của em này."
    ],
    duet: [
      "Anh hát sai nhịp thì em cứ hát tiếp ná."
    ],
    peek: [
      "Bông ơi, em giấu được đầu mà quên mất đuôi kìa."
    ],
    party: [
      "Ơ, ai bật nhạc thế? Thôi kệ, nhảy đi em!",
      "Tiệc bí mật của nhà mình đấy, Bông cũng nhảy kìa.",
      "Đèn đổi màu rồi! Nắm tay anh nhảy đi ná."
    ],
    banner: {
      days: "🎉 Hôm nay tròn {n} ngày bên nhau rồi đấy!",
      month: "🕯️ Hôm nay tròn {n} tháng bên nhau 💕"
    },
    greet: {
      days: [
        "Tròn {n} ngày rồi đấy em ơi! Cảm ơn em đã ở bên anh từng ấy ngày.",
        "{n} ngày rồi… nhanh thật đấy. Mình chụp một tấm ná? Chạm vào chùm bóng bay ý.",
        "Hôm nay là ngày thứ {n} của hai đứa. Anh thương em cực, hơn cả ngày đầu."
      ],
      month: [
        "Tròn {n} tháng rồi em ơi. Anh có cái bánh nhỏ, chạm vào dải ruy băng trên cửa sổ ná!",
        "Hôm nay mình tròn {n} tháng đấy, nhớ không? Anh nhớ nhé.",
        "{n} tháng rồi đấy. Cảm ơn em vì tháng nào cũng có em."
      ]
    },
    milestone: [
      "Tròn {n} ngày rồi đấy, nhanh ghê em nhỉ.",
      "Lát nữa mình chụp ảnh {n} ngày ná.",
      "{n} ngày… anh vẫn muốn thêm nhiều trăm ngày nữa cơ."
    ],
    monthTap: [
      "Tròn {n} tháng rồi đấy em.",
      "Mai anh mang bánh tròn {n} tháng cho em ná.",
      "{n} tháng rồi… tháng nào anh cũng nhớ đấy."
    ],
    selfie: [
      "Nè, nhìn vào đây! {n} ngày rồi, cười lên nào.",
      "Một, hai, ba… {n} ngày bên nhau!",
      "Chụp thêm tấm nữa ná, tấm này để lúc nhớ em."
    ],
    candle: [
      "Tròn {n} tháng rồi, ước một điều rồi thổi nến đi em.",
      "Bánh bé thôi mà là của hai đứa, ước đi em.",
      "Nhắm mắt lại ước đi, anh đứng đây đợi."
    ],
    wish: [
      "{t} rồi kìa em! Nhắm mắt lại, ước một điều đi.",
      "Giờ đẹp thế này thì phải ước chứ, mình cùng ước ná.",
      "{t}… nhanh lên em, ước đi kẻo hết phút đấy."
    ],
    wishAsleep: [
      "…ừm… {t} à… anh ước… em ngủ thật ngon…",
      "…ước rồi… mai anh kể ná… ngủ đi em…",
      "…{t}… điều anh ước… đang nằm ngay cạnh rồi ý…"
    ],
    cuoi: [
      "Trăng tròn kìa em, thấy chú Cuội ngồi gốc đa chưa?",
      "Chú Cuội lại ngồi gốc đa kìa… chắc chú cũng đang nhớ ai ý.",
      "Nhìn kỹ mà xem, có cả cây đa với chú Cuội đấy."
    ],
    cuoiAsleep: [
      "…trăng tròn à… chú Cuội… chào chú…",
      "…ừm… trăng sáng thế… chú Cuội trông cho rồi… ngủ đi em…",
      "…cây đa… chú Cuội… mai anh kể em nghe ná…"
    ]
  },
  // Daily routines in the room (room.js: Ngọc waters the plant in the morning, brings Khánh tea at his laptop in the
  // afternoon, lunch and dinner together on the rug; Bông's evening zoomies and cardboard box): lines only, they pay
  // nothing. lunch / dinner are Ngọc's, said when the tray comes out
  routineLines: {
    water: [
      "Uống nước đi nào cây ơi, mau lớn để hai đứa còn ngắm hoa nhé 🌱",
      "Sáng nào em cũng tưới đấy, không lớn nhanh là em dỗi cho xem 🌿",
      "Tưới cây xong rồi, hôm nay chắc chắn là một ngày đẹp trời 🌱"
    ],
    tea: [
      "Em pha trà cho anh à? Thương em cực.",
      "Có cốc trà em pha là anh cắm đồ án thêm được mấy tiếng ý.",
      "Đang mải làm mà có người mang trà tận nơi, sướng nhất anh rồi."
    ],
    lunch: [
      "Trưa rồi, ăn cơm thôi anh ơi! Hôm nay có trứng rán đấy 🍚",
      "Anh ăn nhiều vào nhé, chiều còn làm việc cho khỏe 🍚",
      "Ăn trưa với anh là ngon nhất, chẳng cần món gì cầu kỳ 🍚💕"
    ],
    dinner: [
      "Cơm tối xong rồi, anh rửa tay vào ăn đi, hôm nay có cá kho 🍲",
      "Bát canh nóng hổi đây, anh húp đi kẻo nguội 🍲",
      "Tối nào cũng được ăn cơm với anh, thích ghê 🍲💕"
    ],
    zoom: [
      "Bông lại lên cơn chạy kìa em, coi chừng vấp đấy.",
      "Ơ kìa Bông, chạy gì mà như ai đuổi thế.",
      "Tối nào Bông cũng chạy mấy vòng, chắc tập thể dục ý."
    ],
    box: [
      "Em nhìn kìa, Bông chui vào hộp, thò mỗi hai cái tai.",
      "Mua bao nhiêu đồ chơi không chơi, cứ mê cái hộp các-tông cơ.",
      "Bông trốn trong hộp, tưởng không ai thấy đấy."
    ]
  },
  reactLines: {
    hide: [
      "Ơ, Bông đâu rồi em? Cái túi kia tự đi được à?",
      "Anh đếm đến ba nhé. Bông trốn đi!",
      "Vừa chơi xong mà có đứa muốn chơi tiếp kìa."
    ],
    memory: [
      "Em giữ một lá, anh giữ một lá. Lần sau gặp mình ghép lại.",
      "Còn một cặp nữa này, em lật cùng anh nhé.",
      "Hai đứa chọn cùng một hình luôn."
    ],
    study: [
      "Học xong rồi à? Giỏi cực, đập tay cái nào!",
      "Hôm nay em chăm thế, ngầu đấy.",
      "Thêm mấy từ mới rồi nhé, đập tay phát ná."
    ],
    banhmi: [
      "Bán hàng vất rồi, anh mua bánh mì về mình ăn chung ná.",
      "Bà chủ quán giỏi ghê, thưởng em ổ bánh mì nóng giòn đây.",
      "Đứng bếp cả buổi chắc đói lắm, ăn với anh một ổ đi."
    ],
    answer: [
      "Anh đọc em viết rồi, cười suốt đây này.",
      "Đọc xong anh thấy thương em thêm một tí ý.",
      "Anh đọc đi đọc lại mấy lần rồi đấy."
    ]
  },
  // Gestures on Bông (2026-12-06): hold a finger on her (blink = she slow-blinks back), pick her up (pickup), drop her
  // (drop.<where>: bed / tree = cat tree / fish = under the goldfish bowl / floor). Nothing pays. Agent-written (section 20).
  // Bông touched in one place (head / chin / tail), or on her belly while she lies on her back (the belly trap).
  // Same pet reward as any tap on her; only the line changes.
  bongPartLines: {
    head: [
      "Rừ rừ… (Bông nhắm tịt mắt, cụp tai xuống cho em xoa đầu 😽)",
      "(Bông ấn đầu vào tay em, kêu grừ grừ như cái máy nhỏ)",
      "Meo~ (xoa đầu thích thế, Bông lim dim luôn)"
    ],
    chin: [
      "(Bông ngửa cổ lên cho em gãi cằm, mắt híp lại 😽)",
      "Rừ rừ… (Bông dụi cằm qua lại vào tay em, còn đòi thêm)",
      "(Gãi đúng chỗ rồi! Bông nghiêng đầu, rừ rừ to hẳn lên)"
    ],
    tail: [
      "Meo! (Ai cho động vào đuôi? Bông xù đuôi, quẫy quẫy rồi bỏ đi 😾)",
      "(Bông quay lại lườm em một cái, đuôi phất phất phật ý 😾)",
      "Hừ! (Đuôi là chỗ cấm nhé sen, Bông ngúng nguẩy đi chỗ khác)"
    ],
    belly: [
      "Meo!! (Sập bẫy rồi! Bông ôm chặt tay em, đạp đạp mấy cái rồi chạy biến 🙀)",
      "(Phơi bụng là tin em thôi, chứ không phải cho xoa đâu nhé! Bông cào khẽ một cái rồi chuồn mất 😼)",
      "(Bông ôm tay em cắn yêu một cái, đạp đạp hai chân sau rồi vọt đi mất 😹)"
    ]
  },
  bongGestureLines: {
    blink: [
      "(Bông nheo mắt thật chậm nhìn lại em — mèo đang nói \"thương em\" đấy 😽)",
      "(Bông chớp mắt chầm chậm, nhìn em hiền khô 😽)",
      "(Bông lim dim mắt đáp lại em, rừ rừ khe khẽ 💕)"
    ],
    paw: [
      "(Bông áp hai chân lên màn hình, nhìn em chằm chằm: \"Sen ơi, chơi với Bông đi!\" 🐾)",
      "Meo meo! (Bông vỗ vỗ vào màn hình, để lại mấy dấu chân mờ mờ 🐾)",
      "(Lâu không thấy em chạm vào, Bông chạy ra tận mép màn hình gõ gõ gọi em 😽)"
    ],
    laser: [
      "(Bông hạ thấp người, lắc lắc mông… VỒ! Chấm đỏ ơi đứng lại! 🔴)",
      "Meo meo! (Bông rình chấm đỏ, mắt tròn xoe, mông ngoáy ngoáy rồi nhảy phốc 😼)",
      "(Bông đè chặt hai chân lên chấm đỏ, bắt được rồi… ủa đâu mất rồi? 🙀)"
    ],
    drop: {
      bed: [
        "(Bông ngáp một cái rồi cuộn tròn ngủ luôn trên giường 😴)",
        "(Bông giẫm giẫm cái chăn mấy cái rồi nằm khoanh tròn)",
        "Rừ rừ… (giường êm quá, Bông lim dim ngủ luôn)"
      ],
      tree: [
        "(Bông nằm chễm chệ trên đỉnh trụ cào, mắt lim dim 😼)",
        "(Bông cuộn tròn trên đỉnh trụ cào như bà hoàng)"
      ],
      fish: [
        "(Bông dán mắt vào bể cá, đuôi ngoe nguẩy 🐟)",
        "Meo! (Bông nhìn chằm chằm con cá vàng, chân ngứa ngáy lắm rồi)"
      ],
      floor: [
        "Meo! (Bông tiếp đất nhẹ tênh rồi liếm lông như chưa có gì xảy ra 😼)",
        "(Bông đáp xuống bằng bốn chân, vẫy đuôi một cái rồi đi chỗ khác)",
        "(Bông rũ lông một cái, ra vẻ \"ta tự nhảy xuống đấy nhé\" 😼)"
      ]
    }
  },
  // "Not now" moods (2026-12-05). Nothing pays. Agent-written copy (section 20 of noi-dung-can-duyet.md).
  // hugged = the 4th "Ôm anh" or more less than 20 s apart (Khánh, then he fans himself); reading = Ngọc tapped while she
  // reads (again = tapped once more before the page is done); doneReading = she closes the book and turns to him.
  notNowLines: {
    hugged: [
      "Thôi thôi, ngộp anh rồi, cho anh thở tí đã.",
      "Ôm chặt thế này anh hết thở mất, nghỉ tí rồi ôm tiếp ná.",
      "Phù… nóng quá, để anh quạt tí đã nhé.",
      "Em định ôm anh cả ngày à? Ngộp mà vẫn thích ý."
    ],
    reading: [
      "Đợi em đọc nốt trang này đã 📖",
      "Suỵt, sắp đến đoạn hay rồi, anh đợi em tí nhé!",
      "Một tí thôi, em đọc hết trang là xong ngay!"
    ],
    readingAgain: [
      "Anh này! Một tí nữa thôi mà 😤",
      "Kiên nhẫn tí nào, còn mấy dòng nữa thôi!",
      "Anh cứ chọc em thế thì em đọc mãi không xong đâu 😤"
    ],
    doneReading: [
      "Xong rồi nè! Anh gọi em có việc gì thế? 😊",
      "Đọc xong rồi đây, giờ em là của anh 😊",
      "Hết trang rồi, anh muốn gì nào? 😊"
    ]
  },
  // Room activities (2026-12-03). None of them pays anything. Agent-written copy (northern style): the owner should
  // proofread it (section 19 of noi-dung-can-duyet.md).
  // shy = Ngọc tapped three times quickly; mirror = someone shows off (new) clothes in the mirror; clock = tap the wall
  // clock ({t} = the real time); thunder = a thunderclap; together = said when an activity starts.
  shyLines: [
    "Ơ… anh cứ nhìn mãi thế, em ngại đấy…",
    "Thôi mà, khen mãi em đỏ hết mặt rồi này.",
    "Trêu em vừa thôi, em xấu hổ lắm đấy…",
    "Anh nhìn gì mà nhìn, em che mặt lại bây giờ."
  ],
  mirrorLines: {
    ngoc: [
      "Em mặc thế này xinh cực, anh nhìn mãi không chán.",
      "Ai mà xinh thế kia nhỉ, à, Cục ba rọi của anh.",
      "Đẹp lắm, xoay thêm vòng nữa cho anh ngắm đi.",
      "Trong mắt anh em xinh cực kì đấy, khỏi hỏi gương."
    ],
    khanh: [
      "Anh mặc cái này trông được không em?",
      "Áo mới đấy, em thấy anh có bảnh không? Đừng cười nhé.",
      "Chỉnh cổ áo tí… thế này ra dáng chồng hờ của em chưa?"
    ],
    bong: [
      "(Bông ngắm mình trong gương, vểnh râu ra vẻ điệu lắm 😼)",
      "Meo! (Bông xoay một vòng khoe đồ mới rồi ngồi chờ khen)",
      "(Bông chạm chân vào gương, chắc tưởng có con mèo khác xinh thế 🐱)"
    ]
  },
  clockLines: {
    morning: [
      "{t} rồi đấy em, ăn sáng chưa? Ăn gì nóng nóng ná.",
      "Mới {t} thôi, hôm nay mình cùng cố nhé."
    ],
    noon: [
      "{t} rồi, đến giờ cơm đấy, đừng bỏ bữa nhé em.",
      "{t} rồi, ăn xong chợp mắt một tí ná."
    ],
    afternoon: [
      "{t} rồi em ơi, uống nước đi, đừng ngồi lì một chỗ.",
      "{t} rồi, chiều nay em thấy thế nào ý?"
    ],
    evening: [
      "{t} rồi, ăn tối chưa em? Hôm nay vất vả rồi.",
      "{t} rồi đấy, tối nay ngủ sớm ná."
    ],
    late: [
      "{t} rồi mà em còn thức à? Đi ngủ thôi.",
      "{t} rồi đấy, nhắm mắt vào ngủ đi em…"
    ],
    asleep: [
      "Zzz… mấy giờ rồi ý… {t} à… ngủ tiếp đi em… zzz",
      "Ưm… {t} thôi mà… còn sớm, ngủ thêm đi em… zzz"
    ]
  },
  thunderLines: {
    awake: [
      "Sấm to thế, lại đây anh ôm, không sợ nhé.",
      "Ầm một cái giật cả mình! Có anh đây rồi cơ mà.",
      "Mưa gió thế này ở trong nhà với anh cho ấm ná."
    ],
    asleep: [
      "Suỵt… sấm thôi mà, anh ôm đây, ngủ tiếp đi em…",
      "Không sao đâu, anh đây… nhắm mắt vào ná…"
    ]
  },
  togetherLines: {
    stroll: [
      "Đi dạo với anh một vòng đi, tay anh đây.",
      "Nắm tay đi một vòng cho đỡ mỏi chân ná.",
      "Tay em lạnh thế, để anh nắm cho ấm."
    ],
    tea: [
      "Đến giờ trà chiều rồi, anh pha cho em một chén ná.",
      "Trà nóng đây, uống với anh cho ấm bụng.",
      "Ngồi xuống đây anh rót trà cho."
    ],
    beanbag: [
      "Ngồi xuống đây với anh một lúc, dựa vai anh này.",
      "Nghỉ tí đi em, ngồi sát vào anh cho ấm.",
      "Cái ghế lười này vừa đủ hai đứa mình thôi, vừa vặn ghê."
    ],
    photo: [
      "Đứng yên đấy, anh chụp em một kiểu ná.",
      "Cười lên nào, một hai ba… tách!",
      "Tạo dáng đi em, ảnh này anh treo lên dây luôn."
    ]
  },
  bongDialogues: [
    "Meooo~ (Bông chạy lại gần, cọ cọ đầu vào chân em 🐱)",
    "Rừ rừ... rừ rừ... (Bông nằm ngửa phơi bụng đòi gãi cằm)",
    "Meo! (Bông nhảy tót lên đùi ngồi nhìn em chằm chằm)",
    "Gừ... *ngáp một cái thật to rồi lại cuộn tròn ngủ tiếp*",
    "Meo meo~ (Bông đưa chân trước khều khều vạt áo em đòi chơi)",
    "Meo! (Bông nhìn về phía khay thức ăn rồi liếc sang em ra hiệu 🐟)"
  ],

  foods: [
    {
      id: "banh_mi_cay",
      name: "Bánh mì cay HP",
      emoji: "🥖",
      cost: 2,
      xp: 5,
      reaction: "Cay giòn đúng kiểu Hải Phòng luôn, ngon cực em ạ."
    },
    {
      id: "tra_cuc",
      name: "Trà cúc mật ong",
      emoji: "🍵",
      cost: 2,
      xp: 5,
      reaction: "Ấm bụng ghê. Hôm nào anh xuống mình đi ngồi quán thật ná."
    },
    {
      id: "cing_house",
      name: "Matcha ô long dừa dầm",
      emoji: "🧋",
      cost: 3,
      xp: 7,
      reaction: "Đúng vị Cing House Thủy Nguyên rồi, món tủ của em có khác ý."
    },
    {
      id: "banh_da_cua",
      name: "Bánh đa cua Lạch Tray",
      emoji: "🍜",
      cost: 3,
      xp: 7,
      reaction: "Bát bánh đa cua đầy đặn ghê, ăn no lấy sức đi làm ná."
    },
    {
      id: "cuon_thuy_nguyen",
      name: "Cuốn Thủy Nguyên",
      emoji: "🥬",
      cost: 3,
      xp: 7,
      reaction: "Cuốn Thủy Nguyên ngon thật đấy, hôm nào dẫn anh đi ăn ná."
    },
    {
      id: "canh_cu",
      name: "Canh củ Hải Phòng",
      emoji: "🥣",
      cost: 2,
      xp: 5,
      reaction: "Bát canh củ mát ghê, đúng kiểu cơm nhà, cảm ơn em."
    },
    {
      id: "oc_hai_phong",
      name: "Ốc xào me / luộc",
      emoji: "🐚",
      cost: 3,
      xp: 7,
      reaction: "Nhìn thèm ghê, anh xuống Hải Phòng là mình đi ăn ốc ná."
    },
    {
      id: "banh_mi_kep",
      name: "Bánh mì kẹp đầy đặn",
      emoji: "🥪",
      cost: 2,
      xp: 5,
      reaction: "Ăn sáng cho đủ vào đấy, đừng bỏ bữa nhé em."
    },
    {
      id: "dua_dam",
      name: "Dừa dầm béo ngậy",
      emoji: "🥥",
      cost: 3,
      xp: 7,
      reaction: "Dừa dầm mát lịm luôn, ngon cực."
    },
    {
      id: "keo_bim_bim",
      name: "Bim bim & Kẹo ngọt",
      emoji: "🍬",
      cost: 2,
      xp: 5,
      reaction: "Kẹo của Sún đây, ăn ít thôi không sâu răng ná."
    }
  ],

  // Shared plant in the room corner: grows with the number of different days Ngọc opens the app (missing days never
  // shrink it). Blooms fully on the 11/02 anniversary. `days` = visits needed for the stage.
  plantStages: [
    { days: 0, name: "hạt mầm" },
    { days: 3, name: "mầm non" },
    { days: 7, name: "cây con" },
    { days: 14, name: "cây xanh" },
    { days: 30, name: "nụ hoa" },
    { days: 60, name: "cây nở hoa" }
  ],

  // Wardrobe (🏡 Nhà mình, tab "Tủ quần áo"): who = ngoc | khanh | bong. Looks live in sprites.js OUTFITS (same ids).
  outfits: [
    { id: "n_sweater", who: "ngoc", name: "Áo len hồng", emoji: "🧶", price: 300, desc: "Áo len hồng tay dài, mùa đông Hải Phòng mặc cho ấm." },
    { id: "n_hoodie", who: "ngoc", name: "Hoodie tím", emoji: "💜", price: 350, desc: "Hoodie tím rộng có túi trước bụng, mặc ở nhà lười lười." },
    { id: "n_sundress", who: "ngoc", name: "Váy hè vàng", emoji: "🌻", price: 450, desc: "Váy vàng tươi cho mùa hè, đi biển Đồ Sơn là hợp nhất." },
    { id: "n_aodai", who: "ngoc", name: "Áo dài đỏ", emoji: "🧧", price: 800, desc: "Áo dài đỏ viền vàng với quần trắng, mặc đi chơi Tết." },
    { id: "k_sweater", who: "khanh", name: "Áo len xanh navy", emoji: "🧥", price: 300, desc: "Áo len xanh navy tay dài cho anh, trời lạnh Hà Nội." },
    { id: "k_hoodie", who: "khanh", name: "Hoodie xám", emoji: "🩶", price: 350, desc: "Hoodie xám tay dài, mặc đôi với hoodie tím của em được đó." },
    { id: "k_shirt", who: "khanh", name: "Sơ mi trắng", emoji: "👔", price: 350, desc: "Sơ mi trắng với quần xanh đậm, mặc đi hẹn hò." },
    { id: "k_aodai", who: "khanh", name: "Áo dài xanh", emoji: "🎋", price: 800, desc: "Áo dài nam xanh viền vàng, đứng cạnh áo dài đỏ của em." },
    { id: "b_bow", who: "bong", name: "Nơ hồng cho Bông", emoji: "🎀", price: 200, desc: "Chiếc nơ hồng nhỏ cài bên tai Bông." },
    { id: "b_scarf", who: "bong", name: "Khăn len đỏ", emoji: "🧣", price: 250, desc: "Khăn len đỏ sọc trắng quàng cổ cho Bông đỡ lạnh." },
    { id: "b_frog", who: "bong", name: "Mũ ếch xanh", emoji: "🐸", price: 500, desc: "Mũ ếch xanh có hai mắt lồi, Bông đội vào là thành ếch." },
    { id: "n_coat", who: "ngoc", name: "Áo măng tô be", emoji: "🧥", price: 500, desc: "Áo khoác măng tô màu be, mặc đi dạo phố mùa đông." },
    { id: "n_blue", who: "ngoc", name: "Váy xanh baby", emoji: "👗", price: 450, desc: "Váy liền xanh nhạt, mặc đi cà phê cuối tuần cùng anh." },
    { id: "k_jacket", who: "khanh", name: "Áo khoác da nâu", emoji: "🧥", price: 600, desc: "Áo khoác da nâu, chạy xe Hà Nội – Hải Phòng không sợ gió lạnh." },
    { id: "k_polo_red", who: "khanh", name: "Áo polo đỏ đô", emoji: "👕", price: 300, desc: "Áo polo đỏ đô, mặc đi chúc Tết cho may mắn." },
    { id: "b_bell", who: "bong", name: "Vòng cổ chuông", emoji: "🔔", price: 220, desc: "Vòng cổ đỏ có chuông vàng, Bông đi đâu cũng leng keng." },
    { id: "b_crown", who: "bong", name: "Vương miện nhỏ", emoji: "👑", price: 400, desc: "Vương miện vàng tí hon, Bông thành công chúa của nhà." }
  ],

  decorItems: [
    {
      id: "teddy",
      name: "Gấu bông Teddy",
      emoji: "🧸",
      price: 20,
      desc: "Chú gấu Teddy mềm mại đặt trên giường cho căn phòng đỡ trống trải."
    },
    {
      id: "rug",
      name: "Thảm tròn pastel",
      emoji: "🩷",
      price: 40,
      desc: "Tấm thảm êm ái giữa phòng cho anh Khánh ngồi chơi vuốt ve bé Bông."
    },
    {
      id: "bong_bed",
      name: "Ổ nệm êm cho bé Bông",
      emoji: "🛏️",
      price: 80,
      desc: "Chiếc nệm hồng ấm áp để mèo Bông cuộn tròn ngủ nướng cả ngày."
    },
    {
      id: "plant",
      name: "Chậu hoa bên cửa sổ",
      emoji: "🪴",
      price: 120,
      desc: "Thêm chút xanh mát ngay bậu cửa sổ ngắm những nhành hoa phượng nở đỏ."
    },
    {
      id: "cat_tree",
      name: "Tháp leo cào móng cho Bông",
      emoji: "🐾",
      price: 180,
      desc: "Tháp cây 3 tầng cho bé Bông tha hồ cào móng và trèo lên ngắm chim chóc."
    },
    {
      id: "photo",
      name: "Khung ảnh 11/02/2026",
      emoji: "🖼️",
      price: 240,
      desc: "Treo lên tường kỷ niệm ngày đầu tụi mình quen nhau trên Facebook Dating."
    },
    {
      id: "tea_table",
      name: "Bàn trà cúc ấm áp",
      emoji: "🫖",
      price: 320,
      desc: "Góc nhỏ pha trà cúc, nhâm nhi bánh mì cay ngồi tâm sự chuyện đời."
    },
    {
      id: "lamp",
      name: "Đèn ngủ ánh trăng",
      emoji: "🌙",
      price: 400,
      desc: "Tỏa ánh sáng vàng dịu vào buổi tối cho căn phòng thêm ấm cúng."
    },
    {
      id: "mck_vinyl",
      name: "Máy đĩa than Album 99% - MCK",
      emoji: "🎵",
      price: 480,
      desc: "Chiếc máy đĩa than phát giai điệu 'Chìm Sâu' và trọn vẹn Album 99% của MCK cực chill."
    },
    {
      id: "fairy_lights",
      name: "Dây đèn lấp lánh",
      emoji: "✨",
      price: 560,
      desc: "Giăng ngang tường lung linh như bầu trời sao lấp lánh giữa đêm."
    },
    {
      id: "succulent",
      name: "Chậu sen đá đôi tình yêu",
      emoji: "🌱",
      price: 640,
      desc: "Hai cây sen đá nhỏ xinh mọng nước, tượng trưng cho tình cảm bền bỉ lâu dài."
    },
    {
      id: "bookshelf",
      name: "Giá sách gỗ xinh xắn",
      emoji: "📚",
      price: 750,
      desc: "Tủ sách gỗ chứa những cuốn tiểu thuyết và truyện tranh hai đứa mình yêu thích."
    },
    {
      id: "mirror",
      name: "Gương đứng vòm pastel",
      emoji: "🪞",
      price: 880,
      desc: "Gương toàn thân viền uốn lượn để bé Sún tha hồ soi outfit xinh mỗi ngày."
    },
    {
      id: "couple_mugs",
      name: "Cặp cốc Hà Nội - Hải Phòng",
      emoji: "☕",
      price: 1000,
      desc: "Cặp cốc đôi in hình Tháp Rùa và Cầu Hoàng Văn Thụ gắn kết hai trái tim."
    },
    {
      id: "wall_clock",
      name: "Đồng hồ treo tường",
      emoji: "🕰️",
      price: 1100,
      desc: "Đồng hồ gỗ tròn chạy đúng giờ thật, kim giờ màu hồng."
    },
    {
      id: "fish_bowl",
      name: "Bể cá vàng",
      emoji: "🐠",
      price: 1250,
      desc: "Bể cá tròn trên bậu cửa sổ, chú cá vàng bơi qua bơi lại."
    },
    {
      id: "bean_bag",
      name: "Ghế lười hồng",
      emoji: "🛋️",
      price: 1400,
      desc: "Ghế lười hồng êm ái ở góc phòng, ngồi cả buổi không muốn dậy."
    }
  ],

  moodJars: {
    miss: {
      tag: "💕 Khi em nhớ anh",
      notes: [
        "Anh ở Hà Nội vẫn nhớ em đây. Nhớ anh thì cứ nhắn anh ná.",
        "Đang ngồi làm mà tự dưng nghĩ đến em, không biết giờ này bên Hải Phòng thế nào rồi.",
        "Lúc nào rảnh cứ mở góc này ra, anh vẫn ở đây mà.",
        "Quen có em nhắn mỗi ngày rồi, hôm nào không thấy là thiếu thiếu cực.",
        "Anh biết em hay ngại, nhưng nhớ anh thì cứ nói, anh nghe vui lắm đấy.",
        "Đợi anh làm xong đồ việc đã, việc đầu tiên anh muốn làm là đi gặp em.",
        "Em cứ nhắn đi, bận mấy anh cũng tranh thủ trả lời em.",
        "Nhớ anh thì mở ảnh hai đứa ra xem, anh cũng hay làm thế ý.",
        "Hà Nội với Hải Phòng có hơn trăm cây thôi, anh đi một mạch là tới.",
        "Tối nay gọi video ná, anh muốn nhìn mặt em một tí.",
        "Cứ đếm từng ngày một thôi em, qua một ngày là gần anh thêm một chút."
      ]
    },
    tired: {
      tag: "☁️ Khi em thấy mệt",
      notes: [
        "Ở ngoài em gồng đủ rồi, về với anh thì không cần nữa đâu, mệt cứ bảo mệt.",
        "Hôm nay nhiều việc lắm hả em? Uống ngụm nước rồi nghỉ tí đi.",
        "Em lúc nào cũng nhắc anh giữ sức, giờ em cũng phải tự chăm mình đấy.",
        "Mệt thì nhắn anh, đừng im im chịu một mình, anh ngồi nghe đây.",
        "Cứ tưởng tượng Bông đang nằm trên đùi kêu rừ rừ cho đỡ căng ná.",
        "Hôm nay em làm được nhiều rồi đấy, gác lại nghỉ đi em.",
        "Tối nay ngủ sớm nhé, việc chưa xong để mai cũng được mà.",
        "Ăn gì nóng nóng cho ấm bụng rồi nằm nghỉ, cần gì cứ bảo anh.",
        "Đắp chăn, bật bài gì nhẹ nhẹ rồi nhắm mắt một lúc đi em.",
        "Mệt quá thì lười một hôm, không ai trách em được đâu."
      ]
    },
    sad: {
      tag: "🌧️ Khi em thấy buồn",
      notes: [
        "Có chuyện buồn cứ nói với anh nhé, đừng giữ một mình.",
        "Anh biết em hay để ý người khác rồi tự nghĩ nhiều. Nhưng với anh, chuyện của em mới quan trọng.",
        "Anh không khéo nói, nhưng lúc nào anh cũng đứng về phía em.",
        "Chưa muốn kể cũng không sao, lúc nào muốn thì anh vẫn ở đây.",
        "Em hiền thế rồi, đừng tự làm mình buồn vì mấy chuyện không đáng ná.",
        "Thôi nào, vào đây vuốt Bông một tí cho khuây khỏa đi em.",
        "Buồn thì khóc một tí cũng được, xong rồi nhắn anh, anh ở đây.",
        "Chuyện gì rồi cũng qua, hai đứa mình gỡ từng tí một.",
        "Em không cần lúc nào cũng mạnh mẽ đâu, tựa vào anh đây này.",
        "Hít sâu một cái, uống cốc nước ấm, rồi kể anh nghe từ đầu ná."
      ]
    },
    playful: {
      tag: "😜 Góc Nhí Nhố của 2 đứa",
      notes: [
        "Nè! Ăn cơm chưa? Không được trả lời nhây đâu đấy.",
        "'Tôi bay mà' ít thôi nhé, anh lo thật đấy.",
        "Hôm nay có dỗi vu vơ gì không đấy? Yên tâm, anh có mỗi em thôi.",
        "Bông vừa báo là hôm nay em chưa ăn kẹo. Nạp đường đi ná.",
        "Thèm trà cúc, bánh mì cay hay ốc thì cứ ghi ra, gặp nhau anh đưa đi ăn bù.",
        "Đang tủm tỉm đọc mấy dòng này đúng không? Bắt quả tang nhé.",
        "Báo cáo: hôm nay anh nhớ em cực. Còn em thì sao ý?",
        "Ai đó dạo này hay thức khuya xem phim đúng không? Bắt quả tang lần hai.",
        "Bông nhờ anh nhắn: 'Chị ơi, pate của em đâu?'",
        "Hôm nay chưa cười cái nào là phạt ôm anh mười cái đấy."
      ]
    }
  },

  secretLetters: [
    {
      id: "letter_1",
      title: "Thư 1: Ngày 11/02 & ấn tượng đầu tiên",
      unlockLevel: 1,
      unlockDesc: "Mở sẵn từ ngày đầu như lời chào mừng",
      body: `Gửi Cục ba rọi của anh,

Hồi mới biết em hôm 11/02 trên Facebook Dating, anh thấy em hiền, ít nói, hình như hay ngại nữa. Càng nói chuyện anh càng thấy đằng sau cái vẻ rụt rè ý là một cô gái rất chân thành, thật thà, biết để ý đến cảm xúc người khác.

Anh vẫn nhớ những hôm em chủ động nhắn hỏi công việc của anh, rồi lúc nào cũng dặn ăn đúng giờ, giữ sức. Mấy điều nhỏ xíu thế thôi mà anh nhớ mãi đấy.

Cảm ơn em vì đến giờ vẫn kiên nhẫn ngồi nói chuyện với một đứa lúc khô khan, chẳng nói được mấy câu hay ho như anh.`,
      sign: "Người chồng hờ của em,\nLâm Thanh Cao <3"
    },
    {
      id: "letter_2",
      title: "Thư 2: 'Trẻ hiểu chuyện' & hũ kẹo riêng cho em",
      unlockLevel: 4,
      reqHugs: 5,
      unlockDesc: "Đạt Cấp 4 thân mật & ôm anh ít nhất 5 lần",
      body: `Cục ba rọi ơi,

Có lần em đùa bảo em là "trẻ không có kẹo", vì đứa nào hiểu chuyện thì hay chịu thiệt. Anh nghe mà vừa buồn cười vừa thương em cực.

Anh biết em sống tình cảm, lúc nào cũng sợ làm phiền người khác, buồn hay mệt cũng tự ôm lấy một mình. Nhưng nhớ này: ở cạnh anh, em không phải gồng lên làm người lớn hiểu chuyện đâu.

Thích gì cứ nói, mệt cứ than, muốn nhõng nhẽo hay bắt nạt anh một tí cũng được. Kẹo ngoài đời khó kiếm, chứ trong góc nhỏ này, với trong lòng anh, lúc nào cũng để dành cho em ná.`,
      sign: "Người chồng hờ của em,\nLâm Thanh Cao <3"
    },
    {
      id: "letter_3",
      title: "Thư 3: 100 cây số Hà Nội ↔ Hải Phòng",
      unlockLevel: 8,
      reqDecor: 3,
      unlockDesc: "Đạt Cấp 8 thân mật & sắm ít nhất 3 món đồ phòng",
      body: `Gửi Ngọc của anh,

Anh ở Hà Nội, em ở Hải Phòng. Hơn trăm cây số không hẳn là xa, mà những hôm hai đứa đều bận thì cũng chỉ biết nhìn màn hình, nhắn vài câu hỏi thăm.

Nhiều hôm tan làm, đi giữa phố đông, anh cứ nghĩ không biết bên ý em tan ca chưa, đi đường có ổn không, hay lại đang lượn đâu đó.

Lần nào xuống được Hải Phòng, được em dẫn đi ăn bánh đa cua Lạch Tray, cuốn Thủy Nguyên, ngồi uống cốc trà cúc nóng, là anh hết mệt luôn. Xa thì có xa, nhưng hai đứa cứ hướng về nhau là được, em nhỉ.`,
      sign: "Người chồng hờ của em,\nLâm Thanh Cao <3"
    },
    {
      id: "letter_4",
      title: "Thư 4: Những câu trêu & tính hay nghĩ ngợi",
      unlockLevel: 12,
      reqJars: 8,
      unlockDesc: "Đạt Cấp 12 thân mật & mở Lọ lời nhắn ít nhất 8 lần",
      body: `Cục ba rọi ơi,

Anh thích nhất những lúc em thoải mái trêu anh. Hỏi ăn cơm chưa thì trả lời nhây, dặn đi đường thì bảo "tôi bay mà", làm anh ở xa cứ phải dặn mãi.

Nhưng anh cũng biết, ngoài mặt em cười thế thôi chứ trong đầu hay nghĩ ngợi lắm. Có khi một chuyện bé tí cũng để em buồn một mình.

Anh không khéo ăn khéo nói, tính lại thẳng, ghét giả dối. Nhưng anh đã chọn ở cạnh em thì vui buồn gì của em anh cũng muốn nghe. Có gì cứ trút hết sang anh, anh đứng về phía em mà.`,
      sign: "Người chồng hờ của em,\nLâm Thanh Cao <3"
    },
    {
      id: "letter_5",
      title: "Thư 5: Góc nhỏ bình yên & cảm ơn em",
      unlockLevel: 18,
      reqDecor: 8,
      unlockDesc: "Đạt Cấp 18 thân mật & sắm ít nhất 8 món đồ phòng",
      body: `Gửi Cục ba rọi của anh,

Em mở được lá thư này chắc là đã gắn bó với góc nhỏ này lâu rồi đấy, phòng của hai đứa cũng ấm hẳn lên, có Bông, có giường, có bàn trà cúc với mấy món nhỏ xinh.

Anh tự làm cái app này, ngồi vẽ từng tí: áo polo đen, góc phòng, cành phượng ngoài cửa sổ Hải Phòng. Anh chỉ mong đi làm về mệt, hay lúc không có anh ở cạnh, em mở ra thì thấy lòng nhẹ đi một chút.

Cảm ơn em đã đến, để anh có người mà nhớ mỗi ngày. Anh không muốn hứa nhiều, chỉ mong em cứ nhìn anh của bây giờ, từng ngày một. Sún của anh bình an, cười nhiều ná.`,
      sign: "Người chồng hờ của em,\nLâm Thanh Cao <3"
    },
    {
      id: "letter_6",
      title: "Em có đang ổn đấy chứ?",
      sent: "28/11/2026",
      unlockLevel: 1,
      unlockDesc: "Mở sẵn để gửi lời hỏi thăm tới em",
      body: `Em thân mến,

Dạo này em có đang ổn đấy chứ? Công việc và mọi chuyện xung quanh có làm em mệt lắm không, nhớ ăn uống với nghỉ ngơi đầy đủ nha.

Anh ở đây vẫn hay nghĩ tới em, không biết bây giờ em còn nhớ anh không? Thấy nhớ thì nhắn lại anh ná, anh vẫn chờ em đấy.`,
      sign: "Lâm Thanh Cao"
    },
    {
      id: "letter_7",
      title: "Gửi em, người anh luôn nghĩ về",
      sent: "24/12/2026",
      unlockLevel: 1,
      unlockDesc: "Mở sẵn để gửi tới em những ngày này",
      body: `Gửi em Ngọc, người anh luôn nghĩ về,

Anh viết những dòng này trong những ngày khó khăn nhất của anh. Anh nhớ em nhiều, cũng thương cho hai đứa mình lắm.

Ngoài trời tối đến là lạnh lắm, em nhớ mặc ấm, giữ sức khỏe, ăn uống đầy đủ ná. Đi ngủ nhớ rửa chân kĩ rồi đeo tất ấm vào, đừng để lạnh chân đấy.

Lúc nào em nhạy cảm, thấy buồn hay thấy nhớ thì cứ gọi cho anh. Anh lúc nào cũng muốn nhận được cuộc gọi của em, sáng sớm hay đêm muộn đều được hết.

Đợi anh sắp xếp cuộc đời cho ổn thỏa, gọn gàng hơn một chút. Lúc đó anh sẽ lục tung cả thế giới để tìm em.

Anh yêu em nhiều hơn anh nói.`,
      sign: "Thân ái, hẹn gặp lại yêu dấu của anh,\nLâm Thanh Cao <3"
    }
  ],

  achievements: [
    {
      id: "first_hug",
      name: "Cái ôm đầu tiên",
      desc: "Ôm anh Khánh 1 lần trong phòng",
      reward: 15,
      emoji: "🤗"
    },
    {
      id: "pet_bong_5",
      name: "Con sen chính hiệu",
      desc: "Vuốt ve bé mèo Bông 5 lần",
      reward: 20,
      emoji: "🐱"
    },
    {
      id: "foodie_5",
      name: "Thổ địa Hải Phòng",
      desc: "Cho ăn ít nhất 5 món khác nhau",
      reward: 35,
      emoji: "🍜"
    },
    {
      id: "mg_score_200",
      name: "Cao thủ Hứng Kẹo",
      desc: "Đạt từ 200 điểm trở lên trong mini-game",
      reward: 35,
      emoji: "🎮"
    },
    {
      id: "jar_reader",
      name: "Đọc hết tâm tư",
      desc: "Mở Lọ lời nhắn ít nhất 8 lần",
      reward: 30,
      emoji: "🫙"
    },
    {
      id: "decor_4",
      name: "Tổ ấm nhỏ xinh",
      desc: "Sắm được 4 món đồ trang trí phòng",
      reward: 80,
      emoji: "🛋️"
    },
    {
      id: "decor_all",
      name: "Căn phòng hoàn hảo",
      desc: "Sắm đủ tất cả đồ trang trí trong Nhà mình",
      reward: 200,
      emoji: "🏡"
    },
    {
      id: "level_5",
      name: "Không còn Sọ Dừa!",
      desc: "Đạt Cấp 5 độ thân mật",
      reward: 60,
      emoji: "💕"
    },
    {
      id: "crossing_100",
      name: "Bông qua đường siêu đỉnh",
      desc: "Đạt từ 100 điểm trong Qua Đường Đi Bông",
      reward: 35,
      emoji: "🚗"
    },
    {
      id: "flappy_50",
      name: "Yên tâm, tôi bay mà!",
      desc: "Đạt từ 50 điểm trong Bông Bay Tìm Kẹo",
      reward: 35,
      emoji: "🪽"
    },
    {
      id: "nonla_75",
      name: "Không ngọng chút nào!",
      desc: "Đạt từ 75 điểm trong Nón Lá L-N",
      reward: 35,
      emoji: "👒"
    },
    // Quán Bánh Mì Cay (added 2026-12-02, agent-written names: the owner should proofread)
    { id: "hide_chain", name: "Chín mạng mèo", desc: "Bắt đúng Bông 9 lần liền", secret: "Hãy giữ chuỗi đúng cho đến lần bật đèn thứ ba.", reward: 35, emoji: "🐾" },
    { id: "memory_clean", name: "Một lần là nhớ", desc: "Ghép 8 cặp không sai lần nào", secret: "Ghép cả bàn 4 × 4 trong một chuỗi.", reward: 40, emoji: "🃏" },
    { id: "banhmi_50", name: "Mở hàng đắt khách", desc: "Đạt từ 50 điểm trong Quán Bánh Mì Cay", reward: 35, emoji: "🥖" },
    { id: "banhmi_10_orders", name: "Chủ quán chăm chỉ", desc: "Bán được 10 món trong một ván Quán Bánh Mì Cay", reward: 50, emoji: "🧑‍🍳" },
    { id: "banhmi_khanh_5", name: "Khách quen của em", desc: "Làm bánh mì cho anh Khánh 5 lần ở Quán Bánh Mì Cay", reward: 40, emoji: "💕" },
    // Added 2026-11-24 for the newer features (agent-written names: the owner should proofread)
    { id: "meet_set", name: "Đếm từng ngày", desc: "Đặt ngày gặp nhau tiếp theo trên tờ lịch", reward: 15, emoji: "📅" },
    { id: "visit_7", name: "Ghé thăm đều đặn", desc: "Mở góc nhỏ trong 7 ngày khác nhau", reward: 25, emoji: "🌱" },
    { id: "mood_7", name: "Nhật ký cảm xúc", desc: "Mở lọ lời nhắn theo tâm trạng trong 7 ngày", reward: 30, emoji: "🫙" },
    { id: "daily_q_7", name: "Tâm sự 7 ngày", desc: "Trả lời câu hỏi hôm nay trong 7 ngày", reward: 50, emoji: "💭" },
    { id: "photo_3", name: "Tường đầy kỷ niệm", desc: "Treo đủ 3 tấm ảnh lên dây ảnh trong phòng", reward: 40, emoji: "📷" },
    { id: "wardrobe_first", name: "Lên đồ lần đầu", desc: "Sắm một bộ đồ trong Tủ quần áo", reward: 20, emoji: "👗" },
    { id: "wardrobe_trio", name: "Cả nhà lên đồ", desc: "Ngọc, anh Khánh và bé Bông cùng mặc đồ mới", reward: 60, emoji: "👨‍👩‍👧" },
    { id: "plant_bloom", name: "Cây nở hoa", desc: "Ghé thăm 60 ngày để cây của hai đứa nở hoa", reward: 100, emoji: "🌸" },
    { id: "wardrobe_all", name: "Tủ đồ đầy ắp", desc: "Sắm đủ tất cả quần áo và phụ kiện", reward: 150, emoji: "🧺" },
    // Study (added 2026-11-24, agent-written names: the owner should proofread)
    { id: "study_days_7", name: "Chăm học 7 ngày", desc: "Hoàn thành bài học ngoại ngữ trong 7 ngày khác nhau", reward: 40, emoji: "📚" },
    { id: "study_days_30", name: "Một tháng chăm chỉ", desc: "Hoàn thành bài học ngoại ngữ trong 30 ngày khác nhau", reward: 120, emoji: "🎓" },
    { id: "words_50", name: "Thuộc 50 từ", desc: "Thuộc 50 từ tiếng Trung hoặc tiếng Anh (mỗi từ trả lời đúng 3 lần)", reward: 60, emoji: "🧠" },
    { id: "words_200", name: "Kho từ vựng 200", desc: "Thuộc 200 từ tiếng Trung hoặc tiếng Anh", reward: 150, emoji: "🏛️" },
    { id: "perfect_cloze", name: "Điền đâu trúng đó", desc: "Đúng 5/5 câu trắc nghiệm Điền từ", reward: 30, emoji: "✏️" },
    { id: "perfect_listen", name: "Tai thính", desc: "Đúng 5/5 câu trắc nghiệm Nghe", reward: 30, emoji: "🎧" },
    { id: "perfect_tone", name: "Bắt trúng thanh điệu", desc: "Đúng 5/5 câu trắc nghiệm Thanh điệu tiếng Trung", reward: 30, emoji: "🎵" },
    { id: "review_clear", name: "Ôn sạch bách", desc: "Ôn hết mọi từ cần ôn trong tab Ôn hôm nay", reward: 40, emoji: "🔁" },
    { id: "moments_20", name: "Cuốn sổ dày dần", desc: "Thấy 20 khoảnh khắc (xem trong Kỷ niệm)", reward: 60, emoji: "📔" }
  ],

  // "Câu hỏi hôm nay" in the jar modal: one per day, same for the whole day. Agent-written: the owner should proofread.
  dailyQuestions: [
    "Hôm nay điều gì làm em cười nhiều nhất?",
    "Món ăn em đang thèm nhất lúc này là gì?",
    "Nếu được gặp anh ngay bây giờ, em muốn làm gì đầu tiên?",
    "Một bài hát em muốn hai đứa cùng nghe là bài gì?",
    "Hôm nay em có mệt không? Mệt vì chuyện gì thì kể anh nghe.",
    "Kỷ niệm nào của hai đứa em nhớ nhất?",
    "Lần gặp tới em muốn hai đứa đi đâu?",
    "Việc nhỏ nào anh làm khiến em vui nhất?",
    "Nếu Bông biết nói, em nghĩ Bông sẽ nói gì với anh?",
    "Có điều gì em muốn anh làm nhiều hơn không?",
    "Hôm nay em đã ăn gì ngon chưa?",
    "Lúc buồn em thích được dỗ kiểu nào nhất?",
    "Một chỗ ở Hải Phòng em muốn dẫn anh đi là đâu?",
    "Một chỗ ở Hà Nội em muốn anh dẫn đi là đâu?",
    "Dạo này có chuyện gì làm em thấy tự hào về bản thân không?",
    "Nếu được đi du lịch cùng anh, em chọn đi đâu?",
    "Món quà nhỏ nào em đang muốn có?",
    "Em thấy hai đứa giống nhau ở điểm nào nhất?",
    "Hai đứa khác nhau ở điểm nào mà em thấy dễ thương?",
    "Hôm nay có chuyện gì em muốn kể anh mà chưa kịp kể không?",
    "Tuần này em đang mong chờ điều gì nhất?",
    "Ba từ em dùng để tả anh là gì?",
    "Lúc nào trong ngày em nhớ anh nhất?",
    "Em muốn hai đứa cùng học thêm điều gì?",
    "Bộ phim nào em muốn xem cùng anh?",
    "Nếu hôm nay được nghỉ cả ngày, em sẽ làm gì?",
    "Có điều gì đang làm em lo không? Kể anh nghe với.",
    "Em muốn được anh khen điều gì nhất?",
    "Em thích mùa nào trong năm nhất, vì sao?",
    "Một thói quen nhỏ của anh mà em thấy buồn cười là gì?",
    "Nếu được đặt tên cho căn phòng nhỏ này, em đặt tên gì?",
    "Em muốn trang trí thêm gì cho phòng của hai đứa?",
    "Ước mơ nhỏ nào em muốn làm được trong năm nay?",
    "Điều gì làm em thấy bình yên nhất?",
    "Hôm nay em uống đủ nước chưa? Thành thật nha 😆",
    "Sau này em muốn hai đứa có một buổi hẹn như thế nào?",
    "Câu nào anh từng nói mà em nhớ mãi?",
    "Nếu được gửi cho anh một món ăn Hải Phòng ngay bây giờ, em gửi món gì?",
    "Em muốn nhắn gì cho hai đứa của một năm sau?",
    "Hôm nay em cho ngày của mình mấy điểm trên 10?",
    "Hôm nay em mặc gì? Tả cho anh nghe với.",
    "Món nào em nấu ngon nhất? Hôm nào nấu cho anh ăn nhé.",
    "Nếu được chọn một siêu năng lực, em chọn gì?",
    "Lần đầu gặp anh, em nghĩ gì về anh?",
    "Có bài hát nào làm em nhớ tới anh không?",
    "Em thích nhận tin nhắn chúc ngủ ngon hay chào buổi sáng hơn?",
    "Hôm nay có ai làm em khó chịu không? Kể anh nghe.",
    "Nếu nhà mình nuôi thêm một bé thú cưng nữa, em muốn nuôi con gì?",
    "Đồ uống em hay gọi nhất ở quán cà phê là gì?",
    "Một điều em mới học được gần đây là gì?",
    "Nếu được quay lại một ngày của hai đứa, em chọn ngày nào?",
    "Em thích được tặng hoa gì nhất?",
    "Cuối tuần lý tưởng của em trông như thế nào?",
    "Có món ăn nào em không ăn được không? Để anh nhớ mà tránh.",
    "Nếu viết thư cho anh lúc này, câu đầu tiên em viết là gì?",
    "Em muốn hai đứa cùng thử món ăn lạ nào?",
    "Điều gì ở anh làm em thấy yên tâm nhất?",
    "Hôm nay em làm được việc gì mà em thấy vui?",
    "Em thích ngắm bình minh hay hoàng hôn hơn?",
    "Một tật nho nhỏ của em mà em muốn sửa là gì?",
    "Nếu hai đứa cùng mở một quán nhỏ, em muốn mở quán gì?",
    "Dạo này em đang đọc hay xem gì hay không? Giới thiệu anh với.",
    "Em thích trời mưa hay trời nắng hơn, vì sao?",
    "Một món đồ em dùng hằng ngày mà rất thích là gì?",
    "Em muốn sinh nhật tới của mình được đón như thế nào?",
    "Có điều gì em thấy anh nên chăm sóc bản thân hơn không?",
    "Câu tiếng Trung hay tiếng Anh nào em mới học thấy hay?",
    "Nếu chỉ được ăn một món suốt một tuần, em chọn món gì?",
    "Hôm nay có khoảnh khắc nào em muốn chụp lại gửi anh không?",
    "Em thích được ôm thật lâu hay được nắm tay đi dạo hơn?",
    "Điều gì làm em bật cười mỗi khi nghĩ tới hai đứa?",
    "Nếu được tặng anh một món quà bất ngờ, em sẽ tặng gì?",
    "Em mong hai đứa cùng làm được gì trong năm tới?",
    "Chỗ nào trong nhà em thích ngồi nhất?",
    "Em hay làm gì khi không ngủ được?",
    "Điều gì ở Hải Phòng làm em tự hào nhất?",
    "Khi giận anh, em muốn anh làm gì để làm lành?",
    "Nếu có một ngày không dùng điện thoại, em sẽ làm gì?",
    "Tối nay em muốn anh kể cho em nghe chuyện gì?",
    "Hôm nay em muốn nhận được lời động viên nào từ anh?"
  ],
  dailyQuestionReplies: [
    "Em viết xong rồi à? Gửi anh đọc với, anh tò mò cực.",
    "Câu này anh muốn đọc ghê, bấm gửi cho anh ná.",
    "Cảm ơn em đã kể anh nghe, mai lại có câu mới đấy.",
    "Đọc em viết là anh thấy vui rồi, nhớ gửi anh nhé.",
    "Hay đấy, câu này để gặp nhau anh hỏi thêm ná.",
    "Anh đợi đọc đấy, mai mình trả lời tiếp nhé em.",
    "Ghi lại thế này sau đọc lại chắc vui lắm, em nhỉ.",
    "Không cần viết hay đâu, em viết thật là anh thích rồi."
  ],

  // Khánh's lines for the wall calendar (tap it). {days} = days left. Agent-written copy: the owner should proofread it.
  meetLines: {
    far: [
      "Còn {days} ngày nữa là gặp em rồi, anh đếm từng ngày đấy.",
      "{days} ngày nữa thôi, em nhớ ăn uống đầy đủ ná.",
      "Lịch còn {days} ngày, sáng nào anh cũng gạch một ô."
    ],
    soon: [
      "Còn có {days} ngày thôi! Em muốn ăn gì để anh tìm trước nào?",
      "Tuần này gặp nhau rồi, anh hồi hộp hơn cả Bông ý.",
      "{days} ngày nữa, anh bắt đầu nôn nao rồi đấy."
    ],
    tomorrow: [
      "Mai gặp nhau rồi! Tối nay ngủ sớm ná em.",
      "Còn một đêm nữa thôi, anh hồi hộp không ngủ được. Đừng cười anh."
    ],
    today: [
      "Hôm nay gặp nhau rồi! Đi đường cẩn thận, đến nơi nhắn anh ná.",
      "Hà Nội với Hải Phòng hôm nay chẳng còn cây số nào nữa."
    ],
    banner: "💕 Hôm nay hai đứa gặp nhau rồi! Hà Nội ↔ Hải Phòng chỉ còn 0 km ✨",
    greeting: "Hôm nay gặp nhau rồi! Chắc anh đang cố tỏ ra bình tĩnh đấy. Đến nơi nhắn anh ná."
  },

  specialDays: {
    tet: {
      speaker: "Anh Khánh 🧧",
      giftLabel: "🧧 Lì xì Tết",
      xp: 35,
      isLunar: true,
      music: "tet",
      giftCandy: 88,
      banner: "🧧 Năm mới rồi! Chúc Sún năm mới bình an, luôn xinh xắn và bớt ngọng nha 🌸",
      speech: "Năm mới chúc Ngọc vui, khỏe, mọi chuyện thuận lợi, và bớt bắt nạt anh ná. Lì xì cho em +88 🍬 lấy may đây.",
      quotes: [
        "Tết bên Hải Phòng lạnh không em? Ra đường nhớ mặc ấm đấy.",
        "Năm mới bớt bắt nạt anh đi ná.",
        "Bông cũng chúc chị Ngọc năm mới ăn ngoan đấy.",
        "Đợi anh xuống Hải Phòng lì xì tận tay ná.",
        "Năm mới hai đứa mình cứ cùng nhau cố gắng, từng ngày một.",
        "Năm mới luyện L với N cho chuẩn đi nhé, anh đợi đấy."
      ]
    },
    ngoc: {
      speaker: "Anh Khánh 🎂",
      giftLabel: "🎂 Quà sinh nhật",
      xp: 25,
      month: 4,
      day: 15,
      music: "birthday",
      giftCandy: 50,
      banner: "🎂 Chúc mừng sinh nhật Ngọc (15/04)! Hôm nay em là nhất! 🎉",
      speech: "Sinh nhật vui vẻ ná Cục ba rọi (15/04). Tuổi mới vui, khỏe, bớt nghĩ linh tinh. Hôm nay không phải hiểu chuyện đâu, thích gì cứ bảo anh. Anh bỏ trước +50 🍬 vào hũ cho em rồi."
    },
    khanh: {
      speaker: "Anh Khánh 🎂",
      giftLabel: "🎂 Quà sinh nhật",
      xp: 25,
      month: 6,
      day: 1,
      music: "birthday",
      giftCandy: 30,
      banner: "🎂 Hôm nay 01/06 — Sinh nhật anh Khánh!",
      speech: "Hôm nay sinh nhật anh đấy, đúng ngày Quốc tế Thiếu nhi luôn, đừng cười. Tặng em +30 🍬 ăn mừng cùng Bông ná."
    },
    anniversary: {
      speaker: "Anh Khánh 💕",
      giftLabel: "💕 Quà kỷ niệm",
      xp: 30,
      month: 2,
      day: 11,
      music: "anniversary",
      giftCandy: 50,
      banner: "💕 Kỷ niệm ngày 11/02 — Ngày đầu hai đứa mình quen nhau! ✨",
      speech: "Lại đến 11/02 rồi em nhỉ. Từ ngày đầu nói chuyện trên Facebook Dating đến giờ được {days} ngày rồi đấy. Cảm ơn em nhé. Tặng em +50 🍬 với một cái ôm thật chặt."
    },
    noel: {
      speaker: "Anh Khánh 🎄",
      giftLabel: "🎁 Quà Giáng Sinh",
      xp: 30,
      month: 12,
      startDay: 20,
      endDay: 26,
      music: "noel",
      giftCandy: 60,
      banner: "🎄 Giáng Sinh an lành! Chúc Ngọc có một mùa Noel ấm áp và ngập tràn niềm vui ❄️",
      speech: "Giáng Sinh an lành ná em. Lạnh đấy, ra đường nhớ quàng khăn vào. Anh tặng em hộp quà +60 🍬 đây.",
      quotes: [
        "Noel này Hải Phòng lạnh không em? Nhớ mặc áo phao với quàng khăn đấy.",
        "Ước gì Noel này được nắm tay em đi dạo Nhà thờ lớn Hải Phòng.",
        "Bông cũng đội mũ ông già Noel rồi kìa, yêu chưa.",
        "Giáng Sinh ấm áp ná em.",
        "Hai đứa hai thành phố mà anh vẫn nghĩ về em suốt đấy.",
        "Cây thông sáng đèn đẹp ghê, em nhỉ."
      ]
    },
    // Vietnamese holidays (added 2026-11-24). Agent-written copy: the owner should proofread it.
    valentine: {
      month: 2,
      day: 14,
      music: "anniversary",
      speaker: "Anh Khánh 🍫",
      giftLabel: "🍫 Socola Valentine",
      xp: 30,
      giftCandy: 40,
      banner: "💝 Valentine 14/02 — Chúc cô gái nhỏ của anh một ngày ngọt hơn cả socola! 🍫",
      speech: "Valentine vui vẻ ná em. Anh chưa ở cạnh được thì gửi tạm hộp socola +40 🍬, gặp nhau anh bù cái ôm thật lâu.",
      quotes: [
        "Valentine này anh chỉ muốn nắm tay em đi dạo thôi.",
        "Hộp socola trong phòng của em hết đấy, đừng chia cho Bông.",
        "Hà Nội với Hải Phòng xa mấy thì anh vẫn nghĩ đến em đầu tiên.",
        "Bông cũng chúc chị Ngọc Valentine vui vẻ, meo.",
        "Cảm ơn em đã cho anh được thương em."
      ]
    },
    women83: {
      month: 3,
      day: 8,
      music: "anniversary",
      speaker: "Anh Khánh 💐",
      giftLabel: "💐 Quà 8/3",
      xp: 25,
      giftCandy: 30,
      banner: "💐 Mùng 8/3 — Chúc Ngọc luôn xinh đẹp, vui vẻ và được yêu thương thật nhiều! 🌷",
      speech: "8/3 vui vẻ ná em. Anh để sẵn bó hoa trong phòng với +30 🍬 rồi. Hôm nay em không phải làm gì đâu, vui là được.",
      quotes: [
        "Hoa trong phòng anh chọn cho em đấy, thích không?",
        "Cứ cười như hôm nay là anh vui rồi.",
        "Hôm nay em được bắt nạt anh gấp đôi, có hôm nay thôi đấy.",
        "Bông cũng tặng chị Ngọc một bông hoa kìa."
      ]
    },
    women2010: {
      month: 10,
      day: 20,
      music: "anniversary",
      speaker: "Anh Khánh 🌷",
      giftLabel: "🌷 Quà 20/10",
      xp: 25,
      giftCandy: 30,
      banner: "🌷 20/10 — Chúc mừng ngày Phụ nữ Việt Nam! Chúc em luôn rạng rỡ và hạnh phúc 💕",
      speech: "20/10 vui vẻ ná cô gái Hải Phòng của anh. Tặng em bó hoa với +30 🍬. Cảm ơn em vì luôn lắng nghe anh.",
      quotes: [
        "Ngày của em mà, em là nhất.",
        "Anh muốn thương em mỗi ngày, đâu riêng hôm nay.",
        "Hoa trong phòng nở đẹp đấy, mà em vẫn xinh hơn.",
        "Bông dặn anh hôm nay phải chiều chị Ngọc hết mức."
      ]
    },
    trungthu: {
      isLunar: true,
      music: "normal",
      speaker: "Anh Khánh 🏮",
      giftLabel: "🥮 Bánh Trung thu",
      xp: 25,
      giftCandy: 30,
      banner: "🏮 Trung thu rằm tháng Tám — Chúc Ngọc một đêm trăng tròn thật vui và ấm áp! 🥮",
      speech: "Trung thu vui vẻ ná em. Anh treo đèn ông sao với để sẵn đĩa bánh +30 🍬 rồi đấy. Tối ngắm trăng nhớ nghĩ đến anh nhé.",
      quotes: [
        "Trăng rằm tròn ghê, ước gì được ngắm cùng em.",
        "Em thích bánh nướng hay bánh dẻo ý? Lần sau anh mang xuống.",
        "Đèn ông sao anh treo đấy, đẹp không em?",
        "Bông đòi rước đèn mà sợ lửa nên chỉ đứng nhìn thôi.",
        "Hà Nội với Hải Phòng chung một ông trăng, em nhỉ, nghe gần hơn hẳn."
      ]
    }
  },

  // "Một năm của hai đứa" (js/yearbook.js): a book for 11/02/2027. The app only has records since 11/2026, so these pages
  // never speak for the whole year; the first nine months belong to Khánh's letter.
  yearBook: {
    cover: {
      title: "Một năm của hai đứa",
      dates: "11/02/2026 – 11/02/2027",
      lead: "Tròn một năm rồi đấy em. Anh gom mấy thứ trong phòng mình vào cuốn sổ này, em lật xem ná.",
      open: "Mở sổ"
    },
    numbers: {
      title: "Từ ngày có căn phòng này",
      lead: "Phòng này có từ tháng\u00a011, nên sổ đếm từ hồi ấy:",
      counts: [
        { key: "visitDays", label: "ngày em ghé phòng" },
        { key: "hugCount", label: "cái ôm em dành cho anh" },
        { key: "petCount", label: "lần Bông được em vuốt" }
      ],
      bestTitle: "Kỷ lục em đang giữ",
      bests: [
        { key: "bestScore", label: "Hứng Kẹo" },
        { key: "bestCrossing", label: "Qua Đường" },
        { key: "bestFlappy", label: "Bông Bay" },
        { key: "bestNonla", label: "Nón Lá" },
        { key: "bestMemory", label: "Ghép Cặp" },
        { key: "bestHide", label: "Trốn Tìm" },
        { key: "bestBanhMi", label: "Quán Bánh Mì" }
      ],
      say: "Hôm nào bận thì thôi, hôm nào em ghé là anh vui rồi."
    },
    moments: {
      title: "Những lúc em bắt gặp",
      lead: "Em bắt gặp {n} khoảnh khắc trong phòng rồi đấy. Có cả mấy cái này:",
      leadAll: "Em bắt gặp {n} khoảnh khắc trong phòng rồi đấy:", // every one of them fits on the page
      groups: ["Bí mật", "Ngoài cửa sổ", "Ngọc sợ ma", "Cử chỉ thân mật", "Hai đứa", "Bé Bông", "Mỗi ngày"], // hardest to find first
      say: "Cái nào cũng là anh giấu sẵn, chờ em tìm ra đấy."
    },
    answers: {
      title: "Em từng viết",
      // indexes in dailyQuestions, best ones first. Only questions about the two of them or light ones: a page like this
      // must never bring back a tired, sad or worried day.
      questions: [38, 5, 43, 50, 70, 7, 36, 54, 72, 56, 21, 18, 17, 2, 22, 3, 44, 6, 35, 12, 13, 29, 30, 8, 33],
      say: "Chữ này chỉ nằm trong máy em thôi, anh không đọc được đâu. Câu nào muốn kể thì gửi anh ná."
    },
    photos: {
      title: "Ảnh em treo trên tường",
      say: "Có tấm nào mới thì treo thêm cho anh với Bông ngắm ná."
    },
    // Khánh's letter, the last page. Drafted for him (2026-12-25, at his request) with nothing repeated from the letters she
    // already has; he approves it before it goes out. It also joins her other letters once the book has opened (allLetters in js/app.js).
    letter: {
      id: "letter_year_1",
      title: "Thư giấu ở trang cuối",
      body: `Ngọc ơi,

Lúc em đọc tới đây thì lá thư này đã nằm chờ em gần hai tháng rồi đấy. Anh viết từ cuối tháng 12, xong giấu xuống trang cuối, sợ em tìm ra sớm thì mất vui.

Kể em nghe chuyện này. Trong căn phòng của hai đứa, khó vẽ nhất là em. Bản đầu trông mặt em vuông vức, kính thì hết mỏng lại to, tới cảnh ôm nhau thì tay em dài ngoằng, buồn cười lắm. Anh sửa đi sửa lại, tóc cũng đổi mấy kiểu mới ra cái bím vắt bên vai. Chắc vẫn chưa xinh bằng em ngoài đời đâu, em châm chước cho anh ná.

Còn cái anh Khánh trong phòng thì sướng thật. Em ghé lúc nào là nó được gặp em lúc ấy, được em ôm, đêm em sợ ma còn được cầm đèn pin đứng canh. Nhiều hôm anh ngồi ở Hà Nội mà ghen với nó đấy.

Lúc viết những dòng này, anh không biết hôm nay em đang ở đâu, vui hay buồn, có bận lắm không. Anh chỉ biết là ngày này năm ngoái anh may thật. Bao nhiêu người lướt qua nhau trên mạng, vậy mà hai đứa mình lại dừng lại nói chuyện.

Sang năm thứ hai, anh xin một việc thôi: bớt phải nhìn em qua màn hình. Anh muốn đi bộ cạnh em, nghe em kể chuyện linh tinh cả buổi, rồi hai đứa kiếm cái gì đó ăn, no thì về.

Em mà cười được một cái lúc đọc tới đây là anh giấu thư không uổng rồi.

Mừng hai đứa mình tròn một tuổi ná.`,
      sign: "Người chồng hờ của em,\nLâm Thanh Cao <3"
    },
    letterFoot: "Thư này anh để chung với mấy thư trước, lúc nào muốn đọc lại cũng được.",
    close: "Gấp sổ lại",
    again: "📖 Muốn xem lại thì chạm vào dòng đếm ngày ở trên cùng ná, tới hết 17/02."
  }
};
