window.GAME_DATA = {
  anniversary: "2026-02-11",

  timeGreetings: {
    morning: [
      "Dậy chưa em? Nhớ ăn sáng rồi hẵng đi làm nhé ☀️",
      "Sáng nay đi làm đi cẩn thận nha Sún 🚲",
      "Dậy đi làm thôi cô nương, mèo Bông dậy trước cả em rồi kìa 🐱",
      "Chúc em ngày mới đi làm nhẹ nhàng, suôn sẻ nha!"
    ],
    noon: [
      "Trưa rồi, nghỉ tay đi ăn cơm đi em 🍚",
      "Ăn trưa gì chưa? Đừng có nhịn đấy nhé.",
      "Nghỉ trưa một lát cho lại sức đi em, đừng ngồi làm việc mãi."
    ],
    afternoon: [
      "Sắp hết giờ làm rồi, ráng nốt chút nữa rồi về nghỉ ngơi thôi em 🧋",
      "Chiều nay ở chỗ làm có mệt lắm không em?",
      "Chiều rảnh tay thì vào đây chơi với anh với bé Bông một lúc cho khuây khỏa nhé."
    ],
    evening: [
      "Về tới nhà chưa em? Tối nay ăn uống đầy đủ rồi nghỉ ngơi nha 🌙",
      "Hôm nay đi làm có chuyện gì vui không, kể anh nghe với.",
      "Tối nay nghỉ ngơi sớm đi, cả ngày bận rộn rồi."
    ],
    night: [
      "Khuya rồi đó Ngọc, cất điện thoại đi ngủ sớm đi 💤",
      "Ngủ sớm đi em, thức khuya mệt người lắm. Chúc em ngủ ngon nha!",
      "Muộn rồi, mai còn dậy đi làm nữa. Ngủ ngoan nhé 🌙"
    ]
  },

  khanhDialogues: [
    "Hôm nay đi làm thế nào rồi em?",
    "Lại đang cắn môi suy nghĩ linh tinh cái gì đấy?",
    "Có chuyện gì bực mình ở chỗ làm cứ kể với anh, anh nghe hết.",
    "Đi đường nhớ đi chậm thôi đấy nhé, đừng có phóng vèo vèo.",
    "Anh vẫn ngồi đây chờ em vào nghịch nè.",
    "Thèm ăn gì ở Hải Phòng không, ghi sổ hôm nào anh xuống dắt đi ăn.",
    "Ai bảo hiểu chuyện là không được chiều? Ở đây thích gì cứ bảo anh 🍬",
    "Bé Bông đang nằm dòm em kìa, lại chuẩn bị đòi ăn rồi.",
    "Mệt thì nghỉ xíu đi em, đừng có cố quá sức nha.",
    "Hôm nào rảnh anh lại phi xuống đón em đi lượn nhé!",
    "Hôm nay em nghe nhạc MCK chưa? Nghe 'Chìm Sâu' lại thấy nhớ em ghê 🎵",
    "Bật máy đĩa than góc phòng lên nghe Album 99% cùng anh nhé em.",
    "Thấy em thích MCK nên anh cũng nghe theo, riết rồi nghiện luôn cả list nhạc của người ta.",
    "Hôm nào anh xuống, bật nhạc MCK trên xe rồi hai đứa mình lượn phố Hải Phòng nha."
  ],

  // Khánh's lines when the player taps Ngọc in the room
  ngocCompliments: [
    "Hôm nay em đeo kính nhìn trí thức ghê, anh phải học chăm hơn mới xứng 🤓💕",
    "Tóc dài đen óng thế này, cho anh vuốt một cái được không? 🥰",
    "Mặc đồ ở nhà thôi mà sao vẫn xinh thế hả em?",
    "Đi lại cả ngày mỏi chân chưa? Ngồi xuống đây anh bóp vai cho nè.",
    "Được em chạm vào là anh hết mệt luôn, sạc pin còn nhanh hơn sạc nhanh 😆",
    "Má hồng hồng thế kia, đang nghĩ đến anh đúng không?",
    "Ở Hải Phòng có một cô gái đeo kính, tóc dài, cười rất xinh… là em đó!",
    "Em là điều đáng yêu nhất căn phòng này, bé Bông cũng phải nhường 🐱💕"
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
      ["Ưm… anh ngủ rồi mà em…", "Hử… Ngọc đấy à… mai anh nói chuyện nhé… zzz", "Zzz… ừm… anh vẫn nghe đây… zzz"],
      ["Khuya rồi mà em, ngủ đi không mai lại mệt đấy…", "Muộn thế này rồi mà em vẫn thức à? Đi ngủ đi nhé… 😤", "Em lại trêu anh đấy à… cho anh ngủ năm phút thôi mà…"],
      ["Hừm… anh dỗi đấy… nhưng vẫn thương em, ngủ ngon nhé 😤💕", "Thôi anh quay đi ngủ đây, mai đền em sau nhé… zzz", "Chọc nữa là anh ôm chặt không cho dậy luôn đấy… zzz"]
    ],
    hug: [
      "Ôm em ngủ ngon nhé, mơ thấy anh đấy 🤗💤",
      "Ngủ ngon nhé em, anh ôm thế này cho ấm…",
      "Suỵt… nhắm mắt vào, anh ôm em ngủ đây 💕",
      "Khuya rồi, rúc vào đây anh ôm, mai dậy sớm nhé 🌙"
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
      "Em về rồi! Mấy hôm nay em bận gì thế? Kể anh nghe với 🥰",
      "A, Ngọc đây rồi! Anh nhớ em ghê, ôm cái nào 🤗",
      "Mấy hôm không thấy em, chắc bận lắm nhỉ. Nghỉ tay với anh tí nhé 💕",
      "Em về đúng lúc anh đang nhớ em luôn 🥰"
    ],
    long: [
      "Lâu lắm mới thấy em, anh vui quá 🥹 ôm anh lâu lâu tí nhé!",
      "{days} ngày rồi đấy… anh với Bông nhớ em lắm 🥹 em về là tốt rồi.",
      "Em về rồi! Bận thế nào cũng được, miễn em vẫn ổn là anh vui 🥹💕",
      "Ôm cái thật lâu cho bù mấy hôm nay nào 🥹 Cây của hai đứa vẫn chờ em đấy."
    ],
    night: [
      "Em về rồi à… ôm anh ngủ đi, mai kể anh nghe nhé 😴",
      "Ưm… nhớ em quá, vào đây anh ôm tí nào 😴💕",
      "Khuya rồi mà em vẫn ghé, ngoan thế… ngủ ngon nhé 😴"
    ]
  },
  // Rare sights at the window (2026-12-06): wish = the window tapped while a shooting star flies (wishAsleep: at bedtime);
  // rainbow / sparrow / butterfly = said when one arrives; sparrowShoo / butterflyShoo = it was tapped and flew off.
  // Nothing pays. Agent-written (section 20 of noi-dung-can-duyet.md).
  skyLines: {
    wish: [
      "Sao băng kìa! Em kịp ước chưa? Ước gì thế, kể anh nghe với ✨",
      "Em vừa ước gì đấy? Thôi khỏi kể, anh đoán có anh trong đó 😏✨",
      "Nhanh thế mà em vẫn kịp ước à? Mong điều ước của em thành thật nhé 🌠"
    ],
    wishAsleep: [
      "Ưm… sao băng à… em ước cho cả hai đứa nhé… zzz 🌠",
      "Ngủ đi em… điều ước của em… anh giữ cho… zzz 🌠"
    ],
    rainbow: [
      "Tạnh mưa rồi, có cầu vồng kìa em! 🌈",
      "Cầu vồng đẹp chưa! Ra cửa sổ ngắm với anh nào 🌈",
      "Mưa xong là có cầu vồng, như anh có em ấy 🌈💕"
    ],
    sparrow: [
      "Có chim sẻ đậu bậu cửa kìa em! Bông dán mắt nhìn không chớp luôn 😆🐦",
      "Chim sẻ ghé chơi kìa, Bông sắp không ngồi yên được rồi 🐦",
      "Suỵt… có chú chim sẻ đang nhảy lò cò ngoài bậu cửa 🐦"
    ],
    sparrowShoo: [
      "(Chim sẻ giật mình vỗ cánh bay mất, Bông tiu nghỉu nhìn theo 🐦💨)",
      "(Chim sẻ bay vút đi, Bông kêu \"meo\" một tiếng đầy tiếc nuối)"
    ],
    butterfly: [
      "Ơ, có con bướm bay vào nhà kìa em! 🦋",
      "Bướm vào nhà là sắp có tin vui đấy em 🦋✨",
      "Con bướm xinh thế, chắc nó thích phòng mình 🦋"
    ],
    butterflyShoo: [
      "Bướm bay ra cửa sổ mất rồi, lần sau lại ghé nhé 🦋",
      "(Chú bướm giật mình chao một vòng rồi bay vụt ra ngoài 🦋💨)"
    ]
  },
  // Couple gestures (2026-12-06): hold a finger on Khánh in the room → a list; each one unlocks at an intimacy level
  // (ascending; ids are the room's RoomScene.COUPLE_KINDS). Nothing pays. who = who speaks when it starts.
  // Agent-written copy (section 20 of noi-dung-can-duyet.md).
  coupleActions: [
    { id: "five", name: "Đập tay", emoji: "🙌", level: 1 },
    { id: "pat", name: "Xoa đầu", emoji: "🤲", level: 3 },
    { id: "kiss", name: "Thơm má", emoji: "💋", level: 5 },
    { id: "slowdance", name: "Nhảy chậm", emoji: "💃", level: 8 },
    { id: "backhug", name: "Ôm từ phía sau", emoji: "🫂", level: 12 },
    { id: "piggy", name: "Cõng em", emoji: "🎒", level: 16 }
  ],
  coupleLines: {
    five: [
      "Đập tay cái nào! Team mình là nhất 🙌",
      "Bộp! Tay em bé xíu mà đập đau phết đấy 😆",
      "Hôm nay em giỏi lắm, đập tay phát ăn mừng nào!"
    ],
    pat: [
      "Ngoan nào, để anh xoa đầu cái 🥰",
      "Đầu tròn tròn xinh xinh, xoa mãi không chán",
      "Em vất vả rồi, anh xoa đầu cho đỡ mệt nhé"
    ],
    kiss: [
      "Ơ… tự nhiên thơm má anh à? Thêm cái nữa đi 😳",
      "Má anh đỏ hết lên rồi đây này 😳",
      "Được thơm thế này thì anh đứng im cả ngày cũng được"
    ],
    slowdance: [
      "Nhạc chậm, mình nhảy một bài nhé 🎶",
      "Cứ giẫm chân anh thoải mái, anh không kêu đâu",
      "Nhảy với em thì bài nào cũng thành bài anh thích nhất"
    ],
    backhug: [
      "Bắt được em rồi nhé, đứng im cho anh ôm tí 🫂",
      "Ôm từ đằng sau thế này thì em hết đường chạy nhé",
      "Cho anh tựa vào một tí, hôm nay anh nhớ em lắm"
    ],
    piggy: [
      "Lên đây anh cõng một vòng nào! Bám chắc vào nhé 🎒",
      "Em nhẹ như bông ấy, cõng cả ngày cũng được",
      "Đi đâu cũng được, miễn là em ở trên lưng anh"
    ],
    // asked while they are asleep / off to bed
    bedtime: [
      "Khuya rồi, mai mình làm nhé 😴",
      "Hai đứa đi ngủ rồi, để mai anh chiều em nhé 😴"
    ]
  },
  // Khánh reacts in the room to what Ngọc just did in the app (2026-12-06): study = finished a study round (a high five),
  // banhmi = a good Quán Bánh Mì run (he brings two bánh mì), answer = answered today's question (reads it on his phone).
  // Nothing pays. Agent-written copy (section 20 of noi-dung-can-duyet.md).
  // Sổ khoảnh khắc (Thành Tựu window, second tab): the first time each of these is seen in the room it is written in the
  // book; unseen ones show "???" with the hint. app.js momentOf() maps the room's events to these ids. Only the
  // moments_20 achievement pays (once); seeing a moment pays nothing.
  moments: [
    { id: "hug", group: "Hai đứa", emoji: "🤗", name: "Cái ôm", hint: "Bấm “Ôm anh”" },
    { id: "smother", group: "Hai đứa", emoji: "😵", name: "Ngộp vì được ôm", hint: "Ôm anh liền mấy lần thật nhanh" },
    { id: "shy", group: "Hai đứa", emoji: "🙈", name: "Ngọc ngại ngùng", hint: "Chạm vào Ngọc ba lần thật nhanh" },
    { id: "readWait", group: "Hai đứa", emoji: "📖", name: "Đợi em đọc nốt trang", hint: "Chạm vào Ngọc lúc Ngọc đang đọc sách" },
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
    { id: "c_pat", group: "Cử chỉ thân mật", emoji: "🤲", name: "Xoa đầu", hint: "Giữ tay lên anh Khánh (cấp 3)" },
    { id: "c_kiss", group: "Cử chỉ thân mật", emoji: "💋", name: "Thơm má", hint: "Giữ tay lên anh Khánh (cấp 5)" },
    { id: "c_slowdance", group: "Cử chỉ thân mật", emoji: "💃", name: "Nhảy chậm", hint: "Giữ tay lên anh Khánh (cấp 8)" },
    { id: "c_backhug", group: "Cử chỉ thân mật", emoji: "🫂", name: "Ôm từ phía sau", hint: "Giữ tay lên anh Khánh (cấp 12)" },
    { id: "c_piggy", group: "Cử chỉ thân mật", emoji: "🎒", name: "Cõng em", hint: "Giữ tay lên anh Khánh (cấp 16)" },
    { id: "water", group: "Mỗi ngày", emoji: "🌱", name: "Tưới cây buổi sáng", hint: "Ghé phòng buổi sáng" },
    { id: "laptop", group: "Mỗi ngày", emoji: "☕", name: "Trà cho anh lúc làm việc", hint: "Ghé phòng buổi chiều" },
    { id: "r_study", group: "Mỗi ngày", emoji: "📚", name: "Học xong đập tay", hint: "Học xong một lượt ngoại ngữ" },
    { id: "r_banhmi", group: "Mỗi ngày", emoji: "🥖", name: "Bánh mì ăn chung", hint: "Bán đắt hàng ở Quán Bánh Mì" },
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
    { id: "milestone", group: "Bí mật", emoji: "📸", name: "Ảnh tròn trăm ngày", hint: "Ngày tròn 100, 200, 300… ngày bên nhau, chạm vào chùm bóng bay" },
    { id: "monthCandle", group: "Bí mật", emoji: "🕯️", name: "Thổi nến tròn tháng", hint: "Ngày 11 hằng tháng, chạm vào dải ruy băng trên cửa sổ" },
    { id: "wish1111", group: "Bí mật", emoji: "✨", name: "Điều ước 11:11", hint: "Đúng 11:11 hoặc 22:22, chạm vào đồng hồ hay cửa sổ" },
    { id: "cuoi", group: "Bí mật", emoji: "🌕", name: "Chú Cuội trên cung trăng", hint: "Đêm trăng tròn, chạm khẽ vào mặt trăng ba lần" },
    { id: "bellyTrap", group: "Bí mật", emoji: "🐾", name: "Cái bẫy bụng mèo", hint: "Lúc Bông nằm ngửa phơi bụng, thử xoa bụng xem" },
    { id: "laser", group: "Bí mật", emoji: "🔴", name: "Chấm đỏ bí ẩn", hint: "Giữ yên ngón tay trên sàn nhà một lúc rồi kéo đi" },
    { id: "paw", group: "Bí mật", emoji: "🪟", name: "Dấu chân trên màn hình", hint: "Để yên không chạm gì chừng hai phút xem Bông làm gì" },
    { id: "party", group: "Bí mật", emoji: "🪩", name: "Tiệc nhảy bí mật", hint: "Chạm lần lượt bốn góc phòng: trên trái → trên phải → dưới phải → dưới trái" }
  ],
  // Ngọc sợ ma (2026-12-07, hidden; nothing pays). The evening escort: ask = she tugs his arm, call = she calls from
  // outside the door, answer = he answers, hum = he is tapped while he stands guard and sings so she knows he is there,
  // thanks = she runs back and hugs him. The night trip (after 23:00): wake = she wakes him, rise = he gets up half
  // asleep, callNight = she calls from outside, answerNight = he jumps awake and answers, home = back in bed, he cuddles
  // her. The bed check at 22:00: check = she won't get in until he has looked, clear = he has looked under the bed and
  // at the window. The ghost at the window (three quick taps on the glass at night): scream = she sees it, reveal = his
  // torch shows a plastic bag, pout = she is embarrassed; hideAsleep = asleep, she hides under the blanket and he cuddles
  // her. Agent-written (section 22 of noi-dung-can-duyet.md).
  ghostLines: {
    ask: [
      "Anh ơi… đi ra ngoài với em tí được không? Tối om thế này em sợ ma lắm 🥺",
      "Anh đứng canh cửa cho em nhé, em đi tí thôi… đừng bỏ em đấy 🥺",
      "Anh cầm đèn đi cùng em ra ngoài với, em không dám đi một mình đâu…"
    ],
    call: [
      "Anh ơi… anh còn đứng đấy không đấy?",
      "Anh đừng đi đâu đấy nhé! Nói gì đi cho em đỡ sợ…",
      "Anh ơi, đèn vẫn sáng đấy chứ? Em nghe thấy tiếng gì lạ lắm…"
    ],
    answer: [
      "Anh đây, anh vẫn đứng ngay cửa này, em cứ từ từ nhé 🔦",
      "Có anh đứng đây rồi, ma nào dám lại gần em 💪",
      "Anh đây mà, đèn vẫn sáng, anh không đi đâu cả"
    ],
    hum: [
      "♪ La la la… anh vẫn đứng đây này… ♪ (anh Khánh hát to lên cho em yên tâm)",
      "♪ Tò te tí te… ♪ Anh hát dở thế này thì ma cũng phải chạy mất dép 😆",
      "♪ Hừm hừm hừm… ♪ Em nghe thấy anh hát chưa? Anh vẫn đứng đây nhé 🎶"
    ],
    thanks: [
      "Xong rồi! Có anh canh cửa nên em chẳng sợ gì cả 🥰",
      "Cảm ơn anh nhé, mai em vẫn gọi anh đi cùng đấy 🥰",
      "Hú hồn… ôm anh cái cho hết sợ đã 🥰"
    ],
    wake: [
      "Anh ơi… anh ơi dậy đi… em buồn đi vệ sinh mà tối thế này em sợ ma lắm 🥺",
      "Anh ơi, dậy tí thôi… đưa em ra ngoài với, em không dám đi một mình đâu 🥺",
      "Anh… anh ngủ chưa? Em vừa mơ thấy ma, giờ lại buồn đi vệ sinh… đi với em nhé 🥺"
    ],
    rise: [
      "Ừm… dậy đây, dậy đây… để anh cầm đèn 😪",
      "Oáp… đi, đi nào, anh đi trước cho 😪",
      "Ma đâu mà ma… thôi được rồi, bám vào anh này 😪"
    ],
    callNight: [
      "Anh ơi! Anh còn đứng đấy không? Sao im thế?!",
      "Anh ơi… anh đừng có ngủ gật đấy nhé!",
      "Anh ơi, nói gì đi! Em nghe thấy tiếng sột soạt…"
    ],
    answerNight: [
      "Hả… à, anh đây, anh đây! Anh có ngủ đâu 😅🔦",
      "Còn, anh vẫn đứng đây, đèn vẫn sáng mà 🔦",
      "Anh đây! Ơ… anh chỉ nhắm mắt tí thôi, không ngủ đâu 😅"
    ],
    home: [
      "Rồi, ngủ tiếp đi, anh ôm em đây, ma nào dám tới 😴",
      "Lần sau cứ gọi anh nhé, đêm nào anh cũng đi cùng em 😴",
      "Ngủ ngoan, có anh nằm cạnh rồi đây 😴"
    ],
    check: [
      "Khoan, anh soi gầm giường hộ em cái đã, nhỡ có ma nấp dưới đấy thì sao 🥺",
      "Anh ơi, soi cả gầm giường với cửa sổ đi rồi em mới dám lên giường…",
      "Anh xem hộ em dưới gầm có gì không… em không dám nhìn đâu 🥺"
    ],
    clear: [
      "Gầm giường trống trơn, cửa sổ cũng chẳng có ai. Lên giường đi em 🔦",
      "Chẳng có ma nào cả, chỉ có mỗi chiếc tất anh đánh rơi thôi 😆",
      "Anh soi kỹ rồi, an toàn tuyệt đối. Ngủ thôi, anh nằm ngoài cho 💪"
    ],
    scream: [
      "Áaa! Anh ơi, có cái gì trắng trắng bay qua cửa sổ kìa!! 😱",
      "Anh ơi… ngoài cửa sổ có… có cái gì trắng toát vừa bay qua 😱",
      "Ma! Ma kìa anh!! Nó bay lơ lửng ngoài cửa sổ ấy 😱"
    ],
    reveal: [
      "Haha, cái túi ni lông mắc trên cành phượng thôi mà em 😆🔦",
      "Ma đâu mà ma, túi ni lông bị gió thổi bay thôi, nhìn này 😆",
      "Đấy, anh soi rồi nhé: túi ni lông đi chợ nhà ai bay lên đấy 😆"
    ],
    pout: [
      "Ai bảo nó trắng trắng bay bay… em giật cả mình 😤",
      "Không được cười em! Tối thế ai mà chẳng tưởng là ma 😤",
      "Thôi… lần này em tha cho cái túi đấy 😳"
    ],
    hideAsleep: [
      "Ừm… lại đây anh ôm… không có gì đâu, ngủ đi em… 😴",
      "Gió thổi thôi mà… có anh đây rồi 😴",
      "Chui vào chăn rồi à… lại đây, anh ôm cho hết sợ 😴"
    ]
  },
  // Hidden secrets (2026-12-07; nothing pays). Milestones (SpecialDays.milestone): every 100th day together and the 11th
  // of each month. banner = the greeting banner, greet = Khánh once per milestone ({n} = days / months), milestone = a
  // tap on the balloons while they are busy or asleep (monthTap: the ribbon on the 11th), selfie = the milestone photo starts, candle = Khánh brings a
  // cupcake on the 11th, candleDone = Ngọc has blown it out. wish = 11:11 / 22:22 ({t}), they wish together; wishDone =
  // Ngọc after the wish; wishAsleep = 22:22 with both asleep, Khánh mumbles. cuoi = three taps on the full moon (cuoiAsleep:
  // Khánh is asleep). Agent-written (section 23 of noi-dung-can-duyet.md).
  secretLines: {
    party: [
      "Ơ, ai bật nhạc thế? Thôi kệ, nhảy thôi em ơi! 🪩",
      "Tiệc bí mật của nhà mình! Bông cũng nhảy kìa 😂",
      "Đèn đổi màu rồi! Nắm tay anh nào, nhảy đi 💃🕺"
    ],
    partyDone: [
      "Mệt mà vui ghê 😆",
      "Lần sau lại mở tiệc nữa nhé anh! 🪩",
      "Bông nhảy còn đẹp hơn anh đấy 😝"
    ],
    banner: {
      days: "🎉 Hôm nay tròn {n} ngày bên nhau rồi đấy!",
      month: "🕯️ Hôm nay tròn {n} tháng bên nhau 💕"
    },
    greet: {
      days: [
        "Tròn {n} ngày rồi đấy em ơi! Cảm ơn em đã ở bên anh từng ấy ngày 💞",
        "{n} ngày bên nhau rồi… nhanh thật đấy. Mình chụp một tấm kỷ niệm nhé? Chạm vào chùm bóng bay ấy 🎈",
        "Hôm nay là ngày thứ {n} của hai đứa. Anh vẫn thương em như ngày đầu, à không, nhiều hơn 💞"
      ],
      month: [
        "Tròn {n} tháng rồi em ơi 🕯️ Anh có cái bánh nhỏ cho em đấy, chạm vào dải ruy băng trên cửa sổ nhé!",
        "Hôm nay mình tròn {n} tháng đấy, nhớ không? Anh nhớ 💕",
        "{n} tháng bên nhau rồi. Cảm ơn em vì tháng nào cũng có em 🕯️"
      ]
    },
    milestone: [
      "Tròn {n} ngày rồi đấy, nhanh ghê 💞",
      "Để lát nữa mình chụp ảnh kỷ niệm {n} ngày nhé 📸",
      "{n} ngày… anh vẫn muốn thêm nhiều trăm ngày nữa 💞"
    ],
    monthTap: [
      "Tròn {n} tháng rồi đấy em 💕",
      "Mai anh mang bánh tròn {n} tháng cho em nhé 🕯️",
      "{n} tháng rồi… anh nhớ từng tháng một đấy 💕"
    ],
    selfie: [
      "Nào, nhìn vào đây! Kỷ niệm {n} ngày, cười lên nào 📸",
      "Một, hai, ba… {n} ngày bên nhau! 📸💞",
      "Chụp thêm tấm nữa nhé, tấm này để dành lúc nhớ em 📸"
    ],
    candle: [
      "Tròn {n} tháng rồi, ước một điều rồi thổi nến đi em 🕯️",
      "Bánh nhỏ thôi nhưng là của hai đứa. Ước đi em 🕯️",
      "Nhắm mắt lại, ước gì đi, anh đứng đây chờ 🕯️"
    ],
    wish: [
      "{t} rồi kìa em! Nhắm mắt lại, ước một điều đi ✨",
      "Giờ đẹp thế này thì phải ước chứ! Mình cùng ước nhé ✨",
      "{t}… nhanh lên em, ước đi kẻo hết phút mất ✨"
    ],
    wishDone: [
      "Em ước rồi… nhưng không nói đâu, nói ra mất thiêng 🤫",
      "Xong! Anh ước gì thế? À thôi đừng nói, kẻo không thành 🤫",
      "Điều em ước có anh trong đấy… thế thôi 🤫"
    ],
    wishAsleep: [
      "…ừm… {t} à… anh ước… em ngủ thật ngon… 😴",
      "…ước rồi… mai anh kể… ngủ đi em… 😴",
      "…{t}… điều anh ước… đang nằm ngay bên cạnh rồi… 😴"
    ],
    cuoi: [
      "Trăng tròn kìa em, thấy chú Cuội ngồi gốc cây đa chưa? 🌕",
      "Chú Cuội lại ngồi gốc đa rồi kìa… chắc chú cũng đang nhớ ai đấy 🌕",
      "Nhìn kỹ mà xem, có cả cây đa với chú Cuội trên trăng đấy 🌕"
    ],
    cuoiAsleep: [
      "…trăng tròn à… chú Cuội… chào chú… 😴",
      "…ừm… trăng sáng thế… có chú Cuội trông cho rồi… ngủ đi em… 😴",
      "…cây đa… chú Cuội… mai anh kể em nghe… 😴"
    ],
    candleDone: [
      "Em ước rồi, nhưng không nói đâu… mà chắc anh cũng đoán được 🥰",
      "Tròn {n} tháng rồi đấy anh. Tháng sau cũng phải có bánh nhé 🥰",
      "Phù… tắt rồi! Điều ước của em có anh trong đấy 🥰"
    ]
  },
  // Daily routines in the room (room.js: Ngọc waters the plant in the morning, brings Khánh tea at his laptop in the
  // afternoon; Bông's evening zoomies and cardboard box): lines only, they pay nothing
  routineLines: {
    water: [
      "Uống nước đi nào cây ơi, mau lớn để hai đứa còn ngắm hoa nhé 🌱",
      "Sáng nào em cũng tưới đấy, không lớn nhanh là em dỗi cho xem 🌿",
      "Tưới cây xong rồi, hôm nay chắc chắn là một ngày đẹp trời 🌱"
    ],
    tea: [
      "Em pha trà cho anh à? Thương em ghê, làm việc hết cả mệt ☕",
      "Có cốc trà em pha là anh ngồi làm thêm được mấy tiếng nữa ☕💕",
      "Đang mải làm mà có người mang trà tận nơi, sướng nhất anh rồi ☕"
    ],
    zoom: [
      "Bông lại lên cơn chạy buổi tối rồi kìa em, cẩn thận kẻo vấp 😂",
      "Ơ kìa Bông, chạy gì mà như có ai đuổi thế 😂",
      "Tối nào Bông cũng chạy mấy vòng, chắc là đang tập thể dục 🐾"
    ],
    box: [
      "Em nhìn kìa, Bông chui vào hộp rồi, chỉ thò mỗi hai cái tai 📦",
      "Mua bao nhiêu đồ chơi không chơi, cứ thích mỗi cái hộp các-tông 📦😂",
      "Bông trốn trong hộp, tưởng không ai nhìn thấy đấy 📦"
    ]
  },
  reactLines: {
    study: [
      "Học xong rồi à? Giỏi quá, đập tay cái nào! 🙌",
      "Hôm nay em lại chăm học thế, anh tự hào lắm đấy 🙌",
      "Thêm mấy từ mới vào đầu rồi nhé, đập tay phát! 📚"
    ],
    banhmi: [
      "Bán hàng vất vả rồi, anh mua bánh mì về hai đứa ăn chung nhé 🥖",
      "Bà chủ quán giỏi quá, thưởng em ổ bánh mì nóng giòn này 🥖",
      "Đứng bếp cả buổi chắc đói lắm, ăn với anh một ổ nào 🥖"
    ],
    answer: [
      "Anh đọc câu trả lời của em rồi, cười suốt đây này 🥰",
      "Đọc câu em viết xong anh thấy thương em thêm một chút 📱💕",
      "Câu trả lời của em hay lắm, anh đọc đi đọc lại mấy lần rồi 🥰"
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
    pickup: [
      "Meo?! (Bông bị nhấc bổng lên, bốn chân lủng lẳng 🙀)",
      "Meeeo~ (Bông treo lơ lửng, mặt ngơ ngác nhìn em)",
      "(Bông duỗi dài người ra, đuôi đung đưa như quả lắc 🐱)"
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
      "Thôi thôi, ngộp anh rồi 😆 cho anh thở tí đã nào!",
      "Ôm chặt thế này anh hết thở luôn đấy 😆 nghỉ tí rồi ôm tiếp nhé.",
      "Phù… nóng quá, để anh quạt tí đã 😆 lát ôm tiếp.",
      "Em định ôm anh cả ngày à? Ngộp mà vẫn thích 😆"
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
    "Ơ… anh cứ nhìn em mãi thế, em ngại đấy… 🙈",
    "Thôi mà, khen mãi em đỏ hết mặt rồi đây này 🙈",
    "Hứ… trêu em vừa thôi, em xấu hổ lắm đấy…",
    "Anh nhìn gì mà nhìn, em che mặt lại bây giờ 🙈💕"
  ],
  mirrorLines: {
    ngoc: [
      "Em mặc thế này xinh quá, anh nhìn mãi không chán 😍",
      "Ai mà xinh thế này nhỉ, à người yêu anh 💕",
      "Đẹp lắm em ơi, xoay thêm một vòng cho anh ngắm nào ✨",
      "Gương ơi gương, ai xinh nhất nhà này? Ngọc chứ ai 😚"
    ],
    khanh: [
      "Anh mặc cái này trông được không em? Đẹp trai chưa 😎",
      "Áo mới đấy, em thấy anh có bảnh không? 😏",
      "Chỉnh lại cổ áo tí… thế này ra dáng người yêu Ngọc chưa em? ✨"
    ],
    bong: [
      "(Bông ngắm mình trong gương, vểnh râu ra vẻ điệu lắm 😼)",
      "Meo! (Bông xoay một vòng khoe đồ mới rồi ngồi chờ khen)",
      "(Bông chạm chân vào gương, chắc tưởng có con mèo khác xinh thế 🐱)"
    ]
  },
  clockLines: {
    morning: ["{t} rồi đấy em, ăn sáng chưa? Nhớ ăn gì nóng nóng nhé ☀️", "Mới {t} thôi, hôm nay mình cố lên nhé 💪"],
    noon: ["{t} rồi, đến giờ ăn trưa đấy, đừng bỏ bữa nhé em 🍚", "{t} rồi, ăn xong nhớ nghỉ trưa một tí nhé 😴"],
    afternoon: ["{t} rồi em ơi, uống nước đi, đừng ngồi lì một chỗ nhé 💧", "{t} rồi, chiều nay em thấy thế nào?"],
    evening: ["{t} rồi, ăn tối chưa em? Hôm nay vất vả rồi 🌙", "{t} rồi đấy, tối nay đi ngủ sớm nhé em 💕"],
    late: ["{t} rồi mà em còn thức à? Đi ngủ thôi nhé 🌙", "Đã {t} rồi đấy, nhắm mắt vào ngủ đi em…"],
    asleep: ["Zzz… mấy giờ rồi em… {t} à… ngủ tiếp đi em… zzz", "Ưm… {t} thôi mà… còn sớm, ngủ thêm đi em… zzz"]
  },
  thunderLines: {
    awake: ["Sấm to quá nhỉ, lại đây anh ôm, không sợ nhé ⛈️🤗", "Ầm một cái giật cả mình! Có anh đây rồi, đừng sợ 💕", "Mưa to sấm chớp thế này, ở trong nhà với anh cho ấm nhé ⛈️"],
    asleep: ["Suỵt… sấm thôi mà, anh ôm đây rồi, ngủ tiếp đi em… 🤗💤", "Không sao đâu, anh đây… nhắm mắt vào ngủ tiếp nhé ⛈️💤"]
  },
  togetherLines: {
    stroll: ["Đi dạo với anh một vòng nào, nắm tay anh đây 💕", "Nắm tay đi một vòng cho đỡ mỏi chân em nhé 🤝", "Tay em lạnh thế, để anh nắm cho ấm 💕"],
    tea: ["Đến giờ uống trà chiều rồi, anh pha cho em một chén nhé 🍵", "Trà nóng đây, uống cùng anh cho ấm bụng nào 🍵", "Ngồi xuống đây, anh rót trà cho em nhé ☕"],
    beanbag: ["Ngồi xuống đây với anh một lúc nào, dựa vai anh này 💕", "Nghỉ một tí đi em, ngồi sát vào anh cho ấm 🤗", "Cái ghế lười này vừa đủ cho hai đứa mình thôi đấy 😚"],
    photo: ["Đứng yên đấy, anh chụp cho em một kiểu nhé 📸", "Cười lên nào, một hai ba… tách! 📸", "Tạo dáng đi em, ảnh này anh treo lên dây ảnh luôn 📸💕"]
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
      reaction: "Cay giòn đúng điệu Hải Phòng luôn. Ăn ngon quá em 🥖"
    },
    {
      id: "tra_cuc",
      name: "Trà cúc mật ong",
      emoji: "🍵",
      cost: 2,
      xp: 5,
      reaction: "Ấm bụng ghê. Hôm nào rảnh anh xuống hai đứa đi ngồi quán thật nha!"
    },
    {
      id: "cing_house",
      name: "Matcha ô long dừa dầm",
      emoji: "🧋",
      cost: 3,
      xp: 7,
      reaction: "Chuẩn vị Cing House Thủy Nguyên rồi! Món tủ của em có khác 💚"
    },
    {
      id: "banh_da_cua",
      name: "Bánh đa cua Lạch Tray",
      emoji: "🍜",
      cost: 3,
      xp: 7,
      reaction: "Bát bánh đa cua đầy đặn ghê, ăn no lấy sức làm việc nha em 🍜"
    },
    {
      id: "cuon_thuy_nguyen",
      name: "Cuốn Thủy Nguyên",
      emoji: "🥬",
      cost: 3,
      xp: 7,
      reaction: "Cuốn Thủy Nguyên ngon thật đấy, hôm nào em nhớ dẫn anh đi ăn nhé!"
    },
    {
      id: "canh_cu",
      name: "Canh củ Hải Phòng",
      emoji: "🥣",
      cost: 2,
      xp: 5,
      reaction: "Bát canh củ thanh mát chuẩn cơm nhà luôn, cảm ơn em 🥰"
    },
    {
      id: "oc_hai_phong",
      name: "Ốc xào me / luộc",
      emoji: "🐚",
      cost: 3,
      xp: 7,
      reaction: "Nhìn thèm ghê, hôm nào anh xuống Hải Phòng dẫn em đi ăn ốc nhé 🐚"
    },
    {
      id: "banh_mi_kep",
      name: "Bánh mì kẹp đầy đặn",
      emoji: "🥪",
      cost: 2,
      xp: 5,
      reaction: "Ăn sáng đầy đủ vào nha em, đừng bỏ bữa đấy."
    },
    {
      id: "dua_dam",
      name: "Dừa dầm béo ngậy",
      emoji: "🥥",
      cost: 3,
      xp: 7,
      reaction: "Dừa dầm mát lạnh ngọt lịm luôn!"
    },
    {
      id: "keo_bim_bim",
      name: "Bim bim & Kẹo ngọt",
      emoji: "🍬",
      cost: 2,
      xp: 5,
      reaction: "Kẹo ngọt cho Sún nè, ăn ít thôi không sâu răng nha 🍬"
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

  // Wardrobe (shop tab "Tủ quần áo"): who = ngoc | khanh | bong. Looks live in sprites.js OUTFITS (same ids).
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
        "Anh ở Hà Nội vẫn nhớ em đây. Nhớ anh thì cứ nhắn tin cho anh nha.",
        "Đang ngồi làm mà tự dưng nghĩ tới em, không biết giờ này bên Hải Phòng thế nào rồi.",
        "Lúc nào rảnh cứ mở góc này lên, anh vẫn ở đây với em mà.",
        "Quen có em nhắn tin hỏi han mỗi ngày rồi, lúc bận không thấy tin nhắn là thấy thiếu thiếu.",
        "Biết tính em hay ngại rồi, nhớ anh thì cứ nói, anh nghe thấy vui mà.",
        "Ráng đợi mấy hôm nữa anh sắp xếp công việc rồi chạy xuống Hải Phòng gặp em nhé.",
        "Khi nào rảnh cứ nhắn tin cho anh, bận mấy anh cũng tranh thủ trả lời em liền.",
        "Nhớ anh thì mở ảnh hai đứa ra xem, anh cũng hay làm vậy lúc nhớ em.",
        "Hà Nội với Hải Phòng có hơn trăm cây số thôi, chạy một mạch là tới với em rồi.",
        "Tối nay gọi video cho anh nha, anh muốn nhìn mặt em một chút.",
        "Đếm ngày gặp nhau trên tờ lịch đi, mỗi ngày qua là gần anh thêm một chút đó."
      ]
    },
    tired: {
      tag: "☁️ Khi em thấy mệt",
      notes: [
        "Ở ngoài phải để ý nhiều rồi, về nói chuyện với anh thì không cần gồng nữa đâu, mệt cứ nói mệt nha.",
        "Hôm nay nhiều việc lắm hả em? Uống ngụm nước rồi nghỉ xíu đi, đừng cố quá sức.",
        "Em lúc nào cũng nhắc anh giữ sức khỏe, giờ em cũng phải tự chăm mình đàng hoàng đấy!",
        "Mệt thì cứ nhắn cho anh, đừng im im chịu một mình, có anh ngồi nghe em kể đây.",
        "Tưởng tượng bé Bông đang nằm lên đùi kêu rừ rừ cho em đỡ căng thẳng nhé.",
        "Hôm nay em làm tốt lắm rồi, gác lại nghỉ ngơi chút đi em.",
        "Tối nay đi ngủ sớm nhé, việc chưa xong để mai làm tiếp cũng được.",
        "Ăn gì nóng nóng cho ấm bụng rồi nghỉ ngơi, có gì cần anh cứ nói.",
        "Đắp chăn, bật bài nhạc nhẹ nhẹ rồi nhắm mắt nghỉ một lúc nha em.",
        "Mệt quá thì cho phép mình lười một hôm, không ai trách em đâu."
      ]
    },
    sad: {
      tag: "🌧️ Khi em thấy buồn",
      notes: [
        "Có chuyện gì buồn cứ nói với anh nhé, đừng giữ một mình trong lòng.",
        "Anh biết em hay để ý người khác rồi tự nghĩ nhiều. Nhưng với anh, chuyện của em mới là quan trọng nhất.",
        "Anh ít khi nói mấy lời hoa mỹ, nhưng có sao nói vậy và lúc nào cũng đứng về phía em.",
        "Nếu chưa muốn kể ngay cũng không sao, lúc nào em thấy nhẹ nhõm hơn thì nói với anh cũng được.",
        "Em hiền lành tốt tính vậy rồi nên đừng tự làm mình buồn vì mấy chuyện không đáng nhé.",
        "Thôi đừng buồn nữa, vào đây vuốt mèo Bông một tí cho khuây khỏa nha.",
        "Buồn thì khóc một chút cũng được, xong rồi nhắn anh, anh ở đây.",
        "Chuyện gì rồi cũng qua, mình cùng nhau từ từ giải quyết nhé.",
        "Em không cần lúc nào cũng mạnh mẽ đâu, có anh cho em dựa rồi.",
        "Hít một hơi thật sâu, uống cốc nước ấm, rồi kể anh nghe từ đầu nha."
      ]
    },
    playful: {
      tag: "😜 Góc Nhí Nhố của 2 đứa",
      notes: [
        "Hỏi thật nha: Ăn cơm chưa? Không được trả lời nhây đấy! 😆",
        "Đi đường chạy chậm thôi đấy nhé, 'tôi bay mà' ít thôi kẻo anh lo!",
        "Hôm nay có giận dỗi vu vơ gì nữa không đó? Yên tâm, anh chỉ có mỗi em thôi.",
        "Bé Bông vừa kiểm tra thấy hôm nay em chưa ăn kẹo. Mau nạp đường ngay!",
        "Thèm trà cúc, bánh mì cay hay ốc thì cứ ghi sổ ra, hôm nào gặp anh dắt đi ăn bù nha.",
        "Đang cười tủm tỉm đọc mấy dòng này đúng không? Bắt quả tang nhé!",
        "Báo cáo: hôm nay anh nhớ em 100 lần rồi, còn em nhớ anh mấy lần? 😏",
        "Ai đó dạo này hay thức khuya xem phim đúng không? Bắt quả tang lần hai nha 😆",
        "Bông nhờ anh nhắn: 'Sen ơi, pate của em đâu?' 🐱",
        "Hôm nay mà chưa cười cái nào là bị phạt ôm anh 10 cái đó nha!"
      ]
    }
  },

  secretLetters: [
    {
      id: "letter_1",
      title: "Thư 1: Ngày 11/02 & ấn tượng đầu tiên",
      unlockLevel: 1,
      unlockDesc: "Mở sẵn từ ngày đầu như lời chào mừng",
      body: `Hồi mới quen nhau hôm 11/02 trên Facebook Dating, ấn tượng đầu tiên của anh là em hiền, ít nói và có vẻ hay ngại. Nhưng càng nói chuyện, anh càng nhận ra đằng sau sự rụt rè đó là một cô gái rất chân thành, thật thà và biết để ý đến cảm xúc của người khác.

Anh nhớ những hôm em chủ động nhắn tin hỏi han chuyện công việc, rồi lúc nào cũng dặn anh phải ăn uống đúng giờ, giữ sức khỏe. Những sự quan tâm bình dị, nhỏ xíu ấy lại là điều làm anh nhớ mãi.

Cảm ơn em vì từ ngày ấy đến giờ vẫn kiên nhẫn ở lại trò chuyện cùng một đứa đôi lúc hơi khô khan và ít nói lời hoa mỹ như anh.`,
      sign: "— Khánh (Hà Nội) —"
    },
    {
      id: "letter_2",
      title: "Thư 2: 'Trẻ hiểu chuyện' & hũ kẹo riêng cho em",
      unlockLevel: 4,
      reqHugs: 5,
      unlockDesc: "Đạt Cấp 4 thân mật & ôm anh ít nhất 5 lần",
      body: `Có lần em đùa bảo với anh rằng em là "trẻ không có kẹo", vì người ta hay nói đứa trẻ nào hiểu chuyện thì thường chịu nhiều thiệt thòi nhất. Nghe em nói câu đấy, anh vừa thấy buồn cười nhưng vừa thấy thương nhiều hơn.

Anh biết tính em sống tình cảm, lúc nào cũng sợ làm phiền người xung quanh, có chuyện gì buồn hay mệt mỏi cũng hay nén lại một mình rồi tự gánh lấy. Nhưng em nhớ này: ở cạnh anh, em không cần phải cố gồng mình làm một người lớn hiểu chuyện đâu.

Thích gì cứ nói, mệt cứ than, muốn nhõng nhẽo hay bắt nạt anh một chút cũng chẳng sao cả. Kẹo ở ngoài đời có thể khó kiếm, nhưng trong góc nhỏ này và trong lòng anh, kẹo lúc nào cũng để sẵn dành riêng cho em.`,
      sign: "— Khánh —"
    },
    {
      id: "letter_3",
      title: "Thư 3: 100 cây số Hà Nội ↔ Hải Phòng",
      unlockLevel: 8,
      reqDecor: 3,
      unlockDesc: "Đạt Cấp 8 thân mật & sắm ít nhất 3 món đồ phòng",
      body: `Anh ở Hà Nội, em ở Hải Phòng. Hơn 100 cây số không hẳn là quá xa, nhưng những ngày cả hai đứa đều bận rộn với công việc thì cũng chỉ biết nhìn màn hình điện thoại nhắn vài ba tin hỏi thăm nhau.

Nhiều lúc tan làm về, đi giữa đường phố Hà Nội đông đúc, anh lại tự hỏi không biết bên Hải Phòng lúc này em đã tan ca chưa, đi đường có an toàn không, hay lại đang lượn lờ đâu đó.

Mỗi lần sắp xếp được công việc để chạy xe xuống Hải Phòng gặp em, được nghe em dẫn đi ăn bánh đa cua Lạch Tray, cuốn Thủy Nguyên, hay ngồi uống cốc trà cúc ấm nóng, anh đều thấy mọi mệt mỏi của chuyến đi tan biến hết. Khoảng cách địa lý có thể là thử thách, nhưng chỉ cần hai đứa cùng hướng về nhau thì chẳng có con đường nào là xa cả.`,
      sign: "— Khánh —"
    },
    {
      id: "letter_4",
      title: "Thư 4: Những câu trêu & tính hay nghĩ ngợi",
      unlockLevel: 12,
      reqJars: 8,
      unlockDesc: "Đạt Cấp 12 thân mật & mở Lọ lời nhắn ít nhất 8 lần",
      body: `Anh thích nhất là những lúc em thoải mái trêu đùa anh. Hỏi ăn cơm chưa thì trả lời nhây, đi đường thì cứ bảo "tôi bay mà" làm anh ngồi từ xa mà cứ phải dặn đi chậm lại mãi.

Nhưng anh cũng biết, em là đứa ngoài mặt thì cười đùa thế thôi chứ trong đầu hay suy nghĩ linh tinh lắm. Đôi khi một chuyện nhỏ xíu cũng làm em để tâm rồi tự buồn một mình.

Anh không phải kiểu người khéo ăn khéo nói, tính anh thẳng thắn và ghét sự giả dối. Nhưng một khi anh đã chọn ở bên cạnh em, thì mọi buồn vui, lo lắng của em anh đều muốn san sẻ. Có chuyện gì cứ trút hết vào anh, lúc nào anh cũng đứng về phía em mà.`,
      sign: "— Khánh —"
    },
    {
      id: "letter_5",
      title: "Thư 5: Góc nhỏ bình yên & cảm ơn em",
      unlockLevel: 18,
      reqDecor: 8,
      unlockDesc: "Đạt Cấp 18 thân mật & sắm trọn bộ 8 món trang trí phòng",
      body: `Nếu em đang mở được lá thư này, chắc hẳn em đã gắn bó với góc nhỏ này rất nhiều ngày rồi, và căn phòng của chúng mình cũng đã có đủ ấm áp với bé Bông, chiếc giường nệm, bàn trà cúc và những món đồ nhỏ xinh.

Anh tự tay làm cái app nhỏ này, ngồi vẽ từng nét áo polo đen, góc phòng quen thuộc, cành hoa phượng đỏ ngoài cửa sổ Hải Phòng, chỉ với một mong muốn giản dị: mỗi khi em đi làm về mệt mỏi, hay những lúc không có anh ở bên, em mở góc này lên sẽ cảm thấy lòng mình được an yên một chút.

Cảm ơn em vì đã đến bên anh, cho anh một người để nhớ mỗi ngày, một lý do để cố gắng hơn trong cuộc sống. Dù sau này có thế nào, anh vẫn luôn ở đây làm điểm tựa vững chãi cho em. Chúc Sún của anh luôn bình an và mỉm cười thật nhiều nhé.`,
      sign: "— Khánh (Hà Nội) —"
    },
    {
      id: "letter_6",
      title: "Thư 6: Em có đang ổn đấy chứ?",
      unlockLevel: 1,
      unlockDesc: "Mở sẵn để gửi lời hỏi thăm tới em",
      body: `Em thân mến,

Dạo này em có đang ổn đấy chứ? Công việc và mọi chuyện xung quanh có làm em mệt lắm không, nhớ ăn uống với nghỉ ngơi đầy đủ nha.

Anh ở đây vẫn hay nghĩ tới em, không biết bây giờ em còn nhớ anh không? Thấy nhớ thì nhắn lại anh ná, anh vẫn chờ em đấy.`,
      sign: "Lâm Thanh Cao"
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
      desc: "Sưu tầm đủ cả 8 món đồ trang trí",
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
    { id: "moments_20", name: "Cuốn sổ dày dần", desc: "Thấy 20 khoảnh khắc trong Sổ khoảnh khắc", reward: 60, emoji: "📔" }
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
    "Em viết xong rồi hả? Gửi anh đọc với, anh tò mò lắm đó 👀",
    "Câu trả lời này anh muốn đọc ghê, bấm gửi cho anh nha 💌",
    "Cảm ơn em đã kể anh nghe nha, mai lại có câu hỏi mới đó ✨",
    "Đọc câu trả lời của em là anh thấy vui rồi, nhớ gửi anh nha 😊",
    "Hay quá, câu này để dành gặp nhau anh hỏi thêm nhé 💕",
    "Anh đợi đọc đó, mai mình trả lời tiếp câu mới nha em 🌙",
    "Ghi lại thế này sau này đọc lại chắc vui lắm, cảm ơn em ✨",
    "Câu trả lời đáng yêu ghê, gửi anh đọc ngay đi 🥰"
  ],

  // Khánh's lines for the wall calendar (tap it). {days} = days left. Agent-written copy: the owner should proofread it.
  meetLines: {
    far: [
      "Còn {days} ngày nữa là gặp em rồi, anh đếm từng ngày luôn đó 📅",
      "{days} ngày nữa thôi, em nhớ ăn uống đầy đủ để gặp anh thật xinh nha 💕",
      "Lịch trên tường còn {days} ngày, sáng nào anh cũng gạch thêm một ô ✏️"
    ],
    soon: [
      "Chỉ còn {days} ngày nữa thôi! Em muốn đi ăn gì để anh tìm trước nè? 🍜",
      "Tuần này gặp nhau rồi, Bông còn hồi hộp hơn cả anh 🐱",
      "{days} ngày nữa thôi, anh bắt đầu thấy nôn nao rồi đó 💓"
    ],
    tomorrow: [
      "Mai gặp nhau rồi! Tối nay ngủ sớm nha em 😴💕",
      "Chỉ còn một đêm nữa thôi, anh hồi hộp không ngủ được luôn 🙈"
    ],
    today: [
      "Hôm nay gặp nhau rồi! Đi đường cẩn thận, tới nơi nhắn anh liền nha 💕",
      "Hà Nội ↔ Hải Phòng hôm nay chỉ còn 0 km thôi ✨"
    ],
    banner: "💕 Hôm nay hai đứa gặp nhau rồi! Hà Nội ↔ Hải Phòng chỉ còn 0 km ✨",
    greeting: "Hôm nay gặp nhau rồi nè! Đi đường nhớ cẩn thận, tới nơi nhắn anh liền nha 💕"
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
      speech: "Năm mới chúc Ngọc luôn vui vẻ, nhiều sức khỏe, mọi điều thuận lợi và bớt bắt nạt anh lại nhé! 😂 Lì xì cho em +88 🍬 đầu năm lấy may nè! 🧧",
      quotes: [
        "Tết bên Hải Phòng lạnh không em? Ra đường nhớ mặc áo ấm vào nha 🌸",
        "Năm mới bớt bắt nạt anh lại nhé!",
        "Bé Bông cũng chúc chị Ngọc năm mới ăn ngoan chóng lớn, ngoan ngoãn nha 🐱",
        "Đợi mấy hôm nữa anh phi từ Hà Nội xuống Hải Phòng lì xì trực tiếp cho em nha! 🧧",
        "Năm mới chúc hai đứa mình luôn gắn bó, cùng nhau cố gắng nha em 💕",
        "Năm mới chúc em luyện nói chuẩn L với N nha, hết Tết là không được nói ngọng nữa đâu 👒"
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
      speech: "Chúc mừng sinh nhật em nhé (15/04)! Thêm tuổi mới chúc Ngọc luôn vui vẻ, mạnh khỏe, bớt suy nghĩ linh tinh. Hôm nay không cần làm 'trẻ hiểu chuyện' nữa, thích gì cứ bảo anh nha! Tặng em +50 🍬 trong hũ trước nè 🎂"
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
      speech: "Hôm nay sinh nhật anh nè! Sinh đúng ngày Quốc tế Thiếu nhi luôn. Tặng em +30 🍬 mừng sinh nhật anh cùng bé Bông nha! 🎂"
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
      speech: "Hôm nay lại tới 11/02 rồi nè! Tính từ ngày đầu nói chuyện trên Facebook Dating tới giờ cũng được {days} ngày rồi đó. Tặng em +50 🍬 với cả cái ôm thật chặt nha! 💕"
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
      speech: "Giáng Sinh an lành nha em yêu! Trời mùa đông lạnh lắm, ra đường nhớ quàng khăn ấm vào nhé. Anh tặng Ngọc hộp quà Giáng Sinh +60 🍬 ngọt ngào nè! 🎁🎄",
      quotes: [
        "Noel này bên Hải Phòng lạnh không em? Ra đường nhớ mặc áo phao dày với quàng khăn ấm nhé 🧣",
        "Ước gì Noel này được ở cạnh nắm tay em đi dạo Nhà thờ lớn Hải Phòng nhỉ 🎄",
        "Bé Bông cũng được đội mũ ông già Noel đỏ chót nè, trông yêu chưa! 🎅🐱",
        "Giáng Sinh ấm áp nha cô gái nhỏ của anh 💕",
        "Noel năm nay dù hai đứa ở hai thành phố nhưng trái tim anh lúc nào cũng hướng về em ✨",
        "Cây thông Noel trong phòng sáng đèn lung linh ghê, chúc Ngọc lúc nào cũng rạng rỡ nha 🌟"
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
      speech: "Valentine vui vẻ nha em! Hôm nay anh chưa ở cạnh được thì gửi tạm hộp socola +40 🍬 vào hũ trước, gặp nhau anh bù cho em cái ôm thật lâu nha 💝",
      quotes: [
        "Valentine này anh chỉ muốn được nắm tay em đi dạo thôi à 💝",
        "Hộp socola trong phòng là của em hết, không chia cho Bông đâu nha 🍫",
        "Hà Nội với Hải Phòng có xa mấy thì hôm nay anh vẫn nghĩ về em đầu tiên 💕",
        "Bé Bông cũng chúc chị Ngọc Valentine vui vẻ nè, meo 🐱💝",
        "Cảm ơn em đã chọn anh nha, cô gái của anh 🌹"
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
      speech: "8/3 vui vẻ nha em! Anh đặt sẵn bó hoa trong phòng với +30 🍬 cho em rồi đó. Hôm nay em không cần làm gì hết, chỉ cần vui thôi nha 💐",
      quotes: [
        "Bó hoa trong phòng là anh chọn cho em đó, thích không? 💐",
        "Chúc cô gái của anh luôn cười tươi như hôm nay nha 🌷",
        "Hôm nay em được quyền bắt nạt anh gấp đôi đó 😆",
        "Bé Bông cũng tặng chị Ngọc một bông hoa nè 🐱🌸"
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
      speech: "20/10 vui vẻ nha cô gái Hải Phòng của anh! Tặng em bó hoa với +30 🍬 nè. Cảm ơn em lúc nào cũng dễ thương với anh nha 🌷",
      quotes: [
        "Ngày của em mà, hôm nay em là nhất 🌷",
        "Anh mong em lúc nào cũng được yêu thương, không chỉ riêng hôm nay đâu 💕",
        "Hoa trong phòng nở đẹp như em vậy đó 💐",
        "Bé Bông dặn anh hôm nay phải chiều chị Ngọc hết mức 🐱"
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
      speech: "Trung thu vui vẻ nha em! Anh treo đèn ông sao trong phòng với để sẵn đĩa bánh +30 🍬 rồi đó. Tối nay ngắm trăng nhớ nghĩ tới anh nha 🌕",
      quotes: [
        "Trăng rằm tháng Tám tròn ghê, ước gì được ngắm cùng em 🌕",
        "Em thích bánh nướng hay bánh dẻo hơn? Lần sau anh mang xuống cho 🥮",
        "Đèn ông sao anh treo trong phòng đó, đẹp không em? 🏮",
        "Bé Bông đòi rước đèn mà sợ lửa nên chỉ đứng nhìn thôi 🐱",
        "Hà Nội với Hải Phòng chung một ông trăng, nên anh thấy gần em hơn chút rồi ✨"
      ]
    }
  }
};
