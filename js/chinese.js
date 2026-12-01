window.ChineseApp = (() => {
  const HSK_DATA = {
    hsk1: [
      {
        hanzi: "爱",
        pinyin: "ài",
        type: "Động từ",
        meaning: "Yêu, thương yêu",
        example: "我爱你，无论什么时候。",
        examplePinyin: "Wǒ ài nǐ, wúlùn shénme shíhou.",
        exampleMeaning: "Anh yêu em, bất kể khi nào."
      },
      {
        hanzi: "喜欢",
        pinyin: "xǐhuan",
        type: "Động từ",
        meaning: "Thích, yêu thích",
        example: "我喜欢看着你笑的样子。",
        examplePinyin: "Wǒ xǐhuan kànzhe nǐ xiào de yàngzi.",
        exampleMeaning: "Anh thích ngắm nhìn dáng vẻ em mỉm cười."
      },
      {
        hanzi: "想",
        pinyin: "xiǎng",
        type: "Động từ",
        meaning: "Nghĩ, nhớ, muốn",
        example: "在河内，我每天都在想你。",
        examplePinyin: "Zài Hénèi, wǒ měitiān dōu zài xiǎng nǐ.",
        exampleMeaning: "Ở Hà Nội, mỗi ngày anh đều nhớ về em."
      },
      {
        hanzi: "家",
        pinyin: "jiā",
        type: "Danh từ",
        meaning: "Nhà, gia đình",
        example: "有你在的地方就是家。",
        examplePinyin: "Yǒu nǐ zài de dìfang jiù shì jiā.",
        exampleMeaning: "Nơi nào có em, nơi đó chính là nhà."
      },
      {
        hanzi: "喝",
        pinyin: "hē",
        type: "Động từ",
        meaning: "Uống",
        example: "天气凉了，多喝点温水。",
        examplePinyin: "Tiānqì liáng le, duō hē diǎn wēn shuǐ.",
        exampleMeaning: "Trời se lạnh rồi, nhớ uống nhiều nước ấm nhé."
      },
      {
        hanzi: "吃",
        pinyin: "chī",
        type: "Động từ",
        meaning: "Ăn",
        example: "去海防我带你去吃好吃的。",
        examplePinyin: "Qù Hǎifáng wǒ dài nǐ qù chī hǎochī de.",
        exampleMeaning: "Xuống Hải Phòng anh sẽ dắt em đi ăn món ngon."
      },
      {
        hanzi: "猫",
        pinyin: "māo",
        type: "Danh từ",
        meaning: "Mèo",
        example: "小猫在阳光下睡得很香。",
        examplePinyin: "Xiǎomāo zài yángguāng xià shuì de hěn xiāng.",
        exampleMeaning: "Chú mèo con ngủ rất say dưới ánh nắng ấm."
      },
      {
        hanzi: "天气",
        pinyin: "tiānqì",
        type: "Danh từ",
        meaning: "Thời tiết",
        example: "今天天气很好，心情也很好。",
        examplePinyin: "Jīntiān tiānqì hěn hǎo, xīnlíng yě hěn hǎo.",
        exampleMeaning: "Hôm nay thời tiết đẹp, tâm trạng cũng rất vui."
      },
      {
        hanzi: "漂亮",
        pinyin: "piàoliang",
        type: "Tính từ",
        meaning: "Xinh đẹp, đẹp đẽ",
        example: "你在我心中永远最漂亮。",
        examplePinyin: "Nǐ zài wǒ xīn zhōng yǒngyuǎn zuì piàoliang.",
        exampleMeaning: "Trong lòng anh, em luôn là người xinh đẹp nhất."
      },
      {
        hanzi: "朋友",
        pinyin: "péngyou",
        type: "Danh từ",
        meaning: "Bạn bè, người bạn",
        example: "从朋友变成最亲密的人。",
        examplePinyin: "Cóng péngyou biànchéng zuì qīnmì de rén.",
        exampleMeaning: "Từ bạn bè dần trở thành người thân thương nhất."
      },
      {
        hanzi: "见",
        pinyin: "jiàn",
        type: "Động từ",
        meaning: "Gặp, thấy",
        example: "很期待周末能见到你。",
        examplePinyin: "Hěn qīdài zhōumò néng jiàndào nǐ.",
        exampleMeaning: "Rất mong chờ cuối tuần có thể được gặp em."
      },
      {
        hanzi: "听",
        pinyin: "tīng",
        type: "Động từ",
        meaning: "Nghe",
        example: "我想听听你的声音。",
        examplePinyin: "Wǒ xiǎng tīngting nǐ de shēngyīn.",
        exampleMeaning: "Anh muốn lắng nghe giọng nói của em."
      },
      {
        hanzi: "说",
        pinyin: "shuō",
        type: "Động từ",
        meaning: "Nói",
        example: "有心事就跟我说，好吗？",
        examplePinyin: "Yǒu xīnshì jiù gēn wǒ shuō, hǎo ma?",
        exampleMeaning: "Có tâm sự gì cứ kể với anh, được không?"
      },
      {
        hanzi: "学习",
        pinyin: "xuéxí",
        type: "Động từ",
        meaning: "Học tập, rèn luyện",
        example: "每天学习一点点，就会进步很多。",
        examplePinyin: "Měitiān xuéxí yī diǎndiǎn, jiù huì jìnbù hěn duō.",
        exampleMeaning: "Mỗi ngày học một chút thôi là sẽ tiến bộ rất nhiều."
      },
      {
        hanzi: "明天",
        pinyin: "míngtiān",
        type: "Danh từ",
        meaning: "Ngày mai",
        example: "明天会是美好的一天。",
        examplePinyin: "Míngtiān huì shì měihǎo de yī tiān.",
        exampleMeaning: "Ngày mai chắc chắn sẽ là một ngày tuyệt vời."
      },
      {
        hanzi: "早上",
        pinyin: "zǎoshang",
        type: "Danh từ",
        meaning: "Buổi sáng",
        example: "早上好，记得吃早饭哦。",
        examplePinyin: "Zǎoshang hǎo, jìde chī zǎofàn o.",
        exampleMeaning: "Chào buổi sáng, nhớ ăn sáng đầy đủ nha."
      },
      {
        hanzi: "晚上",
        pinyin: "wǎnshang",
        type: "Danh từ",
        meaning: "Buổi tối",
        example: "晚上别熬夜，早点睡。",
        examplePinyin: "Wǎnshang bié áoyè, zǎodiǎn shuì.",
        exampleMeaning: "Buổi tối đừng thức khuya, ngủ sớm đi em."
      },
      {
        hanzi: "谢谢",
        pinyin: "xièxie",
        type: "Động từ",
        meaning: "Cảm ơn",
        example: "谢谢你来到我的世界里。",
        examplePinyin: "Xièxie nǐ láidào wǒ de shìjiè lǐ.",
        exampleMeaning: "Cảm ơn em đã bước vào thế giới của anh."
      }
    ,
      {
      "hanzi": "你好",
      "pinyin": "nǐ hǎo",
      "type": "Thán từ",
      "meaning": "Chào bạn, xin chào",
      "example": "你好，很高兴在 Facebook Dating 遇见你。",
      "examplePinyin": "Nǐ hǎo, hěn gāoxìng zài Facebook Dating yùjiàn nǐ.",
      "exampleMeaning": "Xin chào, rất vui được gặp em ngày hôm đó."
},
      {
      "hanzi": "不客气",
      "pinyin": "bù kèqi",
      "type": "Cụm từ",
      "meaning": "Đừng khách sáo, không có chi",
      "example": "不客气，为你做什么我都乐意。",
      "examplePinyin": "Bú kèqi, wèi nǐ zuò shénme wǒ dōu lèyì.",
      "exampleMeaning": "Không có chi, làm gì cho em anh cũng vui lòng."
},
      {
      "hanzi": "再见",
      "pinyin": "zàijiàn",
      "type": "Động từ",
      "meaning": "Tạm biệt, hẹn gặp lại",
      "example": "每次说再见，我都已经开始想你了。",
      "examplePinyin": "Měicì shuō zàijiàn, wǒ dōu yǐjīng kāishǐ xiǎng nǐ le.",
      "exampleMeaning": "Mỗi lần nói tạm biệt, lòng anh đã bắt đầu nhớ em rồi."
},
      {
      "hanzi": "今天",
      "pinyin": "jīntiān",
      "type": "Danh từ",
      "meaning": "Hôm nay",
      "example": "今天也是超级喜欢你的一天。",
      "examplePinyin": "Jīntiān yě shì chāojí xǐhuan nǐ de yī tiān.",
      "exampleMeaning": "Hôm nay cũng là một ngày anh thương em thật nhiều."
},
      {
      "hanzi": "昨天",
      "pinyin": "zuótiān",
      "type": "Danh từ",
      "meaning": "Hôm qua",
      "example": "昨天的回忆很甜，今天也是。",
      "examplePinyin": "Zuótiān de huíyì hěn tián, jīntiān yě shì.",
      "exampleMeaning": "Kỷ niệm hôm qua thật ngọt ngào, và hôm nay cũng vậy."
},
      {
      "hanzi": "月",
      "pinyin": "yuè",
      "type": "Danh từ",
      "meaning": "Tháng, mặt trăng",
      "example": "二月十一日是我们相识的特别日子。",
      "examplePinyin": "Èryuè shíyī rì shì wǒmen xiāngshí de tèbié rìzi.",
      "exampleMeaning": "Ngày 11 tháng 2 là ngày kỷ niệm thật đặc biệt của hai đứa."
},
      {
      "hanzi": "日",
      "pinyin": "rì",
      "type": "Danh từ",
      "meaning": "Ngày, mặt trời",
      "example": "和你在一起的每一日都很珍贵。",
      "examplePinyin": "Hé nǐ zài yīqǐ de měi yī rì dōu hěn zhēnguì.",
      "exampleMeaning": "Mỗi một ngày được ở bên em đều vô cùng quý giá."
},
      {
      "hanzi": "高兴",
      "pinyin": "gāoxìng",
      "type": "Tính từ",
      "meaning": "Vui vẻ, phấn khởi",
      "example": "收到你的消息我就特别高兴。",
      "examplePinyin": "Shōudào nǐ de xiāoxi wǒ jiù tèbié gāoxìng.",
      "exampleMeaning": "Nhận được tin nhắn của em là lòng anh vui như mở cờ."
},
      {
      "hanzi": "冷",
      "pinyin": "lěng",
      "type": "Tính từ",
      "meaning": "Lạnh",
      "example": "天气冷了，出门记得多穿衣服。",
      "examplePinyin": "Tiānqì lěng le, chūmén jìde duō chuān yīfu.",
      "exampleMeaning": "Trời trở lạnh rồi, ra đường nhớ mặc thật ấm nha em."
},
      {
      "hanzi": "热",
      "pinyin": "rè",
      "type": "Tính từ",
      "meaning": "Nóng, nhiệt tình",
      "example": "喝一口热茶，心里暖暖的。",
      "examplePinyin": "Hē yī kǒu rè chá, xīn lǐ nuǎnnuǎn de.",
      "exampleMeaning": "Uống một ngụm trà nóng, trong lòng thấy ấm áp hẳn."
},
      {
      "hanzi": "米饭",
      "pinyin": "mǐfàn",
      "type": "Danh từ",
      "meaning": "Cơm",
      "example": "记得按时吃米饭，不要饿肚子哦。",
      "examplePinyin": "Jìde ànshí chī mǐfàn, bù yào è dùzi o.",
      "exampleMeaning": "Nhớ ăn cơm đúng giờ, đừng để bụng đói nhé em."
},
      {
      "hanzi": "水",
      "pinyin": "shuǐ",
      "type": "Danh từ",
      "meaning": "Nước",
      "example": "工作再忙也要记得多喝水。",
      "examplePinyin": "Gōngzuò zài máng yě yào jìde duō hē shuǐ.",
      "exampleMeaning": "Công việc có bận rộn cũng nhớ uống nhiều nước vào nha."
},
      {
        hanzi: "看",
        pinyin: "kàn",
        type: "Động từ",
        meaning: "Xem, nhìn, ngắm",
        example: "我们晚上一起看星星吧。",
        examplePinyin: "Wǒmen wǎnshang yīqǐ kàn xīngxing ba.",
        exampleMeaning: "Tối nay mình cùng ngắm sao nhé."
      },
      {
        hanzi: "买",
        pinyin: "mǎi",
        type: "Động từ",
        meaning: "Mua",
        example: "我给你买了一杯奶茶。",
        examplePinyin: "Wǒ gěi nǐ mǎile yī bēi nǎichá.",
        exampleMeaning: "Anh mua cho em một cốc trà sữa rồi nè."
      },
      {
        hanzi: "电影",
        pinyin: "diànyǐng",
        type: "Danh từ",
        meaning: "Phim, điện ảnh",
        example: "周末我们去看电影，好吗？",
        examplePinyin: "Zhōumò wǒmen qù kàn diànyǐng, hǎo ma?",
        exampleMeaning: "Cuối tuần mình đi xem phim nhé, được không?"
      },
      {
        hanzi: "飞机",
        pinyin: "fēijī",
        type: "Danh từ",
        meaning: "Máy bay",
        example: "以后我们坐飞机去旅行吧。",
        examplePinyin: "Yǐhòu wǒmen zuò fēijī qù lǚxíng ba.",
        exampleMeaning: "Sau này mình cùng đi máy bay du lịch nhé."
      },
      {
        hanzi: "火车站",
        pinyin: "huǒchēzhàn",
        type: "Danh từ",
        meaning: "Ga tàu hỏa",
        example: "我在火车站等你。",
        examplePinyin: "Wǒ zài huǒchēzhàn děng nǐ.",
        exampleMeaning: "Anh đợi em ở ga tàu."
      },
      {
        hanzi: "医生",
        pinyin: "yīshēng",
        type: "Danh từ",
        meaning: "Bác sĩ",
        example: "不舒服就要去看医生，知道吗？",
        examplePinyin: "Bù shūfu jiù yào qù kàn yīshēng, zhīdào ma?",
        exampleMeaning: "Không khỏe thì phải đi khám bác sĩ, biết chưa?"
      },
      {
        hanzi: "学校",
        pinyin: "xuéxiào",
        type: "Danh từ",
        meaning: "Trường học",
        example: "你今天在学校累不累？",
        examplePinyin: "Nǐ jīntiān zài xuéxiào lèi bu lèi?",
        exampleMeaning: "Hôm nay ở trường em có mệt không?"
      },
      {
        hanzi: "工作",
        pinyin: "gōngzuò",
        type: "Động từ/Danh từ",
        meaning: "Làm việc, công việc",
        example: "工作再忙，也要好好吃饭。",
        examplePinyin: "Gōngzuò zài máng, yě yào hǎohāo chīfàn.",
        exampleMeaning: "Công việc bận đến mấy cũng phải ăn uống đàng hoàng nha."
      },
      {
        hanzi: "睡觉",
        pinyin: "shuìjiào",
        type: "Động từ",
        meaning: "Ngủ, đi ngủ",
        example: "很晚了，快去睡觉吧。",
        examplePinyin: "Hěn wǎn le, kuài qù shuìjiào ba.",
        exampleMeaning: "Muộn rồi, em mau đi ngủ đi."
      },
      {
        hanzi: "打电话",
        pinyin: "dǎ diànhuà",
        type: "Cụm từ",
        meaning: "Gọi điện thoại",
        example: "下班以后我给你打电话。",
        examplePinyin: "Xiàbān yǐhòu wǒ gěi nǐ dǎ diànhuà.",
        exampleMeaning: "Tan làm anh sẽ gọi điện cho em."
      },
      {
        hanzi: "回",
        pinyin: "huí",
        type: "Động từ",
        meaning: "Về, quay về",
        example: "你什么时候回家？",
        examplePinyin: "Nǐ shénme shíhou huí jiā?",
        exampleMeaning: "Khi nào em về nhà?"
      },
      {
        hanzi: "来",
        pinyin: "lái",
        type: "Động từ",
        meaning: "Đến, tới",
        example: "我下个星期来海防看你。",
        examplePinyin: "Wǒ xià ge xīngqī lái Hǎifáng kàn nǐ.",
        exampleMeaning: "Tuần sau anh đến Hải Phòng thăm em."
      },
      {
        hanzi: "去",
        pinyin: "qù",
        type: "Động từ",
        meaning: "Đi",
        example: "你想去哪儿玩？",
        examplePinyin: "Nǐ xiǎng qù nǎr wán?",
        exampleMeaning: "Em muốn đi đâu chơi?"
      },
      {
        hanzi: "坐",
        pinyin: "zuò",
        type: "Động từ",
        meaning: "Ngồi; đi (xe, tàu)",
        example: "坐在你身边，我很开心。",
        examplePinyin: "Zuò zài nǐ shēnbiān, wǒ hěn kāixīn.",
        exampleMeaning: "Được ngồi bên cạnh em, anh vui lắm."
      },
      {
        hanzi: "住",
        pinyin: "zhù",
        type: "Động từ",
        meaning: "Ở, sống",
        example: "我住在河内，你住在海防。",
        examplePinyin: "Wǒ zhù zài Hénèi, nǐ zhù zài Hǎifáng.",
        exampleMeaning: "Anh ở Hà Nội, em ở Hải Phòng."
      },
      {
        hanzi: "写",
        pinyin: "xiě",
        type: "Động từ",
        meaning: "Viết",
        example: "我想给你写一封信。",
        examplePinyin: "Wǒ xiǎng gěi nǐ xiě yī fēng xìn.",
        exampleMeaning: "Anh muốn viết cho em một lá thư."
      },
      {
        hanzi: "菜",
        pinyin: "cài",
        type: "Danh từ",
        meaning: "Món ăn; rau",
        example: "你做的菜最好吃。",
        examplePinyin: "Nǐ zuò de cài zuì hǎochī.",
        exampleMeaning: "Món em nấu là ngon nhất."
      },
      {
        hanzi: "茶",
        pinyin: "chá",
        type: "Danh từ",
        meaning: "Trà",
        example: "下午我们一起喝茶吧。",
        examplePinyin: "Xiàwǔ wǒmen yīqǐ hē chá ba.",
        exampleMeaning: "Chiều nay mình cùng uống trà nhé."
      },
      {
        hanzi: "苹果",
        pinyin: "píngguǒ",
        type: "Danh từ",
        meaning: "Quả táo",
        example: "每天吃一个苹果，身体好。",
        examplePinyin: "Měitiān chī yī ge píngguǒ, shēntǐ hǎo.",
        exampleMeaning: "Mỗi ngày ăn một quả táo, sức khỏe sẽ tốt."
      },
      {
        hanzi: "衣服",
        pinyin: "yīfu",
        type: "Danh từ",
        meaning: "Quần áo",
        example: "天冷了，多穿点儿衣服。",
        examplePinyin: "Tiān lěng le, duō chuān diǎnr yīfu.",
        exampleMeaning: "Trời lạnh rồi, em mặc thêm áo vào nhé."
      },
      {
        hanzi: "钱",
        pinyin: "qián",
        type: "Danh từ",
        meaning: "Tiền",
        example: "钱不重要，你最重要。",
        examplePinyin: "Qián bù zhòngyào, nǐ zuì zhòngyào.",
        exampleMeaning: "Tiền không quan trọng, em mới là quan trọng nhất."
      },
      {
        hanzi: "现在",
        pinyin: "xiànzài",
        type: "Danh từ",
        meaning: "Bây giờ, hiện tại",
        example: "你现在在做什么？",
        examplePinyin: "Nǐ xiànzài zài zuò shénme?",
        exampleMeaning: "Bây giờ em đang làm gì thế?"
      },
      {
        hanzi: "中午",
        pinyin: "zhōngwǔ",
        type: "Danh từ",
        meaning: "Buổi trưa",
        example: "中午记得吃饭哦。",
        examplePinyin: "Zhōngwǔ jìde chīfàn o.",
        exampleMeaning: "Trưa nhớ ăn cơm nha."
      },
      {
        hanzi: "下雨",
        pinyin: "xiàyǔ",
        type: "Động từ",
        meaning: "Mưa, trời mưa",
        example: "今天下雨，出门别忘了带伞。",
        examplePinyin: "Jīntiān xiàyǔ, chūmén bié wàngle dài sǎn.",
        exampleMeaning: "Hôm nay trời mưa, ra ngoài đừng quên mang ô nhé."
      },
      {
        hanzi: "认识",
        pinyin: "rènshi",
        type: "Động từ",
        meaning: "Quen biết",
        example: "认识你是我最大的幸运。",
        examplePinyin: "Rènshi nǐ shì wǒ zuì dà de xìngyùn.",
        exampleMeaning: "Quen được em là may mắn lớn nhất của anh."
      },
      {
        hanzi: "名字",
        pinyin: "míngzi",
        type: "Danh từ",
        meaning: "Tên",
        example: "我在本子上写满了你的名字。",
        examplePinyin: "Wǒ zài běnzi shang xiěmǎnle nǐ de míngzi.",
        exampleMeaning: "Anh viết kín tên em lên cuốn sổ."
      },
      {
        hanzi: "汉语",
        pinyin: "Hànyǔ",
        type: "Danh từ",
        meaning: "Tiếng Hán, tiếng Trung",
        example: "你的汉语越来越好了！",
        examplePinyin: "Nǐ de Hànyǔ yuè lái yuè hǎo le!",
        exampleMeaning: "Tiếng Trung của em ngày càng giỏi rồi!"
      },
      {
        hanzi: "对不起",
        pinyin: "duìbuqǐ",
        type: "Cụm từ",
        meaning: "Xin lỗi",
        example: "对不起，让你等了这么久。",
        examplePinyin: "Duìbuqǐ, ràng nǐ děngle zhème jiǔ.",
        exampleMeaning: "Xin lỗi, đã để em đợi lâu như vậy."
      },
      {
        hanzi: "没关系",
        pinyin: "méi guānxi",
        type: "Cụm từ",
        meaning: "Không sao đâu",
        example: "没关系，有我在呢。",
        examplePinyin: "Méi guānxi, yǒu wǒ zài ne.",
        exampleMeaning: "Không sao đâu, có anh ở đây mà."
      },
      {
        hanzi: "狗",
        pinyin: "gǒu",
        type: "Danh từ",
        meaning: "Con chó",
        example: "我们以后养一只猫和一只狗吧。",
        examplePinyin: "Wǒmen yǐhòu yǎng yī zhī māo hé yī zhī gǒu ba.",
        exampleMeaning: "Sau này mình nuôi một con mèo và một con chó nhé."
      },
      {
        hanzi: "爸爸",
        pinyin: "bàba",
        type: "Danh từ",
        meaning: "Bố, ba",
        example: "我爸爸很喜欢你。",
        examplePinyin: "Wǒ bàba hěn xǐhuan nǐ.",
        exampleMeaning: "Bố anh rất quý em."
      },
      {
        hanzi: "妈妈",
        pinyin: "māma",
        type: "Danh từ",
        meaning: "Mẹ",
        example: "我妈妈让你周末来家里吃饭。",
        examplePinyin: "Wǒ māma ràng nǐ zhōumò lái jiā lǐ chīfàn.",
        exampleMeaning: "Mẹ anh bảo cuối tuần em đến nhà ăn cơm."
      },
      {
        hanzi: "杯子",
        pinyin: "bēizi",
        type: "Danh từ",
        meaning: "Cái cốc, cái ly",
        example: "这个杯子是你送我的。",
        examplePinyin: "Zhège bēizi shì nǐ sòng wǒ de.",
        exampleMeaning: "Cái cốc này là em tặng anh."
      },
      {
        hanzi: "出租车",
        pinyin: "chūzūchē",
        type: "Danh từ",
        meaning: "Xe taxi",
        example: "太晚了，坐出租车回家吧。",
        examplePinyin: "Tài wǎn le, zuò chūzūchē huí jiā ba.",
        exampleMeaning: "Muộn quá rồi, đi taxi về nhà nhé."
      },
      {
        hanzi: "东西",
        pinyin: "dōngxi",
        type: "Danh từ",
        meaning: "Đồ vật, đồ đạc",
        example: "你想买什么东西？",
        examplePinyin: "Nǐ xiǎng mǎi shénme dōngxi?",
        exampleMeaning: "Em muốn mua đồ gì?"
      },
      {
        hanzi: "读",
        pinyin: "dú",
        type: "Động từ",
        meaning: "Đọc",
        example: "我每天晚上读你写的信。",
        examplePinyin: "Wǒ měitiān wǎnshang dú nǐ xiě de xìn.",
        exampleMeaning: "Tối nào anh cũng đọc thư em viết."
      },
      {
        hanzi: "多少",
        pinyin: "duōshao",
        type: "Đại từ",
        meaning: "Bao nhiêu",
        example: "这件衣服多少钱？",
        examplePinyin: "Zhè jiàn yīfu duōshao qián?",
        exampleMeaning: "Chiếc áo này bao nhiêu tiền?"
      },
      {
        hanzi: "饭店",
        pinyin: "fàndiàn",
        type: "Danh từ",
        meaning: "Nhà hàng, khách sạn",
        example: "今天晚上我们去饭店吃饭吧。",
        examplePinyin: "Jīntiān wǎnshang wǒmen qù fàndiàn chīfàn ba.",
        exampleMeaning: "Tối nay mình đi nhà hàng ăn nhé."
      },
      {
        hanzi: "分钟",
        pinyin: "fēnzhōng",
        type: "Danh từ",
        meaning: "Phút",
        example: "再等我十分钟，我马上到。",
        examplePinyin: "Zài děng wǒ shí fēnzhōng, wǒ mǎshàng dào.",
        exampleMeaning: "Đợi anh thêm mười phút nữa, anh tới ngay."
      },
      {
        hanzi: "后面",
        pinyin: "hòumiàn",
        type: "Danh từ",
        meaning: "Phía sau",
        example: "你回头看看，我就在你后面。",
        examplePinyin: "Nǐ huítóu kànkan, wǒ jiù zài nǐ hòumiàn.",
        exampleMeaning: "Em quay lại nhìn xem, anh ở ngay sau em."
      },
      {
        hanzi: "会",
        pinyin: "huì",
        type: "Động từ năng nguyện",
        meaning: "Biết (làm gì); sẽ",
        example: "我会做饭，以后天天做给你吃。",
        examplePinyin: "Wǒ huì zuòfàn, yǐhòu tiāntiān zuò gěi nǐ chī.",
        exampleMeaning: "Anh biết nấu ăn, sau này ngày nào cũng nấu cho em."
      },
      {
        hanzi: "叫",
        pinyin: "jiào",
        type: "Động từ",
        meaning: "Gọi; tên là",
        example: "我喜欢听你叫我的名字。",
        examplePinyin: "Wǒ xǐhuan tīng nǐ jiào wǒ de míngzi.",
        exampleMeaning: "Anh thích nghe em gọi tên anh."
      },
      {
        hanzi: "开",
        pinyin: "kāi",
        type: "Động từ",
        meaning: "Mở; lái (xe)",
        example: "下雨了，我开车去接你。",
        examplePinyin: "Xià yǔ le, wǒ kāichē qù jiē nǐ.",
        exampleMeaning: "Mưa rồi, anh lái xe đi đón em."
      },
      {
        hanzi: "看见",
        pinyin: "kànjiàn",
        type: "Động từ",
        meaning: "Nhìn thấy",
        example: "我一看见你就笑了。",
        examplePinyin: "Wǒ yī kànjiàn nǐ jiù xiào le.",
        exampleMeaning: "Vừa nhìn thấy em là anh cười."
      },
      {
        hanzi: "老师",
        pinyin: "lǎoshī",
        type: "Danh từ",
        meaning: "Thầy cô giáo",
        example: "你是我最好的中文老师。",
        examplePinyin: "Nǐ shì wǒ zuì hǎo de Zhōngwén lǎoshī.",
        exampleMeaning: "Em là cô giáo tiếng Trung tuyệt nhất của anh."
      },
      {
        hanzi: "能",
        pinyin: "néng",
        type: "Động từ năng nguyện",
        meaning: "Có thể (đủ khả năng)",
        example: "我明天能去看你。",
        examplePinyin: "Wǒ míngtiān néng qù kàn nǐ.",
        exampleMeaning: "Ngày mai anh có thể đến thăm em."
      },
      {
        hanzi: "前面",
        pinyin: "qiánmiàn",
        type: "Danh từ",
        meaning: "Phía trước",
        example: "前面有一家很好吃的面馆。",
        examplePinyin: "Qiánmiàn yǒu yī jiā hěn hǎochī de miànguǎn.",
        exampleMeaning: "Phía trước có một quán mì rất ngon."
      },
      {
        hanzi: "请",
        pinyin: "qǐng",
        type: "Động từ",
        meaning: "Mời; xin vui lòng",
        example: "今天我请你喝咖啡。",
        examplePinyin: "Jīntiān wǒ qǐng nǐ hē kāfēi.",
        exampleMeaning: "Hôm nay anh mời em uống cà phê."
      },
      {
        hanzi: "商店",
        pinyin: "shāngdiàn",
        type: "Danh từ",
        meaning: "Cửa hàng",
        example: "这家商店的蛋糕特别甜。",
        examplePinyin: "Zhè jiā shāngdiàn de dàngāo tèbié tián.",
        exampleMeaning: "Bánh ngọt của cửa hàng này đặc biệt ngọt."
      },
      {
        hanzi: "下午",
        pinyin: "xiàwǔ",
        type: "Danh từ",
        meaning: "Buổi chiều",
        example: "星期天下午我们去公园走走吧。",
        examplePinyin: "Xīngqītiān xiàwǔ wǒmen qù gōngyuán zǒuzou ba.",
        exampleMeaning: "Chiều Chủ nhật mình đi công viên dạo nhé."
      },
      {
        hanzi: "书",
        pinyin: "shū",
        type: "Danh từ",
        meaning: "Sách",
        example: "这本书我看完了，借给你看。",
        examplePinyin: "Zhè běn shū wǒ kàn wán le, jiè gěi nǐ kàn.",
        exampleMeaning: "Cuốn sách này anh đọc xong rồi, cho em mượn đọc."
      },
      {
        hanzi: "水果",
        pinyin: "shuǐguǒ",
        type: "Danh từ",
        meaning: "Trái cây, hoa quả",
        example: "多吃水果，对身体好。",
        examplePinyin: "Duō chī shuǐguǒ, duì shēntǐ hǎo.",
        exampleMeaning: "Ăn nhiều hoa quả tốt cho sức khỏe."
      },
      {
        hanzi: "说话",
        pinyin: "shuōhuà",
        type: "Động từ",
        meaning: "Nói chuyện",
        example: "我最喜欢跟你说话。",
        examplePinyin: "Wǒ zuì xǐhuan gēn nǐ shuōhuà.",
        exampleMeaning: "Anh thích nhất là nói chuyện với em."
      },
      {
        hanzi: "岁",
        pinyin: "suì",
        type: "Lượng từ",
        meaning: "Tuổi",
        example: "等你八十岁，我还是这么爱你。",
        examplePinyin: "Děng nǐ bāshí suì, wǒ háishi zhème ài nǐ.",
        exampleMeaning: "Đến khi em tám mươi tuổi, anh vẫn yêu em như thế."
      },
      {
        hanzi: "同学",
        pinyin: "tóngxué",
        type: "Danh từ",
        meaning: "Bạn học",
        example: "你的同学都说我们很般配。",
        examplePinyin: "Nǐ de tóngxué dōu shuō wǒmen hěn bānpèi.",
        exampleMeaning: "Bạn học của em đều nói mình rất xứng đôi."
      },
      {
        hanzi: "星期",
        pinyin: "xīngqī",
        type: "Danh từ",
        meaning: "Tuần; thứ (trong tuần)",
        example: "下个星期我去海防找你。",
        examplePinyin: "Xià ge xīngqī wǒ qù Hǎifáng zhǎo nǐ.",
        exampleMeaning: "Tuần sau anh xuống Hải Phòng tìm em."
      },
      {
        hanzi: "学生",
        pinyin: "xuésheng",
        type: "Danh từ",
        meaning: "Học sinh, sinh viên",
        example: "你是我最认真的学生。",
        examplePinyin: "Nǐ shì wǒ zuì rènzhēn de xuésheng.",
        exampleMeaning: "Em là học trò chăm chỉ nhất của anh."
      },
      {
        hanzi: "医院",
        pinyin: "yīyuàn",
        type: "Danh từ",
        meaning: "Bệnh viện",
        example: "你不舒服的话，我陪你去医院。",
        examplePinyin: "Nǐ bù shūfu dehuà, wǒ péi nǐ qù yīyuàn.",
        exampleMeaning: "Nếu em không khỏe, anh đưa em đi bệnh viện."
      },
      {
        hanzi: "椅子",
        pinyin: "yǐzi",
        type: "Danh từ",
        meaning: "Cái ghế",
        example: "你坐这把椅子，我站着就行。",
        examplePinyin: "Nǐ zuò zhè bǎ yǐzi, wǒ zhànzhe jiù xíng.",
        exampleMeaning: "Em ngồi ghế này đi, anh đứng là được."
      },
      {
        hanzi: "桌子",
        pinyin: "zhuōzi",
        type: "Danh từ",
        meaning: "Cái bàn",
        example: "桌子上有我给你买的早饭。",
        examplePinyin: "Zhuōzi shang yǒu wǒ gěi nǐ mǎi de zǎofàn.",
        exampleMeaning: "Trên bàn có bữa sáng anh mua cho em."
      },
      {
        hanzi: "怎么样",
        pinyin: "zěnmeyàng",
        type: "Đại từ",
        meaning: "Thế nào, ra sao",
        example: "今天工作怎么样？累不累？",
        examplePinyin: "Jīntiān gōngzuò zěnmeyàng? Lèi bù lèi?",
        exampleMeaning: "Hôm nay công việc thế nào? Có mệt không?"
      },
      {
        hanzi: "中国",
        pinyin: "Zhōngguó",
        type: "Danh từ",
        meaning: "Trung Quốc",
        example: "以后我们一起去中国旅游吧。",
        examplePinyin: "Yǐhòu wǒmen yīqǐ qù Zhōngguó lǚyóu ba.",
        exampleMeaning: "Sau này mình cùng đi du lịch Trung Quốc nhé."
      },
      {
        hanzi: "字",
        pinyin: "zì",
        type: "Danh từ",
        meaning: "Chữ",
        example: "你写的字真好看。",
        examplePinyin: "Nǐ xiě de zì zhēn hǎokàn.",
        exampleMeaning: "Chữ em viết đẹp thật."
      },
      {
        hanzi: "做",
        pinyin: "zuò",
        type: "Động từ",
        meaning: "Làm",
        example: "你想吃什么，我给你做。",
        examplePinyin: "Nǐ xiǎng chī shénme, wǒ gěi nǐ zuò.",
        exampleMeaning: "Em muốn ăn gì, anh làm cho em."
      },
      {
        hanzi: "女儿",
        pinyin: "nǚ'ér",
        type: "Danh từ",
        meaning: "Con gái",
        example: "以后我们的女儿一定像你一样可爱。",
        examplePinyin: "Yǐhòu wǒmen de nǚ'ér yīdìng xiàng nǐ yīyàng kě'ài.",
        exampleMeaning: "Sau này con gái mình chắc chắn đáng yêu giống em."
      },
      {
        hanzi: "年",
        pinyin: "nián",
        type: "Danh từ",
        meaning: "Năm",
        example: "认识你的这一年，我每天都很开心。",
        examplePinyin: "Rènshi nǐ de zhè yī nián, wǒ měitiān dōu hěn kāixīn.",
        exampleMeaning: "Một năm quen em, ngày nào anh cũng vui."
      },
      {
        hanzi: "大",
        pinyin: "dà",
        type: "Tính từ",
        meaning: "To, lớn",
        example: "外面风很大，多穿点衣服。",
        examplePinyin: "Wàimiàn fēng hěn dà, duō chuān diǎn yīfu.",
        exampleMeaning: "Ngoài trời gió to lắm, mặc thêm áo vào."
      },
      {
        hanzi: "小",
        pinyin: "xiǎo",
        type: "Tính từ",
        meaning: "Nhỏ, bé",
        example: "你的手好小，我想一直牵着。",
        examplePinyin: "Nǐ de shǒu hǎo xiǎo, wǒ xiǎng yīzhí qiānzhe.",
        exampleMeaning: "Tay em nhỏ quá, anh muốn nắm mãi."
      },
      {
        hanzi: "多",
        pinyin: "duō",
        type: "Tính từ",
        meaning: "Nhiều",
        example: "天冷了，要多喝热水。",
        examplePinyin: "Tiān lěng le, yào duō hē rè shuǐ.",
        exampleMeaning: "Trời lạnh rồi, phải uống nhiều nước ấm."
      },
      {
        hanzi: "太",
        pinyin: "tài",
        type: "Phó từ",
        meaning: "Quá, lắm",
        example: "你今天太漂亮了！",
        examplePinyin: "Nǐ jīntiān tài piàoliang le!",
        exampleMeaning: "Hôm nay em đẹp quá!"
      }
    ],

    hsk2: [
      {
        hanzi: "希望",
        pinyin: "xīwàng",
        type: "Động từ/Danh từ",
        meaning: "Hy vọng, mong ước",
        example: "希望你每天都有好心情。",
        examplePinyin: "Xīwàng nǐ měitiān dōu yǒu hǎo xīnlíng.",
        exampleMeaning: "Hy vọng mỗi ngày em đều có tâm trạng thật tốt."
      },
      {
        hanzi: "帮助",
        pinyin: "bāngzhù",
        type: "Động từ",
        meaning: "Giúp đỡ",
        example: "无论遇到什么困难，我都会帮助你。",
        examplePinyin: "Wúlùn yùdào shénme kùnnan, wǒ dōu huì bāngzhù nǐ.",
        exampleMeaning: "Dù gặp bất cứ khó khăn nào, anh cũng sẽ giúp em."
      },
      {
        hanzi: "一起",
        pinyin: "yīqǐ",
        type: "Phó từ",
        meaning: "Cùng nhau",
        example: "我想跟你一起慢慢变老。",
        examplePinyin: "Wǒ xiǎng gēn nǐ yīqǐ mànmàn biàn lǎo.",
        exampleMeaning: "Anh muốn cùng em chầm chậm già đi."
      },
      {
        hanzi: "准备",
        pinyin: "zhǔnbèi",
        type: "Động từ",
        meaning: "Chuẩn bị",
        example: "我已经为你准备好了小礼物。",
        examplePinyin: "Wǒ yǐjīng wèi nǐ zhǔnbèi hǎo le xiǎo lǐwù.",
        exampleMeaning: "Anh đã chuẩn bị sẵn món quà nhỏ cho em rồi."
      },
      {
        hanzi: "懂",
        pinyin: "dǒng",
        type: "Động từ",
        meaning: "Hiểu, thấu hiểu",
        example: "懂你的人，一个眼神就够了。",
        examplePinyin: "Dǒng nǐ de rén, yī gè yǎnshén jiù gòu le.",
        exampleMeaning: "Người hiểu em thì chỉ cần một ánh mắt là đủ."
      },
      {
        hanzi: "离",
        pinyin: "lí",
        type: "Giới từ",
        meaning: "Cách, rời xa",
        example: "虽然距离有些远，但心很近。",
        examplePinyin: "Suīrán jùlí yǒuxiē yuǎn, dàn xīn hěn jìn.",
        exampleMeaning: "Tuy khoảng cách có hơi xa, nhưng trái tim lại rất gần."
      },
      {
        hanzi: "慢",
        pinyin: "màn",
        type: "Tính từ",
        meaning: "Chậm, từ từ",
        example: "骑车慢一点，安全第一。",
        examplePinyin: "Qí chē màn yīdiǎn, ānquán dì-yī.",
        exampleMeaning: "Đi xe chậm thôi em, an toàn là trên hết."
      },
      {
        hanzi: "晴",
        pinyin: "qíng",
        type: "Tính từ",
        meaning: "Nắng ráo, trời quang",
        example: "只要你笑，我心里就是晴天。",
        examplePinyin: "Zhǐyào nǐ xiào, wǒ xīn lǐ jiù shì qíngtiān.",
        exampleMeaning: "Chỉ cần em mỉm cười, trong lòng anh đã là ngày nắng đẹp."
      },
      {
        hanzi: "已经",
        pinyin: "yǐjīng",
        type: "Phó từ",
        meaning: "Đã, rồi",
        example: "我已经习惯每天跟你聊天了。",
        examplePinyin: "Wǒ yǐjīng xíguàn měitiān gēn nǐ liáotiān le.",
        exampleMeaning: "Anh đã quen với việc mỗi ngày đều nhắn tin cùng em rồi."
      },
      {
        hanzi: "累",
        pinyin: "lèi",
        type: "Tính từ",
        meaning: "Mệt mỏi",
        example: "工作累了就休息一下吧。",
        examplePinyin: "Gōngzuò lèi le jiù xiūxi yīxià ba.",
        exampleMeaning: "Đi làm mệt rồi thì nghỉ tay một chút nhé."
      }
    ,
      {
      "hanzi": "快乐",
      "pinyin": "kuàilè",
      "type": "Tính từ",
      "meaning": "Vui vẻ, hạnh phúc",
      "example": "祝我的小宝贝每天都开开心心、快快乐乐。",
      "examplePinyin": "Zhù wǒ de xiǎo bǎobèi měitiān dōu kāikāixīnxīn, kuàikuàilèlè.",
      "exampleMeaning": "Chúc bé cưng của anh mỗi ngày đều vui vẻ và ngập tràn hạnh phúc."
},
      {
      "hanzi": "开始",
      "pinyin": "kāishǐ",
      "type": "Động từ",
      "meaning": "Bắt đầu",
      "example": "新的一天开始了，加油哦！",
      "examplePinyin": "Xīn de yī tiān kāishǐ le, jiāyóu o!",
      "exampleMeaning": "Một ngày mới lại bắt đầu rồi, cố lên nha em yêu!"
},
      {
      "hanzi": "跑步",
      "pinyin": "pǎobù",
      "type": "Động từ",
      "meaning": "Chạy bộ",
      "example": "跑步锻炼身体，保持好心情。",
      "examplePinyin": "Pǎobù duànliàn shēntǐ, bǎochí hǎo xīnqíng.",
      "exampleMeaning": "Chạy bộ rèn luyện sức khỏe và giữ tinh thần vui tươi."
},
      {
      "hanzi": "生病",
      "pinyin": "shēngbìng",
      "type": "Động từ",
      "meaning": "Bị ốm, bị bệnh",
      "example": "听到你生病了，我真的很心疼。",
      "examplePinyin": "Tīngdào nǐ shēngbìng le, wǒ zhēnde hěn xīnténg.",
      "exampleMeaning": "Nghe tin em ốm mà anh xót lòng ghê."
},
      {
      "hanzi": "休息",
      "pinyin": "xiūxi",
      "type": "Động từ",
      "meaning": "Nghỉ ngơi",
      "example": "太累了就早点休息，明天再努力。",
      "examplePinyin": "Tài lèi le jiù zǎodiǎn xiūxi, míngtiān zài nǔlì.",
      "exampleMeaning": "Mệt quá thì nghỉ sớm nhé, mai mình lại cố gắng tiếp."
},
      {
      "hanzi": "药",
      "pinyin": "yào",
      "type": "Danh từ",
      "meaning": "Thuốc",
      "example": "记得按时吃药，多喝热水。",
      "examplePinyin": "Jìde ànshí chī yào, duō hē rè shuǐ.",
      "exampleMeaning": "Nhớ uống thuốc đúng giờ và uống nhiều nước ấm nha."
},
      {
      "hanzi": "身体",
      "pinyin": "shēntǐ",
      "type": "Danh từ",
      "meaning": "Sức khỏe, cơ thể",
      "example": "身体是最重要的，别太辛苦了。",
      "examplePinyin": "Shēntǐ shì zuì zhòngyào de, bié tài xīnkǔ le.",
      "exampleMeaning": "Sức khỏe là quan trọng nhất, đừng làm việc quá sức nhé."
},
      {
      "hanzi": "眼睛",
      "pinyin": "yǎnjing",
      "type": "Danh từ",
      "meaning": "Đôi mắt",
      "example": "你的眼睛笑起来特别迷人。",
      "examplePinyin": "Nǐ de yǎnjing xiào qǐlái tèbié mírén.",
      "exampleMeaning": "Đôi mắt em mỗi khi cười trông thật là cuốn hút."
},
      {
      "hanzi": "送",
      "pinyin": "sòng",
      "type": "Động từ",
      "meaning": "Tặng, đưa tiễn",
      "example": "我想送你一束你最喜欢的花。",
      "examplePinyin": "Wǒ xiǎng sòng nǐ yī shù nǐ zuì xǐhuan de huā.",
      "exampleMeaning": "Anh muốn tặng em một bó hoa mà em yêu thích nhất."
},
      {
      "hanzi": "时间",
      "pinyin": "shíjiān",
      "type": "Danh từ",
      "meaning": "Thời gian",
      "example": "时间过得真快，一转眼我们在一起好久了。",
      "examplePinyin": "Shíjiān guò de zhēn kuài, yī zhuǎnyǎn wǒmen zài yīqǐ hǎojiǔ le.",
      "exampleMeaning": "Thời gian trôi thật nhanh, chớp mắt tụi mình đã bên nhau bao ngày rồi."
},
      {
      "hanzi": "旅游",
      "pinyin": "lǚyóu",
      "type": "Động từ/Danh từ",
      "meaning": "Du lịch",
      "example": "等有空了，我们一起去旅游吧。",
      "examplePinyin": "Děng yǒu kòng le, wǒmen yīqǐ qù lǚyóu ba.",
      "exampleMeaning": "Hôm nào rảnh rang, hai đứa mình cùng nhau đi du lịch nhé."
},
      {
      "hanzi": "唱歌",
      "pinyin": "chànggē",
      "type": "Động từ",
      "meaning": "Ca hát",
      "example": "听你唱歌就像听世界上最动听的旋律。",
      "examplePinyin": "Tīng nǐ chànggē jiù xiàng tīng shìjiè shàng zuì dòngtīng de xuánlǜ.",
      "exampleMeaning": "Nghe em hát như lắng nghe giai điệu ngọt ngào nhất trần đời."
},
      {
      "hanzi": "微笑",
      "pinyin": "wēixiào",
      "type": "Động từ/Danh từ",
      "meaning": "Mỉm cười, nụ cười",
      "example": "你的微笑是我一天中最治愈的光芒。",
      "examplePinyin": "Nǐ de wēixiào shì wǒ yī tiān zhōng zuì zhìyù de guāngmáng.",
      "exampleMeaning": "Nụ cười của em là ánh sáng chữa lành dịu êm nhất ngày của anh."
}
    ,
      {
      "hanzi": "觉得",
      "pinyin": "juéde",
      "type": "Động từ",
      "meaning": "Cảm thấy, thấy rằng",
      "example": "只要和你在一起，我就觉得很幸福。",
      "examplePinyin": "Zhǐyào hé nǐ zài yīqǐ, wǒ jiù juéde hěn xìngfú.",
      "exampleMeaning": "Chỉ cần ở bên em là anh thấy hạnh phúc ngập tràn."
},
      {
      "hanzi": "便宜",
      "pinyin": "piányi",
      "type": "Tính từ",
      "meaning": "Rẻ, giá hợp lý",
      "example": "海防的小吃又便宜又美味。",
      "examplePinyin": "Hǎifáng de xiǎochī yòu piányi yòu měiwèi.",
      "exampleMeaning": "Đồ ăn vặt Hải Phòng vừa rẻ vừa ngon tuyệt."
},
      {
      "hanzi": "贵",
      "pinyin": "guì",
      "type": "Tính từ",
      "meaning": "Đắt, quý giá",
      "example": "礼物不在于贵不贵，心意最珍贵。",
      "examplePinyin": "Lǐwù bù zàiyú guì bu guì, xīnyì zuì zhēnguì.",
      "exampleMeaning": "Món quà chẳng cần đắt đỏ, tấm chân tình mới là đáng quý nhất."
},
      {
      "hanzi": "穿",
      "pinyin": "chuān",
      "type": "Động từ",
      "meaning": "Mặc, đeo",
      "example": "你今天穿这件衣服真好看。",
      "examplePinyin": "Nǐ jīntiān chuān zhè jiàn yīfu zhēn hǎokàn.",
      "exampleMeaning": "Hôm nay em mặc bộ này trông xinh xắn ghê."
},
      {
      "hanzi": "等",
      "pinyin": "děng",
      "type": "Động từ",
      "meaning": "Chờ, đợi",
      "example": "下班在门口等我，我去接你。",
      "examplePinyin": "Xiàbān zài ménkǒu děng wǒ, wǒ qù jiē nǐ.",
      "exampleMeaning": "Tan làm đứng trước cửa đợi anh, anh qua đón em nhé."
},
      {
      "hanzi": "介绍",
      "pinyin": "jièshào",
      "type": "Động từ",
      "meaning": "Giới thiệu",
      "example": "我想把你正式介绍给我的家人和朋友。",
      "examplePinyin": "Wǒ xiǎng bǎ nǐ zhèngshì jièshào gěi wǒ de jiārén hé péngyou.",
      "exampleMeaning": "Anh muốn chính thức giới thiệu em với gia đình và bạn bè anh."
},
      {
        hanzi: "告诉",
        pinyin: "gàosu",
        type: "Động từ",
        meaning: "Nói cho biết, kể",
        example: "有什么心事都可以告诉我。",
        examplePinyin: "Yǒu shénme xīnshì dōu kěyǐ gàosu wǒ.",
        exampleMeaning: "Có tâm sự gì em cứ kể anh nghe nhé."
      },
      {
        hanzi: "欢迎",
        pinyin: "huānyíng",
        type: "Động từ",
        meaning: "Chào mừng, hoan nghênh",
        example: "欢迎你来河内玩！",
        examplePinyin: "Huānyíng nǐ lái Hénèi wán!",
        exampleMeaning: "Chào mừng em đến Hà Nội chơi!"
      },
      {
        hanzi: "机场",
        pinyin: "jīchǎng",
        type: "Danh từ",
        meaning: "Sân bay",
        example: "我会去机场接你。",
        examplePinyin: "Wǒ huì qù jīchǎng jiē nǐ.",
        exampleMeaning: "Anh sẽ ra sân bay đón em."
      },
      {
        hanzi: "咖啡",
        pinyin: "kāfēi",
        type: "Danh từ",
        meaning: "Cà phê",
        example: "我们去喝杯咖啡吧。",
        examplePinyin: "Wǒmen qù hē bēi kāfēi ba.",
        exampleMeaning: "Mình đi uống cốc cà phê nhé."
      },
      {
        hanzi: "考试",
        pinyin: "kǎoshì",
        type: "Động từ/Danh từ",
        meaning: "Thi, kỳ thi",
        example: "祝你考试顺利！",
        examplePinyin: "Zhù nǐ kǎoshì shùnlì!",
        exampleMeaning: "Chúc em thi suôn sẻ!"
      },
      {
        hanzi: "可能",
        pinyin: "kěnéng",
        type: "Phó từ/Danh từ",
        meaning: "Có thể, có lẽ",
        example: "明天可能会下雨，记得带伞。",
        examplePinyin: "Míngtiān kěnéng huì xiàyǔ, jìde dài sǎn.",
        exampleMeaning: "Mai có thể trời mưa, nhớ mang ô nhé."
      },
      {
        hanzi: "忙",
        pinyin: "máng",
        type: "Tính từ",
        meaning: "Bận",
        example: "再忙也要记得休息。",
        examplePinyin: "Zài máng yě yào jìde xiūxi.",
        exampleMeaning: "Bận mấy cũng phải nhớ nghỉ ngơi."
      },
      {
        hanzi: "牛奶",
        pinyin: "niúnǎi",
        type: "Danh từ",
        meaning: "Sữa bò",
        example: "睡前喝杯热牛奶吧。",
        examplePinyin: "Shuì qián hē bēi rè niúnǎi ba.",
        exampleMeaning: "Trước khi ngủ uống cốc sữa nóng nhé."
      },
      {
        hanzi: "旁边",
        pinyin: "pángbiān",
        type: "Danh từ",
        meaning: "Bên cạnh",
        example: "我想一直待在你旁边。",
        examplePinyin: "Wǒ xiǎng yīzhí dāi zài nǐ pángbiān.",
        exampleMeaning: "Anh muốn mãi ở bên cạnh em."
      },
      {
        hanzi: "起床",
        pinyin: "qǐchuáng",
        type: "Động từ",
        meaning: "Thức dậy, ngủ dậy",
        example: "小懒猪，该起床啦！",
        examplePinyin: "Xiǎo lǎn zhū, gāi qǐchuáng la!",
        exampleMeaning: "Heo lười ơi, dậy thôi!"
      },
      {
        hanzi: "上班",
        pinyin: "shàngbān",
        type: "Động từ",
        meaning: "Đi làm",
        example: "上班路上注意安全。",
        examplePinyin: "Shàngbān lù shang zhùyì ānquán.",
        exampleMeaning: "Trên đường đi làm chú ý an toàn nhé."
      },
      {
        hanzi: "生日",
        pinyin: "shēngrì",
        type: "Danh từ",
        meaning: "Sinh nhật",
        example: "生日快乐，我的宝贝！",
        examplePinyin: "Shēngrì kuàilè, wǒ de bǎobèi!",
        exampleMeaning: "Chúc mừng sinh nhật, bảo bối của anh!"
      },
      {
        hanzi: "事情",
        pinyin: "shìqing",
        type: "Danh từ",
        meaning: "Sự việc, chuyện",
        example: "不管发生什么事情，我都在。",
        examplePinyin: "Bùguǎn fāshēng shénme shìqing, wǒ dōu zài.",
        exampleMeaning: "Dù có chuyện gì xảy ra, anh vẫn luôn ở đây."
      },
      {
        hanzi: "手机",
        pinyin: "shǒujī",
        type: "Danh từ",
        meaning: "Điện thoại di động",
        example: "我的手机里都是你的照片。",
        examplePinyin: "Wǒ de shǒujī li dōu shì nǐ de zhàopiàn.",
        exampleMeaning: "Điện thoại anh toàn là ảnh của em."
      },
      {
        hanzi: "跳舞",
        pinyin: "tiàowǔ",
        type: "Động từ",
        meaning: "Nhảy múa",
        example: "一听到音乐，你就开心得跳舞。",
        examplePinyin: "Yī tīngdào yīnyuè, nǐ jiù kāixīn de tiàowǔ.",
        exampleMeaning: "Cứ nghe thấy nhạc là em vui đến mức nhảy múa."
      },
      {
        hanzi: "玩",
        pinyin: "wán",
        type: "Động từ",
        meaning: "Chơi",
        example: "周末我们去海边玩吧。",
        examplePinyin: "Zhōumò wǒmen qù hǎibiān wán ba.",
        exampleMeaning: "Cuối tuần mình ra biển chơi nhé."
      },
      {
        hanzi: "问题",
        pinyin: "wèntí",
        type: "Danh từ",
        meaning: "Vấn đề, câu hỏi",
        example: "有问题我们一起解决。",
        examplePinyin: "Yǒu wèntí wǒmen yīqǐ jiějué.",
        exampleMeaning: "Có vấn đề gì mình cùng nhau giải quyết."
      },
      {
        hanzi: "洗",
        pinyin: "xǐ",
        type: "Động từ",
        meaning: "Rửa, giặt",
        example: "吃饭前要先洗手哦。",
        examplePinyin: "Chīfàn qián yào xiān xǐ shǒu o.",
        exampleMeaning: "Trước khi ăn phải rửa tay nhé."
      },
      {
        hanzi: "笑",
        pinyin: "xiào",
        type: "Động từ",
        meaning: "Cười",
        example: "你一笑，我的烦恼就没了。",
        examplePinyin: "Nǐ yī xiào, wǒ de fánnǎo jiù méi le.",
        exampleMeaning: "Em cười một cái là phiền muộn của anh bay biến hết."
      },
      {
        hanzi: "雪",
        pinyin: "xuě",
        type: "Danh từ",
        meaning: "Tuyết",
        example: "希望有一天和你一起看雪。",
        examplePinyin: "Xīwàng yǒu yī tiān hé nǐ yīqǐ kàn xuě.",
        exampleMeaning: "Mong một ngày được cùng em ngắm tuyết."
      },
      {
        hanzi: "颜色",
        pinyin: "yánsè",
        type: "Danh từ",
        meaning: "Màu sắc",
        example: "你最喜欢什么颜色？",
        examplePinyin: "Nǐ zuì xǐhuan shénme yánsè?",
        exampleMeaning: "Em thích màu gì nhất?"
      },
      {
        hanzi: "游泳",
        pinyin: "yóuyǒng",
        type: "Động từ",
        meaning: "Bơi lội",
        example: "夏天我教你游泳吧。",
        examplePinyin: "Xiàtiān wǒ jiāo nǐ yóuyǒng ba.",
        exampleMeaning: "Mùa hè anh dạy em bơi nhé."
      },
      {
        hanzi: "远",
        pinyin: "yuǎn",
        type: "Tính từ",
        meaning: "Xa",
        example: "距离再远，心也在一起。",
        examplePinyin: "Jùlí zài yuǎn, xīn yě zài yīqǐ.",
        exampleMeaning: "Khoảng cách dù xa đến đâu, trái tim vẫn ở bên nhau."
      },
      {
        hanzi: "运动",
        pinyin: "yùndòng",
        type: "Động từ/Danh từ",
        meaning: "Vận động, thể thao",
        example: "每天运动一会儿，身体会更好。",
        examplePinyin: "Měitiān yùndòng yīhuìr, shēntǐ huì gèng hǎo.",
        exampleMeaning: "Mỗi ngày vận động một chút, sức khỏe sẽ tốt hơn."
      },
      {
        hanzi: "找",
        pinyin: "zhǎo",
        type: "Động từ",
        meaning: "Tìm",
        example: "不管你在哪儿，我都会找到你。",
        examplePinyin: "Bùguǎn nǐ zài nǎr, wǒ dōu huì zhǎodào nǐ.",
        exampleMeaning: "Dù em ở đâu, anh cũng sẽ tìm thấy em."
      },
      {
        hanzi: "真",
        pinyin: "zhēn",
        type: "Phó từ",
        meaning: "Thật, thật là",
        example: "今天的你真漂亮！",
        examplePinyin: "Jīntiān de nǐ zhēn piàoliang!",
        exampleMeaning: "Hôm nay em đẹp thật đấy!"
      },
      {
        hanzi: "知道",
        pinyin: "zhīdào",
        type: "Động từ",
        meaning: "Biết",
        example: "我知道你一直在努力。",
        examplePinyin: "Wǒ zhīdào nǐ yīzhí zài nǔlì.",
        exampleMeaning: "Anh biết em vẫn luôn cố gắng."
      },
      {
        hanzi: "最",
        pinyin: "zuì",
        type: "Phó từ",
        meaning: "Nhất",
        example: "你是我最重要的人。",
        examplePinyin: "Nǐ shì wǒ zuì zhòngyào de rén.",
        exampleMeaning: "Em là người quan trọng nhất của anh."
      },
      {
        hanzi: "西瓜",
        pinyin: "xīguā",
        type: "Danh từ",
        meaning: "Dưa hấu",
        example: "夏天和你一起吃西瓜最开心。",
        examplePinyin: "Xiàtiān hé nǐ yīqǐ chī xīguā zuì kāixīn.",
        exampleMeaning: "Mùa hè cùng em ăn dưa hấu là vui nhất."
      },
      {
        hanzi: "房间",
        pinyin: "fángjiān",
        type: "Danh từ",
        meaning: "Căn phòng",
        example: "我们的小房间又温暖又可爱。",
        examplePinyin: "Wǒmen de xiǎo fángjiān yòu wēnnuǎn yòu kě'ài.",
        exampleMeaning: "Căn phòng nhỏ của mình vừa ấm áp vừa đáng yêu."
      },
      {
        hanzi: "非常",
        pinyin: "fēicháng",
        type: "Phó từ",
        meaning: "Vô cùng, rất",
        example: "我非常想你。",
        examplePinyin: "Wǒ fēicháng xiǎng nǐ.",
        exampleMeaning: "Anh nhớ em vô cùng."
      },
      {
        hanzi: "白",
        pinyin: "bái",
        type: "Tính từ",
        meaning: "Trắng",
        example: "你穿白裙子真好看。",
        examplePinyin: "Nǐ chuān bái qúnzi zhēn hǎokàn.",
        exampleMeaning: "Em mặc váy trắng đẹp thật."
      },
      {
        hanzi: "比",
        pinyin: "bǐ",
        type: "Giới từ",
        meaning: "So với, hơn",
        example: "我比昨天更爱你。",
        examplePinyin: "Wǒ bǐ zuótiān gèng ài nǐ.",
        exampleMeaning: "Anh yêu em hơn hôm qua."
      },
      {
        hanzi: "别",
        pinyin: "bié",
        type: "Phó từ",
        meaning: "Đừng",
        example: "别担心，有我在。",
        examplePinyin: "Bié dānxīn, yǒu wǒ zài.",
        exampleMeaning: "Đừng lo, có anh đây."
      },
      {
        hanzi: "长",
        pinyin: "cháng",
        type: "Tính từ",
        meaning: "Dài",
        example: "你的头发又长了。",
        examplePinyin: "Nǐ de tóufa yòu cháng le.",
        exampleMeaning: "Tóc em lại dài ra rồi."
      },
      {
        hanzi: "出",
        pinyin: "chū",
        type: "Động từ",
        meaning: "Ra, đi ra",
        example: "出门记得带伞。",
        examplePinyin: "Chūmén jìde dài sǎn.",
        exampleMeaning: "Ra ngoài nhớ mang ô."
      },
      {
        hanzi: "次",
        pinyin: "cì",
        type: "Lượng từ",
        meaning: "Lần",
        example: "这是我第一次给你做饭。",
        examplePinyin: "Zhè shì wǒ dìyī cì gěi nǐ zuòfàn.",
        exampleMeaning: "Đây là lần đầu anh nấu cơm cho em."
      },
      {
        hanzi: "从",
        pinyin: "cóng",
        type: "Giới từ",
        meaning: "Từ (nơi chốn, thời điểm)",
        example: "从河内到海防只要两个小时。",
        examplePinyin: "Cóng Hénèi dào Hǎifáng zhǐyào liǎng ge xiǎoshí.",
        exampleMeaning: "Từ Hà Nội đến Hải Phòng chỉ mất hai tiếng."
      },
      {
        hanzi: "错",
        pinyin: "cuò",
        type: "Tính từ",
        meaning: "Sai, nhầm",
        example: "对不起，是我错了。",
        examplePinyin: "Duìbuqǐ, shì wǒ cuò le.",
        exampleMeaning: "Xin lỗi, là anh sai rồi."
      },
      {
        hanzi: "大家",
        pinyin: "dàjiā",
        type: "Đại từ",
        meaning: "Mọi người",
        example: "大家都说你很可爱。",
        examplePinyin: "Dàjiā dōu shuō nǐ hěn kě'ài.",
        exampleMeaning: "Mọi người đều nói em rất đáng yêu."
      },
      {
        hanzi: "到",
        pinyin: "dào",
        type: "Động từ",
        meaning: "Đến, tới",
        example: "到家了给我发个消息。",
        examplePinyin: "Dào jiā le gěi wǒ fā ge xiāoxi.",
        exampleMeaning: "Về đến nhà thì nhắn cho anh nhé."
      },
      {
        hanzi: "弟弟",
        pinyin: "dìdi",
        type: "Danh từ",
        meaning: "Em trai",
        example: "你弟弟今天考试怎么样？",
        examplePinyin: "Nǐ dìdi jīntiān kǎoshì zěnmeyàng?",
        exampleMeaning: "Em trai em hôm nay thi thế nào?"
      },
      {
        hanzi: "第一",
        pinyin: "dìyī",
        type: "Số từ",
        meaning: "Thứ nhất, số một",
        example: "你是我心里的第一名。",
        examplePinyin: "Nǐ shì wǒ xīn lǐ de dìyī míng.",
        exampleMeaning: "Em là số một trong lòng anh."
      },
      {
        hanzi: "服务员",
        pinyin: "fúwùyuán",
        type: "Danh từ",
        meaning: "Nhân viên phục vụ",
        example: "服务员，请给我们两杯奶茶。",
        examplePinyin: "Fúwùyuán, qǐng gěi wǒmen liǎng bēi nǎichá.",
        exampleMeaning: "Bạn phục vụ ơi, cho chúng tôi hai cốc trà sữa."
      },
      {
        hanzi: "高",
        pinyin: "gāo",
        type: "Tính từ",
        meaning: "Cao",
        example: "你穿高跟鞋就比我高了。",
        examplePinyin: "Nǐ chuān gāogēnxié jiù bǐ wǒ gāo le.",
        exampleMeaning: "Em đi giày cao gót là cao hơn anh rồi."
      },
      {
        hanzi: "哥哥",
        pinyin: "gēge",
        type: "Danh từ",
        meaning: "Anh trai",
        example: "你哥哥对你真好。",
        examplePinyin: "Nǐ gēge duì nǐ zhēn hǎo.",
        exampleMeaning: "Anh trai em thương em thật."
      },
      {
        hanzi: "给",
        pinyin: "gěi",
        type: "Động từ",
        meaning: "Cho, đưa cho",
        example: "这是我给你买的礼物。",
        examplePinyin: "Zhè shì wǒ gěi nǐ mǎi de lǐwù.",
        exampleMeaning: "Đây là quà anh mua cho em."
      },
      {
        hanzi: "公司",
        pinyin: "gōngsī",
        type: "Danh từ",
        meaning: "Công ty",
        example: "你们公司今天加班吗？",
        examplePinyin: "Nǐmen gōngsī jīntiān jiābān ma?",
        exampleMeaning: "Công ty em hôm nay có tăng ca không?"
      },
      {
        hanzi: "孩子",
        pinyin: "háizi",
        type: "Danh từ",
        meaning: "Đứa trẻ, con",
        example: "你笑起来像个孩子。",
        examplePinyin: "Nǐ xiào qǐlai xiàng ge háizi.",
        exampleMeaning: "Em cười lên trông như đứa trẻ."
      },
      {
        hanzi: "好吃",
        pinyin: "hǎochī",
        type: "Tính từ",
        meaning: "Ngon",
        example: "你做的菜太好吃了！",
        examplePinyin: "Nǐ zuò de cài tài hǎochī le!",
        exampleMeaning: "Món em nấu ngon quá!"
      },
      {
        hanzi: "回答",
        pinyin: "huídá",
        type: "Động từ",
        meaning: "Trả lời",
        example: "你还没回答我的问题呢。",
        examplePinyin: "Nǐ hái méi huídá wǒ de wèntí ne.",
        exampleMeaning: "Em vẫn chưa trả lời câu hỏi của anh mà."
      },
      {
        hanzi: "鸡蛋",
        pinyin: "jīdàn",
        type: "Danh từ",
        meaning: "Trứng gà",
        example: "早上吃个鸡蛋再去上班。",
        examplePinyin: "Zǎoshang chī ge jīdàn zài qù shàngbān.",
        exampleMeaning: "Buổi sáng ăn quả trứng rồi hãy đi làm."
      },
      {
        hanzi: "姐姐",
        pinyin: "jiějie",
        type: "Danh từ",
        meaning: "Chị gái",
        example: "你姐姐说你小时候很爱哭。",
        examplePinyin: "Nǐ jiějie shuō nǐ xiǎoshíhou hěn ài kū.",
        exampleMeaning: "Chị em kể hồi nhỏ em rất hay khóc."
      },
      {
        hanzi: "近",
        pinyin: "jìn",
        type: "Tính từ",
        meaning: "Gần",
        example: "虽然我们不在一个城市，但是心很近。",
        examplePinyin: "Suīrán wǒmen bù zài yī ge chéngshì, dànshì xīn hěn jìn.",
        exampleMeaning: "Tuy mình không ở cùng thành phố, nhưng lòng rất gần."
      },
      {
        hanzi: "可以",
        pinyin: "kěyǐ",
        type: "Động từ năng nguyện",
        meaning: "Được, được phép",
        example: "我可以牵你的手吗？",
        examplePinyin: "Wǒ kěyǐ qiān nǐ de shǒu ma?",
        exampleMeaning: "Anh nắm tay em được không?"
      },
      {
        hanzi: "快",
        pinyin: "kuài",
        type: "Tính từ",
        meaning: "Nhanh",
        example: "和你在一起，时间过得真快。",
        examplePinyin: "Hé nǐ zài yīqǐ, shíjiān guò de zhēn kuài.",
        exampleMeaning: "Ở bên em, thời gian trôi nhanh thật."
      },
      {
        hanzi: "路",
        pinyin: "lù",
        type: "Danh từ",
        meaning: "Đường",
        example: "路上小心，慢慢走。",
        examplePinyin: "Lùshang xiǎoxīn, mànman zǒu.",
        exampleMeaning: "Đi đường cẩn thận, đi chậm thôi."
      },
      {
        hanzi: "每",
        pinyin: "měi",
        type: "Đại từ",
        meaning: "Mỗi",
        example: "我每天都想你。",
        examplePinyin: "Wǒ měitiān dōu xiǎng nǐ.",
        exampleMeaning: "Ngày nào anh cũng nhớ em."
      },
      {
        hanzi: "妹妹",
        pinyin: "mèimei",
        type: "Danh từ",
        meaning: "Em gái",
        example: "你妹妹想跟我们一起去看电影。",
        examplePinyin: "Nǐ mèimei xiǎng gēn wǒmen yīqǐ qù kàn diànyǐng.",
        exampleMeaning: "Em gái em muốn đi xem phim cùng mình."
      },
      {
        hanzi: "面条",
        pinyin: "miàntiáo",
        type: "Danh từ",
        meaning: "Mì sợi",
        example: "生日那天我给你煮一碗面条。",
        examplePinyin: "Shēngrì nà tiān wǒ gěi nǐ zhǔ yī wǎn miàntiáo.",
        exampleMeaning: "Hôm sinh nhật anh nấu cho em một bát mì."
      },
      {
        hanzi: "票",
        pinyin: "piào",
        type: "Danh từ",
        meaning: "Vé",
        example: "电影票我已经买好了。",
        examplePinyin: "Diànyǐng piào wǒ yǐjīng mǎi hǎo le.",
        exampleMeaning: "Vé xem phim anh mua rồi."
      },
      {
        hanzi: "妻子",
        pinyin: "qīzi",
        type: "Danh từ",
        meaning: "Vợ",
        example: "我希望你以后做我的妻子。",
        examplePinyin: "Wǒ xīwàng nǐ yǐhòu zuò wǒ de qīzi.",
        exampleMeaning: "Anh mong sau này em làm vợ anh."
      },
      {
        hanzi: "丈夫",
        pinyin: "zhàngfu",
        type: "Danh từ",
        meaning: "Chồng",
        example: "我会做一个好丈夫。",
        examplePinyin: "Wǒ huì zuò yī ge hǎo zhàngfu.",
        exampleMeaning: "Anh sẽ làm một người chồng tốt."
      },
      {
        hanzi: "让",
        pinyin: "ràng",
        type: "Động từ",
        meaning: "Để, khiến, bảo",
        example: "你总是让我很开心。",
        examplePinyin: "Nǐ zǒngshì ràng wǒ hěn kāixīn.",
        exampleMeaning: "Em luôn khiến anh rất vui."
      },
      {
        hanzi: "手表",
        pinyin: "shǒubiǎo",
        type: "Danh từ",
        meaning: "Đồng hồ đeo tay",
        example: "这块手表是你送我的生日礼物。",
        examplePinyin: "Zhè kuài shǒubiǎo shì nǐ sòng wǒ de shēngrì lǐwù.",
        exampleMeaning: "Chiếc đồng hồ này là quà sinh nhật em tặng anh."
      },
      {
        hanzi: "为什么",
        pinyin: "wèishénme",
        type: "Đại từ",
        meaning: "Tại sao",
        example: "你为什么不高兴？跟我说说。",
        examplePinyin: "Nǐ wèishénme bù gāoxìng? Gēn wǒ shuōshuo.",
        exampleMeaning: "Sao em không vui? Kể anh nghe."
      },
      {
        hanzi: "新",
        pinyin: "xīn",
        type: "Tính từ",
        meaning: "Mới",
        example: "新的一年，我们也要好好的。",
        examplePinyin: "Xīn de yī nián, wǒmen yě yào hǎohāo de.",
        exampleMeaning: "Năm mới, mình cũng phải thật tốt nhé."
      },
      {
        hanzi: "意思",
        pinyin: "yìsi",
        type: "Danh từ",
        meaning: "Ý nghĩa, ý",
        example: "你这句话是什么意思？",
        examplePinyin: "Nǐ zhè jù huà shì shénme yìsi?",
        exampleMeaning: "Câu này của em là ý gì?"
      },
      {
        hanzi: "鱼",
        pinyin: "yú",
        type: "Danh từ",
        meaning: "Cá",
        example: "海防的鱼又新鲜又好吃。",
        examplePinyin: "Hǎifáng de yú yòu xīnxiān yòu hǎochī.",
        exampleMeaning: "Cá Hải Phòng vừa tươi vừa ngon."
      },
      {
        hanzi: "走",
        pinyin: "zǒu",
        type: "Động từ",
        meaning: "Đi, đi bộ",
        example: "吃完饭我们出去走走吧。",
        examplePinyin: "Chī wán fàn wǒmen chūqù zǒuzou ba.",
        exampleMeaning: "Ăn xong mình ra ngoài đi dạo nhé."
      },
      {
        hanzi: "小时",
        pinyin: "xiǎoshí",
        type: "Danh từ",
        meaning: "Giờ, tiếng đồng hồ",
        example: "我们打了三个小时的电话。",
        examplePinyin: "Wǒmen dǎ le sān ge xiǎoshí de diànhuà.",
        exampleMeaning: "Mình gọi điện ba tiếng đồng hồ."
      }
    ],

    hsk3: [
      {
        hanzi: "照顾",
        pinyin: "zhàogù",
        type: "Động từ",
        meaning: "Chăm sóc, chăm lo",
        example: "天冷了，好好照顾自己。",
        examplePinyin: "Tiān lěng le, hǎohāo zhàogù zìjǐ.",
        exampleMeaning: "Trời trở lạnh rồi, nhớ tự chăm sóc bản thân thật tốt."
      },
      {
        hanzi: "相信",
        pinyin: "xiāngxìn",
        type: "Động từ",
        meaning: "Tin tưởng",
        example: "我相信我们的未来会很幸福。",
        examplePinyin: "Wǒ xiāngxìn wǒmen de wèilái huì hěn xìngfú.",
        exampleMeaning: "Anh tin tưởng tương lai của hai đứa mình sẽ rất hạnh phúc."
      },
      {
        hanzi: "决定",
        pinyin: "juédìng",
        type: "Động từ/Danh từ",
        meaning: "Quyết định",
        example: "喜欢你是我做过最笃定的决定。",
        examplePinyin: "Xǐhuan nǐ shì wǒ zuò guò zuì dǔdìng de juédìng.",
        exampleMeaning: "Thương em là quyết định kiên định nhất đời anh."
      },
      {
        hanzi: "习惯",
        pinyin: "xíguàn",
        type: "Động từ/Danh từ",
        meaning: "Thói quen, tập quán",
        example: "爱你已经变成一种温暖的习惯。",
        examplePinyin: "Ài nǐ yǐjīng biànchéng yī zhǒng wēnnuǎn de xíguàn.",
        exampleMeaning: "Yêu em đã trở thành một thói quen ấm áp mỗi ngày."
      },
      {
        hanzi: "安静",
        pinyin: "ānjìng",
        type: "Tính từ",
        meaning: "Yên tĩnh, bình yên",
        example: "陪着你，心里就特别安静。",
        examplePinyin: "Péi zhe nǐ, xīn lǐ jiù tèbié ānjìng.",
        exampleMeaning: "Ở bên cạnh em, trong lòng thấy bình yên đến lạ."
      },
      {
        hanzi: "关心",
        pinyin: "guānxīn",
        type: "Động từ",
        meaning: "Quan tâm",
        example: "谢谢你总是那么细心地关心我。",
        examplePinyin: "Xièxie nǐ zǒngshì nàme xìxīn de guānxīn wǒ.",
        exampleMeaning: "Cảm ơn em luôn quan tâm anh chu đáo như vậy."
      },
      {
        hanzi: "放心",
        pinyin: "fàngxīn",
        type: "Động từ",
        meaning: "Yên tâm, an tâm",
        example: "有我在，你什么都别担心，放心吧。",
        examplePinyin: "Yǒu wǒ zài, nǐ shénme dōu bié dānxīn, fàngxīn ba.",
        exampleMeaning: "Có anh ở đây rồi, em đừng lo gì cả, yên tâm nhé."
      },
      {
        hanzi: "满意",
        pinyin: "mǎnyì",
        type: "Tính từ",
        meaning: "Hài lòng, vừa ý",
        example: "今天的努力，定会让你对自己很满意。",
        examplePinyin: "Jīntiān de nǔlì, dìng huì ràng nǐ duì zìjǐ hěn mǎnyì.",
        exampleMeaning: "Sự cố gắng hôm nay nhất định sẽ khiến em tự hào về bản thân."
      },
      {
        hanzi: "愿意",
        pinyin: "yuànyì",
        type: "Động từ năng nguyện",
        meaning: "Sẵn lòng, bằng lòng",
        example: "我愿意一直做你的依靠。",
        examplePinyin: "Wǒ yuànyì yīzhí zuò nǐ de yīkào.",
        exampleMeaning: "Anh sẵn lòng mãi mãi là chỗ dựa vững chắc cho em."
      },
      {
        hanzi: "礼物",
        pinyin: "lǐwù",
        type: "Danh từ",
        meaning: "Món quà",
        example: "遇到你，就是上天给我最好的礼物。",
        examplePinyin: "Yùdào nǐ, jiù shì shàngtiān gěi wǒ zuì hǎo de lǐwù.",
        exampleMeaning: "Gặp được em chính là món quà tuyệt vời nhất ông trời ban cho anh."
      }
    ,
      {
      "hanzi": "努力",
      "pinyin": "nǔlì",
      "type": "Tính từ/Động từ",
      "meaning": "Nỗ lực, cố gắng",
      "example": "为了我们的未来，我们一起努力。",
      "examplePinyin": "Wèile wǒmen de wèilái, wǒmen yīqǐ nǔlì.",
      "exampleMeaning": "Vì tương lai của hai đứa, mình cùng nhau nỗ lực nhé."
},
      {
      "hanzi": "担心",
      "pinyin": "dānxīn",
      "type": "Động từ",
      "meaning": "Lo lắng",
      "example": "不要担心，一切困难我们都会一起扛过去。",
      "examplePinyin": "Bù yào dānxīn, yīqiè kùnnan wǒmen dōu huì yīqǐ káng guòqù.",
      "exampleMeaning": "Đừng lo lắng nhé, khó khăn gì hai đứa mình cũng sẽ cùng vượt qua."
},
      {
      "hanzi": "难过",
      "pinyin": "nánguò",
      "type": "Tính từ",
      "meaning": "Buồn bã, đau lòng",
      "example": "如果你难过，记得我的肩膀随时借你靠。",
      "examplePinyin": "Rúguǒ nǐ nánguò, jìde wǒ de jiānbǎng suíshí jiè nǐ kào.",
      "exampleMeaning": "Nếu thấy buồn lòng, bờ vai anh luôn sẵn sàng để em tựa vào."
},
      {
      "hanzi": "清楚",
      "pinyin": "qīngchu",
      "type": "Tính từ",
      "meaning": "Rõ ràng, rành mạch",
      "example": "我心里很清楚，你就是我想相伴一生的人。",
      "examplePinyin": "Wǒ xīn lǐ hěn qīngchu, nǐ jiù shì wǒ xiǎng xiāngbàn yīshēng de rén.",
      "exampleMeaning": "Lòng anh hiểu rất rõ, em chính là người anh muốn gắn bó trọn đời."
},
      {
      "hanzi": "秘密",
      "pinyin": "mìmì",
      "type": "Danh từ",
      "meaning": "Bí mật",
      "example": "在信箱里有我写给你的小秘密哦。",
      "examplePinyin": "Zài xìnxiāng lǐ yǒu wǒ xiě gěi nǐ de xiǎo mìmì o.",
      "exampleMeaning": "Trong hòm thư có những bí mật nhỏ xíu anh viết gửi em đó."
},
      {
      "hanzi": "蛋糕",
      "pinyin": "dàngāo",
      "type": "Danh từ",
      "meaning": "Bánh kem",
      "example": "过生日的时候，我们一起吃甜甜的蛋糕。",
      "examplePinyin": "Guò shēngrì de shíhou, wǒmen yīqǐ chī tiántián de dàngāo.",
      "exampleMeaning": "Mỗi dịp sinh nhật, hai đứa mình cùng nhau thưởng thức bánh kem ngọt ngào."
},
      {
      "hanzi": "照片",
      "pinyin": "zhàopiàn",
      "type": "Danh từ",
      "meaning": "Bức ảnh",
      "example": "看着我们合影的照片，嘴角总会忍不住上扬。",
      "examplePinyin": "Kànzhe wǒmen héyǐng de zhàopiàn, zuǐjiǎo zǒng huì rěnbuzhù shàngyáng.",
      "exampleMeaning": "Ngắm những bức ảnh chụp chung, khóe môi anh lúc nào cũng bất giác mỉm cười."
},
      {
      "hanzi": "节日",
      "pinyin": "jiérì",
      "type": "Danh từ",
      "meaning": "Ngày lễ, ngày hội",
      "example": "每一个和你一起度过的节日都很特别。",
      "examplePinyin": "Měi yī gè hé nǐ yīqǐ dùguò de jiérì dōu hěn tèbié.",
      "exampleMeaning": "Mỗi một ngày lễ được ở bên em đều trở nên vô cùng đặc biệt."
},
      {
      "hanzi": "春天",
      "pinyin": "chūntiān",
      "type": "Danh từ",
      "meaning": "Mùa xuân",
      "example": "春天花开的时候，去海防看红凤凰花吧。",
      "examplePinyin": "Chūntiān huā kāi de shíhou, qù Hǎifáng kàn hóng fènghuáng huā ba.",
      "exampleMeaning": "Mùa xuân hoa nở, cùng anh về Hải Phòng ngắm hoa phượng đỏ nhé."
},
      {
      "hanzi": "冬天",
      "pinyin": "dōngtiān",
      "type": "Danh từ",
      "meaning": "Mùa đông",
      "example": "冬天虽然很冷，但牵着你的手就很暖和。",
      "examplePinyin": "Dōngtiān suīrán hěn lěng, dàn qiānzhe nǐ de shǒu jiù hěn nuǎnhuo.",
      "exampleMeaning": "Mùa đông tuy lạnh giá, nhưng nắm tay em là thấy ấm áp lạ kỳ."
},
      {
      "hanzi": "安全",
      "pinyin": "ānquán",
      "type": "Tính từ/Danh từ",
      "meaning": "An toàn",
      "example": "出门路上注意安全，到家记得给我发信息。",
      "examplePinyin": "Chūmén lùshang zhùyì ānquán, dào jiā jìde gěi wǒ fā xìnxī.",
      "exampleMeaning": "Đi đường nhớ chú ý an toàn, về đến nhà nhớ nhắn tin cho anh nhé."
}
    ,
      {
      "hanzi": "简单",
      "pinyin": "jiǎndān",
      "type": "Tính từ",
      "meaning": "Đơn giản, giản dị",
      "example": "简单的生活，有你陪伴就很满足。",
      "examplePinyin": "Jiǎndān de shēnghuó, yǒu nǐ péibàn jiù hěn mǎnzú.",
      "exampleMeaning": "Cuộc sống giản đơn chỉ cần có em đồng hành là đã trọn vẹn."
},
      {
      "hanzi": "容易",
      "pinyin": "róngyì",
      "type": "Tính từ",
      "meaning": "Dễ dàng",
      "example": "学习中文虽然不容易，但我相信你一定行。",
      "examplePinyin": "Xuéxí zhōngwén suīrán bù róngyì, dàn wǒ xiāngxìn nǐ yīdìng xíng.",
      "exampleMeaning": "Học tiếng Trung tuy không dễ dàng, nhưng anh tin chắc em sẽ làm được."
},
      {
      "hanzi": "经常",
      "pinyin": "jīngcháng",
      "type": "Phó từ",
      "meaning": "Thường xuyên",
      "example": "工作再忙也要经常记得微笑哦。",
      "examplePinyin": "Gōngzuò zài máng yě yào jīngcháng jìde wēixiào o.",
      "exampleMeaning": "Công việc có bận cũng phải thường xuyên mỉm cười nhé."
},
      {
      "hanzi": "认真",
      "pinyin": "rènzhēn",
      "type": "Tính từ",
      "meaning": "Chăm chỉ, nghiêm túc",
      "example": "你认真专注的样子，真的特别迷人。",
      "examplePinyin": "Nǐ rènzhēn zhuānzhù de yàngzi, zhēn de tèbié mírén.",
      "exampleMeaning": "Dáng vẻ tập trung chăm chỉ của em thực sự cuốn hút vô cùng."
},
      {
      "hanzi": "热情",
      "pinyin": "rèqíng",
      "type": "Tính từ",
      "meaning": "Nhiệt tình, niềm nở",
      "example": "海防的人民都非常热情好客。",
      "examplePinyin": "Hǎifáng de rénmín dōu fēicháng rèqíng hàokè.",
      "exampleMeaning": "Người dân Hải Phòng ai nấy đều vô cùng nhiệt tình, hiếu khách."
},
      {
      "hanzi": "舒服",
      "pinyin": "shūfu",
      "type": "Tính từ",
      "meaning": "Thoải mái, dễ chịu",
      "example": "和你在一起聊天，感觉特别舒服自在。",
      "examplePinyin": "Hé nǐ zài yīqǐ liáotiān, gǎnjué tèbié shūfu zìzài.",
      "exampleMeaning": "Ở cạnh trò chuyện cùng em luôn cảm thấy thoải mái, tự nhiên lạ lùng."
},
      {
      "hanzi": "了解",
      "pinyin": "liǎojiě",
      "type": "Động từ",
      "meaning": "Hiểu rõ, tìm hiểu",
      "example": "越是深入了解你，我就越喜欢你。",
      "examplePinyin": "Yuè shì shēnrù liǎojiě nǐ, wǒ jiù yuè xǐhuan nǐ.",
      "exampleMeaning": "Càng thấu hiểu em sâu sắc, anh lại càng thương em nhiều hơn."
},
      {
      "hanzi": "遇到",
      "pinyin": "yùdào",
      "type": "Động từ",
      "meaning": "Bắt gặp, gặp phải",
      "example": "遇到你，是我人生中最美的意外。",
      "examplePinyin": "Yùdào nǐ, shì wǒ rénshēng zhōng zuì měi de yìwài.",
      "exampleMeaning": "Gặp được em là sự tình cờ tươi đẹp nhất đời anh."
},
      {
        hanzi: "爱好",
        pinyin: "àihào",
        type: "Danh từ",
        meaning: "Sở thích",
        example: "你的爱好是什么？我的爱好是想你。",
        examplePinyin: "Nǐ de àihào shì shénme? Wǒ de àihào shì xiǎng nǐ.",
        exampleMeaning: "Sở thích của em là gì? Sở thích của anh là nhớ em."
      },
      {
        hanzi: "聪明",
        pinyin: "cōngming",
        type: "Tính từ",
        meaning: "Thông minh",
        example: "我的女朋友又聪明又可爱。",
        examplePinyin: "Wǒ de nǚpéngyou yòu cōngming yòu kě'ài.",
        exampleMeaning: "Bạn gái anh vừa thông minh vừa đáng yêu."
      },
      {
        hanzi: "打算",
        pinyin: "dǎsuan",
        type: "Động từ/Danh từ",
        meaning: "Dự định, định",
        example: "你周末有什么打算？",
        examplePinyin: "Nǐ zhōumò yǒu shénme dǎsuan?",
        exampleMeaning: "Cuối tuần em có dự định gì không?"
      },
      {
        hanzi: "锻炼",
        pinyin: "duànliàn",
        type: "Động từ",
        meaning: "Rèn luyện, tập thể dục",
        example: "我们一起锻炼身体吧。",
        examplePinyin: "Wǒmen yīqǐ duànliàn shēntǐ ba.",
        exampleMeaning: "Mình cùng nhau tập thể dục nhé."
      },
      {
        hanzi: "感冒",
        pinyin: "gǎnmào",
        type: "Động từ/Danh từ",
        meaning: "Cảm cúm, bị cảm",
        example: "天气变冷了，小心感冒。",
        examplePinyin: "Tiānqì biàn lěng le, xiǎoxīn gǎnmào.",
        exampleMeaning: "Trời trở lạnh rồi, cẩn thận kẻo bị cảm nhé."
      },
      {
        hanzi: "公园",
        pinyin: "gōngyuán",
        type: "Danh từ",
        meaning: "Công viên",
        example: "晚饭后我们去公园散步吧。",
        examplePinyin: "Wǎnfàn hòu wǒmen qù gōngyuán sànbù ba.",
        exampleMeaning: "Ăn tối xong mình đi dạo công viên nhé."
      },
      {
        hanzi: "故事",
        pinyin: "gùshi",
        type: "Danh từ",
        meaning: "Câu chuyện",
        example: "我们的故事才刚刚开始。",
        examplePinyin: "Wǒmen de gùshi cái gānggāng kāishǐ.",
        exampleMeaning: "Câu chuyện của chúng mình chỉ vừa mới bắt đầu thôi."
      },
      {
        hanzi: "害怕",
        pinyin: "hàipà",
        type: "Động từ",
        meaning: "Sợ, sợ hãi",
        example: "别害怕，我会一直陪着你。",
        examplePinyin: "Bié hàipà, wǒ huì yīzhí péizhe nǐ.",
        exampleMeaning: "Đừng sợ, anh sẽ luôn ở bên em."
      },
      {
        hanzi: "机会",
        pinyin: "jīhuì",
        type: "Danh từ",
        meaning: "Cơ hội",
        example: "谢谢你给我爱你的机会。",
        examplePinyin: "Xièxie nǐ gěi wǒ ài nǐ de jīhuì.",
        exampleMeaning: "Cảm ơn em đã cho anh cơ hội được yêu em."
      },
      {
        hanzi: "记得",
        pinyin: "jìde",
        type: "Động từ",
        meaning: "Nhớ, ghi nhớ",
        example: "我记得我们第一次见面的那天。",
        examplePinyin: "Wǒ jìde wǒmen dì yī cì jiànmiàn de nà tiān.",
        exampleMeaning: "Anh vẫn nhớ ngày đầu tiên chúng mình gặp nhau."
      },
      {
        hanzi: "见面",
        pinyin: "jiànmiàn",
        type: "Động từ",
        meaning: "Gặp mặt",
        example: "好想快点儿和你见面。",
        examplePinyin: "Hǎo xiǎng kuài diǎnr hé nǐ jiànmiàn.",
        exampleMeaning: "Anh mong được gặp em thật sớm."
      },
      {
        hanzi: "健康",
        pinyin: "jiànkāng",
        type: "Tính từ/Danh từ",
        meaning: "Khỏe mạnh, sức khỏe",
        example: "我只希望你每天都健康快乐。",
        examplePinyin: "Wǒ zhǐ xīwàng nǐ měitiān dōu jiànkāng kuàilè.",
        exampleMeaning: "Anh chỉ mong mỗi ngày em đều khỏe mạnh, vui vẻ."
      },
      {
        hanzi: "结婚",
        pinyin: "jiéhūn",
        type: "Động từ",
        meaning: "Kết hôn",
        example: "等我们结婚了，每天都一起做饭。",
        examplePinyin: "Děng wǒmen jiéhūn le, měitiān dōu yīqǐ zuòfàn.",
        exampleMeaning: "Đợi mình cưới nhau rồi, ngày nào cũng cùng nấu cơm nhé."
      },
      {
        hanzi: "可爱",
        pinyin: "kě'ài",
        type: "Tính từ",
        meaning: "Đáng yêu, dễ thương",
        example: "你生气的样子也很可爱。",
        examplePinyin: "Nǐ shēngqì de yàngzi yě hěn kě'ài.",
        exampleMeaning: "Dáng vẻ em giận dỗi cũng đáng yêu lắm."
      },
      {
        hanzi: "哭",
        pinyin: "kū",
        type: "Động từ",
        meaning: "Khóc",
        example: "不要哭，有我在。",
        examplePinyin: "Bù yào kū, yǒu wǒ zài.",
        exampleMeaning: "Đừng khóc, có anh đây rồi."
      },
      {
        hanzi: "聊天",
        pinyin: "liáotiān",
        type: "Động từ",
        meaning: "Trò chuyện, tán gẫu",
        example: "每天晚上和你聊天是我最开心的时候。",
        examplePinyin: "Měitiān wǎnshang hé nǐ liáotiān shì wǒ zuì kāixīn de shíhou.",
        exampleMeaning: "Mỗi tối trò chuyện với em là lúc anh vui nhất."
      },
      {
        hanzi: "马上",
        pinyin: "mǎshàng",
        type: "Phó từ",
        meaning: "Ngay lập tức",
        example: "等我，我马上就到！",
        examplePinyin: "Děng wǒ, wǒ mǎshàng jiù dào!",
        exampleMeaning: "Đợi anh, anh tới ngay đây!"
      },
      {
        hanzi: "明白",
        pinyin: "míngbai",
        type: "Động từ",
        meaning: "Hiểu, rõ",
        example: "你的心意我都明白。",
        examplePinyin: "Nǐ de xīnyì wǒ dōu míngbai.",
        exampleMeaning: "Tấm lòng của em anh đều hiểu cả."
      },
      {
        hanzi: "其实",
        pinyin: "qíshí",
        type: "Phó từ",
        meaning: "Thật ra",
        example: "其实我每天都很想你。",
        examplePinyin: "Qíshí wǒ měitiān dōu hěn xiǎng nǐ.",
        exampleMeaning: "Thật ra ngày nào anh cũng rất nhớ em."
      },
      {
        hanzi: "生气",
        pinyin: "shēngqì",
        type: "Động từ",
        meaning: "Tức giận, giận dỗi",
        example: "别生气了，我请你吃冰淇淋。",
        examplePinyin: "Bié shēngqì le, wǒ qǐng nǐ chī bīngqílín.",
        exampleMeaning: "Đừng giận nữa, anh mời em ăn kem nhé."
      },
      {
        hanzi: "世界",
        pinyin: "shìjiè",
        type: "Danh từ",
        meaning: "Thế giới",
        example: "你就是我的全世界。",
        examplePinyin: "Nǐ jiù shì wǒ de quán shìjiè.",
        exampleMeaning: "Em chính là cả thế giới của anh."
      },
      {
        hanzi: "特别",
        pinyin: "tèbié",
        type: "Phó từ/Tính từ",
        meaning: "Đặc biệt",
        example: "今天是一个特别的日子。",
        examplePinyin: "Jīntiān shì yī ge tèbié de rìzi.",
        exampleMeaning: "Hôm nay là một ngày đặc biệt."
      },
      {
        hanzi: "甜",
        pinyin: "tián",
        type: "Tính từ",
        meaning: "Ngọt",
        example: "你的笑容比糖还甜。",
        examplePinyin: "Nǐ de xiàoróng bǐ táng hái tián.",
        exampleMeaning: "Nụ cười của em còn ngọt hơn cả kẹo."
      },
      {
        hanzi: "突然",
        pinyin: "tūrán",
        type: "Phó từ/Tính từ",
        meaning: "Đột nhiên, bất ngờ",
        example: "刚才突然很想你。",
        examplePinyin: "Gāngcái tūrán hěn xiǎng nǐ.",
        exampleMeaning: "Vừa nãy tự nhiên anh nhớ em quá."
      },
      {
        hanzi: "忘记",
        pinyin: "wàngjì",
        type: "Động từ",
        meaning: "Quên",
        example: "我永远不会忘记这一天。",
        examplePinyin: "Wǒ yǒngyuǎn bù huì wàngjì zhè yī tiān.",
        exampleMeaning: "Anh sẽ không bao giờ quên ngày hôm nay."
      },
      {
        hanzi: "音乐",
        pinyin: "yīnyuè",
        type: "Danh từ",
        meaning: "Âm nhạc",
        example: "我们一起听音乐吧。",
        examplePinyin: "Wǒmen yīqǐ tīng yīnyuè ba.",
        exampleMeaning: "Mình cùng nghe nhạc nhé."
      },
      {
        hanzi: "月亮",
        pinyin: "yuèliang",
        type: "Danh từ",
        meaning: "Mặt trăng",
        example: "今晚的月亮很美，就像你。",
        examplePinyin: "Jīnwǎn de yuèliang hěn měi, jiù xiàng nǐ.",
        exampleMeaning: "Trăng đêm nay đẹp lắm, giống như em vậy."
      },
      {
        hanzi: "着急",
        pinyin: "zháojí",
        type: "Tính từ",
        meaning: "Sốt ruột, cuống quýt",
        example: "别着急，慢慢来。",
        examplePinyin: "Bié zháojí, mànmàn lái.",
        exampleMeaning: "Đừng sốt ruột, cứ từ từ thôi."
      },
      {
        hanzi: "终于",
        pinyin: "zhōngyú",
        type: "Phó từ",
        meaning: "Cuối cùng (thì)",
        example: "终于等到周末了，可以见到你了！",
        examplePinyin: "Zhōngyú děngdào zhōumò le, kěyǐ jiàndào nǐ le!",
        exampleMeaning: "Cuối cùng cũng đến cuối tuần, được gặp em rồi!"
      },
      {
        hanzi: "重要",
        pinyin: "zhòngyào",
        type: "Tính từ",
        meaning: "Quan trọng",
        example: "对我来说，你比什么都重要。",
        examplePinyin: "Duì wǒ lái shuō, nǐ bǐ shénme dōu zhòngyào.",
        exampleMeaning: "Với anh, em quan trọng hơn bất cứ thứ gì."
      },
      {
        hanzi: "周末",
        pinyin: "zhōumò",
        type: "Danh từ",
        meaning: "Cuối tuần",
        example: "这个周末我去海防找你。",
        examplePinyin: "Zhège zhōumò wǒ qù Hǎifáng zhǎo nǐ.",
        exampleMeaning: "Cuối tuần này anh xuống Hải Phòng tìm em."
      },
      {
        hanzi: "办法",
        pinyin: "bànfǎ",
        type: "Danh từ",
        meaning: "Cách, biện pháp",
        example: "别着急，我们一起想办法。",
        examplePinyin: "Bié zháojí, wǒmen yīqǐ xiǎng bànfǎ.",
        exampleMeaning: "Đừng sốt ruột, mình cùng nghĩ cách."
      },
      {
        hanzi: "帮忙",
        pinyin: "bāngmáng",
        type: "Động từ",
        meaning: "Giúp một tay",
        example: "搬家那天我去帮忙。",
        examplePinyin: "Bānjiā nà tiān wǒ qù bāngmáng.",
        exampleMeaning: "Hôm chuyển nhà anh sẽ qua giúp một tay."
      },
      {
        hanzi: "饱",
        pinyin: "bǎo",
        type: "Tính từ",
        meaning: "No (bụng)",
        example: "吃饱了吗？别饿着自己。",
        examplePinyin: "Chī bǎo le ma? Bié èzhe zìjǐ.",
        exampleMeaning: "Ăn no chưa? Đừng để mình bị đói."
      },
      {
        hanzi: "必须",
        pinyin: "bìxū",
        type: "Phó từ",
        meaning: "Nhất định phải, bắt buộc",
        example: "你必须按时吃饭。",
        examplePinyin: "Nǐ bìxū ànshí chīfàn.",
        exampleMeaning: "Em nhất định phải ăn uống đúng giờ."
      },
      {
        hanzi: "变化",
        pinyin: "biànhuà",
        type: "Động từ/Danh từ",
        meaning: "Sự thay đổi, biến đổi",
        example: "认识你以后，我的生活有了很大的变化。",
        examplePinyin: "Rènshi nǐ yǐhòu, wǒ de shēnghuó yǒu le hěn dà de biànhuà.",
        exampleMeaning: "Từ khi quen em, cuộc sống anh thay đổi rất nhiều."
      },
      {
        hanzi: "参加",
        pinyin: "cānjiā",
        type: "Động từ",
        meaning: "Tham gia",
        example: "周末我想带你参加朋友的婚礼。",
        examplePinyin: "Zhōumò wǒ xiǎng dài nǐ cānjiā péngyou de hūnlǐ.",
        exampleMeaning: "Cuối tuần anh muốn đưa em đi dự đám cưới bạn."
      },
      {
        hanzi: "超市",
        pinyin: "chāoshì",
        type: "Danh từ",
        meaning: "Siêu thị",
        example: "我们一起去超市买菜吧。",
        examplePinyin: "Wǒmen yīqǐ qù chāoshì mǎi cài ba.",
        exampleMeaning: "Mình cùng đi siêu thị mua đồ ăn nhé."
      },
      {
        hanzi: "迟到",
        pinyin: "chídào",
        type: "Động từ",
        meaning: "Đến muộn",
        example: "对不起，我迟到了，让你久等了。",
        examplePinyin: "Duìbuqǐ, wǒ chídào le, ràng nǐ jiǔ děng le.",
        exampleMeaning: "Xin lỗi, anh đến muộn, để em đợi lâu rồi."
      },
      {
        hanzi: "城市",
        pinyin: "chéngshì",
        type: "Danh từ",
        meaning: "Thành phố",
        example: "海防是我最喜欢的城市，因为有你。",
        examplePinyin: "Hǎifáng shì wǒ zuì xǐhuan de chéngshì, yīnwèi yǒu nǐ.",
        exampleMeaning: "Hải Phòng là thành phố anh thích nhất, vì có em."
      },
      {
        hanzi: "厨房",
        pinyin: "chúfáng",
        type: "Danh từ",
        meaning: "Nhà bếp",
        example: "你休息吧，厨房交给我。",
        examplePinyin: "Nǐ xiūxi ba, chúfáng jiāo gěi wǒ.",
        exampleMeaning: "Em nghỉ đi, bếp cứ để anh."
      },
      {
        hanzi: "打扫",
        pinyin: "dǎsǎo",
        type: "Động từ",
        meaning: "Quét dọn, dọn dẹp",
        example: "我们一起打扫房间吧。",
        examplePinyin: "Wǒmen yīqǐ dǎsǎo fángjiān ba.",
        exampleMeaning: "Mình cùng dọn phòng nhé."
      },
      {
        hanzi: "当然",
        pinyin: "dāngrán",
        type: "Phó từ",
        meaning: "Đương nhiên",
        example: "我当然记得我们第一次见面的日子。",
        examplePinyin: "Wǒ dāngrán jìde wǒmen dìyī cì jiànmiàn de rìzi.",
        exampleMeaning: "Đương nhiên anh nhớ ngày mình gặp nhau lần đầu."
      },
      {
        hanzi: "地方",
        pinyin: "dìfang",
        type: "Danh từ",
        meaning: "Nơi, chỗ",
        example: "有你的地方就是家。",
        examplePinyin: "Yǒu nǐ de dìfang jiù shì jiā.",
        exampleMeaning: "Nơi nào có em là nhà."
      },
      {
        hanzi: "地铁",
        pinyin: "dìtiě",
        type: "Danh từ",
        meaning: "Tàu điện ngầm",
        example: "河内的地铁又快又干净。",
        examplePinyin: "Hénèi de dìtiě yòu kuài yòu gānjìng.",
        exampleMeaning: "Tàu điện ở Hà Nội vừa nhanh vừa sạch."
      },
      {
        hanzi: "饿",
        pinyin: "è",
        type: "Tính từ",
        meaning: "Đói",
        example: "你饿不饿？我给你煮面。",
        examplePinyin: "Nǐ è bù è? Wǒ gěi nǐ zhǔ miàn.",
        exampleMeaning: "Em có đói không? Anh nấu mì cho em."
      },
      {
        hanzi: "发烧",
        pinyin: "fāshāo",
        type: "Động từ",
        meaning: "Sốt",
        example: "你发烧了，今天好好在家休息。",
        examplePinyin: "Nǐ fāshāo le, jīntiān hǎohāo zài jiā xiūxi.",
        exampleMeaning: "Em bị sốt rồi, hôm nay ở nhà nghỉ ngơi cho tốt."
      },
      {
        hanzi: "发现",
        pinyin: "fāxiàn",
        type: "Động từ",
        meaning: "Phát hiện, nhận ra",
        example: "我发现我越来越离不开你了。",
        examplePinyin: "Wǒ fāxiàn wǒ yuèláiyuè lí bù kāi nǐ le.",
        exampleMeaning: "Anh nhận ra anh ngày càng không thể rời xa em."
      },
      {
        hanzi: "方便",
        pinyin: "fāngbiàn",
        type: "Tính từ",
        meaning: "Tiện lợi, thuận tiện",
        example: "你什么时候方便，我给你打电话。",
        examplePinyin: "Nǐ shénme shíhou fāngbiàn, wǒ gěi nǐ dǎ diànhuà.",
        exampleMeaning: "Lúc nào em tiện thì anh gọi cho em."
      },
      {
        hanzi: "附近",
        pinyin: "fùjìn",
        type: "Danh từ",
        meaning: "Gần đây, lân cận",
        example: "你家附近有一家很好的咖啡店。",
        examplePinyin: "Nǐ jiā fùjìn yǒu yī jiā hěn hǎo de kāfēi diàn.",
        exampleMeaning: "Gần nhà em có một quán cà phê rất xinh."
      },
      {
        hanzi: "干净",
        pinyin: "gānjìng",
        type: "Tính từ",
        meaning: "Sạch sẽ",
        example: "你的房间总是这么干净。",
        examplePinyin: "Nǐ de fángjiān zǒngshì zhème gānjìng.",
        exampleMeaning: "Phòng em lúc nào cũng sạch sẽ thế."
      },
      {
        hanzi: "关系",
        pinyin: "guānxi",
        type: "Danh từ",
        meaning: "Mối quan hệ",
        example: "我们的关系越来越好了。",
        examplePinyin: "Wǒmen de guānxi yuèláiyuè hǎo le.",
        exampleMeaning: "Quan hệ của mình ngày càng tốt đẹp."
      },
      {
        hanzi: "过去",
        pinyin: "guòqù",
        type: "Danh từ",
        meaning: "Quá khứ, trước đây",
        example: "过去的事情就让它过去吧。",
        examplePinyin: "Guòqù de shìqing jiù ràng tā guòqù ba.",
        exampleMeaning: "Chuyện đã qua thì hãy để nó qua đi."
      },
      {
        hanzi: "环境",
        pinyin: "huánjìng",
        type: "Danh từ",
        meaning: "Môi trường, không gian",
        example: "这家餐厅环境很安静，适合约会。",
        examplePinyin: "Zhè jiā cāntīng huánjìng hěn ānjìng, shìhé yuēhuì.",
        exampleMeaning: "Nhà hàng này không gian yên tĩnh, hợp để hẹn hò."
      },
      {
        hanzi: "花园",
        pinyin: "huāyuán",
        type: "Danh từ",
        meaning: "Vườn hoa",
        example: "以后我们的家要有一个小花园。",
        examplePinyin: "Yǐhòu wǒmen de jiā yào yǒu yī ge xiǎo huāyuán.",
        exampleMeaning: "Sau này nhà mình phải có một khu vườn nhỏ."
      },
      {
        hanzi: "季节",
        pinyin: "jìjié",
        type: "Danh từ",
        meaning: "Mùa",
        example: "秋天是我最喜欢的季节。",
        examplePinyin: "Qiūtiān shì wǒ zuì xǐhuan de jìjié.",
        exampleMeaning: "Mùa thu là mùa anh thích nhất."
      },
      {
        hanzi: "检查",
        pinyin: "jiǎnchá",
        type: "Động từ",
        meaning: "Kiểm tra",
        example: "出门前检查一下钥匙和手机。",
        examplePinyin: "Chūmén qián jiǎnchá yīxià yàoshi hé shǒujī.",
        exampleMeaning: "Trước khi ra ngoài kiểm tra chìa khóa và điện thoại nhé."
      },
      {
        hanzi: "结束",
        pinyin: "jiéshù",
        type: "Động từ",
        meaning: "Kết thúc",
        example: "工作结束了就早点回家。",
        examplePinyin: "Gōngzuò jiéshù le jiù zǎo diǎn huí jiā.",
        exampleMeaning: "Xong việc rồi thì về nhà sớm nhé."
      },
      {
        hanzi: "解决",
        pinyin: "jiějué",
        type: "Động từ",
        meaning: "Giải quyết",
        example: "有什么问题，我们一起解决。",
        examplePinyin: "Yǒu shénme wèntí, wǒmen yīqǐ jiějué.",
        exampleMeaning: "Có vấn đề gì, mình cùng giải quyết."
      },
      {
        hanzi: "离开",
        pinyin: "líkāi",
        type: "Động từ",
        meaning: "Rời đi, rời xa",
        example: "每次离开你，我都舍不得。",
        examplePinyin: "Měi cì líkāi nǐ, wǒ dōu shěbude.",
        exampleMeaning: "Mỗi lần rời xa em, anh đều không nỡ."
      },
      {
        hanzi: "邻居",
        pinyin: "línjū",
        type: "Danh từ",
        meaning: "Hàng xóm",
        example: "你的邻居都知道我是你男朋友了。",
        examplePinyin: "Nǐ de línjū dōu zhīdào wǒ shì nǐ nán péngyou le.",
        exampleMeaning: "Hàng xóm em đều biết anh là bạn trai em rồi."
      },
      {
        hanzi: "年轻",
        pinyin: "niánqīng",
        type: "Tính từ",
        meaning: "Trẻ, trẻ trung",
        example: "你看起来比照片上还年轻。",
        examplePinyin: "Nǐ kàn qǐlai bǐ zhàopiàn shang hái niánqīng.",
        exampleMeaning: "Em trông còn trẻ hơn trong ảnh."
      },
      {
        hanzi: "奇怪",
        pinyin: "qíguài",
        type: "Tính từ",
        meaning: "Kỳ lạ, lạ",
        example: "奇怪，你一不在，我就觉得房间很空。",
        examplePinyin: "Qíguài, nǐ yī bù zài, wǒ jiù juéde fángjiān hěn kōng.",
        exampleMeaning: "Lạ thật, em vừa vắng là anh thấy căn phòng trống trải."
      },
      {
        hanzi: "如果",
        pinyin: "rúguǒ",
        type: "Liên từ",
        meaning: "Nếu",
        example: "如果你累了，就靠在我身上。",
        examplePinyin: "Rúguǒ nǐ lèi le, jiù kào zài wǒ shēnshang.",
        exampleMeaning: "Nếu em mệt, hãy tựa vào anh."
      },
      {
        hanzi: "伞",
        pinyin: "sǎn",
        type: "Danh từ",
        meaning: "Cái ô, cái dù",
        example: "外面下雨了，我给你送伞。",
        examplePinyin: "Wàimiàn xià yǔ le, wǒ gěi nǐ sòng sǎn.",
        exampleMeaning: "Ngoài trời mưa rồi, anh mang ô cho em."
      },
      {
        hanzi: "声音",
        pinyin: "shēngyīn",
        type: "Danh từ",
        meaning: "Âm thanh, giọng nói",
        example: "听到你的声音，我就不累了。",
        examplePinyin: "Tīngdào nǐ de shēngyīn, wǒ jiù bù lèi le.",
        exampleMeaning: "Nghe giọng em là anh hết mệt."
      },
      {
        hanzi: "疼",
        pinyin: "téng",
        type: "Tính từ",
        meaning: "Đau",
        example: "你的头还疼吗？",
        examplePinyin: "Nǐ de tóu hái téng ma?",
        exampleMeaning: "Đầu em còn đau không?"
      },
      {
        hanzi: "头发",
        pinyin: "tóufa",
        type: "Danh từ",
        meaning: "Tóc",
        example: "你的头发真香。",
        examplePinyin: "Nǐ de tóufa zhēn xiāng.",
        exampleMeaning: "Tóc em thơm thật."
      },
      {
        hanzi: "同意",
        pinyin: "tóngyì",
        type: "Động từ",
        meaning: "Đồng ý",
        example: "你同意的话，我们下个月去旅行。",
        examplePinyin: "Nǐ tóngyì dehuà, wǒmen xià ge yuè qù lǚxíng.",
        exampleMeaning: "Nếu em đồng ý, tháng sau mình đi du lịch."
      },
      {
        hanzi: "完成",
        pinyin: "wánchéng",
        type: "Động từ",
        meaning: "Hoàn thành",
        example: "你终于完成了这个大项目，真棒！",
        examplePinyin: "Nǐ zhōngyú wánchéng le zhège dà xiàngmù, zhēn bàng!",
        exampleMeaning: "Cuối cùng em đã hoàn thành dự án lớn này, giỏi quá!"
      },
      {
        hanzi: "小心",
        pinyin: "xiǎoxīn",
        type: "Động từ/Tính từ",
        meaning: "Cẩn thận",
        example: "地上滑，小心点儿。",
        examplePinyin: "Dìshang huá, xiǎoxīn diǎnr.",
        exampleMeaning: "Sàn trơn đấy, cẩn thận nhé."
      }
    ],

    hsk4: [
      {
        hanzi: "爱情",
        pinyin: "àiqíng",
        type: "Danh từ",
        meaning: "Tình yêu",
        example: "最好的爱情是相互理解与支持。",
        examplePinyin: "Zuì hǎo de àiqíng shì xiānghù lǐjiě yǔ zhīchí.",
        exampleMeaning: "Tình yêu đẹp nhất là sự thấu hiểu và sẻ chia cùng nhau."
      },
      {
        hanzi: "幸福",
        pinyin: "xìngfú",
        type: "Tính từ/Danh từ",
        meaning: "Hạnh phúc",
        example: "有你陪伴的每一天都很幸福。",
        examplePinyin: "Yǒu nǐ péibàn de měi yī tiān dōu hěn xìngfú.",
        exampleMeaning: "Mỗi ngày có em đồng hành đều ngập tràn hạnh phúc."
      },
      {
        hanzi: "坚持",
        pinyin: "jiānchí",
        type: "Động từ",
        meaning: "Kiên trì, bền bỉ",
        example: "为了我们的未来，一起坚持努力。",
        examplePinyin: "Wèile wǒmen de wèilái, yīqǐ jiānchí nǔlì.",
        exampleMeaning: "Vì tương lai của hai đứa mình, cùng nhau kiên trì nỗ lực nhé."
      },
      {
        hanzi: "感动",
        pinyin: "gǎndòng",
        type: "Động từ/Tính từ",
        meaning: "Cảm động",
        example: "你的每一句关心都让我非常感动。",
        examplePinyin: "Nǐ de měi yī jù guānxīn dōu ràng wǒ fēicháng gǎndòng.",
        exampleMeaning: "Từng lời quan tâm của em đều làm anh vô cùng cảm động."
      },
      {
        hanzi: "耐心",
        pinyin: "nàixīn",
        type: "Danh từ/Tính từ",
        meaning: "Kiên nhẫn, nhẫn nại",
        example: "对爱你的人要有足够的耐心。",
        examplePinyin: "Duì ài nǐ de rén yào yǒu zúgòu de nàixīn.",
        exampleMeaning: "Đối với người thương mình, luôn cần có đủ sự kiên nhẫn."
      },
      {
        hanzi: "浪漫",
        pinyin: "làngmàn",
        type: "Tính từ",
        meaning: "Lãng mạn",
        example: "最浪漫的事就是平淡中的守候。",
        examplePinyin: "Zuì làngmàn de shì jiù shì píngdàn zhōng de shǒuhòu.",
        exampleMeaning: "Điều lãng mạn nhất chính là sự chở che trong những tháng ngày bình dị."
      },
      {
        hanzi: "温暖",
        pinyin: "wēnnuǎn",
        type: "Tính từ/Động từ",
        meaning: "Ấm áp, làm ấm",
        example: "你的笑容像冬日里的阳光一样温暖。",
        examplePinyin: "Nǐ de xiàoróng xiàng dōngrì lǐ de yángguāng yīyàng wēnnuǎn.",
        exampleMeaning: "Nụ cười của em ấm áp như ánh nắng giữa ngày đông."
      },
      {
        hanzi: "信任",
        pinyin: "xìnrèn",
        type: "Động từ/Danh từ",
        meaning: "Tín nhiệm, tin cậy",
        example: "相互信任是感情最坚固的基石。",
        examplePinyin: "Xiānghù xìnrèn shì gǎnqíng zuì jiāngù de jīshí.",
        exampleMeaning: "Tin tưởng lẫn nhau là nền tảng vững chắc nhất của tình cảm."
      },
      {
        hanzi: "羡慕",
        pinyin: "xiànmù",
        type: "Động từ",
        meaning: "Ngưỡng mộ, ghen tị tích cực",
        example: "别人都很羡慕我们之间的好感情。",
        examplePinyin: "Biérén dōu hěn xiànmù wǒmen zhījiān de hǎo gǎnqíng.",
        exampleMeaning: "Mọi người đều rất ngưỡng mộ tình cảm gắn bó của hai đứa mình."
      },
      {
        hanzi: "鼓励",
        pinyin: "gǔlì",
        type: "Động từ/Danh từ",
        meaning: "Khích lệ, động viên",
        example: "有你的鼓励，我做什么都更有动力。",
        examplePinyin: "Yǒu nǐ de gǔlì, wǒ zuò shénme dōu gèng yǒu dònglì.",
        exampleMeaning: "Có em khích lệ, anh làm việc gì cũng thấy tràn đầy động lực."
      },
      {
        hanzi: "适应",
        pinyin: "shìyìng",
        type: "Động từ",
        meaning: "Thích nghi, quen với",
        example: "慢慢适应新环境，你一定可以做得很棒。",
        examplePinyin: "Mànman shìyìng xīn huánjìng, nǐ yīdìng kěyǐ zuò de hěn bàng.",
        exampleMeaning: "Từ từ thích nghi với môi trường mới, em nhất định sẽ làm thật xuất sắc."
      },
      {
        hanzi: "积累",
        pinyin: "jīlěi",
        type: "Động từ/Danh từ",
        meaning: "Tích lũy",
        example: "每天积累一点点词汇，中文会越来越好。",
        examplePinyin: "Měitiān jīlěi yī diǎndiǎn cíhuì, zhōngwén huì yuè lái yuè hǎo.",
        exampleMeaning: "Mỗi ngày tích lũy thêm một chút từ vựng, tiếng Trung của em sẽ ngày càng siêu."
      },
      {
        hanzi: "精彩",
        pinyin: "jīngcǎi",
        type: "Tính từ",
        meaning: "Đặc sắc, tuyệt vời",
        example: "愿我们的生活每天都精彩充实。",
        examplePinyin: "Yuàn wǒmen de shēnghuó měitiān dōu jīngcǎi chōngshí.",
        exampleMeaning: "Mong cuộc sống của chúng mình mỗi ngày đều rực rỡ và đong đầy ý nghĩa."
      },
      {
        hanzi: "究竟",
        pinyin: "jiūjìng",
        type: "Phó từ/Danh từ",
        meaning: "Rốt cuộc, kết cục",
        example: "无论遇到什么困难，究竟我们都会一起面对。",
        examplePinyin: "Wúlùn yùdào shénme kùnnan, jiūjìng wǒmen dōu huì yīqǐ miànduì.",
        exampleMeaning: "Dù gặp bất cứ khó khăn nào, rốt cuộc chúng mình cũng sẽ cùng nhau đối mặt."
      },
      {
        hanzi: "难免",
        pinyin: "nánmiǎn",
        type: "Tính từ/Phó từ",
        meaning: "Khó tránh khỏi",
        example: "生活中难免有小摩擦，关键是彼此包容。",
        examplePinyin: "Shēnghuó zhōng nánmiǎn yǒu xiǎo mócā, guānjiàn shì bǐcǐ bāoróng.",
        exampleMeaning: "Cuộc sống khó tránh những lúc bất đồng nho nhỏ, quan trọng là biết bao dung cho nhau."
      },
      {
        hanzi: "商量",
        pinyin: "shāngliang",
        type: "Động từ",
        meaning: "Bàn bạc, thương lượng",
        example: "有事情随时找我商量，别一个人扛着。",
        examplePinyin: "Yǒu shìqing suíshí zhǎo wǒ shāngliang, bié yī gè rén kángzhe.",
        exampleMeaning: "Có chuyện gì cứ bàn với anh nhé, đừng có ôm một mình nha em."
      },
      {
        hanzi: "轻松",
        pinyin: "qīngsōng",
        type: "Tính từ",
        meaning: "Thư thái, nhẹ nhõm",
        example: "回到家，听听音乐，整个人都轻松了。",
        examplePinyin: "Huí dào jiā, tīngting yīnyuè, zhěng gè rén dōu qīngsōng le.",
        exampleMeaning: "Về đến nhà, bật chút nhạc lên nghe là thấy cả người nhẹ nhõm hẳn."
      },
      {
        hanzi: "脾气",
        pinyin: "píqi",
        type: "Danh từ",
        meaning: "Tính tình, tính nết",
        example: "无论你的小脾气怎样，我都一样宠你。",
        examplePinyin: "Wúlùn nǐ de xiǎo píqi zěnyàng, wǒ dōu yīyàng chǒng nǐ.",
        exampleMeaning: "Dù em có dỗi hờn thế nào, anh vẫn cứ cưng chiều em như vậy thôi."
      }
    ,
      {
        "hanzi": "甚至",
        "pinyin": "shènzhì",
        "type": "Liên từ",
        "meaning": "Thậm chí, ngay cả",
        "example": "看到你笑，甚至连阴天都觉得变晴朗了。",
        "examplePinyin": "Kàndào nǐ xiào, shènzhì lián yīntiān dōu juéde biàn qínglǎng le.",
        "exampleMeaning": "Nhìn thấy nụ cười của em, thậm chí ngày u ám cũng thấy bừng sáng."
      },
      {
        "hanzi": "既然",
        "pinyin": "jìrán",
        "type": "Liên từ",
        "meaning": "Đã... thì",
        "example": "既然认定了你，我就会一直陪着你走下去。",
        "examplePinyin": "Jìrán rèndìng le nǐ, wǒ jiù huì yīzhí péizhe nǐ zǒu xiàqù.",
        "exampleMeaning": "Đã chọn em rồi, anh sẽ luôn bên cạnh đồng hành cùng em suốt chặng đường."
      },
      {
        "hanzi": "尽管",
        "pinyin": "jǐnguǎn",
        "type": "Liên từ",
        "meaning": "Mặc dù, dẫu cho",
        "example": "尽管平时工作很忙，但每天都想抽出时间陪你聊天。",
        "examplePinyin": "Jǐnguǎn píngshí gōngzuò hěn máng, dàn měitiān dōu xiǎng chōuchū shíjiān péi nǐ liáotiān.",
        "exampleMeaning": "Dẫu cho công việc bận rộn, mỗi ngày anh vẫn luôn muốn dành thời gian trò chuyện với em."
      },
      {
        "hanzi": "顺利",
        "pinyin": "shùnlì",
        "type": "Tính từ",
        "meaning": "Thuận lợi, suôn sẻ",
        "example": "祝你今天工作顺利，开开心心！",
        "examplePinyin": "Zhù nǐ jīntiān gōngzuò shùnlì, kāikāi-xīnxīn!",
        "exampleMeaning": "Chúc em hôm nay đi làm thật suôn sẻ, vui vẻ nhé!"
      },
      {
        "hanzi": "丰富",
        "pinyin": "fēngfù",
        "type": "Tính từ",
        "meaning": "Phong phú, dồi dào",
        "example": "愿我们的每一天都过得丰富而充实。",
        "examplePinyin": "Yuàn wǒmen de měi yī tiān dōu guò de fēngfù ér chōngshí.",
        "exampleMeaning": "Mong mỗi ngày của hai đứa mình đều trôi qua thật phong phú và ý nghĩa."
      },
      {
        "hanzi": "严格",
        "pinyin": "yángé",
        "type": "Tính từ",
        "meaning": "Nghiêm khắc, chặt chẽ",
        "example": "对学习虽然要严格，但也要记得劳逸结合哦。",
        "examplePinyin": "Duì xuéxí suīrán yào yángé, dàn yě yào jìde láoyì jiéhé o.",
        "exampleMeaning": "Học tập tuy cần nghiêm túc, nhưng nhớ nghỉ ngơi điều độ em nhé."
      },
      {
        "hanzi": "暂时",
        "pinyin": "zhànshí",
        "type": "Phó từ/Danh từ",
        "meaning": "Tạm thời, trước mắt",
        "example": "暂时的分别只是为了未来更好的相聚。",
        "examplePinyin": "Zhànshí de fēnbié zhǐshì wèile wèilái gèng hǎo de xiāngjù.",
        "exampleMeaning": "Tạm thời xa nhau một chút chỉ là để tương lai được gắn bó dài lâu hơn."
      },
      {
        "hanzi": "提醒",
        "pinyin": "tíxǐng",
        "type": "Động từ",
        "meaning": "Nhắc nhở, dặn dò",
        "example": "天气变冷了，提醒小笨蛋记得添一件外套。",
        "examplePinyin": "Tiānqì biàn lěng le, tíxǐng xiǎo bèndàn jìde tiān yī jiàn wàitào.",
        "exampleMeaning": "Trời trở lạnh rồi, nhắc cô bé nhớ mặc thêm áo ấm nhé."
      },
      {
        "hanzi": "接受",
        "pinyin": "jiēshòu",
        "type": "Động từ",
        "meaning": "Tiếp nhận, đón nhận",
        "example": "坦然接受生活的小挑战，你会发现自己比想象中更坚强。",
        "examplePinyin": "Tǎnrán jiēshòu shēnghuó de xiǎo tiǎozhàn, nǐ huì fāxiàn zìjǐ bǐ xiǎngxiàng zhōng gèng jiānqiáng.",
        "exampleMeaning": "Thản nhiên đón nhận thử thách, em sẽ thấy mình mạnh mẽ hơn tưởng tượng nhiều."
      },
      {
        "hanzi": "优秀",
        "pinyin": "yōuxiù",
        "type": "Tính từ",
        "meaning": "Ưu tú, xuất sắc",
        "example": "在我眼里，认真努力的 Ngọc 永远是最优秀的。",
        "examplePinyin": "Zài wǒ yǎn lǐ, rènzhēn nǔlì de Ngọc yǒngyuǎn shì zuì yōuxiù de.",
        "exampleMeaning": "Trong mắt anh, một cô gái chăm chỉ như Ngọc luôn là người tuyệt vời nhất."
      },
      {
        "hanzi": "关键",
        "pinyin": "guānjiàn",
        "type": "Danh từ/Tính từ",
        "meaning": "Mấu chốt, then chốt",
        "example": "两个人在一起，坦诚与包容才是最关键的。",
        "examplePinyin": "Liǎng gè rén zài yīqǐ, tǎnchéng yǔ bāoróng cái shì zuì guānjiàn de.",
        "exampleMeaning": "Hai người ở bên nhau, chân thành và bao dung mới là điều cốt lõi nhất."
      },
      {
        "hanzi": "考虑",
        "pinyin": "kǎolǜ",
        "type": "Động từ",
        "meaning": "Suy nghĩ, cân nhắc",
        "example": "无论遇到什么选择，慢慢考虑，别给自己太大压力。",
        "examplePinyin": "Wúlùn yùdào shénme xuǎnzé, mànman kǎolǜ, bié gěi zìjǐ tài dà yālì.",
        "exampleMeaning": "Gặp bất kỳ lựa chọn nào cũng cứ thong thả cân nhắc, đừng tạo áp lực cho mình nhé."
      },
      {
        "hanzi": "印象",
        "pinyin": "yìnxiàng",
        "type": "Danh từ",
        "meaning": "Ấn tượng",
        "example": "第一次在 Facebook Dating 聊天的美好印象，我至今都记得。",
        "examplePinyin": "Dì-yī cì liáotiān de měihǎo yìnxiàng, wǒ zhìjīn dōu jìde.",
        "exampleMeaning": "Ấn tượng ngọt ngào ngày đầu tiên trò chuyện, anh vẫn luôn nhớ như in."
      },
      {
        "hanzi": "态度",
        "pinyin": "tàidu",
        "type": "Danh từ",
        "meaning": "Thái độ, tâm thế",
        "example": "积极乐观的生活态度能让每一天都充满阳光。",
        "examplePinyin": "Jījí lèguān de shēnghuó tàidu néng ràng měi yī tiān dōu chōngmǎn yángguāng.",
        "exampleMeaning": "Tâm thế lạc quan sẽ giúp từng ngày của em luôn ngập tràn ánh nắng."
      },
      {
        "hanzi": "稍微",
        "pinyin": "shāowēi",
        "type": "Phó từ",
        "meaning": "Một chút, hơi hơi",
        "example": "累了就稍微闭目养神一会儿，别把自己逼得太紧。",
        "examplePinyin": "Lèi le jiù shāowēi bìmù yǎngshén yīhuìr, bié bǎ zìjǐ bī de tài jǐn.",
        "exampleMeaning": "Mệt mỏi thì chợp mắt nghỉ ngơi một chút, đừng ép bản thân quá sức nha em."
      },
      {
        "hanzi": "互相",
        "pinyin": "hùxiāng",
        "type": "Phó từ",
        "meaning": "Lẫn nhau, cùng nhau",
        "example": "好的感情就是两个人互相理解、互相照顾。",
        "examplePinyin": "Hǎo de gǎnqíng jiùshì liǎng gè rén hùxiāng lǐjiě, hùxiāng zhàogù.",
        "exampleMeaning": "Tình cảm đẹp là khi cả hai biết thấu hiểu và chăm sóc cho nhau từng ngày."
      },
      {
        "hanzi": "诚实",
        "pinyin": "chéngshí",
        "type": "Tính từ",
        "meaning": "Chân thật, thành thật",
        "example": "诚实面对内心的感受，生活会变得更自在。",
        "examplePinyin": "Chéngshí miànduì nèixīn de gǎnshòu, shēnghuó huì biànde gèng zìzài.",
        "exampleMeaning": "Thành thật với cảm xúc chính mình, cuộc sống sẽ nhẹ nhàng và an nhiên hơn."
      },
      {
        "hanzi": "表达",
        "pinyin": "biǎodá",
        "type": "Động từ",
        "meaning": "Diễn đạt, bày tỏ",
        "example": "如果想念也可以具象化，那就是每天都想为你表达爱意。",
        "examplePinyin": "Rúguǒ xiǎngniàn yě kěyǐ jùxiànghuà, nà jiùshì měitiān dōu xiǎng wèi nǐ biǎodá àiyì.",
        "exampleMeaning": "Nếu nỗi nhớ có hình hài, thì đó là mỗi ngày anh đều muốn gửi trọn yêu thương tới em."
      },
      {
        "hanzi": "详细",
        "pinyin": "xiángxì",
        "type": "Tính từ",
        "meaning": "Chi tiết, tỉ mỉ",
        "example": "把今天遇到的有趣小事详细地讲给我听吧。",
        "examplePinyin": "Bǎ jīntiān yùdào de yǒuqù xiǎoshì xiángxì de jiǎng gěi wǒ tīng ba.",
        "exampleMeaning": "Kể thật chi tiết những chuyện vui hôm nay cho anh nghe cùng nhé."
      },
      {
        "hanzi": "骄傲",
        "pinyin": "jiāo'ào",
        "type": "Tính từ/Danh từ",
        "meaning": "Kiêu hãnh, tự hào",
        "example": "看到你一点一滴的成长与进步，我都为你感到骄傲。",
        "examplePinyin": "Kàndào nǐ yī diǎn yī dī de chéngzhǎng yǔ jìnbù, wǒ dōu wèi nǐ gǎndào jiāo'ào.",
        "exampleMeaning": "Nhìn thấy từng bước tiến bộ của em, anh luôn tự hào về em vô cùng."
      }
    ,
      {
      "hanzi": "成功",
      "pinyin": "chénggōng",
      "type": "Động từ/Danh từ",
      "meaning": "Thành công",
      "example": "我相信通过努力，你一定能成功考取 HSK 证书！",
      "examplePinyin": "Wǒ xiāngxìn tōngguò nǔlì, nǐ yīdìng néng chénggōng kǎoqǔ HSK zhèngshū!",
      "exampleMeaning": "Anh tin rằng với sự nỗ lực, em nhất định sẽ thi đỗ chứng chỉ HSK thật vẻ vang!"
},
      {
      "hanzi": "责任",
      "pinyin": "zérèn",
      "type": "Danh từ",
      "meaning": "Trách nhiệm",
      "example": "照顾好你，是我这辈子最甜蜜的责任。",
      "examplePinyin": "Zhàogù hǎo nǐ, shì wǒ zhè bèizi zuì tiánmì de zérèn.",
      "exampleMeaning": "Chăm sóc tốt cho em là trách nhiệm ngọt ngào nhất cả cuộc đời anh."
},
      {
      "hanzi": "幽默",
      "pinyin": "yōumò",
      "type": "Tính từ",
      "meaning": "Hài hước, hóm hỉnh",
      "example": "你偶尔说的一两句调皮话，真幽默又可爱。",
      "examplePinyin": "Nǐ ǒu'ěr shuō de yī liǎng jù tiáopí huà, zhēn yōumò yòu kě'ài.",
      "exampleMeaning": "Em thỉnh thoảng trêu vài câu nhây nhây, vừa hài hước mà lại đáng yêu ghê."
},
      {
      "hanzi": "成熟",
      "pinyin": "chéngshú",
      "type": "Tính từ",
      "meaning": "Trưởng thành, chín chắn",
      "example": "在工作上你很成熟懂事，但在我面前可以尽情当个小女孩。",
      "examplePinyin": "Zài gōngzuò shàng nǐ hěn chéngshú dǒngshì, dàn zài wǒ miànqián kěyǐ jìnqíng dāng gè xiǎo nǚhái.",
      "exampleMeaning": "Đi làm em rất trưởng thành hiểu chuyện, nhưng ở trước mặt anh cứ vô tư làm cô bé nhỏ nhé."
},
      {
      "hanzi": "佩服",
      "pinyin": "pèifu",
      "type": "Động từ",
      "meaning": "Khâm phục, thán phục",
      "example": "我很佩服你工作时那种专注认真的态度。",
      "examplePinyin": "Wǒ hěn pèifu nǐ gōngzuò shí nà zhǒng zhuānzhù rènzhēn de tàidu.",
      "exampleMeaning": "Anh rất khâm phục sự chăm chỉ, tập trung cao độ của em trong công việc."
},
      {
      "hanzi": "解释",
      "pinyin": "jiěshì",
      "type": "Động từ/Danh từ",
      "meaning": "Giải thích, giãi bày",
      "example": "有误会就坦诚解释清楚，不要自己憋在心里哦。",
      "examplePinyin": "Yǒu wùhuì jiù tǎnchéng jiěshì qīngchu, bù yào zìjǐ biē zài xīn lǐ o.",
      "exampleMeaning": "Có hiểu lầm gì cứ thẳng thắn giải thích rõ ràng, đừng ôm nỗi niềm một mình nha."
},
      {
      "hanzi": "原谅",
      "pinyin": "yuánliàng",
      "type": "Động từ",
      "meaning": "Tha thứ, lượng thứ",
      "example": "如果我有做得不够周到的地方，请原谅我哦。",
      "examplePinyin": "Rúguǒ wǒ yǒu zuò de bù gòu zhōudào de dìfang, qǐng yuánliàng wǒ o.",
      "exampleMeaning": "Nếu anh có điểm nào vụng về chưa chu đáo, em hãy rộng lòng tha thứ cho anh nhé."
},
      {
      "hanzi": "无论",
      "pinyin": "wúlùn",
      "type": "Liên từ",
      "meaning": "Bất kể, dù cho",
      "example": "无论相隔多远，心都在一起。",
      "examplePinyin": "Wúlùn xiānggé duō yuǎn, xīn dōu zài yīqǐ.",
      "exampleMeaning": "Dù khoảng cách xa xôi nhường nào, trái tim đôi mình vẫn luôn hướng về nhau."
},
      {
      "hanzi": "偶尔",
      "pinyin": "ǒu'ěr",
      "type": "Phó từ",
      "meaning": "Thỉnh thoảng, đôi khi",
      "example": "偶尔的小争吵只是生活的小调料，更懂珍惜彼此就好。",
      "examplePinyin": "Ǒu'ěr de xiǎo zhēngchǎo zhǐ shì shēnghuó de xiǎo tiáoliào, gèng dǒng zhēnxī bǐcǐ jiù hǎo.",
      "exampleMeaning": "Thỉnh thoảng hờn dỗi chút xíu chỉ là gia vị cuộc sống, để ta càng thêm trân trọng nhau hơn."
},
      {
      "hanzi": "安排",
      "pinyin": "ānpái",
      "type": "Động từ/Danh từ",
      "meaning": "Sắp xếp, an bài",
      "example": "这个周末我已经安排好路线，带你去打卡好玩的地方。",
      "examplePinyin": "Zhè gè zhōumò wǒ yǐjīng ānpái hǎo lùxiàn, dài nǐ qù dǎkǎ hǎowán de dìfang.",
      "exampleMeaning": "Cuối tuần này anh đã lên lịch trình rồi, sẽ dắt em đi lượn những chỗ cực vui."
},
      {
      "hanzi": "准确",
      "pinyin": "zhǔnquè",
      "type": "Tính từ",
      "meaning": "Chính xác, chuẩn xác",
      "example": "你的直觉总是那么准确，什么小心思都瞒不过你。",
      "examplePinyin": "Nǐ de zhíjué zǒng shì nàme zhǔnquè, shénme xiǎo xīnsi dōu mán bù guò nǐ.",
      "exampleMeaning": "Trực giác của em lúc nào cũng chuẩn ghê, anh nghĩ gì em cũng đoán ra hết trơn."
},
      {
      "hanzi": "激动",
      "pinyin": "jīdòng",
      "type": "Tính từ/Động từ",
      "meaning": "Xúc động, hồi hộp kích động",
      "example": "每次坐车下海防见你，心里都特别激动期待。",
      "examplePinyin": "Měicì zuò chē xià Hǎifáng jiàn nǐ, xīn lǐ dōu tèbié jīdòng qīdài.",
      "exampleMeaning": "Mỗi lần ngồi xe xuống Hải Phòng đón em, lòng anh lại bồi hồi háo hức khôn nguôi."
},
      {
      "hanzi": "孤单",
      "pinyin": "gūdān",
      "type": "Tính từ",
      "meaning": "Cô đơn, một mình",
      "example": "有我一直在，你永远都不会觉得孤单。",
      "examplePinyin": "Yǒu wǒ yīzhí zài, nǐ yǒngyuǎn dōu bù huì juéde gūdān.",
      "exampleMeaning": "Có anh luôn ở đây rồi, em sẽ không bao giờ phải thấy cô đơn nữa đâu."
}
    ,
      {
      "hanzi": "提前",
      "pinyin": "tíqián",
      "type": "Động từ/Phó từ",
      "meaning": "Làm trước, sớm hơn hạn",
      "example": "周五我会提前下班，去海防接你下班吃晚饭。",
      "examplePinyin": "Zhōuwǔ wǒ huì tíqián xiàbān, qù Hǎifáng jiē nǐ xiàbān chī wǎnfàn.",
      "exampleMeaning": "Thứ sáu anh sẽ xong việc sớm, phi xuống Hải Phòng đón em đi ăn tối."
},
      {
      "hanzi": "幽雅",
      "pinyin": "yōuyǎ",
      "type": "Tính từ",
      "meaning": "Tao nhã, thanh lịch",
      "example": "海防大剧院周围的环境特别幽雅宁静。",
      "examplePinyin": "Hǎifáng Dà Jùyuàn zhōuwéi de huánjìng tèbié yōuyǎ níngjìng.",
      "exampleMeaning": "Khuôn viên quanh Nhà hát lớn Hải Phòng trông thật thanh lịch và yên bình."
},
      {
      "hanzi": "普遍",
      "pinyin": "pǔbiàn",
      "type": "Tính từ",
      "meaning": "Phổ biến, rộng khắp",
      "example": "爱与被爱是人类最普遍的美好渴望。",
      "examplePinyin": "Ài yǔ bèi ài shì rénlèi zuì pǔbiàn de měihǎo kěwàng.",
      "exampleMeaning": "Yêu và được yêu là khát khao ấm áp phổ biến nhất của con người."
},
      {
      "hanzi": "随着",
      "pinyin": "suízhe",
      "type": "Giới từ",
      "meaning": "Cùng với, theo đà",
      "example": "随着时间的推移，我对你的爱意只增不减。",
      "examplePinyin": "Suízhe shíjiān de tuīyí, wǒ duì nǐ de àiyì zhǐ zēng bù jiǎn.",
      "exampleMeaning": "Theo năm tháng trôi qua, tình yêu anh dành cho em chỉ tăng chứ không hề giảm."
},
      {
      "hanzi": "值得",
      "pinyin": "zhíde",
      "type": "Động từ",
      "meaning": "Xứng đáng, đáng giá",
      "example": "为了你，所有的等待和奔波都完全值得。",
      "examplePinyin": "Wèile nǐ, suǒyǒu de děngdài hé bēnbō dōu wánquán zhíde.",
      "exampleMeaning": "Vì em, mọi sự chờ đợi và những chuyến xe đi lại đều hoàn toàn xứng đáng."
},
      {
        hanzi: "约会",
        pinyin: "yuēhuì",
        type: "Động từ/Danh từ",
        meaning: "Hẹn hò, cuộc hẹn",
        example: "这是我们第一次正式约会。",
        examplePinyin: "Zhè shì wǒmen dì yī cì zhèngshì yuēhuì.",
        exampleMeaning: "Đây là buổi hẹn hò chính thức đầu tiên của chúng mình."
      },
      {
        hanzi: "感情",
        pinyin: "gǎnqíng",
        type: "Danh từ",
        meaning: "Tình cảm",
        example: "距离不会影响我们的感情。",
        examplePinyin: "Jùlí bù huì yǐngxiǎng wǒmen de gǎnqíng.",
        exampleMeaning: "Khoảng cách sẽ không ảnh hưởng đến tình cảm của chúng mình."
      },
      {
        hanzi: "理解",
        pinyin: "lǐjiě",
        type: "Động từ",
        meaning: "Thấu hiểu, hiểu",
        example: "有时候不说话，你也能理解我。",
        examplePinyin: "Yǒu shíhou bù shuōhuà, nǐ yě néng lǐjiě wǒ.",
        exampleMeaning: "Có những lúc không cần nói gì, em vẫn hiểu anh."
      },
      {
        hanzi: "支持",
        pinyin: "zhīchí",
        type: "Động từ",
        meaning: "Ủng hộ",
        example: "不管你做什么决定，我都支持你。",
        examplePinyin: "Bùguǎn nǐ zuò shénme juédìng, wǒ dōu zhīchí nǐ.",
        exampleMeaning: "Dù em quyết định thế nào, anh cũng ủng hộ em."
      },
      {
        hanzi: "毕业",
        pinyin: "bìyè",
        type: "Động từ",
        meaning: "Tốt nghiệp",
        example: "你毕业那天，我一定给你送花。",
        examplePinyin: "Nǐ bìyè nà tiān, wǒ yīdìng gěi nǐ sòng huā.",
        exampleMeaning: "Hôm em tốt nghiệp, anh nhất định tặng hoa em."
      },
      {
        hanzi: "猜",
        pinyin: "cāi",
        type: "Động từ",
        meaning: "Đoán",
        example: "你猜我给你买了什么？",
        examplePinyin: "Nǐ cāi wǒ gěi nǐ mǎi le shénme?",
        exampleMeaning: "Em đoán xem anh mua gì cho em?"
      },
      {
        hanzi: "打扮",
        pinyin: "dǎban",
        type: "Động từ",
        meaning: "Trang điểm, ăn diện",
        example: "你不用打扮，素颜也很好看。",
        examplePinyin: "Nǐ bùyòng dǎban, sùyán yě hěn hǎokàn.",
        exampleMeaning: "Em không cần trang điểm, mặt mộc cũng rất xinh."
      },
      {
        hanzi: "道歉",
        pinyin: "dàoqiàn",
        type: "Động từ",
        meaning: "Xin lỗi, nhận lỗi",
        example: "昨天是我不对，我向你道歉。",
        examplePinyin: "Zuótiān shì wǒ bù duì, wǒ xiàng nǐ dàoqiàn.",
        exampleMeaning: "Hôm qua là anh sai, anh xin lỗi em."
      },
      {
        hanzi: "烦恼",
        pinyin: "fánnǎo",
        type: "Danh từ/Tính từ",
        meaning: "Phiền muộn, buồn phiền",
        example: "有什么烦恼都可以告诉我。",
        examplePinyin: "Yǒu shénme fánnǎo dōu kěyǐ gàosu wǒ.",
        exampleMeaning: "Có phiền muộn gì cũng có thể kể với anh."
      },
      {
        hanzi: "放弃",
        pinyin: "fàngqì",
        type: "Động từ",
        meaning: "Từ bỏ",
        example: "不管多难，我都不会放弃你。",
        examplePinyin: "Bùguǎn duō nán, wǒ dōu bù huì fàngqì nǐ.",
        exampleMeaning: "Dù khó đến đâu, anh cũng không từ bỏ em."
      },
      {
        hanzi: "放松",
        pinyin: "fàngsōng",
        type: "Động từ",
        meaning: "Thả lỏng, thư giãn",
        example: "周末好好放松一下吧。",
        examplePinyin: "Zhōumò hǎohāo fàngsōng yīxià ba.",
        exampleMeaning: "Cuối tuần thư giãn cho thật thoải mái nhé."
      },
      {
        hanzi: "改变",
        pinyin: "gǎibiàn",
        type: "Động từ",
        meaning: "Thay đổi",
        example: "你改变了我对爱情的看法。",
        examplePinyin: "Nǐ gǎibiàn le wǒ duì àiqíng de kànfǎ.",
        exampleMeaning: "Em đã thay đổi cách anh nhìn về tình yêu."
      },
      {
        hanzi: "感觉",
        pinyin: "gǎnjué",
        type: "Động từ/Danh từ",
        meaning: "Cảm giác, cảm thấy",
        example: "和你在一起的感觉真好。",
        examplePinyin: "Hé nǐ zài yīqǐ de gǎnjué zhēn hǎo.",
        exampleMeaning: "Cảm giác ở bên em thật tuyệt."
      },
      {
        hanzi: "感谢",
        pinyin: "gǎnxiè",
        type: "Động từ",
        meaning: "Cảm ơn, biết ơn",
        example: "感谢你一直陪在我身边。",
        examplePinyin: "Gǎnxiè nǐ yīzhí péi zài wǒ shēnbiān.",
        exampleMeaning: "Cảm ơn em luôn ở bên anh."
      },
      {
        hanzi: "后悔",
        pinyin: "hòuhuǐ",
        type: "Động từ",
        meaning: "Hối hận",
        example: "认识你，我从来没有后悔过。",
        examplePinyin: "Rènshi nǐ, wǒ cónglái méiyǒu hòuhuǐ guo.",
        exampleMeaning: "Quen em, anh chưa bao giờ hối hận."
      },
      {
        hanzi: "活泼",
        pinyin: "huópō",
        type: "Tính từ",
        meaning: "Hoạt bát, lanh lợi",
        example: "你性格活泼，大家都喜欢你。",
        examplePinyin: "Nǐ xìnggé huópō, dàjiā dōu xǐhuan nǐ.",
        exampleMeaning: "Em tính tình hoạt bát, ai cũng quý em."
      },
      {
        hanzi: "计划",
        pinyin: "jìhuà",
        type: "Động từ/Danh từ",
        meaning: "Kế hoạch, lên kế hoạch",
        example: "我们一起计划明年的旅行吧。",
        examplePinyin: "Wǒmen yīqǐ jìhuà míngnián de lǚxíng ba.",
        exampleMeaning: "Mình cùng lên kế hoạch chuyến đi năm sau nhé."
      },
      {
        hanzi: "继续",
        pinyin: "jìxù",
        type: "Động từ",
        meaning: "Tiếp tục",
        example: "你说吧，我继续听。",
        examplePinyin: "Nǐ shuō ba, wǒ jìxù tīng.",
        exampleMeaning: "Em cứ nói đi, anh nghe tiếp."
      },
      {
        hanzi: "减肥",
        pinyin: "jiǎnféi",
        type: "Động từ",
        meaning: "Giảm cân",
        example: "你不用减肥，现在就很好。",
        examplePinyin: "Nǐ bùyòng jiǎnféi, xiànzài jiù hěn hǎo.",
        exampleMeaning: "Em không cần giảm cân, bây giờ là đẹp rồi."
      },
      {
        hanzi: "将来",
        pinyin: "jiānglái",
        type: "Danh từ",
        meaning: "Tương lai, sau này",
        example: "将来我们要住在海边。",
        examplePinyin: "Jiānglái wǒmen yào zhù zài hǎibiān.",
        exampleMeaning: "Sau này mình sẽ sống bên biển."
      },
      {
        hanzi: "紧张",
        pinyin: "jǐnzhāng",
        type: "Tính từ",
        meaning: "Căng thẳng, hồi hộp",
        example: "第一次见你父母，我有点紧张。",
        examplePinyin: "Dìyī cì jiàn nǐ fùmǔ, wǒ yǒudiǎn jǐnzhāng.",
        exampleMeaning: "Lần đầu gặp bố mẹ em, anh hơi hồi hộp."
      },
      {
        hanzi: "经历",
        pinyin: "jīnglì",
        type: "Động từ/Danh từ",
        meaning: "Trải qua, trải nghiệm",
        example: "我们一起经历了很多事情。",
        examplePinyin: "Wǒmen yīqǐ jīnglì le hěn duō shìqing.",
        exampleMeaning: "Mình đã cùng trải qua rất nhiều chuyện."
      },
      {
        hanzi: "景色",
        pinyin: "jǐngsè",
        type: "Danh từ",
        meaning: "Cảnh sắc, phong cảnh",
        example: "下龙湾的景色美得像一幅画。",
        examplePinyin: "Xiàlóng Wān de jǐngsè měi de xiàng yī fú huà.",
        exampleMeaning: "Cảnh vịnh Hạ Long đẹp như một bức tranh."
      },
      {
        hanzi: "距离",
        pinyin: "jùlí",
        type: "Danh từ",
        meaning: "Khoảng cách",
        example: "距离不能分开相爱的人。",
        examplePinyin: "Jùlí bù néng fēnkāi xiāng'ài de rén.",
        exampleMeaning: "Khoảng cách không thể chia cắt những người yêu nhau."
      },
      {
        hanzi: "开玩笑",
        pinyin: "kāi wánxiào",
        type: "Động từ",
        meaning: "Nói đùa",
        example: "别生气，我是跟你开玩笑的。",
        examplePinyin: "Bié shēngqì, wǒ shì gēn nǐ kāi wánxiào de.",
        exampleMeaning: "Đừng giận, anh đùa em thôi."
      },
      {
        hanzi: "可惜",
        pinyin: "kěxī",
        type: "Tính từ",
        meaning: "Đáng tiếc, tiếc thật",
        example: "可惜今天不能见到你。",
        examplePinyin: "Kěxī jīntiān bù néng jiàndào nǐ.",
        exampleMeaning: "Tiếc là hôm nay không gặp được em."
      },
      {
        hanzi: "困",
        pinyin: "kùn",
        type: "Tính từ",
        meaning: "Buồn ngủ",
        example: "你困了就先睡吧，晚安。",
        examplePinyin: "Nǐ kùn le jiù xiān shuì ba, wǎn'ān.",
        exampleMeaning: "Em buồn ngủ thì ngủ trước đi, chúc ngủ ngon."
      },
      {
        hanzi: "冷静",
        pinyin: "lěngjìng",
        type: "Tính từ",
        meaning: "Bình tĩnh",
        example: "吵架的时候，我们都先冷静一下。",
        examplePinyin: "Chǎojià de shíhou, wǒmen dōu xiān lěngjìng yīxià.",
        exampleMeaning: "Lúc cãi nhau, mình đều bình tĩnh lại trước đã."
      },
      {
        hanzi: "理想",
        pinyin: "lǐxiǎng",
        type: "Danh từ",
        meaning: "Lý tưởng, ước mơ",
        example: "我支持你去实现你的理想。",
        examplePinyin: "Wǒ zhīchí nǐ qù shíxiàn nǐ de lǐxiǎng.",
        exampleMeaning: "Anh ủng hộ em thực hiện ước mơ của mình."
      },
      {
        hanzi: "联系",
        pinyin: "liánxì",
        type: "Động từ",
        meaning: "Liên lạc",
        example: "不管多忙，我们每天都要联系。",
        examplePinyin: "Bùguǎn duō máng, wǒmen měitiān dōu yào liánxì.",
        exampleMeaning: "Dù bận đến đâu, ngày nào mình cũng phải liên lạc."
      },
      {
        hanzi: "流泪",
        pinyin: "liúlèi",
        type: "Động từ",
        meaning: "Rơi nước mắt",
        example: "看到你流泪，我的心很疼。",
        examplePinyin: "Kàndào nǐ liúlèi, wǒ de xīn hěn téng.",
        exampleMeaning: "Thấy em rơi nước mắt, lòng anh đau lắm."
      },
      {
        hanzi: "美丽",
        pinyin: "měilì",
        type: "Tính từ",
        meaning: "Xinh đẹp, mỹ lệ",
        example: "你是我见过最美丽的女孩。",
        examplePinyin: "Nǐ shì wǒ jiànguo zuì měilì de nǚhái.",
        exampleMeaning: "Em là cô gái xinh đẹp nhất anh từng gặp."
      },
      {
        hanzi: "梦",
        pinyin: "mèng",
        type: "Danh từ",
        meaning: "Giấc mơ",
        example: "昨天晚上我又梦到你了，那个梦很甜。",
        examplePinyin: "Zuótiān wǎnshang wǒ yòu mèngdào nǐ le, nàge mèng hěn tián.",
        exampleMeaning: "Đêm qua anh lại mơ thấy em, giấc mơ ấy ngọt ngào lắm."
      },
      {
        hanzi: "迷路",
        pinyin: "mílù",
        type: "Động từ",
        meaning: "Lạc đường",
        example: "别怕迷路，我来接你。",
        examplePinyin: "Bié pà mílù, wǒ lái jiē nǐ.",
        exampleMeaning: "Đừng sợ lạc đường, anh đến đón em."
      },
      {
        hanzi: "陪",
        pinyin: "péi",
        type: "Động từ",
        meaning: "Ở bên, đi cùng",
        example: "周末我陪你去看电影。",
        examplePinyin: "Zhōumò wǒ péi nǐ qù kàn diànyǐng.",
        exampleMeaning: "Cuối tuần anh đi xem phim cùng em."
      },
      {
        hanzi: "巧克力",
        pinyin: "qiǎokèlì",
        type: "Danh từ",
        meaning: "Sô-cô-la",
        example: "情人节我给你买了一盒巧克力。",
        examplePinyin: "Qíngrénjié wǒ gěi nǐ mǎi le yī hé qiǎokèlì.",
        exampleMeaning: "Lễ tình nhân anh mua cho em một hộp sô-cô-la."
      },
      {
        hanzi: "散步",
        pinyin: "sànbù",
        type: "Động từ",
        meaning: "Đi dạo",
        example: "晚饭后我们去湖边散步吧。",
        examplePinyin: "Wǎnfàn hòu wǒmen qù húbiān sànbù ba.",
        exampleMeaning: "Ăn tối xong mình ra hồ đi dạo nhé."
      },
      {
        hanzi: "伤心",
        pinyin: "shāngxīn",
        type: "Tính từ",
        meaning: "Đau lòng, buồn",
        example: "别伤心了，我一直在你身边。",
        examplePinyin: "Bié shāngxīn le, wǒ yīzhí zài nǐ shēnbiān.",
        exampleMeaning: "Đừng buồn nữa, anh luôn ở bên em."
      },
      {
        hanzi: "误会",
        pinyin: "wùhuì",
        type: "Động từ/Danh từ",
        meaning: "Hiểu lầm",
        example: "这只是一个误会，听我解释。",
        examplePinyin: "Zhè zhǐ shì yī ge wùhuì, tīng wǒ jiěshì.",
        exampleMeaning: "Đây chỉ là hiểu lầm thôi, nghe anh giải thích."
      },
      {
        hanzi: "心情",
        pinyin: "xīnqíng",
        type: "Danh từ",
        meaning: "Tâm trạng",
        example: "今天心情怎么样？",
        examplePinyin: "Jīntiān xīnqíng zěnmeyàng?",
        exampleMeaning: "Hôm nay tâm trạng em thế nào?"
      },
      {
        hanzi: "辛苦",
        pinyin: "xīnkǔ",
        type: "Tính từ",
        meaning: "Vất vả",
        example: "今天辛苦了，早点休息。",
        examplePinyin: "Jīntiān xīnkǔ le, zǎo diǎn xiūxi.",
        exampleMeaning: "Hôm nay vất vả rồi, nghỉ sớm nhé."
      },
      {
        hanzi: "永远",
        pinyin: "yǒngyuǎn",
        type: "Phó từ",
        meaning: "Mãi mãi",
        example: "我会永远爱你。",
        examplePinyin: "Wǒ huì yǒngyuǎn ài nǐ.",
        exampleMeaning: "Anh sẽ yêu em mãi mãi."
      },
      {
        hanzi: "勇敢",
        pinyin: "yǒnggǎn",
        type: "Tính từ",
        meaning: "Dũng cảm",
        example: "你比你想象的更勇敢。",
        examplePinyin: "Nǐ bǐ nǐ xiǎngxiàng de gèng yǒnggǎn.",
        exampleMeaning: "Em dũng cảm hơn em tưởng."
      },
      {
        hanzi: "尊重",
        pinyin: "zūnzhòng",
        type: "Động từ",
        meaning: "Tôn trọng",
        example: "我尊重你的每一个决定。",
        examplePinyin: "Wǒ zūnzhòng nǐ de měi yī ge juédìng.",
        exampleMeaning: "Anh tôn trọng mọi quyết định của em."
      }
    ],

    hsk5: [
      {
        hanzi: "彼此",
        pinyin: "bǐcǐ",
        type: "Đại từ",
        meaning: "Lẫn nhau, hai bên",
        example: "我们彼此相爱，不畏距离。",
        examplePinyin: "Wǒmen bǐcǐ xiāng'ài, bù wèi jùlí.",
        exampleMeaning: "Chúng mình yêu thương lẫn nhau, chẳng ngại ngần khoảng cách."
      },
      {
        hanzi: "温柔",
        pinyin: "wēnróu",
        type: "Tính từ",
        meaning: "Dịu dàng, hiền dịu",
        example: "岁月漫长，愿你一直被温柔以待。",
        examplePinyin: "Suìyuè màncháng, yuàn nǐ yīzhí bèi wēnróu yǐ dài.",
        exampleMeaning: "Tháng năm dẫu dài, mong em luôn được thế giới dịu dàng che chở."
      },
      {
        hanzi: "期待",
        pinyin: "qīdài",
        type: "Động từ/Danh từ",
        meaning: "Mong đợi, kỳ vọng",
        example: "每一次相聚都让我满怀期待。",
        examplePinyin: "Měi yī cì xiāngjù dōu ràng wǒ mǎnhuái qīdài.",
        exampleMeaning: "Mỗi một lần gặp gỡ đều khiến anh đong đầy mong chờ."
      },
      {
        hanzi: "默契",
        pinyin: "mòqì",
        type: "Danh từ/Tính từ",
        meaning: "Thấu hiểu, ăn ý",
        example: "我们之间有着无需言说的默契。",
        examplePinyin: "Wǒmen zhījiān yǒuzhe wúxū yánshuō de mòqì.",
        exampleMeaning: "Giữa hai đứa mình luôn có sự thấu hiểu không cần nói thành lời."
      },
      {
        hanzi: "承诺",
        pinyin: "chéngnuò",
        type: "Động từ/Danh từ",
        meaning: "Lời hứa, cam kết",
        example: "对你的每一个承诺，我都会认真兑现。",
        examplePinyin: "Duì nǐ de měi yī gè chéngnuò, wǒ dōu huì rènzhēn duìxiàn.",
        exampleMeaning: "Mỗi lời hứa dành cho em, anh đều sẽ nghiêm túc thực hiện."
      },
      {
        hanzi: "依赖",
        pinyin: "yīlài",
        type: "Động từ",
        meaning: "Dựa dẫm, ỷ lại",
        example: "累的时候，尽管来依赖我吧。",
        examplePinyin: "Lèi de shíhou, jǐnguǎn lái yīlài wǒ ba.",
        exampleMeaning: "Lúc nào mệt mỏi, cứ tự nhiên tựa vào vai anh nhé."
      },
      {
        hanzi: "难忘",
        pinyin: "nánwàng",
        type: "Tính từ",
        meaning: "Khó quên, đáng nhớ",
        example: "和你在一起的点点滴滴都令人难忘。",
        examplePinyin: "Hé nǐ zài yīqǐ de diǎndiǎndīdī dōu lìng rén nánwàng.",
        exampleMeaning: "Từng khoảnh khắc nhỏ bé bên em đều khó mà phai mờ."
      },
      {
        hanzi: "踏实",
        pinyin: "tāshi",
        type: "Tính từ",
        meaning: "An tâm, vững dạ",
        example: "听见你的声音，心里就很踏实。",
        examplePinyin: "Tīngjiàn nǐ de shēngyīn, xīn lǐ jiù hěn tāshi.",
        exampleMeaning: "Chỉ cần nghe được giọng em là lòng anh thấy vững vàng, an tâm."
      },
      {
        hanzi: "牵挂",
        pinyin: "qiānguà",
        type: "Động từ/Danh từ",
        meaning: "Vấn vương, thương nhớ",
        example: "远在异地，心中唯一的牵挂就是你。",
        examplePinyin: "Yuǎn zài yìdì, xīn zhōng wéiyī de qiānguà jiù shì nǐ.",
        exampleMeaning: "Dẫu xa xôi cách trở, điều duy nhất vấn vương trong lòng anh chính là em."
      },
      {
        hanzi: "欣慰",
        pinyin: "xīnwèi",
        type: "Tính từ",
        meaning: "Vui mừng, an lòng",
        example: "看到你开开心心的，我就感到十分欣慰。",
        examplePinyin: "Kàndào nǐ kāikāixīnxīn de, wǒ jiù gǎndào shífēn xīnwèi.",
        exampleMeaning: "Thấy em luôn tươi vui yêu đời là anh thấy ấm lòng khôn xiết."
      },
      {
        hanzi: "把握",
        pinyin: "bǎwò",
        type: "Động từ/Danh từ",
        meaning: "Nắm bắt, chắc chắn",
        example: "我们要把握好当下的每一个幸福瞬间。",
        examplePinyin: "Wǒmen yào bǎwò hǎo dāngxià de měi yī gè xìngfú shùnjiān.",
        exampleMeaning: "Chúng mình hãy nắm bắt trọn vẹn từng khoảnh khắc hạnh phúc của hiện tại."
      },
      {
        hanzi: "克服",
        pinyin: "kèfú",
        type: "Động từ",
        meaning: "Khắc phục, vượt qua",
        example: "只要同心协力，一切困难都能克服。",
        examplePinyin: "Zhǐyào tóngxīn xiélì, yīqiè kùnnan dōu néng kèfú.",
        exampleMeaning: "Chỉ cần hai đứa đồng lòng, mọi chông gai đều có thể vượt qua."
      },
      {
        hanzi: "深刻",
        pinyin: "shēnkè",
        type: "Tính từ",
        meaning: "Sâu sắc, thâm trầm",
        example: "你的一言一行都在我心中留下了深刻的印记。",
        examplePinyin: "Nǐ de yī yán yī xíng dōu zài wǒ xīn zhōng liúxià le shēnkè de yìnjì.",
        exampleMeaning: "Từng lời nói cử chỉ của em đều khắc sâu trong trái tim anh."
      },
      {
        hanzi: "坦率",
        pinyin: "tǎnshuài",
        type: "Tính từ",
        meaning: "Thẳng thắn, chân thành",
        example: "坦率的交流让我们的感情更加亲密。",
        examplePinyin: "Tǎnshuài de jiāoliú ràng wǒmen de gǎnqíng gèngjiā qīnmì.",
        exampleMeaning: "Những chia sẻ thẳng thắn giúp tình cảm của hai đứa thêm phần khăng khít."
      },
      {
        hanzi: "细腻",
        pinyin: "xìnì",
        type: "Tính từ",
        meaning: "Tinh tế, chu đáo",
        example: "你细腻的心思总是能给生活带来惊喜。",
        examplePinyin: "Nǐ xìnì de xīnsi zǒngshì néng gěi shēnghuó dàilái jīngxǐ.",
        exampleMeaning: "Sự tinh tế, chu đáo của em luôn mang lại những niềm vui bất ngờ cho cuộc sống."
      }
    ,
      {
        "hanzi": "启发",
        "pinyin": "qǐfā",
        "type": "Động từ/Danh từ",
        "meaning": "Gợi mở, truyền cảm hứng",
        "example": "每次和你聊天，总能给我很多温暖的生活启发。",
        "examplePinyin": "Měicì hé nǐ liáotiān, zǒng néng gěi wǒ hěn duō wēnnuǎn de shēnghuó qǐfā.",
        "exampleMeaning": "Mỗi lần trò chuyện cùng em luôn truyền cho anh nguồn cảm hứng sống ấm áp."
      },
      {
        "hanzi": "坚强",
        "pinyin": "jiānqiáng",
        "type": "Tính từ",
        "meaning": "Kiên cường, mạnh mẽ",
        "example": "你比自己想象的要更加坚强勇敢。",
        "examplePinyin": "Nǐ bǐ zìjǐ xiǎngxiàng de yào gèngjiā jiānqiáng yǒnggǎn.",
        "exampleMeaning": "Em mạnh mẽ và kiên cường hơn những gì bản thân em từng nghĩ rất nhiều."
      },
      {
        "hanzi": "执着",
        "pinyin": "zhízhuó",
        "type": "Tính từ",
        "meaning": "Kiên định, một lòng hướng tới",
        "example": "执着于梦想的人，眼里总会有星辰大海。",
        "examplePinyin": "Zhízhuó yú mèngxiǎng de rén, yǎn lǐ zǒng huì yǒu xīngchén dàhǎi.",
        "exampleMeaning": "Người kiên định với ước mơ thì trong mắt luôn có cả biển rộng trời sao."
      },
      {
        "hanzi": "领悟",
        "pinyin": "lǐngwù",
        "type": "Động từ",
        "meaning": "Lĩnh hội, thấu hiểu sâu sắc",
        "example": "慢慢领悟生活的真谛，学会珍惜眼前的点滴幸福。",
        "examplePinyin": "Mànman lǐngwù shēnghuó de zhēndì, xuéhuì zhēnxī yǎnqián de diǎndī xìngfú.",
        "exampleMeaning": "Thấu hiểu chân lý cuộc sống, biết trân quý từng hạt mầm hạnh phúc trước mắt."
      },
      {
        "hanzi": "宽容",
        "pinyin": "kuānróng",
        "type": "Tính từ/Động từ",
        "meaning": "Khoan dung, rộng lượng",
        "example": "宽容不是妥协，而是出于深沉的理解与爱。",
        "examplePinyin": "Kuānróng bù shì tuǒxié, ér shì chūyú shēnchén de lǐjiě yǔ ài.",
        "exampleMeaning": "Khoan dung không phải là thỏa hiệp, mà bắt nguồn từ sự thấu hiểu và yêu thương sâu sắc."
      },
      {
        "hanzi": "寄托",
        "pinyin": "jìtuō",
        "type": "Động từ",
        "meaning": "Gửi gắm (niềm tin, hy vọng)",
        "example": "把所有的思念与温柔，都寄托在每一条晚安消息里。",
        "examplePinyin": "Bǎ suǒyǒu de sīniàn yǔ wēnróu, dōu jìtuō zài měi yī tiáo wǎn'ān xiāoxi lǐ.",
        "exampleMeaning": "Gửi gắm trọn vẹn thương nhớ và dịu dàng vào từng lời chúc ngủ ngon mỗi tối."
      },
      {
        "hanzi": "憧憬",
        "pinyin": "chōngjǐng",
        "type": "Động từ/Danh từ",
        "meaning": "Hướng về tương lai, khao khát",
        "example": "憧憬着未来我们拥有自己温馨小窝的那一天。",
        "examplePinyin": "Chōngjǐngzhe wèilái wǒmen yǒngyǒu zìjǐ wēnxīn xiǎowō de nà yī tiān.",
        "exampleMeaning": "Mong ước về tương lai hai đứa mình cùng vun vén cho mái ấm nhỏ thân thương."
      },
      {
        "hanzi": "优雅",
        "pinyin": "yōuyǎ",
        "type": "Tính từ",
        "meaning": "Tao nhã, thanh lịch",
        "example": "喜欢你举手投足间的温柔与优雅。",
        "examplePinyin": "Xǐhuan nǐ jǔshǒu-tóuzú jiān de wēnróu yǔ yōuyǎ.",
        "exampleMeaning": "Yêu nét dịu dàng, tao nhã trong từng cử chỉ nhỏ nhắn của em."
      },
      {
        "hanzi": "倾听",
        "pinyin": "qīngtīng",
        "type": "Động từ",
        "meaning": "Chăm chú lắng nghe",
        "example": "无论你有多少开心或委屈，我都愿意做你最忠实的倾听者。",
        "examplePinyin": "Wúlùn nǐ yǒu duōshao kāixīn huò wěiqu, wǒ dōu yuànyì zuò nǐ zuì zhōngshí de qīngtīngzhě.",
        "exampleMeaning": "Dù là chuyện vui hay muộn phiền, anh luôn sẵn sàng làm người lắng nghe em chân thành nhất."
      },
      {
        "hanzi": "沟通",
        "pinyin": "gōutōng",
        "type": "Động từ",
        "meaning": "Giao tiếp, sẻ chia kết nối",
        "example": "良好的沟通是化解一切距离与烦恼的钥匙。",
        "examplePinyin": "Liánghǎo de gōutōng shì huàjiě yīqiè jùlí yǔ fánnǎo de yàoshi.",
        "exampleMeaning": "Sự sẻ chia chân tình là chìa khóa hóa giải mọi khoảng cách và âu lo."
      },
      {
        "hanzi": "感慨",
        "pinyin": "gǎnkǎi",
        "type": "Động từ",
        "meaning": "Cảm thán, xúc động bồi hồi",
        "example": "回想我们一路走来的点点滴滴，心中满是感慨与感恩。",
        "examplePinyin": "Huíxiǎng wǒmen yīlù zǒu lái de diǎndiǎndīdī, xīn zhōng mǎn shì gǎnkǎi yǔ gǎn'ēn.",
        "exampleMeaning": "Ngoảnh nhìn chặng đường đã qua, lòng tràn ngập cảm xúc và biết ơn."
      },
      {
        "hanzi": "舍不得",
        "pinyin": "shěbude",
        "type": "Động từ",
        "meaning": "Không nỡ, tiếc nuối",
        "example": "每次送你上车离开，心里都满是舍不得。",
        "examplePinyin": "Měicì sòng nǐ shàng chē líkāi, xīn lǐ dōu mǎn shì shěbude.",
        "exampleMeaning": "Mỗi lần tiễn em lên xe, trong lòng anh đều đầy ắp sự bịn rịn không nỡ rời."
      },
      {
        "hanzi": "融洽",
        "pinyin": "róngqià",
        "type": "Tính từ",
        "meaning": "Hòa hợp, êm ấm",
        "example": "希望我们相处的每一刻都能如此融洽自在。",
        "examplePinyin": "Xīwàng wǒmen xiāngchǔ de měi yī kè dōu néng rúcǐ róngqià zìzài.",
        "exampleMeaning": "Mong rằng từng khoảnh khắc hai đứa bên nhau luôn êm ấm, tự nhiên."
      },
      {
        "hanzi": "坦诚",
        "pinyin": "tǎnchéng",
        "type": "Tính từ",
        "meaning": "Chân thành, cởi mở",
        "example": "坦诚相待是我们感情最坚固的基石。",
        "examplePinyin": "Tǎnchéng xiāngdài shì wǒmen gǎnqíng zuì jiāngù de jīshí.",
        "exampleMeaning": "Đối đãi chân thành, cởi mở là nền tảng vững chắc nhất cho chuyện tình của chúng mình."
      },
      {
        "hanzi": "陪伴",
        "pinyin": "péibàn",
        "type": "Động từ",
        "meaning": "Đồng hành, cận kề bên em",
        "example": "最长情的告白，莫过于默默无言的深情陪伴。",
        "examplePinyin": "Zuì chángqíng de gàobái, mòguòyú mòmò wúyán de shēnqíng péibàn.",
        "exampleMeaning": "Lời tỏ tình dài lâu nhất chính là sự đồng hành son sắt lặng thầm bên nhau."
      }
    ,
      {
      "hanzi": "珍惜",
      "pinyin": "zhēnxī",
      "type": "Động từ",
      "meaning": "Trân trọng, quý trọng",
      "example": "相遇不容易，我们要倍加珍惜这份缘分。",
      "examplePinyin": "Xiāngyù bù róngyì, wǒmen yào bèijiā zhēnxī zhè fèn yuánfèn.",
      "exampleMeaning": "Gặp được nhau chẳng hề dễ dàng, hai đứa mình càng phải trân quý duyên phận này."
},
      {
      "hanzi": "包容",
      "pinyin": "bāoróng",
      "type": "Động từ/Danh từ",
      "meaning": "Bao dung, độ lượng",
      "example": "真正的爱，是接纳彼此的不完美并互相包容。",
      "examplePinyin": "Zhēnzhèng de ài, shì jiēnà bǐcǐ de bù wánměi bìng hùxiāng bāoróng.",
      "exampleMeaning": "Tình yêu đích thực là cùng đón nhận những điều chưa hoàn hảo và bao dung cho nhau."
},
      {
        hanzi: "拥抱",
        pinyin: "yōngbào",
        type: "Động từ",
        meaning: "Ôm, ôm ấp",
        example: "真想现在就给你一个大大的拥抱。",
        examplePinyin: "Zhēn xiǎng xiànzài jiù gěi nǐ yī ge dàdà de yōngbào.",
        exampleMeaning: "Thật muốn ngay bây giờ ôm em một cái thật chặt."
      },
      {
        hanzi: "恋爱",
        pinyin: "liàn'ài",
        type: "Động từ/Danh từ",
        meaning: "Yêu đương, tình yêu đôi lứa",
        example: "和你谈恋爱是我做过最美好的事。",
        examplePinyin: "Hé nǐ tán liàn'ài shì wǒ zuòguo zuì měihǎo de shì.",
        exampleMeaning: "Yêu em là điều tuyệt vời nhất anh từng làm."
      },
      {
        hanzi: "未来",
        pinyin: "wèilái",
        type: "Danh từ",
        meaning: "Tương lai",
        example: "我的未来里一定要有你。",
        examplePinyin: "Wǒ de wèilái li yīdìng yào yǒu nǐ.",
        exampleMeaning: "Tương lai của anh nhất định phải có em."
      },
      {
        hanzi: "梦想",
        pinyin: "mèngxiǎng",
        type: "Danh từ",
        meaning: "Ước mơ",
        example: "我们一起努力，实现彼此的梦想。",
        examplePinyin: "Wǒmen yīqǐ nǔlì, shíxiàn bǐcǐ de mèngxiǎng.",
        exampleMeaning: "Chúng mình cùng cố gắng, biến ước mơ của nhau thành hiện thực."
      },
      {
        hanzi: "回忆",
        pinyin: "huíyì",
        type: "Danh từ/Động từ",
        meaning: "Kỷ niệm, hồi ức",
        example: "和你在一起的每一天都是美好的回忆。",
        examplePinyin: "Hé nǐ zài yīqǐ de měi yī tiān dōu shì měihǎo de huíyì.",
        exampleMeaning: "Mỗi ngày bên em đều là kỷ niệm đẹp."
      },
      {
        hanzi: "珍贵",
        pinyin: "zhēnguì",
        type: "Tính từ",
        meaning: "Quý giá",
        example: "你送我的每一份礼物都很珍贵。",
        examplePinyin: "Nǐ sòng wǒ de měi yī fèn lǐwù dōu hěn zhēnguì.",
        exampleMeaning: "Mỗi món quà em tặng anh đều rất quý giá."
      },
      {
        hanzi: "幸运",
        pinyin: "xìngyùn",
        type: "Tính từ",
        meaning: "May mắn",
        example: "遇见你，是我这辈子最幸运的事。",
        examplePinyin: "Yùjiàn nǐ, shì wǒ zhè bèizi zuì xìngyùn de shì.",
        exampleMeaning: "Gặp được em là điều may mắn nhất đời anh."
      },
      {
        hanzi: "安慰",
        pinyin: "ānwèi",
        type: "Động từ",
        meaning: "An ủi",
        example: "你难过的时候，我会一直安慰你。",
        examplePinyin: "Nǐ nánguò de shíhou, wǒ huì yīzhí ānwèi nǐ.",
        exampleMeaning: "Lúc em buồn, anh sẽ luôn an ủi em."
      },
      {
        hanzi: "感激",
        pinyin: "gǎnjī",
        type: "Động từ",
        meaning: "Biết ơn, cảm kích",
        example: "我很感激生命中有你。",
        examplePinyin: "Wǒ hěn gǎnjī shēngmìng zhōng yǒu nǐ.",
        exampleMeaning: "Anh rất biết ơn vì cuộc đời mình có em."
      },
      {
        hanzi: "想象",
        pinyin: "xiǎngxiàng",
        type: "Động từ",
        meaning: "Tưởng tượng",
        example: "我无法想象没有你的日子。",
        examplePinyin: "Wǒ wúfǎ xiǎngxiàng méiyǒu nǐ de rìzi.",
        exampleMeaning: "Anh không thể tưởng tượng những ngày không có em."
      },
      {
        hanzi: "犹豫",
        pinyin: "yóuyù",
        type: "Tính từ/Động từ",
        meaning: "Do dự, chần chừ",
        example: "想见你的时候，我从来不犹豫。",
        examplePinyin: "Xiǎng jiàn nǐ de shíhou, wǒ cónglái bù yóuyù.",
        exampleMeaning: "Khi muốn gặp em, anh chưa bao giờ do dự."
      },
      {
        hanzi: "委屈",
        pinyin: "wěiqu",
        type: "Tính từ",
        meaning: "Tủi thân, oan ức",
        example: "受了委屈就告诉我，别一个人扛着。",
        examplePinyin: "Shòule wěiqu jiù gàosu wǒ, bié yī ge rén kángzhe.",
        exampleMeaning: "Chịu tủi thân thì kể anh nghe, đừng một mình gánh chịu."
      },
      {
        hanzi: "害羞",
        pinyin: "hàixiū",
        type: "Tính từ",
        meaning: "Xấu hổ, e thẹn",
        example: "你害羞的时候脸会变红。",
        examplePinyin: "Nǐ hàixiū de shíhou liǎn huì biàn hóng.",
        exampleMeaning: "Mỗi khi e thẹn, mặt em lại ửng hồng."
      },
      {
        hanzi: "婚礼",
        pinyin: "hūnlǐ",
        type: "Danh từ",
        meaning: "Đám cưới, hôn lễ",
        example: "我常常想象我们婚礼的样子。",
        examplePinyin: "Wǒ chángcháng xiǎngxiàng wǒmen hūnlǐ de yàngzi.",
        exampleMeaning: "Anh hay tưởng tượng đám cưới của chúng mình sẽ trông thế nào."
      },
      {
        hanzi: "戒指",
        pinyin: "jièzhi",
        type: "Danh từ",
        meaning: "Chiếc nhẫn",
        example: "总有一天，我会为你戴上戒指。",
        examplePinyin: "Zǒng yǒu yī tiān, wǒ huì wèi nǐ dàishang jièzhi.",
        exampleMeaning: "Rồi sẽ có một ngày, anh đeo nhẫn cho em."
      },
      {
        hanzi: "相处",
        pinyin: "xiāngchǔ",
        type: "Động từ",
        meaning: "Chung sống, ở bên nhau",
        example: "和你相处的时光总是过得特别快。",
        examplePinyin: "Hé nǐ xiāngchǔ de shíguāng zǒngshì guò de tèbié kuài.",
        exampleMeaning: "Thời gian ở bên em lúc nào cũng trôi nhanh lạ thường."
      },
      {
        hanzi: "惊喜",
        pinyin: "jīngxǐ",
        type: "Danh từ/Tính từ",
        meaning: "Niềm vui bất ngờ",
        example: "我为你准备了一个小惊喜。",
        examplePinyin: "Wǒ wèi nǐ zhǔnbèile yī ge xiǎo jīngxǐ.",
        exampleMeaning: "Anh đã chuẩn bị cho em một bất ngờ nho nhỏ."
      },
      {
        hanzi: "平安",
        pinyin: "píng'ān",
        type: "Tính từ",
        meaning: "Bình an",
        example: "一路平安，到了给我发消息。",
        examplePinyin: "Yīlù píng'ān, dàole gěi wǒ fā xiāoxi.",
        exampleMeaning: "Thượng lộ bình an, đến nơi nhắn tin cho anh nhé."
      },
      {
        hanzi: "祝福",
        pinyin: "zhùfú",
        type: "Động từ/Danh từ",
        meaning: "Chúc phúc, lời chúc",
        example: "新年到了，送上我最真心的祝福。",
        examplePinyin: "Xīnnián dào le, sòngshang wǒ zuì zhēnxīn de zhùfú.",
        exampleMeaning: "Năm mới đến rồi, gửi em lời chúc chân thành nhất của anh."
      },
      {
        hanzi: "遗憾",
        pinyin: "yíhàn",
        type: "Tính từ/Danh từ",
        meaning: "Tiếc nuối",
        example: "没能陪你过生日，我很遗憾。",
        examplePinyin: "Méi néng péi nǐ guò shēngrì, wǒ hěn yíhàn.",
        exampleMeaning: "Không thể ở bên em ngày sinh nhật, anh tiếc lắm."
      },
      {
        hanzi: "日子",
        pinyin: "rìzi",
        type: "Danh từ",
        meaning: "Ngày tháng, cuộc sống",
        example: "有你的日子，每天都是晴天。",
        examplePinyin: "Yǒu nǐ de rìzi, měitiān dōu shì qíngtiān.",
        exampleMeaning: "Những ngày có em, ngày nào cũng là ngày nắng đẹp."
      },
      {
        hanzi: "好奇",
        pinyin: "hàoqí",
        type: "Tính từ",
        meaning: "Tò mò",
        example: "你总是对世界充满好奇。",
        examplePinyin: "Nǐ zǒngshì duì shìjiè chōngmǎn hàoqí.",
        exampleMeaning: "Em lúc nào cũng tò mò về thế giới."
      },
      {
        hanzi: "宝贝",
        pinyin: "bǎobèi",
        type: "Danh từ",
        meaning: "Bảo bối, cục cưng",
        example: "宝贝，晚安，做个好梦。",
        examplePinyin: "Bǎobèi, wǎn'ān, zuò ge hǎo mèng.",
        exampleMeaning: "Cục cưng, ngủ ngon, mơ đẹp nhé."
      },
      {
        hanzi: "等待",
        pinyin: "děngdài",
        type: "Động từ",
        meaning: "Chờ đợi",
        example: "为了你，再久的等待都值得。",
        examplePinyin: "Wèile nǐ, zài jiǔ de děngdài dōu zhíde.",
        exampleMeaning: "Vì em, chờ đợi bao lâu cũng xứng đáng."
      },
      {
        hanzi: "吵架",
        pinyin: "chǎojià",
        type: "Động từ",
        meaning: "Cãi nhau",
        example: "就算吵架了，我们也不要隔夜生气。",
        examplePinyin: "Jiùsuàn chǎojià le, wǒmen yě bù yào gé yè shēngqì.",
        exampleMeaning: "Dù có cãi nhau, mình cũng đừng giận nhau qua đêm nhé."
      },
      {
        hanzi: "拥有",
        pinyin: "yōngyǒu",
        type: "Động từ",
        meaning: "Có được, sở hữu",
        example: "拥有你，我就拥有了全世界。",
        examplePinyin: "Yōngyǒu nǐ, wǒ jiù yōngyǒule quán shìjiè.",
        exampleMeaning: "Có được em, anh như có cả thế giới."
      },
      {
        hanzi: "眼泪",
        pinyin: "yǎnlèi",
        type: "Danh từ",
        meaning: "Nước mắt",
        example: "我不想再看到你的眼泪。",
        examplePinyin: "Wǒ bù xiǎng zài kàndào nǐ de yǎnlèi.",
        exampleMeaning: "Anh không muốn nhìn thấy nước mắt của em nữa."
      },
      {
        hanzi: "亲切",
        pinyin: "qīnqiè",
        type: "Tính từ",
        meaning: "Thân thiết, thân thương",
        example: "第一次见你，就觉得很亲切。",
        examplePinyin: "Dì yī cì jiàn nǐ, jiù juéde hěn qīnqiè.",
        exampleMeaning: "Lần đầu gặp em, anh đã thấy thân thương lạ."
      },
      {
        hanzi: "傍晚",
        pinyin: "bàngwǎn",
        type: "Danh từ",
        meaning: "Chập tối, lúc chiều tà",
        example: "傍晚的海边特别浪漫。",
        examplePinyin: "Bàngwǎn de hǎibiān tèbié làngmàn.",
        exampleMeaning: "Bờ biển lúc chiều tà đặc biệt lãng mạn."
      },
      {
        hanzi: "抱怨",
        pinyin: "bàoyuàn",
        type: "Động từ",
        meaning: "Phàn nàn, than phiền",
        example: "你从来不抱怨，真让我心疼。",
        examplePinyin: "Nǐ cónglái bù bàoyuàn, zhēn ràng wǒ xīnténg.",
        exampleMeaning: "Em chẳng bao giờ than phiền, thật khiến anh xót."
      },
      {
        hanzi: "彩虹",
        pinyin: "cǎihóng",
        type: "Danh từ",
        meaning: "Cầu vồng",
        example: "雨停了，天上出现了彩虹。",
        examplePinyin: "Yǔ tíng le, tiānshàng chūxiàn le cǎihóng.",
        exampleMeaning: "Mưa tạnh rồi, trên trời xuất hiện cầu vồng."
      },
      {
        hanzi: "曾经",
        pinyin: "céngjīng",
        type: "Phó từ",
        meaning: "Đã từng",
        example: "我曾经以为自己不会再爱了，直到遇见你。",
        examplePinyin: "Wǒ céngjīng yǐwéi zìjǐ bù huì zài ài le, zhídào yùjiàn nǐ.",
        exampleMeaning: "Anh từng nghĩ mình sẽ không yêu nữa, cho đến khi gặp em."
      },
      {
        hanzi: "沉默",
        pinyin: "chénmò",
        type: "Động từ/Tính từ",
        meaning: "Im lặng, trầm lặng",
        example: "你别沉默，有什么话就说出来。",
        examplePinyin: "Nǐ bié chénmò, yǒu shénme huà jiù shuō chūlai.",
        exampleMeaning: "Em đừng im lặng, có gì thì nói ra."
      },
      {
        hanzi: "称赞",
        pinyin: "chēngzàn",
        type: "Động từ",
        meaning: "Khen ngợi",
        example: "我妈妈一直称赞你很懂事。",
        examplePinyin: "Wǒ māma yīzhí chēngzàn nǐ hěn dǒngshì.",
        exampleMeaning: "Mẹ anh luôn khen em rất hiểu chuyện."
      },
      {
        hanzi: "成长",
        pinyin: "chéngzhǎng",
        type: "Động từ",
        meaning: "Trưởng thành, lớn lên",
        example: "我们在爱情里一起成长。",
        examplePinyin: "Wǒmen zài àiqíng lǐ yīqǐ chéngzhǎng.",
        exampleMeaning: "Mình cùng nhau trưởng thành trong tình yêu."
      },
      {
        hanzi: "宠物",
        pinyin: "chǒngwù",
        type: "Danh từ",
        meaning: "Thú cưng",
        example: "我们家的宠物猫最喜欢你。",
        examplePinyin: "Wǒmen jiā de chǒngwù māo zuì xǐhuan nǐ.",
        exampleMeaning: "Con mèo cưng nhà mình thích em nhất."
      },
      {
        hanzi: "除夕",
        pinyin: "chúxī",
        type: "Danh từ",
        meaning: "Đêm giao thừa",
        example: "除夕夜我想和你一起看烟花。",
        examplePinyin: "Chúxī yè wǒ xiǎng hé nǐ yīqǐ kàn yānhuā.",
        exampleMeaning: "Đêm giao thừa anh muốn cùng em ngắm pháo hoa."
      },
      {
        hanzi: "匆忙",
        pinyin: "cōngmáng",
        type: "Tính từ",
        meaning: "Vội vàng",
        example: "早上别太匆忙，吃了早饭再走。",
        examplePinyin: "Zǎoshang bié tài cōngmáng, chī le zǎofàn zài zǒu.",
        exampleMeaning: "Sáng đừng vội quá, ăn sáng rồi hẵng đi."
      },
      {
        hanzi: "答应",
        pinyin: "dāying",
        type: "Động từ",
        meaning: "Đồng ý, nhận lời",
        example: "你答应过我，要好好照顾自己。",
        examplePinyin: "Nǐ dāying guo wǒ, yào hǎohāo zhàogù zìjǐ.",
        exampleMeaning: "Em đã nhận lời với anh là phải chăm sóc bản thân thật tốt."
      },
      {
        hanzi: "单纯",
        pinyin: "dānchún",
        type: "Tính từ",
        meaning: "Đơn thuần, trong sáng",
        example: "我喜欢你单纯的笑容。",
        examplePinyin: "Wǒ xǐhuan nǐ dānchún de xiàoróng.",
        exampleMeaning: "Anh thích nụ cười trong sáng của em."
      },
      {
        hanzi: "逗",
        pinyin: "dòu",
        type: "Động từ",
        meaning: "Chọc cười, trêu đùa",
        example: "你总是能把我逗笑。",
        examplePinyin: "Nǐ zǒngshì néng bǎ wǒ dòu xiào.",
        exampleMeaning: "Em lúc nào cũng chọc được anh cười."
      },
      {
        hanzi: "度过",
        pinyin: "dùguò",
        type: "Động từ",
        meaning: "Trải qua, cùng qua (thời gian)",
        example: "谢谢你陪我度过这么多难忘的日子。",
        examplePinyin: "Xièxie nǐ péi wǒ dùguò zhème duō nánwàng de rìzi.",
        exampleMeaning: "Cảm ơn em đã cùng anh trải qua bao nhiêu ngày khó quên."
      },
      {
        hanzi: "告别",
        pinyin: "gàobié",
        type: "Động từ",
        meaning: "Tạm biệt, từ biệt",
        example: "每次在车站告别，我都想多抱你一会儿。",
        examplePinyin: "Měi cì zài chēzhàn gàobié, wǒ dōu xiǎng duō bào nǐ yīhuìr.",
        exampleMeaning: "Mỗi lần tạm biệt ở bến xe, anh đều muốn ôm em thêm chút nữa."
      },
      {
        hanzi: "乖",
        pinyin: "guāi",
        type: "Tính từ",
        meaning: "Ngoan",
        example: "乖，早点睡，明天还要上班。",
        examplePinyin: "Guāi, zǎo diǎn shuì, míngtiān hái yào shàngbān.",
        exampleMeaning: "Ngoan nào, ngủ sớm đi, mai còn đi làm."
      },
      {
        hanzi: "怀念",
        pinyin: "huáiniàn",
        type: "Động từ",
        meaning: "Hoài niệm, nhớ về",
        example: "我很怀念我们第一次约会的那天。",
        examplePinyin: "Wǒ hěn huáiniàn wǒmen dìyī cì yuēhuì de nà tiān.",
        exampleMeaning: "Anh rất nhớ ngày hẹn hò đầu tiên của mình."
      },
      {
        hanzi: "寂寞",
        pinyin: "jìmò",
        type: "Tính từ",
        meaning: "Cô quạnh, lẻ loi",
        example: "有我在，你不会寂寞。",
        examplePinyin: "Yǒu wǒ zài, nǐ bù huì jìmò.",
        exampleMeaning: "Có anh đây, em sẽ không lẻ loi."
      },
      {
        hanzi: "家务",
        pinyin: "jiāwù",
        type: "Danh từ",
        meaning: "Việc nhà",
        example: "以后家务我们一起做。",
        examplePinyin: "Yǐhòu jiāwù wǒmen yīqǐ zuò.",
        exampleMeaning: "Sau này việc nhà mình cùng làm."
      },
      {
        hanzi: "嫁",
        pinyin: "jià",
        type: "Động từ",
        meaning: "Lấy chồng, gả",
        example: "你愿意嫁给我吗？",
        examplePinyin: "Nǐ yuànyì jià gěi wǒ ma?",
        exampleMeaning: "Em có đồng ý lấy anh không?"
      },
      {
        hanzi: "肩膀",
        pinyin: "jiānbǎng",
        type: "Danh từ",
        meaning: "Bờ vai",
        example: "累了就靠在我的肩膀上。",
        examplePinyin: "Lèi le jiù kào zài wǒ de jiānbǎng shang.",
        exampleMeaning: "Mệt thì tựa vào vai anh."
      },
      {
        hanzi: "蜡烛",
        pinyin: "làzhú",
        type: "Danh từ",
        meaning: "Nến",
        example: "吹蜡烛之前，先许个愿吧。",
        examplePinyin: "Chuī làzhú zhīqián, xiān xǔ ge yuàn ba.",
        exampleMeaning: "Trước khi thổi nến, ước một điều đi em."
      },
      {
        hanzi: "魅力",
        pinyin: "mèilì",
        type: "Danh từ",
        meaning: "Sức hút, sức quyến rũ",
        example: "你笑的时候最有魅力。",
        examplePinyin: "Nǐ xiào de shíhou zuì yǒu mèilì.",
        exampleMeaning: "Lúc em cười là cuốn hút nhất."
      },
      {
        hanzi: "盼望",
        pinyin: "pànwàng",
        type: "Động từ",
        meaning: "Ngóng trông",
        example: "我天天盼望着周末和你见面。",
        examplePinyin: "Wǒ tiāntiān pànwàngzhe zhōumò hé nǐ jiànmiàn.",
        exampleMeaning: "Ngày nào anh cũng ngóng đến cuối tuần để gặp em."
      },
      {
        hanzi: "悄悄",
        pinyin: "qiāoqiāo",
        type: "Phó từ",
        meaning: "Lặng lẽ, khẽ khàng",
        example: "我悄悄在你的包里放了一封信。",
        examplePinyin: "Wǒ qiāoqiāo zài nǐ de bāo lǐ fàng le yī fēng xìn.",
        exampleMeaning: "Anh lặng lẽ để một lá thư vào túi em."
      },
      {
        hanzi: "亲爱",
        pinyin: "qīn'ài",
        type: "Tính từ",
        meaning: "Thân yêu",
        example: "亲爱的，生日快乐！",
        examplePinyin: "Qīn'ài de, shēngrì kuàilè!",
        exampleMeaning: "Em yêu, chúc mừng sinh nhật!"
      },
      {
        hanzi: "青春",
        pinyin: "qīngchūn",
        type: "Danh từ",
        meaning: "Tuổi thanh xuân",
        example: "谢谢你把最美的青春给了我。",
        examplePinyin: "Xièxie nǐ bǎ zuì měi de qīngchūn gěi le wǒ.",
        exampleMeaning: "Cảm ơn em đã dành thanh xuân đẹp nhất cho anh."
      },
      {
        hanzi: "善良",
        pinyin: "shànliáng",
        type: "Tính từ",
        meaning: "Lương thiện, tốt bụng",
        example: "你的善良让我更爱你。",
        examplePinyin: "Nǐ de shànliáng ràng wǒ gèng ài nǐ.",
        exampleMeaning: "Sự lương thiện của em khiến anh càng yêu em hơn."
      },
      {
        hanzi: "时刻",
        pinyin: "shíkè",
        type: "Danh từ",
        meaning: "Khoảnh khắc, thời khắc",
        example: "我会记住这个幸福的时刻。",
        examplePinyin: "Wǒ huì jìzhù zhège xìngfú de shíkè.",
        exampleMeaning: "Anh sẽ ghi nhớ khoảnh khắc hạnh phúc này."
      },
      {
        hanzi: "疼爱",
        pinyin: "téng'ài",
        type: "Động từ",
        meaning: "Thương yêu, cưng chiều",
        example: "我会一直疼爱你。",
        examplePinyin: "Wǒ huì yīzhí téng'ài nǐ.",
        exampleMeaning: "Anh sẽ luôn thương yêu, cưng chiều em."
      },
      {
        hanzi: "体贴",
        pinyin: "tǐtiē",
        type: "Tính từ",
        meaning: "Chu đáo, biết quan tâm",
        example: "你总是这么体贴，知道我冷了就给我拿外套。",
        examplePinyin: "Nǐ zǒngshì zhème tǐtiē, zhīdào wǒ lěng le jiù gěi wǒ ná wàitào.",
        exampleMeaning: "Em lúc nào cũng chu đáo, biết anh lạnh là lấy áo khoác cho anh."
      },
      {
        hanzi: "调皮",
        pinyin: "tiáopí",
        type: "Tính từ",
        meaning: "Nghịch ngợm",
        example: "你调皮的样子真可爱。",
        examplePinyin: "Nǐ tiáopí de yàngzi zhēn kě'ài.",
        exampleMeaning: "Dáng vẻ nghịch ngợm của em đáng yêu thật."
      },
      {
        hanzi: "完美",
        pinyin: "wánměi",
        type: "Tính từ",
        meaning: "Hoàn hảo",
        example: "有你的生活就是完美的生活。",
        examplePinyin: "Yǒu nǐ de shēnghuó jiù shì wánměi de shēnghuó.",
        exampleMeaning: "Cuộc sống có em là cuộc sống hoàn hảo."
      },
      {
        hanzi: "唯一",
        pinyin: "wéiyī",
        type: "Tính từ",
        meaning: "Duy nhất",
        example: "你是我唯一想娶的人。",
        examplePinyin: "Nǐ shì wǒ wéiyī xiǎng qǔ de rén.",
        exampleMeaning: "Em là người duy nhất anh muốn cưới."
      },
      {
        hanzi: "围巾",
        pinyin: "wéijīn",
        type: "Danh từ",
        meaning: "Khăn quàng cổ",
        example: "天冷了，记得戴上我送你的围巾。",
        examplePinyin: "Tiān lěng le, jìde dàishang wǒ sòng nǐ de wéijīn.",
        exampleMeaning: "Trời lạnh rồi, nhớ quàng chiếc khăn anh tặng nhé."
      },
      {
        hanzi: "吻",
        pinyin: "wěn",
        type: "Động từ/Danh từ",
        meaning: "Hôn, nụ hôn",
        example: "晚安，给你一个吻。",
        examplePinyin: "Wǎn'ān, gěi nǐ yī ge wěn.",
        exampleMeaning: "Chúc ngủ ngon, gửi em một nụ hôn."
      },
      {
        hanzi: "想念",
        pinyin: "xiǎngniàn",
        type: "Động từ",
        meaning: "Nhớ nhung",
        example: "离开你的每一天，我都在想念你。",
        examplePinyin: "Líkāi nǐ de měi yī tiān, wǒ dōu zài xiǎngniàn nǐ.",
        exampleMeaning: "Mỗi ngày xa em, anh đều nhớ nhung em."
      },
      {
        hanzi: "享受",
        pinyin: "xiǎngshòu",
        type: "Động từ",
        meaning: "Tận hưởng",
        example: "我很享受和你一起做饭的时光。",
        examplePinyin: "Wǒ hěn xiǎngshòu hé nǐ yīqǐ zuòfàn de shíguāng.",
        exampleMeaning: "Anh rất tận hưởng những lúc cùng em nấu ăn."
      },
      {
        hanzi: "一辈子",
        pinyin: "yībèizi",
        type: "Danh từ",
        meaning: "Cả đời",
        example: "我想和你在一起一辈子。",
        examplePinyin: "Wǒ xiǎng hé nǐ zài yīqǐ yībèizi.",
        exampleMeaning: "Anh muốn ở bên em cả đời."
      },
      {
        hanzi: "愿望",
        pinyin: "yuànwàng",
        type: "Danh từ",
        meaning: "Điều ước, nguyện vọng",
        example: "我的新年愿望就是你每天都开心。",
        examplePinyin: "Wǒ de xīnnián yuànwàng jiù shì nǐ měitiān dōu kāixīn.",
        exampleMeaning: "Điều ước năm mới của anh là ngày nào em cũng vui."
      }
    ],

    hsk6: [
      {
        hanzi: "执子之手",
        pinyin: "zhí zǐ zhī shǒu",
        type: "Thành ngữ",
        meaning: "Nắm lấy tay em (cùng đi đến trọn đời)",
        example: "执子之手，与子偕老。",
        examplePinyin: "Zhí zǐ zhī shǒu, yǔ zǐ xiélǎo.",
        exampleMeaning: "Nắm lấy tay em, cùng nhau già đi qua năm tháng."
      },
      {
        hanzi: "心心相印",
        pinyin: "xīnxīn xiāngyìn",
        type: "Thành ngữ",
        meaning: "Đồng tâm hiệp lực, tâm đầu ý hợp",
        example: "哪怕相隔两地，我们依然心心相印。",
        examplePinyin: "Nǎpà xiānggé liǎng dì, wǒmen yīrán xīnxīn xiāngyìn.",
        exampleMeaning: "Dẫu cách trở hai nơi, hai trái tim vẫn luôn chung một nhịp đập."
      },
      {
        hanzi: "岁月静好",
        pinyin: "suìyuè jìng hǎo",
        type: "Thành ngữ",
        meaning: "Tháng năm tĩnh lặng, an yên",
        example: "愿得一人心，白首不相离，岁月静好。",
        examplePinyin: "Yuàn dé yī rén xīn, bái shǒu bù xiāng lí, suìyuè jìng hǎo.",
        exampleMeaning: "Nguyện có một người tri kỷ, bạc đầu chẳng rời, tháng ngày an yên."
      },
      {
        hanzi: "相濡以沫",
        pinyin: "xiāng rú yǐ mò",
        type: "Thành ngữ",
        meaning: "Chia ngọt sẻ bùi lúc hoạn nạn",
        example: "风雨同舟，相濡以沫，便是最深的情意。",
        examplePinyin: "Fēngyǔ tóng zhōu, xiāng rú yǐ mò, biàn shì zuì shēn de qíngyì.",
        exampleMeaning: "Cùng vượt phong ba, chia ngọt sẻ bùi, đó là chân tình sâu đậm nhất."
      },
      {
        hanzi: "细水长流",
        pinyin: "xì shuǐ cháng liú",
        type: "Thành ngữ",
        meaning: "Êm đềm bền bỉ, lâu dài",
        example: "真正的爱情不是轰轰烈烈，而是细水长流。",
        examplePinyin: "Zhēnzhèng de àiqíng bù shì hōnghōnglièliè, ér shì xì shuǐ cháng liú.",
        exampleMeaning: "Tình yêu đích thực không cần ồn ào mãnh liệt, mà là êm đềm bền chặt tháng năm."
      },
      {
        hanzi: "矢志不渝",
        pinyin: "shǐ zhì bù yú",
        type: "Thành ngữ",
        meaning: "Son sắt một lòng, không bao giờ thay đổi",
        example: "我对你的爱，矢志不渝。",
        examplePinyin: "Wǒ duì nǐ de ài, shǐ zhì bù yú.",
        exampleMeaning: "Tình yêu anh dành cho em, mãi vẹn nguyên không hề lay chuyển."
      },
      {
        hanzi: "风雨同舟",
        pinyin: "fēng yǔ tóng zhōu",
        type: "Thành ngữ",
        meaning: "Cùng chung hoạn nạn, vượt qua sóng gió",
        example: "无论未来的路怎样，我们都风雨同舟。",
        examplePinyin: "Wúlùn wèilái de lù zěnyàng, wǒmen dōu fēng yǔ tóng zhōu.",
        exampleMeaning: "Dù con đường phía trước thế nào, hai đứa mình vẫn luôn kề vai sát cánh."
      },
      {
        hanzi: "潜移默化",
        pinyin: "qián yí mò huà",
        type: "Thành ngữ",
        meaning: "Thấm nhuần tự nhiên từng ngày",
        example: "在你潜移默化的影响下，我也变得更热爱生活了。",
        examplePinyin: "Zài nǐ qiányí-mòhuà de yǐngxiǎng xià, wǒ yě biànde gèng rè'ài shēnghuó le.",
        exampleMeaning: "Nhờ em âm thầm ảnh hưởng mỗi ngày, anh cũng thêm yêu cuộc sống hơn."
      },
      {
        hanzi: "循序渐进",
        pinyin: "xún xù jiàn jìn",
        type: "Thành ngữ",
        meaning: "Tiến bộ từng bước vững chắc",
        example: "学中文要循序渐进，相信 Ngọc 一定能考过更高水平！",
        examplePinyin: "Xué zhōngwén yào xún xù jiàn jìn, xiāngxìn Ngọc yīdìng néng kǎoguò gèng gāo shuǐpíng!",
        exampleMeaning: "Học tiếng Trung cứ tiến từng bước một, anh tin chắc Ngọc sẽ chinh phục những đỉnh cao mới!"
      },
      {
        hanzi: "白头偕老",
        pinyin: "bái tóu xié lǎo",
        type: "Thành ngữ",
        meaning: "Cùng nhau đi đến bạc đầu",
        example: "愿得一心人，白头偕老永不分。",
        examplePinyin: "Yuàn dé yī xīn rén, bái tóu xié lǎo yǒng bù fēn.",
        exampleMeaning: "Nguyện trọn kiếp bên một người, cùng nhau đi đến đầu bạc răng long chẳng rời."
      }
    ,
      {
        "hanzi": "情有独钟",
        "pinyin": "qíng yǒu dú zhōng",
        "type": "Thành ngữ",
        "meaning": "Dành trọn chân tình cho một người",
        "example": "世间繁华千千万，而我唯独对你情有独钟。",
        "examplePinyin": "Shìjiān fánhuá qiānqiān-wànwàn, ér wǒ wéidú duì nǐ qíng yǒu dú zhōng.",
        "exampleMeaning": "Thế gian phồn hoa muôn vạn nẻo, nhưng lòng anh chỉ hướng về một mình em."
      },
      {
        "hanzi": "念念不忘",
        "pinyin": "niàn niàn bù wàng",
        "type": "Thành ngữ",
        "meaning": "Khắc sâu trong tâm khảm, nhớ mãi không nguôi",
        "example": "念念不忘，必有回响。只要心中有爱，时光终不会辜负。",
        "examplePinyin": "Niàn niàn bù wàng, bì yǒu huíxiǎng.",
        "exampleMeaning": "Tâm niệm không quên ắt có hồi đáp, chân tình rồi sẽ được thời gian đền đáp xứng đáng."
      },
      {
        "hanzi": "朝夕相处",
        "pinyin": "zhāo xī xiāng chǔ",
        "type": "Thành ngữ",
        "meaning": "Sớm tối có nhau, kề vai sát cánh",
        "example": "期待未来能与你朝夕相处，共度三餐四季。",
        "examplePinyin": "Qīdài wèilái néng yǔ nǐ zhāo xī xiāng chǔ, gòngdù sān cān sì jì.",
        "exampleMeaning": "Mong ngóng ngày tương lai được sớm tối bên em, cùng nhau qua bốn mùa no ấm."
      },
      {
        "hanzi": "相敬如宾",
        "pinyin": "xiāng jìng rú bīn",
        "type": "Thành ngữ",
        "meaning": "Tương kính như tân, kính trọng và nâng niu nhau",
        "example": "彼此尊重，相敬如宾，方能走过漫长岁月。",
        "examplePinyin": "Bǐcǐ zūnzhòng, xiāng jìng rú bīn, fāng néng zǒuguò màncháng suìyuè.",
        "exampleMeaning": "Biết tôn trọng và quý mến lẫn nhau mới có thể nắm tay qua năm tháng dài lâu."
      },
      {
        "hanzi": "举案齐眉",
        "pinyin": "jǔ àn qí méi",
        "type": "Thành ngữ",
        "meaning": "Vợ chồng hòa thuận, yêu thương tôn kính",
        "example": "举案齐眉相伴老，同舟共济度春秋。",
        "examplePinyin": "Jǔ àn qí méi xiāng bàn lǎo, tóng zhōu gòng jì dù chūnqiū.",
        "exampleMeaning": "Cùng nhau hòa thuận đến già, kề vai sát cánh qua mọi xuân thu."
      },
      {
        "hanzi": "一见钟情",
        "pinyin": "yī jiàn zhōng qíng",
        "type": "Thành ngữ",
        "meaning": "Vừa gặp đã yêu, trúng tiếng sét ái tình",
        "example": "也许第一次聊天，我就对你一见钟情了。",
        "examplePinyin": "Yěxǔ dì-yī cì liáotiān, wǒ jiù duì nǐ yījiàn-zhōngqíng le.",
        "exampleMeaning": "Có lẽ ngay từ lần trò chuyện đầu tiên, anh đã phải lòng em rồi."
      },
      {
        "hanzi": "患难与共",
        "pinyin": "huàn nàn yǔ gòng",
        "type": "Thành ngữ",
        "meaning": "Đồng cam cộng khổ, chia ngọt sẻ bùi",
        "example": "真正的深情，是顺境时携手，逆境时患难与共。",
        "examplePinyin": "Zhēnzhèng de shēnqíng, shì shùnjìng shí xiéshǒu, nìjìng shí huàn nàn yǔ gòng.",
        "exampleMeaning": "Chân tình đích thực là lúc thuận lợi thì chung bước, khi trắc trở vẫn kề vai gánh vác."
      },
      {
        "hanzi": "耳濡目染",
        "pinyin": "ěr rú mù rǎn",
        "type": "Thành ngữ",
        "meaning": "Lắng nghe quan sát rồi thấm nhuần tự nhiên",
        "example": "天天听你念中文，我也耳濡目染学到了不少呢！",
        "examplePinyin": "Tiāntiān tīng nǐ niàn zhōngwén, wǒ yě ěr rú mù rǎn xué dào le bù shǎo ne!",
        "exampleMeaning": "Hằng ngày nghe em đọc tiếng Trung, anh cũng thấm dần học được bao điều hay!"
      },
      {
        "hanzi": "融会贯通",
        "pinyin": "róng huì guàn tōng",
        "type": "Thành ngữ",
        "meaning": "Hiểu sâu sắc và kết hợp nhuần nhuyễn",
        "example": "希望 Ngọc 学中文越来越顺利，各种语法都能融会贯通！",
        "examplePinyin": "Xīwàng Ngọc xué Zhōngwén yuèláiyuè shùnlì, gè zhǒng yǔfǎ dōu néng rónghuì-guàntōng!",
        "exampleMeaning": "Mong Ngọc học tiếng Trung ngày càng thuận lợi, ngữ pháp nào cũng hiểu sâu và vận dụng nhuần nhuyễn!"
      },
      {
        "hanzi": "深思熟虑",
        "pinyin": "shēn sī shú lǜ",
        "type": "Thành ngữ",
        "meaning": "Suy nghĩ thấu đáo, chín chắn",
        "example": "每一个重要的决定，都是我们深思熟虑后的双向奔赴。",
        "examplePinyin": "Měi yī gè zhòngyào de juédìng, dōu shì wǒmen shēn sī shú lǜ hòu de shuāngxiàng bēnfù.",
        "exampleMeaning": "Mỗi quyết định quan trọng đều là sự thấu hiểu chín chắn và cùng hướng về nhau."
      },
      {
        "hanzi": "豁然开朗",
        "pinyin": "huò rán kāi lǎng",
        "type": "Thành ngữ",
        "meaning": "Bừng tỉnh ngộ, lòng nhẹ nhõm thênh thang",
        "example": "听到你温柔的开导，心中的烦恼顿时豁然开朗。",
        "examplePinyin": "Tīngdào nǐ wēnróu de kāidǎo, xīn zhōng de fánnǎo dùnshí huò rán kāi lǎng.",
        "exampleMeaning": "Nghe lời vỗ về dịu dàng của em, mọi ưu phiền trong lòng liền tan biến hết."
      },
      {
        "hanzi": "独一无二",
        "pinyin": "dú yī wú èr",
        "type": "Thành ngữ",
        "meaning": "Độc nhất vô nhị, có một không hai",
        "example": "在我心里，Sún 永远是独一无二的小太阳。",
        "examplePinyin": "Zài wǒ xīn lǐ, Sún yǒngyuǎn shì dú yī wú èr de xiǎo tàiyáng.",
        "exampleMeaning": "Trong trái tim anh, Sún mãi là vầng mặt trời nhỏ độc nhất vô nhị."
      },
      {
        "hanzi": "井井有条",
        "pinyin": "jǐng jǐng yǒu tiáo",
        "type": "Thành ngữ",
        "meaning": "Ngăn nắp, trật tự, đâu ra đấy",
        "example": "佩服你总是能把工作和生活安排得井井有条。",
        "examplePinyin": "Pèifú nǐ zǒngshì néng bǎ gōngzuò hé shēnghuó ānpái de jǐng jǐng yǒu tiáo.",
        "exampleMeaning": "Thật khâm phục em luôn biết thu xếp công việc và cuộc sống ngăn nắp, tinh tế."
      },
      {
        "hanzi": "名副其实",
        "pinyin": "míng fù qí shí",
        "type": "Thành ngữ",
        "meaning": "Danh xứng với thực, đúng như tên gọi",
        "example": "你认真专注的样子，真是名副其实的小才女！",
        "examplePinyin": "Nǐ rènzhēn zhuānzhù de yàngzi, zhēn shì míng fù qí shí de xiǎo cáinǚ!",
        "exampleMeaning": "Dáng vẻ tập trung chăm chỉ của em đúng là chuẩn cô nàng tài sắc vẹn toàn!"
      },
      {
        "hanzi": "守望相助",
        "pinyin": "shǒu wàng xiāng zhù",
        "type": "Thành ngữ",
        "meaning": "Che chở, tương trợ lẫn nhau",
        "example": "在彼此身旁，守望相助，成为对方最坚强的后盾。",
        "examplePinyin": "Zài bǐcǐ shēnpáng, shǒu wàng xiāng zhù, chéngwéi duìfāng zuì jiānqiáng de hòudùn.",
        "exampleMeaning": "Luôn cạnh bên chở che, trở thành điểm tựa vững vàng nhất cho nhau."
      }
    ,
      {
      "hanzi": "情深似海",
      "pinyin": "qíng shēn sì hǎi",
      "type": "Thành ngữ",
      "meaning": "Tình sâu tựa biển, ân tình sâu đậm",
      "example": "我对你的爱意情深似海，历久弥新。",
      "examplePinyin": "Wǒ duì nǐ de àiyì qíng shēn sì hǎi, lì jiǔ mí xīn.",
      "exampleMeaning": "Tình cảm anh dành cho em sâu đậm tựa biển khơi, càng qua năm tháng lại càng nồng nàn."
},
      {
      "hanzi": "朝夕相伴",
      "pinyin": "zhāo xī xiāng bàn",
      "type": "Thành ngữ",
      "meaning": "Sớm tối có nhau, cận kề bên nhau",
      "example": "愿未来的岁月里，能与你朝夕相伴、柴米油盐皆是诗。",
      "examplePinyin": "Yuàn wèilái de suìyuè lǐ, néng yǔ nǐ zhāo xī xiāng bàn, chái mǐ yóu yán jiē shì shī.",
      "exampleMeaning": "Mong những năm tháng mai sau sớm tối có em, cơm áo gạo tiền cũng hóa thành thơ."
},
      {
      "hanzi": "坚定不移",
      "pinyin": "jiān dìng bù yí",
      "type": "Thành ngữ",
      "meaning": "Kiên định không dời, son sắt một lòng",
      "example": "选择你是我一生中最坚定不移的决定。",
      "examplePinyin": "Xuǎnzé nǐ shì wǒ yīshēng zhōng zuì jiāndìng bù yí de juédìng.",
      "exampleMeaning": "Chọn em là quyết định kiên định vững vàng nhất cuộc đời anh."
},
      {
      "hanzi": "心有灵犀",
      "pinyin": "xīn yǒu líng xī",
      "type": "Thành ngữ",
      "meaning": "Tâm đầu ý hợp, thần giao cách cảm",
      "example": "一个眼神你就能懂我想什么，我们真是心有灵犀。",
      "examplePinyin": "Yī gè yǎnshén nǐ jiù néng dǒng wǒ xiǎng shénme, wǒmen zhēnshì xīn yǒu líng xī.",
      "exampleMeaning": "Chỉ cần một ánh mắt là em đã hiểu ý anh, hai đứa mình thật là tâm đầu ý hợp."
},
      {
        hanzi: "一举两得",
        pinyin: "yī jǔ liǎng dé",
        type: "Thành ngữ",
        meaning: "Một công đôi việc",
        example: "周末一起去爬山，既能锻炼身体又能约会，真是一举两得。",
        examplePinyin: "Zhōumò yīqǐ qù páshān, jì néng duànliàn shēntǐ yòu néng yuēhuì, zhēn shì yī jǔ liǎng dé.",
        exampleMeaning: "Cuối tuần cùng leo núi, vừa rèn luyện sức khỏe vừa được hẹn hò, đúng là một công đôi việc."
      },
      {
        hanzi: "与众不同",
        pinyin: "yǔ zhòng bù tóng",
        type: "Thành ngữ",
        meaning: "Khác biệt, chẳng giống ai",
        example: "在我眼里，你永远与众不同。",
        examplePinyin: "Zài wǒ yǎn li, nǐ yǒngyuǎn yǔ zhòng bù tóng.",
        exampleMeaning: "Trong mắt anh, em mãi mãi là người chẳng giống ai."
      },
      {
        hanzi: "全力以赴",
        pinyin: "quán lì yǐ fù",
        type: "Thành ngữ",
        meaning: "Dốc hết sức lực",
        example: "为了我们的未来，我会全力以赴。",
        examplePinyin: "Wèile wǒmen de wèilái, wǒ huì quán lì yǐ fù.",
        exampleMeaning: "Vì tương lai của chúng mình, anh sẽ dốc hết sức."
      },
      {
        hanzi: "迫不及待",
        pinyin: "pò bù jí dài",
        type: "Thành ngữ",
        meaning: "Nóng lòng, không chờ thêm được",
        example: "我迫不及待地想见到你。",
        examplePinyin: "Wǒ pò bù jí dài de xiǎng jiàndào nǐ.",
        exampleMeaning: "Anh nóng lòng muốn gặp em lắm rồi."
      },
      {
        hanzi: "无微不至",
        pinyin: "wú wēi bù zhì",
        type: "Thành ngữ",
        meaning: "Chu đáo từng li từng tí",
        example: "谢谢你对我无微不至的照顾。",
        examplePinyin: "Xièxie nǐ duì wǒ wú wēi bù zhì de zhàogù.",
        exampleMeaning: "Cảm ơn em đã chăm sóc anh chu đáo từng chút một."
      },
      {
        hanzi: "津津有味",
        pinyin: "jīn jīn yǒu wèi",
        type: "Thành ngữ",
        meaning: "Ngon lành, say sưa thích thú",
        example: "看你吃得津津有味，我也很开心。",
        examplePinyin: "Kàn nǐ chī de jīn jīn yǒu wèi, wǒ yě hěn kāixīn.",
        exampleMeaning: "Nhìn em ăn ngon lành, anh cũng vui lây."
      },
      {
        hanzi: "兴高采烈",
        pinyin: "xìng gāo cǎi liè",
        type: "Thành ngữ",
        meaning: "Hân hoan, hớn hở",
        example: "收到礼物，你兴高采烈地跳了起来。",
        examplePinyin: "Shōudào lǐwù, nǐ xìng gāo cǎi liè de tiàole qǐlái.",
        exampleMeaning: "Nhận được quà, em hớn hở nhảy cẫng lên."
      },
      {
        hanzi: "千方百计",
        pinyin: "qiān fāng bǎi jì",
        type: "Thành ngữ",
        meaning: "Trăm phương nghìn kế",
        example: "我千方百计想逗你开心。",
        examplePinyin: "Wǒ qiān fāng bǎi jì xiǎng dòu nǐ kāixīn.",
        exampleMeaning: "Anh nghĩ đủ mọi cách để làm em vui."
      },
      {
        hanzi: "不可思议",
        pinyin: "bù kě sī yì",
        type: "Thành ngữ",
        meaning: "Kỳ diệu khó tin, không thể tưởng tượng",
        example: "我们能相遇，真是不可思议。",
        examplePinyin: "Wǒmen néng xiāngyù, zhēn shì bù kě sī yì.",
        exampleMeaning: "Chúng mình gặp được nhau, thật là kỳ diệu khó tin."
      },
      {
        hanzi: "小心翼翼",
        pinyin: "xiǎo xīn yì yì",
        type: "Thành ngữ",
        meaning: "Cẩn thận từng li",
        example: "我小心翼翼地收好你写的每一封信。",
        examplePinyin: "Wǒ xiǎo xīn yì yì de shōuhǎo nǐ xiě de měi yī fēng xìn.",
        exampleMeaning: "Anh cẩn thận cất giữ từng lá thư em viết."
      },
      {
        hanzi: "理所当然",
        pinyin: "lǐ suǒ dāng rán",
        type: "Thành ngữ",
        meaning: "Lẽ đương nhiên",
        example: "对你好是理所当然的事。",
        examplePinyin: "Duì nǐ hǎo shì lǐ suǒ dāng rán de shì.",
        exampleMeaning: "Đối tốt với em là chuyện đương nhiên."
      },
      {
        hanzi: "爱不释手",
        pinyin: "ài bù shì shǒu",
        type: "Thành ngữ",
        meaning: "Thích mê không nỡ rời tay",
        example: "你送的手链，我爱不释手。",
        examplePinyin: "Nǐ sòng de shǒuliàn, wǒ ài bù shì shǒu.",
        exampleMeaning: "Chiếc vòng tay em tặng, anh thích mê chẳng nỡ rời."
      },
      {
        hanzi: "一如既往",
        pinyin: "yī rú jì wǎng",
        type: "Thành ngữ",
        meaning: "Trước sau như một",
        example: "我会一如既往地爱你。",
        examplePinyin: "Wǒ huì yī rú jì wǎng de ài nǐ.",
        exampleMeaning: "Anh sẽ yêu em trước sau như một."
      },
      {
        hanzi: "众所周知",
        pinyin: "zhòng suǒ zhōu zhī",
        type: "Thành ngữ",
        meaning: "Ai ai cũng biết",
        example: "众所周知，我是个很爱女朋友的人。",
        examplePinyin: "Zhòng suǒ zhōu zhī, wǒ shì ge hěn ài nǚpéngyou de rén.",
        exampleMeaning: "Ai cũng biết anh là người rất thương bạn gái."
      },
      {
        hanzi: "恍然大悟",
        pinyin: "huǎng rán dà wù",
        type: "Thành ngữ",
        meaning: "Chợt hiểu ra, bừng tỉnh",
        example: "直到遇见你，我才恍然大悟什么是爱。",
        examplePinyin: "Zhídào yùjiàn nǐ, wǒ cái huǎng rán dà wù shénme shì ài.",
        exampleMeaning: "Mãi đến khi gặp em, anh mới chợt hiểu ra tình yêu là gì."
      },
      {
        hanzi: "齐心协力",
        pinyin: "qí xīn xié lì",
        type: "Thành ngữ",
        meaning: "Đồng lòng hợp sức",
        example: "只要我们齐心协力，就没有过不去的坎。",
        examplePinyin: "Zhǐyào wǒmen qí xīn xié lì, jiù méiyǒu guò bu qù de kǎn.",
        exampleMeaning: "Chỉ cần mình đồng lòng, chẳng có khó khăn nào không vượt qua được."
      },
      {
        hanzi: "锲而不舍",
        pinyin: "qiè ér bù shě",
        type: "Thành ngữ",
        meaning: "Bền bỉ không bỏ cuộc",
        example: "学中文要锲而不舍，你一定可以的。",
        examplePinyin: "Xué Zhōngwén yào qiè ér bù shě, nǐ yīdìng kěyǐ de.",
        exampleMeaning: "Học tiếng Trung phải bền bỉ, em nhất định làm được."
      },
      {
        hanzi: "精益求精",
        pinyin: "jīng yì qiú jīng",
        type: "Thành ngữ",
        meaning: "Đã tốt còn muốn tốt hơn",
        example: "你做什么都精益求精，我很佩服。",
        examplePinyin: "Nǐ zuò shénme dōu jīng yì qiú jīng, wǒ hěn pèifú.",
        exampleMeaning: "Em làm gì cũng muốn tốt hơn nữa, anh rất nể phục."
      },
      {
        hanzi: "聚精会神",
        pinyin: "jù jīng huì shén",
        type: "Thành ngữ",
        meaning: "Chăm chú, tập trung cao độ",
        example: "你聚精会神学习的样子特别迷人。",
        examplePinyin: "Nǐ jù jīng huì shén xuéxí de yàngzi tèbié mírén.",
        exampleMeaning: "Dáng vẻ em chăm chú học bài cuốn hút vô cùng."
      },
      {
        hanzi: "再接再厉",
        pinyin: "zài jiē zài lì",
        type: "Thành ngữ",
        meaning: "Tiếp tục cố gắng hơn nữa",
        example: "这次考得很好，再接再厉哦！",
        examplePinyin: "Zhè cì kǎo de hěn hǎo, zài jiē zài lì o!",
        exampleMeaning: "Lần này thi tốt lắm, cố gắng hơn nữa nhé!"
      },
      {
        hanzi: "实事求是",
        pinyin: "shí shì qiú shì",
        type: "Thành ngữ",
        meaning: "Nói đúng sự thật, thực sự cầu thị",
        example: "实事求是地说，你做的菜比饭店还好吃。",
        examplePinyin: "Shí shì qiú shì de shuō, nǐ zuò de cài bǐ fàndiàn hái hǎochī.",
        exampleMeaning: "Nói thật lòng, món em nấu còn ngon hơn nhà hàng."
      },
      {
        hanzi: "半途而废",
        pinyin: "bàn tú ér fèi",
        type: "Thành ngữ",
        meaning: "Bỏ dở giữa chừng",
        example: "说好一起学中文，可不能半途而废。",
        examplePinyin: "Shuōhǎo yīqǐ xué Zhōngwén, kě bù néng bàn tú ér fèi.",
        exampleMeaning: "Đã hẹn cùng học tiếng Trung thì không được bỏ dở giữa chừng đâu."
      },
      {
        hanzi: "当务之急",
        pinyin: "dāng wù zhī jí",
        type: "Thành ngữ",
        meaning: "Việc cấp bách trước mắt",
        example: "当务之急是你先好好休息。",
        examplePinyin: "Dāng wù zhī jí shì nǐ xiān hǎohāo xiūxi.",
        exampleMeaning: "Việc cần nhất bây giờ là em nghỉ ngơi cho khỏe đã."
      },
      {
        hanzi: "一目了然",
        pinyin: "yī mù liǎo rán",
        type: "Thành ngữ",
        meaning: "Nhìn qua là hiểu ngay",
        example: "你的心思都写在脸上，一目了然。",
        examplePinyin: "Nǐ de xīnsi dōu xiě zài liǎn shang, yī mù liǎo rán.",
        exampleMeaning: "Suy nghĩ của em hiện hết trên mặt, nhìn là biết ngay."
      },
      {
        hanzi: "不言而喻",
        pinyin: "bù yán ér yù",
        type: "Thành ngữ",
        meaning: "Không nói cũng hiểu",
        example: "我对你的爱不言而喻。",
        examplePinyin: "Wǒ duì nǐ de ài bù yán ér yù.",
        exampleMeaning: "Tình yêu anh dành cho em không cần nói cũng hiểu."
      },
      {
        hanzi: "兴致勃勃",
        pinyin: "xìng zhì bó bó",
        type: "Thành ngữ",
        meaning: "Hào hứng, phấn chấn",
        example: "你兴致勃勃地给我讲今天的趣事。",
        examplePinyin: "Nǐ xìng zhì bó bó de gěi wǒ jiǎng jīntiān de qùshì.",
        exampleMeaning: "Em hào hứng kể anh nghe những chuyện vui hôm nay."
      },
      {
        hanzi: "任重道远",
        pinyin: "rèn zhòng dào yuǎn",
        type: "Thành ngữ",
        meaning: "Gánh nặng đường xa",
        example: "让你每天都开心，是我任重道远的使命。",
        examplePinyin: "Ràng nǐ měitiān dōu kāixīn, shì wǒ rèn zhòng dào yuǎn de shǐmìng.",
        exampleMeaning: "Làm em vui mỗi ngày là sứ mệnh lâu dài của anh."
      },
      {
        hanzi: "家喻户晓",
        pinyin: "jiā yù hù xiǎo",
        type: "Thành ngữ",
        meaning: "Nhà nhà đều biết",
        example: "我们的爱情故事在朋友圈里家喻户晓。",
        examplePinyin: "Wǒmen de àiqíng gùshi zài péngyouquān li jiā yù hù xiǎo.",
        exampleMeaning: "Chuyện tình của mình nổi tiếng khắp vòng bạn bè."
      },
      {
        hanzi: "日新月异",
        pinyin: "rì xīn yuè yì",
        type: "Thành ngữ",
        meaning: "Thay đổi từng ngày",
        example: "你的中文水平日新月异。",
        examplePinyin: "Nǐ de Zhōngwén shuǐpíng rì xīn yuè yì.",
        exampleMeaning: "Trình độ tiếng Trung của em tiến bộ từng ngày."
      },
      {
        hanzi: "无忧无虑",
        pinyin: "wú yōu wú lǜ",
        type: "Thành ngữ",
        meaning: "Vô lo vô nghĩ",
        example: "希望你永远无忧无虑，快快乐乐。",
        examplePinyin: "Xīwàng nǐ yǒngyuǎn wú yōu wú lǜ, kuàikuài lèlè.",
        exampleMeaning: "Mong em mãi vô lo vô nghĩ, vui vẻ hạnh phúc."
      },
      {
        hanzi: "喜出望外",
        pinyin: "xǐ chū wàng wài",
        type: "Thành ngữ",
        meaning: "Mừng rỡ ngoài mong đợi",
        example: "看到我突然出现，你喜出望外。",
        examplePinyin: "Kàndào wǒ tūrán chūxiàn, nǐ xǐ chū wàng wài.",
        exampleMeaning: "Thấy anh bất ngờ xuất hiện, em mừng rỡ khôn xiết."
      },
      {
        hanzi: "称心如意",
        pinyin: "chèn xīn rú yì",
        type: "Thành ngữ",
        meaning: "Vừa lòng đẹp ý",
        example: "祝你新的一年称心如意。",
        examplePinyin: "Zhù nǐ xīn de yī nián chèn xīn rú yì.",
        exampleMeaning: "Chúc em năm mới vừa lòng đẹp ý."
      },
      {
        hanzi: "依依不舍",
        pinyin: "yī yī bù shě",
        type: "Thành ngữ",
        meaning: "Lưu luyến không rời",
        example: "每次分别，我们都依依不舍。",
        examplePinyin: "Měi cì fēnbié, wǒmen dōu yī yī bù shě.",
        exampleMeaning: "Mỗi lần chia tay, hai đứa đều lưu luyến không rời."
      },
      {
        hanzi: "与日俱增",
        pinyin: "yǔ rì jù zēng",
        type: "Thành ngữ",
        meaning: "Ngày một tăng thêm",
        example: "我对你的爱与日俱增。",
        examplePinyin: "Wǒ duì nǐ de ài yǔ rì jù zēng.",
        exampleMeaning: "Tình yêu anh dành cho em ngày một lớn thêm."
      },
      {
        hanzi: "一帆风顺",
        pinyin: "yī fān fēng shùn",
        type: "Thành ngữ",
        meaning: "Thuận buồm xuôi gió",
        example: "祝你新工作一帆风顺。",
        examplePinyin: "Zhù nǐ xīn gōngzuò yī fān fēng shùn.",
        exampleMeaning: "Chúc công việc mới của em thuận buồm xuôi gió."
      },
      {
        hanzi: "苦尽甘来",
        pinyin: "kǔ jìn gān lái",
        type: "Thành ngữ",
        meaning: "Hết khổ đến sướng",
        example: "坚持下去，总会苦尽甘来。",
        examplePinyin: "Jiānchí xiàqù, zǒng huì kǔ jìn gān lái.",
        exampleMeaning: "Cứ kiên trì, rồi sẽ hết khổ đến sướng."
      },
      {
        hanzi: "知足常乐",
        pinyin: "zhī zú cháng lè",
        type: "Thành ngữ",
        meaning: "Biết đủ thì luôn vui",
        example: "有你在身边，我就知足常乐了。",
        examplePinyin: "Yǒu nǐ zài shēnbiān, wǒ jiù zhī zú cháng lè le.",
        exampleMeaning: "Có em bên cạnh, anh biết đủ và luôn vui."
      },
      {
        hanzi: "天伦之乐",
        pinyin: "tiān lún zhī lè",
        type: "Thành ngữ",
        meaning: "Niềm vui sum vầy gia đình",
        example: "将来我们带着孩子回家，享受天伦之乐。",
        examplePinyin: "Jiānglái wǒmen dàizhe háizi huí jiā, xiǎngshòu tiān lún zhī lè.",
        exampleMeaning: "Sau này mình đưa con về nhà, tận hưởng niềm vui sum vầy."
      },
      {
        hanzi: "锦上添花",
        pinyin: "jǐn shàng tiān huā",
        type: "Thành ngữ",
        meaning: "Gấm thêm hoa, đã tốt lại càng tốt",
        example: "你的笑容让这个美好的日子锦上添花。",
        examplePinyin: "Nǐ de xiàoróng ràng zhège měihǎo de rìzi jǐn shàng tiān huā.",
        exampleMeaning: "Nụ cười của em khiến ngày đẹp này càng thêm trọn vẹn."
      },
      {
        hanzi: "恰到好处",
        pinyin: "qià dào hǎo chù",
        type: "Thành ngữ",
        meaning: "Vừa vặn, đúng mức hoàn hảo",
        example: "你做的汤咸淡恰到好处。",
        examplePinyin: "Nǐ zuò de tāng xián dàn qià dào hǎo chù.",
        exampleMeaning: "Canh em nấu mặn nhạt vừa vặn."
      },
      {
        hanzi: "废寝忘食",
        pinyin: "fèi qǐn wàng shí",
        type: "Thành ngữ",
        meaning: "Quên ăn quên ngủ",
        example: "工作再忙也不要废寝忘食。",
        examplePinyin: "Gōngzuò zài máng yě bù yào fèi qǐn wàng shí.",
        exampleMeaning: "Công việc bận mấy cũng đừng quên ăn quên ngủ."
      },
      {
        hanzi: "滔滔不绝",
        pinyin: "tāo tāo bù jué",
        type: "Thành ngữ",
        meaning: "Nói thao thao bất tuyệt",
        example: "一说起猫，你就滔滔不绝。",
        examplePinyin: "Yī shuōqǐ māo, nǐ jiù tāo tāo bù jué.",
        exampleMeaning: "Cứ nhắc đến mèo là em nói thao thao bất tuyệt."
      },
      {
        hanzi: "莫名其妙",
        pinyin: "mò míng qí miào",
        type: "Thành ngữ",
        meaning: "Khó hiểu, chẳng hiểu vì sao",
        example: "想到你，我就莫名其妙地笑了。",
        examplePinyin: "Xiǎngdào nǐ, wǒ jiù mò míng qí miào de xiào le.",
        exampleMeaning: "Nghĩ đến em, anh tự dưng bật cười chẳng hiểu vì sao."
      },
      {
        hanzi: "无精打采",
        pinyin: "wú jīng dǎ cǎi",
        type: "Thành ngữ",
        meaning: "Uể oải, ủ rũ",
        example: "你今天怎么无精打采的？昨晚没睡好吗？",
        examplePinyin: "Nǐ jīntiān zěnme wú jīng dǎ cǎi de? Zuówǎn méi shuì hǎo ma?",
        exampleMeaning: "Sao hôm nay em uể oải thế? Tối qua ngủ không ngon à?"
      },
      {
        hanzi: "若无其事",
        pinyin: "ruò wú qí shì",
        type: "Thành ngữ",
        meaning: "Như không có chuyện gì",
        example: "你别装作若无其事，我知道你不开心。",
        examplePinyin: "Nǐ bié zhuāngzuò ruò wú qí shì, wǒ zhīdào nǐ bù kāixīn.",
        exampleMeaning: "Em đừng giả vờ như không có chuyện gì, anh biết em không vui."
      },
      {
        hanzi: "东张西望",
        pinyin: "dōng zhāng xī wàng",
        type: "Thành ngữ",
        meaning: "Nhìn ngang nhìn dọc",
        example: "你在车站东张西望，是在找我吗？",
        examplePinyin: "Nǐ zài chēzhàn dōng zhāng xī wàng, shì zài zhǎo wǒ ma?",
        exampleMeaning: "Em nhìn ngang nhìn dọc ở bến xe, là đang tìm anh à?"
      },
      {
        hanzi: "丢三落四",
        pinyin: "diū sān là sì",
        type: "Thành ngữ",
        meaning: "Hay quên trước quên sau",
        example: "你总是丢三落四，以后我帮你记着。",
        examplePinyin: "Nǐ zǒngshì diū sān là sì, yǐhòu wǒ bāng nǐ jìzhe.",
        exampleMeaning: "Em hay quên trước quên sau, sau này anh nhớ giúp em."
      },
      {
        hanzi: "精打细算",
        pinyin: "jīng dǎ xì suàn",
        type: "Thành ngữ",
        meaning: "Tính toán chi li",
        example: "你过日子精打细算，我很佩服。",
        examplePinyin: "Nǐ guò rìzi jīng dǎ xì suàn, wǒ hěn pèifú.",
        exampleMeaning: "Em sống tính toán chi li, anh rất phục."
      },
      {
        hanzi: "美中不足",
        pinyin: "měi zhōng bù zú",
        type: "Thành ngữ",
        meaning: "Đẹp mà còn chút thiếu sót",
        example: "旅行很开心，美中不足的是天天下雨。",
        examplePinyin: "Lǚxíng hěn kāixīn, měi zhōng bù zú de shì tiāntiān xià yǔ.",
        exampleMeaning: "Chuyến đi rất vui, chỉ tiếc là ngày nào cũng mưa."
      },
      {
        hanzi: "雪上加霜",
        pinyin: "xuě shàng jiā shuāng",
        type: "Thành ngữ",
        meaning: "Họa vô đơn chí, đã khổ lại thêm khổ",
        example: "感冒又加班，真是雪上加霜。",
        examplePinyin: "Gǎnmào yòu jiābān, zhēn shì xuě shàng jiā shuāng.",
        exampleMeaning: "Vừa cảm lại phải tăng ca, đúng là họa vô đơn chí."
      },
      {
        hanzi: "轻而易举",
        pinyin: "qīng ér yì jǔ",
        type: "Thành ngữ",
        meaning: "Dễ như trở bàn tay",
        example: "你轻而易举就让我笑了。",
        examplePinyin: "Nǐ qīng ér yì jǔ jiù ràng wǒ xiào le.",
        exampleMeaning: "Em làm anh cười dễ như trở bàn tay."
      },
      {
        hanzi: "微不足道",
        pinyin: "wēi bù zú dào",
        type: "Thành ngữ",
        meaning: "Nhỏ nhặt không đáng kể",
        example: "为你做的这些都微不足道。",
        examplePinyin: "Wèi nǐ zuò de zhèxiē dōu wēi bù zú dào.",
        exampleMeaning: "Những điều anh làm cho em đều nhỏ nhặt không đáng kể."
      },
      {
        hanzi: "无可奈何",
        pinyin: "wú kě nài hé",
        type: "Thành ngữ",
        meaning: "Đành chịu, không biết làm sao",
        example: "看你撒娇，我只能无可奈何地笑。",
        examplePinyin: "Kàn nǐ sājiāo, wǒ zhǐ néng wú kě nài hé de xiào.",
        exampleMeaning: "Thấy em làm nũng, anh chỉ biết cười chịu thua."
      },
      {
        hanzi: "无理取闹",
        pinyin: "wú lǐ qǔ nào",
        type: "Thành ngữ",
        meaning: "Vô cớ làm ầm, gây sự vô lý",
        example: "就算你无理取闹，我也觉得可爱。",
        examplePinyin: "Jiùsuàn nǐ wú lǐ qǔ nào, wǒ yě juéde kě'ài.",
        exampleMeaning: "Dù em có vô cớ làm ầm, anh vẫn thấy đáng yêu."
      },
      {
        hanzi: "深情厚谊",
        pinyin: "shēn qíng hòu yì",
        type: "Thành ngữ",
        meaning: "Tình sâu nghĩa nặng",
        example: "你家人的深情厚谊，我会一直记在心里。",
        examplePinyin: "Nǐ jiārén de shēn qíng hòu yì, wǒ huì yīzhí jì zài xīn lǐ.",
        exampleMeaning: "Tình sâu nghĩa nặng của gia đình em, anh sẽ luôn ghi nhớ."
      },
      {
        hanzi: "朝气蓬勃",
        pinyin: "zhāo qì péng bó",
        type: "Thành ngữ",
        meaning: "Tràn đầy sức sống",
        example: "你每天都朝气蓬勃，感染了我。",
        examplePinyin: "Nǐ měitiān dōu zhāo qì péng bó, gǎnrǎn le wǒ.",
        exampleMeaning: "Ngày nào em cũng tràn đầy sức sống, lan sang cả anh."
      },
      {
        hanzi: "一丝不苟",
        pinyin: "yī sī bù gǒu",
        type: "Thành ngữ",
        meaning: "Cẩn thận tỉ mỉ, không qua loa",
        example: "你工作一丝不苟，难怪老板喜欢你。",
        examplePinyin: "Nǐ gōngzuò yī sī bù gǒu, nánguài lǎobǎn xǐhuan nǐ.",
        exampleMeaning: "Em làm việc tỉ mỉ, chẳng trách sếp quý em."
      },
      {
        hanzi: "物美价廉",
        pinyin: "wù měi jià lián",
        type: "Thành ngữ",
        meaning: "Hàng tốt giá rẻ",
        example: "这家小店的衣服物美价廉，我们下次再来。",
        examplePinyin: "Zhè jiā xiǎo diàn de yīfu wù měi jià lián, wǒmen xiàcì zài lái.",
        exampleMeaning: "Quần áo cửa hàng này tốt mà rẻ, lần sau mình lại đến."
      },
      {
        hanzi: "得不偿失",
        pinyin: "dé bù cháng shī",
        type: "Thành ngữ",
        meaning: "Lợi bất cập hại",
        example: "为了工作熬夜伤身体，得不偿失。",
        examplePinyin: "Wèile gōngzuò áoyè shāng shēntǐ, dé bù cháng shī.",
        exampleMeaning: "Thức khuya vì công việc mà hại sức khỏe là lợi bất cập hại."
      },
      {
        hanzi: "画蛇添足",
        pinyin: "huà shé tiān zú",
        type: "Thành ngữ",
        meaning: "Vẽ rắn thêm chân, làm thừa",
        example: "你已经很美了，再化妆就是画蛇添足。",
        examplePinyin: "Nǐ yǐjīng hěn měi le, zài huàzhuāng jiù shì huà shé tiān zú.",
        exampleMeaning: "Em đã đẹp lắm rồi, trang điểm thêm là vẽ rắn thêm chân."
      },
      {
        hanzi: "安居乐业",
        pinyin: "ān jū lè yè",
        type: "Thành ngữ",
        meaning: "An cư lạc nghiệp",
        example: "希望我们早日安居乐业。",
        examplePinyin: "Xīwàng wǒmen zǎorì ān jū lè yè.",
        exampleMeaning: "Mong mình sớm an cư lạc nghiệp."
      },
      {
        hanzi: "自力更生",
        pinyin: "zì lì gēng shēng",
        type: "Thành ngữ",
        meaning: "Tự lực cánh sinh",
        example: "你一个人在外面自力更生，真了不起。",
        examplePinyin: "Nǐ yī ge rén zài wàimiàn zì lì gēng shēng, zhēn liǎobuqǐ.",
        exampleMeaning: "Em một mình tự lực cánh sinh bên ngoài, thật giỏi."
      },
      {
        hanzi: "见多识广",
        pinyin: "jiàn duō shí guǎng",
        type: "Thành ngữ",
        meaning: "Hiểu rộng biết nhiều",
        example: "你爸爸见多识广，我很喜欢听他讲故事。",
        examplePinyin: "Nǐ bàba jiàn duō shí guǎng, wǒ hěn xǐhuan tīng tā jiǎng gùshi.",
        exampleMeaning: "Bố em hiểu rộng biết nhiều, anh rất thích nghe bác kể chuyện."
      },
      {
        hanzi: "根深蒂固",
        pinyin: "gēn shēn dì gù",
        type: "Thành ngữ",
        meaning: "Ăn sâu bén rễ",
        example: "我对你的感情已经根深蒂固了。",
        examplePinyin: "Wǒ duì nǐ de gǎnqíng yǐjīng gēn shēn dì gù le.",
        exampleMeaning: "Tình cảm anh dành cho em đã ăn sâu bén rễ rồi."
      },
      {
        hanzi: "不知不觉",
        pinyin: "bù zhī bù jué",
        type: "Thành ngữ",
        meaning: "Lúc nào không hay, bất giác",
        example: "不知不觉，我们已经在一起一年了。",
        examplePinyin: "Bù zhī bù jué, wǒmen yǐjīng zài yīqǐ yī nián le.",
        exampleMeaning: "Lúc nào không hay, mình đã bên nhau một năm rồi."
      },
      {
        hanzi: "天长地久",
        pinyin: "tiān cháng dì jiǔ",
        type: "Thành ngữ",
        meaning: "Bền lâu như trời đất",
        example: "愿我们的爱天长地久。",
        examplePinyin: "Yuàn wǒmen de ài tiān cháng dì jiǔ.",
        exampleMeaning: "Mong tình yêu của mình bền lâu như trời đất."
      },
      {
        hanzi: "海誓山盟",
        pinyin: "hǎi shì shān méng",
        type: "Thành ngữ",
        meaning: "Thề non hẹn biển",
        example: "我不说海誓山盟，只想每天陪着你。",
        examplePinyin: "Wǒ bù shuō hǎi shì shān méng, zhǐ xiǎng měitiān péizhe nǐ.",
        exampleMeaning: "Anh không nói lời thề non hẹn biển, chỉ muốn mỗi ngày ở bên em."
      },
      {
        hanzi: "甜言蜜语",
        pinyin: "tián yán mì yǔ",
        type: "Thành ngữ",
        meaning: "Lời ngon tiếng ngọt",
        example: "你别光听我的甜言蜜语，要看我怎么做。",
        examplePinyin: "Nǐ bié guāng tīng wǒ de tián yán mì yǔ, yào kàn wǒ zěnme zuò.",
        exampleMeaning: "Em đừng chỉ nghe lời ngon tiếng ngọt của anh, hãy xem anh làm thế nào."
      },
      {
        hanzi: "形影不离",
        pinyin: "xíng yǐng bù lí",
        type: "Thành ngữ",
        meaning: "Như hình với bóng",
        example: "放假的时候，我们俩形影不离。",
        examplePinyin: "Fàngjià de shíhou, wǒmen liǎ xíng yǐng bù lí.",
        exampleMeaning: "Những ngày nghỉ, hai đứa mình như hình với bóng."
      },
      {
        hanzi: "百年好合",
        pinyin: "bǎi nián hǎo hé",
        type: "Thành ngữ",
        meaning: "Trăm năm hạnh phúc",
        example: "朋友们都祝我们百年好合。",
        examplePinyin: "Péngyoumen dōu zhù wǒmen bǎi nián hǎo hé.",
        exampleMeaning: "Bạn bè đều chúc mình trăm năm hạnh phúc."
      },
      {
        hanzi: "一心一意",
        pinyin: "yī xīn yī yì",
        type: "Thành ngữ",
        meaning: "Một lòng một dạ",
        example: "我会一心一意对你好。",
        examplePinyin: "Wǒ huì yī xīn yī yì duì nǐ hǎo.",
        exampleMeaning: "Anh sẽ một lòng một dạ đối tốt với em."
      }
    ],

    love: [
      {
        hanzi: "我想你。",
        pinyin: "Wǒ xiǎng nǐ.",
        meaning: "Anh nhớ em.",
        note: "Một câu đơn giản nhưng luôn là cảm xúc chân thực nhất mỗi sớm mai thức dậy."
      },
      {
        hanzi: "遇见你是我最美丽的意外。",
        pinyin: "Yùjiàn nǐ shì wǒ zuì měilì de yìwài.",
        meaning: "Gặp được em là điều bất ngờ đẹp đẽ nhất trong cuộc đời anh.",
        note: "Từ cuộc gặp gỡ định mệnh ngày 11/02/2026 trên Facebook Dating."
      },
      {
        hanzi: "你在海防，我在河内，但心一直在你身边。",
        pinyin: "Nǐ zài Hǎifáng, wǒ zài Hénèi, dàn xīn yīzhí zài nǐ shēnbiān.",
        meaning: "Em ở Hải Phòng, anh ở Hà Nội, nhưng trái tim anh luôn ở bên cạnh em.",
        note: "Khoảng cách 120km chẳng thể ngăn được sự chở che của anh dành cho em."
      },
      {
        hanzi: "愿有岁月可回首，且以深情共白头。",
        pinyin: "Yuàn yǒu suìyuè kě huíshǒu, qiě yǐ shēnqíng gòng báitóu.",
        meaning: "Mong có năm tháng để cùng nhìn lại, và lấy ân tình sâu đậm này cùng nhau đi đến bạc đầu.",
        note: "Câu thơ kinh điển về lời hẹn ước bên nhau trọn đời."
      },
      {
        hanzi: "只要是你，多久我都等。",
        pinyin: "Zhǐyào shì nǐ, duōjiǔ wǒ dōu děng.",
        meaning: "Chỉ cần là em, bao lâu anh cũng đợi.",
        note: "Chờ đón em tan làm, chờ từng chuyến xe về bên nhau."
      },
      {
        hanzi: "今天工作辛苦了，记得好好休息。",
        pinyin: "Jīntiān gōngzuò xīnkǔ le, jìde hǎohāo xiūxi.",
        meaning: "Hôm nay đi làm vất vả rồi, nhớ nghỉ ngơi thật tốt nhé.",
        note: "Lời nhắn yêu thương gửi đến cô gái chăm chỉ của anh."
      },
      {
        hanzi: "你笑起来真好看。",
        pinyin: "Nǐ xiào qǐlái zhēn hǎokàn.",
        meaning: "Mỗi khi em cười trông thật xinh xắn.",
        note: "Nụ cười của Sún là liều thuốc bổ cho một ngày mệt mỏi của anh."
      },
      {
        hanzi: "有你真好，天天开心哦！",
        pinyin: "Yǒu nǐ zhēn hǎo, tiāntiān kāixīn o!",
        meaning: "Có em thật tốt, mỗi ngày đều phải vui vẻ nhé!",
        note: "Lời chúc ấm áp từ anh gửi đến em yêu."
      }
    ,
      {
      "hanzi": "不管距离有多远，我的心永远紧挨着你。",
      "pinyin": "Bùguǎn jùlí yǒu duō yuǎn, wǒ de xīn yǒngyuǎn jǐn'āizhe nǐ.",
      "meaning": "Dù khoảng cách có xa bao nhiêu, trái tim anh vẫn luôn ở sát bên em.",
      "note": "Dành cho cô gái Hải Phòng của chàng trai Hà Nội."
},
      {
      "hanzi": "世界很大，但我的眼里只装得下一个你。",
      "pinyin": "Shìjiè hěn dà, dàn wǒ de yǎn lǐ zhǐ zhuāng de xià yī gè nǐ.",
      "meaning": "Thế giới này rộng lớn biết bao, nhưng trong mắt anh chỉ chứa vừa một mình em.",
      "note": "Lời nhắn chân thành gửi trọn cho Sún yêu dấu."
},
      {
      "hanzi": "听你的声音，是我一天中最放松的时刻。",
      "pinyin": "Tīng nǐ de shēngyīn, shì wǒ yī tiān zhōng zuì fàngsōng de shíkè.",
      "meaning": "Nghe được giọng nói của em là khoảnh khắc thư thái, bình yên nhất ngày của anh.",
      "note": "Những cuộc gọi buổi tối tâm sự tỉ tê sau giờ làm việc."
},
      {
      "hanzi": "愿我们三餐四季，温柔相伴，岁岁年年。",
      "pinyin": "Yuàn wǒmen sān cān sì jì, wēnróu xiāngbàn, suì suì nián nián.",
      "meaning": "Nguyện cho đôi mình bốn mùa no ấm, dịu dàng bên nhau suốt tháng năm dài.",
      "note": "Ước nguyện bình dị mà vững bền nhất của tình yêu."
}
    ,
      {
      "hanzi": "你是我平淡岁月里最璀璨的星光。",
      "pinyin": "Nǐ shì wǒ píngdàn suìyuè lǐ zuì cuǐcàn de xīngguāng.",
      "meaning": "Em là ánh sao lung linh nhất trong những năm tháng bình dị của anh.",
      "note": "Dành tặng cô gái đáng yêu của anh."
},
      {
      "hanzi": "愿与你共赏人间烟火，共度漫漫余生。",
      "pinyin": "Yuàn yǔ nǐ gòng shǎng rénjiān yānhuǒ, gòng dù mànmàn yúshēng.",
      "meaning": "Nguyện cùng em ngắm khói lửa nhân gian, cùng đi qua tháng năm còn lại.",
      "note": "Lời ước nguyện trọn đời trọn kiếp."
},
      {
      "hanzi": "只要回到你身边，世界就安静温柔了下来。",
      "pinyin": "Zhǐyào huí dào nǐ shēnbiān, shìjiè jiù ānjìng wēnróu le xiàlai.",
      "meaning": "Chỉ cần trở về bên em, cả thế giới bỗng trở nên dịu dàng, an yên.",
      "note": "Bình yên là khi có em."
}
    ]
  };

  let currentTab = "daily"; // "daily" | "flashcard" | "quiz" | "match" | "starred" | "love" | "review"
  let currentLevel = localStorage.getItem("hu_keo_sun_hsk_level") || "hsk4";
  let dailyOffset = 0;
  let flashcardIndex = 0;
  let flashcardFlipped = false;
  let quizQuestions = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  // Starred / Favorite Words Data Model
  const STARRED_KEY = "hu_keo_sun_starred_words";

  function getStarredList() {
    try {
      const raw = localStorage.getItem(STARRED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveStarredList(list) {
    try {
      localStorage.setItem(STARRED_KEY, JSON.stringify(list));
    } catch {}
  }

  function isStarred(hanzi) {
    const list = getStarredList();
    return list.some((item) => (typeof item === "string" ? item === hanzi : item.hanzi === hanzi));
  }

  function findWordByHanzi(hanzi) {
    for (const key of Object.keys(HSK_DATA)) {
      const match = HSK_DATA[key].find((w) => w.hanzi === hanzi);
      if (match) return { ...match, level: key };
    }
    return null;
  }

  function getAllStarredWords() {
    const list = getStarredList();
    const result = [];
    list.forEach((item) => {
      const hanzi = typeof item === "string" ? item : item.hanzi;
      const found = findWordByHanzi(hanzi);
      if (found) {
        result.push(found);
      } else if (typeof item === "object") {
        result.push(item);
      }
    });
    return result;
  }

  function toggleStar(wordObj) {
    let list = getStarredList();
    const hanzi = typeof wordObj === "string" ? wordObj : wordObj.hanzi;
    const exists = list.some((item) => (typeof item === "string" ? item === hanzi : item.hanzi === hanzi));
    if (exists) {
      list = list.filter((item) => (typeof item === "string" ? item !== hanzi : item.hanzi !== hanzi));
      saveStarredList(list);
      if (window.showToast) window.showToast(`Đã bỏ lưu "${hanzi}" khỏi Sổ tay`);
      return false;
    } else {
      const fullObj = typeof wordObj === "object" ? wordObj : findWordByHanzi(hanzi) || { hanzi };
      list.push(fullObj);
      saveStarredList(list);
      if (window.AudioManager) AudioManager.playCelebration();
      if (window.showToast) window.showToast(`⭐ Đã lưu "${hanzi}" vào Sổ tay yêu thích!`);
      return true;
    }
  }

  // ==========================================
  // SPACED REPETITION SYSTEM (SM-2 / Leitner Algorithm)
  // Track retention, review intervals, and mistakes to eliminate blind repetition
  // ==========================================
  const SRS_KEY = "hu_keo_sun_hsk_srs";

  function getSRSMap() {
    try {
      const raw = localStorage.getItem(SRS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveSRSMap(map) {
    try {
      localStorage.setItem(SRS_KEY, JSON.stringify(map));
    } catch {}
  }

  function getSRSItem(hanzi) {
    const map = getSRSMap();
    return map[hanzi] || {
      repetition: 0,
      interval: 0,
      efactor: 2.5,
      dueDate: 0,
      mistakes: 0,
      lastReviewed: 0
    };
  }

  function recordSRSReview(hanzi, isCorrect, rating = null) {
    const map = getSRSMap();
    const item = map[hanzi] || {
      repetition: 0,
      interval: 0,
      efactor: 2.5,
      dueDate: 0,
      mistakes: 0,
      lastReviewed: 0
    };

    item.lastReviewed = Date.now();

    if (isCorrect) {
      if (item.repetition === 0) item.interval = 1;
      else if (item.repetition === 1) item.interval = 3;
      else if (item.repetition === 2) item.interval = 7;
      else item.interval = Math.round(item.interval * (item.efactor || 2.4));

      item.repetition++;
      if (rating === "easy") {
        item.efactor = Math.min(2.8, (item.efactor || 2.5) + 0.15);
      }
      item.dueDate = Date.now() + item.interval * 86400000;
    } else {
      item.repetition = 0;
      item.interval = 1;
      item.dueDate = Date.now(); // Due immediately
      item.mistakes = (item.mistakes || 0) + 1;
      item.efactor = Math.max(1.3, (item.efactor || 2.5) - 0.2);
    }

    map[hanzi] = item;
    saveSRSMap(map);
    if (isCorrect && window.GameState && GameState.checkAchievements) GameState.checkAchievements(); // words_50 / words_200
    return item;
  }

  // A word needs review when it was answered wrong and not yet re-learned, or its review date has come.
  function isWeakSRS(srs, now = Date.now()) {
    if (!srs) return false;
    return (srs.mistakes > 0 && srs.repetition < 2) || Boolean(srs.dueDate && srs.dueDate <= now);
  }

  // Quiz targets: up to 3 words that need review first (wrong answers come back), the rest random.
  function pickQuizTargets(list, count = 5) {
    const srsMap = getSRSMap();
    const now = Date.now();
    const weak = shuffleArray(list.filter((w) => isWeakSRS(srsMap[w.hanzi], now))).slice(0, 3);
    const rest = shuffleArray(list.filter((w) => !weak.includes(w)));
    return [...weak.map((w) => ({ word: w, review: true })), ...rest.map((w) => ({ word: w, review: false }))]
      .slice(0, Math.min(count, list.length));
  }

  function getSRSBadge(hanzi) {
    const item = getSRSItem(hanzi);
    if (item.repetition >= 3) return { text: "Đã thuộc", cls: "srs-mastered" };
    if (item.repetition >= 1) return { text: `Cấp ${item.repetition}`, cls: "srs-reviewing" };
    if (item.mistakes > 0) return { text: "Cần ôn lại", cls: "srs-weak" };
    return { text: "Mới", cls: "srs-new" };
  }

  let activeAudio = null;

  let cachedVoices = [];
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    try {
      cachedVoices = window.speechSynthesis.getVoices() || [];
    } catch {}
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    loadVoices();
    try {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    } catch {}
  }

  function getBestMandarinVoice() {
    if (!cachedVoices.length) loadVoices();
    const vList = cachedVoices || [];
    return (
      vList.find((v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith("zh-cn")) ||
      vList.find((v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith("zh")) ||
      vList.find((v) => /chinese|mandarin|putonghua|xiaoxiao|yunxi|huihui|yaoyao/i.test(v.name)) ||
      null
    );
  }

  let speechSeq = 0;

  function stopAllSpeech() {
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.src = "";
        activeAudio.currentTime = 0;
      } catch {}
      activeAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }

  function fallbackWebSpeech(text, onDone = null) {
    if (!("speechSynthesis" in window)) {
      if (onDone) onDone();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "zh-CN";
      utter.rate = 0.85;
      const zhVoice = getBestMandarinVoice();
      if (zhVoice) utter.voice = zhVoice;

      utter.onend = () => {
        if (onDone) onDone();
      };
      utter.onerror = () => {
        if (onDone) onDone();
      };

      window.speechSynthesis.speak(utter);
    } catch {
      if (onDone) onDone();
    }
  }

  // Pure Single-Stream Mandarin Audio Engine (Zero Echo / Zero Latency / Reliable Fallback):
  // Public stop (used when the modal closes). Bumping speechSeq matters: cancelling speechSynthesis fires the
  // utterance's onerror, which would otherwise start the Youdao audio fallback right after the modal closed.
  // The Youdao fallback needs a network. When it can't play (offline, blocked, server error) tell the player instead of
  // failing silently; at most one toast every 15 s so repeated taps don't spam.
  let lastSpeechNotice = 0;
  function notifySpeechUnavailable() {
    const now = Date.now();
    if (now - lastSpeechNotice < 15000) return;
    lastSpeechNotice = now;
    const offline = typeof navigator !== "undefined" && navigator.onLine === false;
    const msg = offline
      ? "📴 Máy chưa có giọng đọc tiếng Trung mà đang offline, có mạng lại em bấm nghe nha"
      : "🔇 Chưa phát âm được từ này, em thử lại chút nữa nha";
    if (window.showToast) window.showToast(msg);
  }

  function stopSpeech() {
    speechSeq++;
    stopAllSpeech();
  }

  function speak(text, triggerBtn = null) {
    if (!text) return;
    const cleanText = text.replace(/["'“”‘’]/g, "").trim();
    if (!cleanText) return;

    // Increment speech sequence token; invalidates any previous pending callbacks
    const thisSpeechId = ++speechSeq;

    // Immediately kill any currently playing audio/speech
    stopAllSpeech();

    // Visual button feedback
    let originalHtml = "";
    if (triggerBtn) {
      originalHtml = triggerBtn.innerHTML;
      triggerBtn.classList.add("speaking");
      triggerBtn.innerHTML = `🔊 Đang đọc...`;
    }
    const resetBtn = () => {
      if (thisSpeechId === speechSeq && triggerBtn) {
        triggerBtn.classList.remove("speaking");
        triggerBtn.innerHTML = originalHtml;
      }
    };

    // Fallback audio stream player (Youdao native Chinese audio)
    function playStreamFallback() {
      if (thisSpeechId !== speechSeq) return;
      const fail = () => {
        if (thisSpeechId !== speechSeq) return; // cancelled on purpose (new word / modal closed): stay quiet
        resetBtn();
        notifySpeechUnavailable();
      };
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        fail();
        return;
      }
      try {
        const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(cleanText)}&le=zh`;
        const audio = new Audio(youdaoUrl);
        audio.playbackRate = 0.95;
        activeAudio = audio;

        audio.onended = () => {
          if (thisSpeechId === speechSeq) {
            resetBtn();
            activeAudio = null;
          }
        };
        audio.onerror = fail;

        const p = audio.play();
        if (p !== undefined) p.catch(fail);
      } catch {
        fail();
      }
    }

    // Safety timeout to ensure button state is never stuck indefinitely
    const safetyTimer = setTimeout(() => {
      if (thisSpeechId === speechSeq) resetBtn();
    }, 4500);

    const zhVoice = getBestMandarinVoice();
    const voicesReady = cachedVoices && cachedVoices.length > 0;

    // If voices are already loaded and definitely NO Chinese voice exists on device,
    // skip Web Speech directly and stream native Mandarin audio.
    if (voicesReady && !zhVoice) {
      playStreamFallback();
      return;
    }

    // Primary: Web Speech API (Synchronous inside user tap, native on iOS Safari & Android)
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        if (typeof window.speechSynthesis.resume === "function") {
          window.speechSynthesis.resume();
        }
        const utter = new SpeechSynthesisUtterance(cleanText);
        utter.lang = "zh-CN";
        utter.rate = 0.82;
        if (zhVoice) utter.voice = zhVoice;

        utter.onend = () => {
          clearTimeout(safetyTimer);
          resetBtn();
        };
        utter.onerror = () => {
          clearTimeout(safetyTimer);
          // If native TTS fails on this platform, immediately fallback to audio stream
          playStreamFallback();
        };

        window.speechSynthesis.speak(utter);
        return;
      } catch (e) {
        console.warn("SpeechSynthesis error:", e);
      }
    }

    // If Web Speech is unsupported, stream directly
    playStreamFallback();
  }

  // True unbiased Fisher-Yates shuffle algorithm
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Smart Spaced Repetition Daily 5 Words generator
  function getDailyFiveWords(level) {
    const list = HSK_DATA[level] || HSK_DATA.hsk4;
    if (!list || list.length === 0) return [];

    const now = Date.now();
    const srsMap = getSRSMap();

    // Categorize words into due reviews, unstudied, and others
    const dueOrMistakes = [];
    const unstudied = [];
    const others = [];

    list.forEach((w) => {
      const srs = srsMap[w.hanzi];
      if (srs) {
        if (isWeakSRS(srs, now)) {
          dueOrMistakes.push(w);
        } else {
          others.push(w);
        }
      } else {
        unstudied.push(w);
      }
    });

    // If user clicked "Đổi 5 từ" (dailyOffset > 0)
    if (dailyOffset > 0) {
      const startIndex = (dailyOffset * 5) % list.length;
      const res = [];
      for (let i = 0; i < Math.min(5, list.length); i++) {
        res.push(list[(startIndex + i) % list.length]);
      }
      return res;
    }

    // Smart composition: up to 2 due review words + unstudied words + fill with others
    const selected = [];
    dueOrMistakes.forEach((w) => {
      if (selected.length < 2) selected.push(w);
    });
    unstudied.forEach((w) => {
      if (selected.length < 5) selected.push(w);
    });
    others.forEach((w) => {
      if (selected.length < 5 && !selected.some((s) => s.hanzi === w.hanzi)) selected.push(w);
    });

    // Fallback if needed
    if (selected.length < Math.min(5, list.length)) {
      list.forEach((w) => {
        if (selected.length < Math.min(5, list.length) && !selected.some((s) => s.hanzi === w.hanzi)) {
          selected.push(w);
        }
      });
    }

    return selected;
  }

  function setLevel(lvl) {
    currentLevel = lvl;
    try {
      localStorage.setItem("hu_keo_sun_hsk_level", lvl);
    } catch {}
    dailyOffset = 0;
    flashcardIndex = 0;
    flashcardFlipped = false;
  }

  function getLevelLabel(lvl) {
    switch (lvl) {
      case "hsk4": return "HSK 4 (Của Ngọc 💕 • Nâng cao)";
      case "hsk5": return "HSK 5 (Chuyên sâu • Luyện thi)";
      case "hsk6": return "HSK 6 (Bậc thầy • Thành ngữ)";
      case "hsk3": return "HSK 3 (Cảm xúc • Giao tiếp)";
      case "hsk2": return "HSK 2 (Căn bản • Đời sống)";
      case "hsk1": return "HSK 1 (Nhập môn)";
      case "love": return "💕 Lời Yêu Thương";
      default: return lvl.toUpperCase();
    }
  }

  // Candy per study reward (quiz/match still count toward app.js STUDY_DAILY_LIMIT = 4 per day across both languages).
  const STUDY_CANDY = { daily: 5, quiz: 4, match: 3 };
  const STREAK_KEY = "hu_keo_sun_hsk_streak";

  function getStreakData() {
    try {
      const raw = localStorage.getItem(STREAK_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { count: 0, lastDate: "" };
  }

  function saveStreakData(data) {
    try {
      localStorage.setItem(STREAK_KEY, JSON.stringify(data));
    } catch {}
  }

  function recordStreakToday() {
    const data = getStreakData();
    const today = new Date().toISOString().slice(0, 10);
    if (data.lastDate === today) return data.count || 1;

    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (data.lastDate === yesterday) {
      data.count = (data.count || 0) + 1;
    } else {
      data.count = 1;
    }
    data.lastDate = today;
    saveStreakData(data);
    return data.count;
  }

  function getLevelMasteryStats(level) {
    const list = HSK_DATA[level] || HSK_DATA.hsk4 || [];
    let mastered = 0;
    let reviewing = 0;
    let newWords = 0;

    list.forEach((w) => {
      const item = getSRSItem(w.hanzi);
      if (item.repetition >= 3) mastered++;
      else if (item.repetition >= 1) reviewing++;
      else newWords++;
    });

    const percent = list.length > 0 ? Math.round((mastered / list.length) * 100) : 0;
    return { total: list.length, mastered, reviewing, newWords, percent };
  }

  function renderDailyTab() {
    const container = document.getElementById("chineseTabContent");
    const words = getDailyFiveWords(currentLevel);
    const todayStr = new Date().toDateString();
    const state = window.GameState ? window.GameState.get() : {};
    const isCompletedToday = state.chineseDailyDoneDate === todayStr;
    const streakData = getStreakData();
    const stats = getLevelMasteryStats(currentLevel);

    let itemsHtml = "";
    words.forEach((w) => {
      itemsHtml += `
        <div class="chinese-word-card">
          <div class="cwc-top">
            <span class="cwc-hanzi">${w.hanzi}</span>
            <div class="cwc-meta">
              <span class="cwc-pinyin">${w.pinyin}</span>
              <div class="cwc-badges-row">
                <span class="cwc-type">${w.type || "Từ vựng"}</span>
                <span class="srs-badge ${getSRSBadge(w.hanzi).cls}">${getSRSBadge(w.hanzi).text}</span>
              </div>
            </div>
            <div class="cwc-actions">
              <button class="btn-star ${isStarred(w.hanzi) ? "active" : ""}" data-hanzi="${w.hanzi}" title="${isStarred(w.hanzi) ? "Đã lưu vào Sổ tay (bấm để bỏ lưu)" : "Lưu vào Sổ tay yêu thích"}">${isStarred(w.hanzi) ? "⭐ Đã lưu" : "☆ Lưu"}</button>
              <button class="btn-speak" data-text="${w.hanzi}" title="Nghe phát âm chuẩn">🔊 Nghe</button>
              <a class="btn-dict" href="https://hanzii.net/search/word/${encodeURIComponent(w.hanzi)}?hl=vi" target="_blank" rel="noopener" title="Tra nét viết, bộ thủ trên từ điển Hanzii">📖 Hanzii</a>
            </div>
          </div>
          <div class="cwc-meaning">👉 <strong>${w.meaning}</strong></div>
          ${w.example ? `
            <div class="cwc-example">
              <span class="cwc-ex-hanzi">"${w.example}"</span>
              <span class="cwc-ex-pinyin">${w.examplePinyin}</span>
              <span class="cwc-ex-meaning">💬 ${w.exampleMeaning}</span>
            </div>
          ` : ""}
        </div>
      `;
    });

    container.innerHTML = `
      <div class="chinese-daily-wrap">
        <div class="chinese-mastery-banner">
          <div class="cmb-left">
            <span class="cmb-streak" title="Chuỗi ngày liên tục hoàn thành bài học tiếng Trung">🔥 Chuỗi: <strong>${streakData.count || 0}</strong> ngày</span>
            <span class="cmb-stat">🏆 Đã thuộc: <strong>${stats.mastered}/${stats.total}</strong> (${stats.percent}%)</span>
          </div>
          <div class="cmb-progress-bar" title="Tiến độ ghi nhớ HSK cấp độ này">
            <div class="cmb-progress-fill" style="width: ${stats.percent}%"></div>
          </div>
        </div>

        <div class="chinese-level-bar">
          <div class="clb-left">
            <label>🏷️ Cấp độ:</label>
            <select id="selChineseLevel" class="pixel-select">
              <option value="hsk4" ${currentLevel === "hsk4" ? "selected" : ""}>HSK 4 (Ngọc 💕)</option>
              <option value="hsk5" ${currentLevel === "hsk5" ? "selected" : ""}>HSK 5 (Chuyên sâu)</option>
              <option value="hsk6" ${currentLevel === "hsk6" ? "selected" : ""}>HSK 6 (Bậc thầy)</option>
              <option value="hsk3" ${currentLevel === "hsk3" ? "selected" : ""}>HSK 3 (Giao tiếp)</option>
              <option value="hsk2" ${currentLevel === "hsk2" ? "selected" : ""}>HSK 2 (Căn bản)</option>
              <option value="hsk1" ${currentLevel === "hsk1" ? "selected" : ""}>HSK 1 (Nhập môn)</option>
            </select>
          </div>
          <button class="btn-dict" id="btnNextDailySet" title="Đổi sang 5 từ tiếp theo">🎲 Đổi 5 từ</button>
        </div>

        <div class="chinese-daily-list">
          ${itemsHtml}
        </div>

        <div class="chinese-daily-finish-box">
          <div class="cdf-info">
            <span>🎁 Học xong 5 từ hôm nay:</span>
            <strong style="color: #d6336c">+${STUDY_CANDY.daily} 🍬 Kẹo & +10 XP</strong>
          </div>
          <button class="btn-finish-daily ${isCompletedToday ? "completed" : ""}" id="btnFinishDailyChinese" ${isCompletedToday ? "disabled" : ""}>
            ${isCompletedToday ? "🎉 Đã Ghi Nhớ Hôm Nay" : "Đã Nhớ Cả 5 Từ ✓"}
          </button>
        </div>
      </div>
    `;

    bindDailyEvents(words);
  }

  function bindDailyEvents(words = []) {
    const sel = document.getElementById("selChineseLevel");
    if (sel) {
      sel.addEventListener("change", (e) => {
        setLevel(e.target.value);
        renderDailyTab();
      });
    }

    const btnNextSet = document.getElementById("btnNextDailySet");
    if (btnNextSet) {
      btnNextSet.addEventListener("click", () => {
        dailyOffset++;
        renderDailyTab();
      });
    }

    document.querySelectorAll(".btn-speak").forEach((btn) => {
      btn.addEventListener("click", () => {
        speak(btn.dataset.text, btn);
      });
    });

    document.querySelectorAll(".btn-star").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const hanzi = btn.dataset.hanzi;
        const starred = toggleStar(hanzi);
        btn.classList.toggle("active", starred);
        btn.innerHTML = starred ? "⭐ Đã lưu" : "☆ Lưu";
      });
    });

    const btnFinish = document.getElementById("btnFinishDailyChinese");
    if (btnFinish) {
      btnFinish.addEventListener("click", () => {
        if (window.AudioManager) AudioManager.playCelebration();
        const todayStr = new Date().toDateString();
        if (window.GameState) {
          const s = window.GameState.get();
          if (s.chineseDailyDoneDate !== todayStr) {
            s.chineseDailyDoneDate = todayStr;
            window.GameState.grantStudyReward("daily", 10, STUDY_CANDY.daily);
          }
        }

        // Record SRS memory progression for each daily word
        if (Array.isArray(words)) {
          words.forEach((w) => {
            recordSRSReview(w.hanzi, true);
          });
        }

        const streak = recordStreakToday();
        const streakMsg = streak > 1 ? ` 🔥 Chuỗi ${streak} ngày đỉnh nóc kịch trần!` : "";
        if (window.showToast) window.showToast(`🎉 Giỏi quá! Đã nhận thưởng học bài: +${STUDY_CANDY.daily} 🍬 & +10 XP!${streakMsg}`);

        renderDailyTab();
      });
    }
  }

  function renderFlashcardTab() {
    const container = document.getElementById("chineseTabContent");
    const list = currentLevel === "starred" ? getAllStarredWords() : (HSK_DATA[currentLevel] || HSK_DATA.hsk4);
    
    if (list.length === 0) {
      container.innerHTML = `
        <div class="chinese-flashcard-wrap">
          <div class="chinese-level-bar">
            <div class="clb-left">
              <label>🏷️ Cấp độ:</label>
              <select id="selFlashcardLevel" class="pixel-select">
                <option value="starred" selected>⭐ Sổ Tay (${getAllStarredWords().length} từ)</option>
                <option value="hsk4">HSK 4 (Của Ngọc 💕)</option>
                <option value="hsk5">HSK 5 (Chuyên sâu)</option>
                <option value="hsk6">HSK 6 (Bậc thầy)</option>
                <option value="hsk3">HSK 3 (Giao tiếp)</option>
                <option value="hsk2">HSK 2 (Căn bản)</option>
                <option value="hsk1">HSK 1 (Nhập môn)</option>
              </select>
            </div>
          </div>
          <div class="flashcard-empty-box">
            <div style="font-size: 36px; margin-bottom: 8px;">⭐</div>
            <h3>Sổ tay từ vựng đang trống nè!</h3>
            <p>Em hãy bấm <strong>☆ Lưu từ</strong> ở mục <strong>5 Từ Hôm Nay</strong> hoặc các bài học khác để gom những từ vựng yêu thích vào đây ôn tập Flashcard riêng nhé 💕</p>
          </div>
        </div>
      `;
      const selEmpty = document.getElementById("selFlashcardLevel");
      if (selEmpty) {
        selEmpty.addEventListener("change", (e) => {
          setLevel(e.target.value);
          renderFlashcardTab();
        });
      }
      return;
    }

    if (flashcardIndex >= list.length) flashcardIndex = 0;
    if (flashcardIndex < 0) flashcardIndex = list.length - 1;

    const w = list[flashcardIndex];

    container.innerHTML = `
      <div class="chinese-flashcard-wrap">
        <div class="chinese-level-bar">
          <div class="clb-left">
            <label>🏷️ Cấp độ:</label>
            <select id="selFlashcardLevel" class="pixel-select">
              <option value="starred" ${currentLevel === "starred" ? "selected" : ""}>⭐ Sổ Tay (${getAllStarredWords().length} từ)</option>
              <option value="hsk4" ${currentLevel === "hsk4" ? "selected" : ""}>HSK 4 (Ngọc 💕)</option>
              <option value="hsk5" ${currentLevel === "hsk5" ? "selected" : ""}>HSK 5 (Chuyên sâu)</option>
              <option value="hsk6" ${currentLevel === "hsk6" ? "selected" : ""}>HSK 6 (Bậc thầy)</option>
              <option value="hsk3" ${currentLevel === "hsk3" ? "selected" : ""}>HSK 3 (Giao tiếp)</option>
              <option value="hsk2" ${currentLevel === "hsk2" ? "selected" : ""}>HSK 2 (Căn bản)</option>
              <option value="hsk1" ${currentLevel === "hsk1" ? "selected" : ""}>HSK 1 (Nhập môn)</option>
            </select>
          </div>
          <span class="fc-counter">${flashcardIndex + 1} / ${list.length}</span>
        </div>

        <div class="flashcard-box ${flashcardFlipped ? "flipped" : ""}" id="flashcardBox">
          ${!flashcardFlipped ? `
            <div class="fc-front">
              <div class="fc-header-row">
                <span class="fc-tag">🀄 ${getLevelLabel(currentLevel).split(" ")[0]} ${getLevelLabel(currentLevel).split(" ")[1] || ""} • Thẻ ${flashcardIndex + 1}/${list.length}</span>
                <span class="srs-badge ${getSRSBadge(w.hanzi).cls}">${getSRSBadge(w.hanzi).text}</span>
              </div>
              <span class="fc-hanzi">${w.hanzi}</span>
              <span class="fc-hint">👆 Chạm vào thẻ để lật xem nghĩa & ví dụ</span>
              <div class="fc-actions-row">
                <button class="btn-star btn-star-fc ${isStarred(w.hanzi) ? "active" : ""}" data-hanzi="${w.hanzi}">${isStarred(w.hanzi) ? "⭐ Đã lưu" : "☆ Lưu"}</button>
                <button class="btn-speak btn-speak-card" data-text="${w.hanzi}">🔊 Nghe phát âm</button>
                <a class="btn-dict" href="https://hanzii.net/search/word/${encodeURIComponent(w.hanzi)}?hl=vi" target="_blank" rel="noopener">📖 Tra Hanzii</a>
              </div>
            </div>
          ` : `
            <div class="fc-back">
              <span class="fc-pinyin">${w.pinyin}</span>
              <span class="fc-meaning">${w.meaning}</span>
              <div class="cwc-badges-row" style="margin-top: 4px;">
                <span class="fc-type-badge">${w.type || "Từ vựng"}</span>
                <span class="srs-badge ${getSRSBadge(w.hanzi).cls}">${getSRSBadge(w.hanzi).text}</span>
              </div>
              ${w.example ? `
                <div class="fc-example-box">
                  <span class="fc-ex-hanzi">"${w.example}"</span>
                  <span class="fc-ex-pinyin">${w.examplePinyin}</span>
                  <span class="fc-ex-vi">💬 ${w.exampleMeaning}</span>
                </div>
              ` : ""}
              <div class="fc-actions-row">
                <button class="btn-star btn-star-fc ${isStarred(w.hanzi) ? "active" : ""}" data-hanzi="${w.hanzi}">${isStarred(w.hanzi) ? "⭐ Đã lưu" : "☆ Lưu"}</button>
                <button class="btn-speak btn-speak-card" data-text="${w.example || w.hanzi}">🔊 Nghe ví dụ</button>
                <a class="btn-dict" href="https://hanzii.net/search/word/${encodeURIComponent(w.hanzi)}?hl=vi" target="_blank" rel="noopener">📖 Tra Hanzii</a>
              </div>
            </div>
          `}
        </div>

        ${flashcardFlipped ? `
          <div class="fc-srs-rating-row">
            <button class="srs-rate-btn rate-again" id="btnSrsAgain">🔴 Chưa nhớ (Ôn lại)</button>
            <button class="srs-rate-btn rate-good" id="btnSrsGood">🟢 Đã thuộc (Nhớ tốt)</button>
          </div>
        ` : `
          <div class="fc-nav-controls">
            <button class="fc-nav-btn fc-prev-btn" id="btnFcPrev" title="Xem từ trước">◀ Trước</button>
            <button class="fc-nav-btn fc-flip-btn" id="btnFcFlip" title="Lật xem nghĩa và ví dụ">🔄 Lật Thẻ</button>
            <button class="fc-nav-btn fc-next-btn" id="btnFcNext" title="Sang từ tiếp theo">Sau ▶</button>
          </div>
        `}
      </div>
    `;

    const sel = document.getElementById("selFlashcardLevel");
    if (sel) {
      sel.addEventListener("change", (e) => {
        setLevel(e.target.value);
        renderFlashcardTab();
      });
    }

    const box = document.getElementById("flashcardBox");
    if (box) {
      box.addEventListener("click", (e) => {
        if (e.target.closest(".btn-speak-card") || e.target.closest(".btn-dict") || e.target.closest(".btn-star-fc")) return;
        flashcardFlipped = !flashcardFlipped;
        renderFlashcardTab();
      });
    }

    const btnFlip = document.getElementById("btnFcFlip");
    if (btnFlip) {
      btnFlip.addEventListener("click", () => {
        flashcardFlipped = !flashcardFlipped;
        renderFlashcardTab();
      });
    }

    const btnSrsAgain = document.getElementById("btnSrsAgain");
    if (btnSrsAgain) {
      btnSrsAgain.addEventListener("click", () => {
        recordSRSReview(w.hanzi, false);
        if (window.showToast) window.showToast(`Đã ghi nhận: Cần ôn lại từ [${w.hanzi}]`);
        flashcardIndex++;
        flashcardFlipped = false;
        renderFlashcardTab();
      });
    }

    const btnSrsGood = document.getElementById("btnSrsGood");
    if (btnSrsGood) {
      btnSrsGood.addEventListener("click", () => {
        recordSRSReview(w.hanzi, true, "easy");
        if (window.AudioManager) AudioManager.playCandy();
        if (window.showToast) window.showToast(`✨ Tuyệt vời! Đã nhớ tốt từ [${w.hanzi}]`);
        flashcardIndex++;
        flashcardFlipped = false;
        renderFlashcardTab();
      });
    }

    const btnPrev = document.getElementById("btnFcPrev");
    if (btnPrev) {
      btnPrev.addEventListener("click", () => {
        flashcardIndex--;
        flashcardFlipped = false;
        renderFlashcardTab();
      });
    }

    const btnNext = document.getElementById("btnFcNext");
    if (btnNext) {
      btnNext.addEventListener("click", () => {
        flashcardIndex++;
        flashcardFlipped = false;
        renderFlashcardTab();
      });
    }

    document.querySelectorAll(".btn-speak-card").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        speak(btn.dataset.text, btn);
      });
    });

    document.querySelectorAll(".btn-star-fc").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const hanzi = btn.dataset.hanzi;
        const starred = toggleStar(hanzi);
        btn.classList.toggle("active", starred);
        btn.innerHTML = starred ? "⭐ Đã lưu" : "☆ Lưu";
      });
    });
  }

  // ---------- Trắc nghiệm ----------
  // Four modes, all on the same engine: meaning (chữ → nghĩa), cloze (điền từ vào câu ví dụ), listen (nghe → chọn từ),
  // tone (chọn pinyin đúng thanh điệu). Every mode records SRS and pays through the one quiz reward in
  // renderQuizResult (shared daily study cap), so a new mode is not a new candy door.
  const QUIZ_MODES = [
    { id: "meaning", label: "🈯 Nghĩa" },
    { id: "cloze", label: "✏️ Điền từ" },
    { id: "listen", label: "🎧 Nghe" },
    { id: "tone", label: "🎵 Thanh điệu" }
  ];
  const QUIZ_MODE_KEY = "hu_keo_sun_hsk_quiz_mode";
  let quizMode = "meaning";
  try {
    const savedMode = localStorage.getItem(QUIZ_MODE_KEY);
    if (QUIZ_MODES.some((m) => m.id === savedMode)) quizMode = savedMode;
  } catch {}
  let quizSource = "level"; // "level" = the chosen HSK level / notebook, "review" = Ôn hôm nay
  let quizRewarded = false;
  let quizRewardResult = null;
  let quizMissed = [];

  const TONE_VOWELS = { a: "āáǎà", e: "ēéěè", i: "īíǐì", o: "ōóǒò", u: "ūúǔù", "ü": "ǖǘǚǜ" };

  // Tone-marked vowels of a pinyin string: [{ at, base, tone (1–4) }]
  function toneMarks(pinyin) {
    const out = [];
    for (let i = 0; i < pinyin.length; i++) {
      for (const base of Object.keys(TONE_VOWELS)) {
        const t = TONE_VOWELS[base].indexOf(pinyin[i]);
        if (t >= 0) out.push({ at: i, base, tone: t + 1 });
      }
    }
    return out;
  }

  // Wrong spellings of the same pinyin where one (sometimes two) syllables carry another tone: the real confusion.
  function toneVariants(pinyin, count = 3) {
    const marks = toneMarks(pinyin);
    if (!marks.length) return [];
    const withTone = (m, tone) => pinyin.slice(0, m.at) + TONE_VOWELS[m.base][tone - 1] + pinyin.slice(m.at + 1);
    if (marks.length === 1) {
      return shuffleArray([1, 2, 3, 4].filter((t) => t !== marks[0].tone).map((t) => withTone(marks[0], t))).slice(0, count);
    }
    const seen = new Set([pinyin]);
    const out = [];
    for (let tries = 0; tries < 80 && out.length < count; tries++) {
      const chars = pinyin.split("");
      const change = marks.length >= 2 && Math.random() < 0.35 ? 2 : 1;
      shuffleArray(marks).slice(0, change).forEach((m) => {
        let tone = m.tone;
        while (tone === m.tone) tone = 1 + Math.floor(Math.random() * 4);
        chars[m.at] = TONE_VOWELS[m.base][tone - 1];
      });
      const v = chars.join("");
      if (!seen.has(v)) {
        seen.add(v);
        out.push(v);
      }
    }
    return out;
  }

  const canCloze = (w) => Boolean(w.example && w.example.includes(w.hanzi) && w.example !== w.hanzi);
  const canTone = (w) => {
    const n = toneMarks(w.pinyin || "").length;
    return n >= 1 && n <= 4;
  };
  const quizEligible = (mode) => (mode === "cloze" ? canCloze : mode === "tone" ? canTone : () => true);
  const quizFallbackPool = () => [...(HSK_DATA.hsk4 || []), ...(HSK_DATA.hsk3 || []), ...(HSK_DATA.hsk2 || [])];

  // Listening needs a voice: a Chinese system voice, or a network for the Youdao fallback.
  function canListen() {
    if (typeof navigator === "undefined" || navigator.onLine !== false) return true;
    if (!("speechSynthesis" in window)) return false;
    if (!cachedVoices.length) loadVoices();
    return Boolean(getBestMandarinVoice());
  }

  // Three wrong words for a word-based question, taken from the quizzed list first (other levels only to fill up).
  // Fill-in questions prefer the same part of speech above the same level, so grammar alone doesn't give it away.
  function pickWordDistractors(target, primary, mode) {
    const ok = (w) => {
      if (!w.hanzi || !w.pinyin || w.hanzi === target.hanzi || w.meaning === target.meaning) return false;
      if (mode === "cloze" && (target.example.includes(w.hanzi) || w.hanzi.includes(target.hanzi) || target.hanzi.includes(w.hanzi))) return false;
      if (mode === "listen" && w.pinyin === target.pinyin) return false; // same sound would be ambiguous
      return true;
    };
    const near = primary.filter(ok);
    const far = quizFallbackPool().filter(ok);
    const same = (list) => shuffleArray(list.filter((w) => w.type && w.type === target.type));
    const other = (list) => shuffleArray(list.filter((w) => !(w.type && w.type === target.type)));
    const ordered = mode === "cloze"
      ? [...same(near), ...same(far), ...other(near), ...other(far)]
      : [...same(near), ...other(near), ...same(far), ...other(far)];
    const out = [];
    ordered.forEach((w) => {
      if (out.length < 3 && !out.some((u) => u.hanzi === w.hanzi)) out.push(w);
    });
    return out;
  }

  function buildQuizQuestion(target, mode, pool, review) {
    if (mode === "tone") {
      const wrong = toneVariants(target.pinyin, 3);
      if (wrong.length < 3) return null;
      return { mode, target, review, answer: target.pinyin, options: shuffleArray([target.pinyin, ...wrong]).map((p) => ({ key: p, text: p })) };
    }
    const wrong = pickWordDistractors(target, pool, mode);
    if (wrong.length < 3) return null;
    const label = (w) => (mode === "meaning" ? `${w.meaning} (${w.pinyin})` : mode === "listen" ? `${w.hanzi} · ${w.meaning}` : `${w.hanzi} (${w.pinyin})`);
    return { mode, target, review, answer: target.hanzi, options: shuffleArray([target, ...wrong]).map((w) => ({ key: w.hanzi, text: label(w) })) };
  }

  const quizModeLabel = (mode) => (QUIZ_MODES.find((m) => m.id === mode) || QUIZ_MODES[0]).label;

  function quizLevelSelectHtml() {
    return `
      <select id="selQuizLevel" class="pixel-select">
        <option value="hsk4" ${currentLevel === "hsk4" ? "selected" : ""}>HSK 4 💕</option>
        <option value="hsk5" ${currentLevel === "hsk5" ? "selected" : ""}>HSK 5</option>
        <option value="hsk6" ${currentLevel === "hsk6" ? "selected" : ""}>HSK 6</option>
        <option value="hsk3" ${currentLevel === "hsk3" ? "selected" : ""}>HSK 3</option>
        <option value="hsk2" ${currentLevel === "hsk2" ? "selected" : ""}>HSK 2</option>
        <option value="hsk1" ${currentLevel === "hsk1" ? "selected" : ""}>HSK 1</option>
        <option value="starred" ${currentLevel === "starred" ? "selected" : ""}>⭐ Sổ Tay (${getAllStarredWords().length})</option>
      </select>`;
  }

  function quizModeBarHtml() {
    return `<div class="quiz-mode-bar quiz-mode-bar-4" role="group" aria-label="Kiểu trắc nghiệm">${QUIZ_MODES.map(
      (m) => `<button class="quiz-mode-btn ${m.id === quizMode ? "active" : ""}" data-mode="${m.id}" aria-pressed="${m.id === quizMode}">${m.label}</button>`
    ).join("")}</div>`;
  }

  function bindQuizControls(container) {
    container.querySelectorAll(".quiz-mode-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (window.AudioManager) AudioManager.playClick();
        quizMode = btn.dataset.mode;
        try {
          localStorage.setItem(QUIZ_MODE_KEY, quizMode);
        } catch {}
        startQuiz();
      });
    });
    const selQ = container.querySelector("#selQuizLevel");
    if (selQ) {
      selQ.addEventListener("change", (e) => {
        setLevel(e.target.value);
        startQuiz();
      });
    }
  }

  function renderQuizNotice(icon, title, text) {
    const container = document.getElementById("chineseTabContent");
    container.innerHTML = `
      <div class="chinese-quiz-wrap">
        ${quizModeBarHtml()}
        <div class="chinese-level-bar">
          <div class="clb-left">
            <label>🏷️ Cấp:</label>
            ${quizLevelSelectHtml()}
          </div>
        </div>
        <div class="flashcard-empty-box">
          <div style="font-size: 36px; margin-bottom: 8px;">${icon}</div>
          <h3>${title}</h3>
          <p>${text}</p>
        </div>
      </div>
    `;
    bindQuizControls(container);
  }

  // source: "level" (default) or "review". Also used directly as a click handler, so anything else means "level".
  function startQuiz(source) {
    quizSource = source === "review" ? "review" : "level";
    quizQuestions = [];
    if (quizSource === "review") {
      const due = getReviewWords();
      if (!due.length) {
        renderReviewTab();
        return;
      }
      quizQuestions = shuffleArray(due.slice(0, REVIEW_ROUND)).map((w) => {
        const pool = HSK_DATA[w.level] || [];
        const modes = ["meaning", canCloze(w) && "cloze", canTone(w) && "tone"].filter(Boolean);
        const mode = modes[Math.floor(Math.random() * modes.length)];
        return buildQuizQuestion(w, mode, pool, true) || buildQuizQuestion(w, "meaning", pool, true);
      }).filter(Boolean);
    } else {
      const list = currentLevel === "starred" ? getAllStarredWords() : (HSK_DATA[currentLevel] || HSK_DATA.hsk4);
      if (!list || list.length === 0) {
        renderQuizNotice("✍️", "Sổ tay từ vựng đang trống nè!", "Em hãy lưu thêm từ vào sổ tay hoặc chọn một cấp HSK khác để bắt đầu bài trắc nghiệm nhé 💕");
        return;
      }
      if (quizMode === "listen" && !canListen()) {
        renderQuizNotice("🎧", "Chế độ Nghe cần giọng đọc", "Máy chưa có giọng đọc tiếng Trung mà đang offline. Có mạng lại em chọn Nghe nha, giờ thử kiểu khác trước nhé 💕");
        return;
      }
      const eligible = list.filter(quizEligible(quizMode));
      quizQuestions = shuffleArray(pickQuizTargets(eligible, 5))
        .map(({ word, review }) => buildQuizQuestion(word, quizMode, list, review))
        .filter(Boolean);
    }
    if (!quizQuestions.length) {
      renderQuizNotice("🙈", "Chưa có từ hợp với kiểu này", "Danh sách này chưa có từ nào làm được kiểu câu hỏi này, em đổi cấp độ hoặc kiểu khác nha 💕");
      return;
    }

    quizIndex = 0;
    quizScore = 0;
    quizMissed = [];
    quizAnswered = false;
    quizRewarded = false;
    quizRewardResult = null;
    renderQuizQuestion();
  }

  function quizMissedHtml() {
    if (!quizMissed.length) return "";
    const items = quizMissed.map((w) => `<li><strong>${w.hanzi}</strong> [${w.pinyin}]: ${w.meaning}</li>`).join("");
    return `<div class="quiz-missed-box"><div class="quiz-missed-title">🔁 Từ cần ôn (sẽ quay lại ở lượt sau):</div><ul>${items}</ul></div>`;
  }

  function quizPromptHtml(q) {
    const t = q.target;
    if (q.mode === "cloze") {
      return `
        <div class="qq-prompt">Chọn từ điền vào chỗ trống</div>
        <div class="qq-cloze">${t.example.split(t.hanzi).join('<span class="qq-blank">＿＿</span>')}</div>
        ${t.exampleMeaning ? `<div class="qq-sub">💬 ${t.exampleMeaning}</div>` : ""}`;
    }
    if (q.mode === "listen") {
      return `
        <div class="qq-prompt">Nghe rồi chọn từ em nghe được</div>
        <button class="btn-speak qq-listen-btn" id="btnSpeakQuiz" data-text="${t.hanzi}">🔊 Nghe lại</button>`;
    }
    if (q.mode === "tone") {
      return `
        <div class="qq-prompt">Chọn pinyin đúng thanh điệu</div>
        <div class="qq-hanzi">${t.hanzi}</div>
        <div class="qq-sub">👉 ${t.meaning}</div>
        <div class="fc-actions-row"><button class="btn-speak" id="btnSpeakQuiz" data-text="${t.hanzi}">🔊 Nghe gợi ý</button></div>`;
    }
    return `
      <div class="qq-prompt">Từ này có nghĩa là gì?</div>
      <div class="qq-hanzi">${t.hanzi}</div>
      <div class="fc-actions-row">
        <button class="btn-speak" id="btnSpeakQuiz" data-text="${t.hanzi}">🔊 Nghe phát âm</button>
        <a class="btn-dict" href="https://hanzii.net/search/word/${encodeURIComponent(t.hanzi)}?hl=vi" target="_blank" rel="noopener">📖 Tra Hanzii</a>
      </div>`;
  }

  function quizFeedbackHtml(q, isRight) {
    const t = q.target;
    const head = isRight ? "✅ <strong>Chính xác!</strong>" : "❌ <strong>Chưa đúng rồi:</strong>";
    if (q.mode === "cloze") {
      return `${head} ${t.example.split(t.hanzi).join(`<strong>${t.hanzi}</strong>`)}
        <span class="qq-fb-sub">${t.examplePinyin || ""}</span>
        <span class="qq-fb-sub">💬 ${t.exampleMeaning || ""}</span>
        <span class="qq-fb-sub">${t.hanzi} [${t.pinyin}]: ${t.meaning}</span>`;
    }
    return isRight
      ? `${head} ${t.hanzi} [${t.pinyin}]: ${t.meaning}`
      : `${head} ${t.hanzi} [${t.pinyin}] có nghĩa là <strong>${t.meaning}</strong>`;
  }

  function renderQuizResult(container) {
    const total = quizQuestions.length;
    // Same bar as before (4 of 5), also for review rounds of up to 10 words; fewer than 4 questions never pays.
    const passed = total >= 4 && quizScore >= Math.ceil(total * 0.8);
    if (passed && !quizRewarded) {
      quizRewarded = true;
      if (window.GameState) {
        quizRewardResult = window.GameState.grantStudyReward("quiz", 15, STUDY_CANDY.quiz);
      }
    }
    const quizPaid = Boolean(quizRewardResult && quizRewardResult.granted);
    const isReview = quizSource === "review";
    const remaining = isReview ? getReviewWords().length : 0;
    updateReviewBadge();
    if (window.GameState && GameState.markStudyFeat) {
      if (!isReview && total >= 5 && quizScore === total && quizMode !== "meaning") GameState.markStudyFeat(`perfect_${quizMode}`);
      if (isReview && remaining === 0) GameState.markStudyFeat("review_clear");
    }

    container.innerHTML = `
      <div class="quiz-result-wrap">
        <h3>${isReview ? "🔁 Xong Một Lượt Ôn!" : "🎉 Hoàn Thành Bài Trắc Nghiệm!"}</h3>
        <p class="quiz-score-text">Em trả lời đúng: <strong>${quizScore} / ${total}</strong> câu (${isReview ? "Ôn hôm nay" : `${getLevelLabel(currentLevel)} • ${quizModeLabel(quizMode)}`})</p>
        ${isReview ? `<p class="quiz-score-text">${remaining ? `Còn <strong>${remaining}</strong> từ cần ôn nữa nha.` : "Hết sạch từ cần ôn rồi, giỏi quá 💕"}</p>` : ""}
        ${quizMissedHtml()}
        <p class="quiz-cheer">${passed ? "Xuất sắc lắm Ngọc ơi! Em nhớ từ vựng siêu đỉnh luôn 💕 " + (quizPaid ? `(+${STUDY_CANDY.quiz} 🍬 & +15 XP)` : "(Hôm nay em đã nhận đủ thưởng học rồi, mai nhận tiếp nha 💕)") : total < 4 && quizScore === total ? "Lượt ngắn dưới 4 câu chưa tính thưởng kẹo, nhưng em vừa nhớ thêm từ rồi đó 💕" : "Rất cố gắng rồi em! Cứ luyện mỗi ngày một chút là nhớ dai lắm nha ✨"}</p>
        <div class="quiz-actions">
          ${isReview && remaining ? '<button class="btn-summary-action btn-summary-pink" id="btnRestartQuiz">Ôn Tiếp 🔁</button>' : ""}
          ${isReview ? "" : '<button class="btn-summary-action btn-summary-pink" id="btnRestartQuiz">Làm Lại Lượt Mới</button>'}
          <button class="btn-summary-action btn-summary-cream" id="btnBackToDaily">Quay lại 5 từ mỗi ngày</button>
        </div>
      </div>
    `;

    const btnRestart = document.getElementById("btnRestartQuiz");
    if (btnRestart) btnRestart.addEventListener("click", () => startQuiz(quizSource));
    document.getElementById("btnBackToDaily").addEventListener("click", () => {
      switchTab("daily");
    });
  }

  function renderQuizQuestion() {
    const container = document.getElementById("chineseTabContent");
    if (quizIndex >= quizQuestions.length) {
      renderQuizResult(container);
      return;
    }

    const q = quizQuestions[quizIndex];
    const isReview = quizSource === "review";
    const optsHtml = q.options.map((opt, idx) => `
        <button class="quiz-opt-btn" data-key="${opt.key}">
          <span class="q-opt-label">${String.fromCharCode(65 + idx)}.</span>
          <span class="q-opt-text">${opt.text}</span>
        </button>
      `).join("");

    container.innerHTML = `
      <div class="chinese-quiz-wrap">
        ${isReview ? "" : quizModeBarHtml()}
        <div class="quiz-progress-track">
          <div class="quiz-progress-fill" style="width: ${((quizIndex + 1) / quizQuestions.length) * 100}%"></div>
        </div>

        <div class="quiz-header">
          <div class="quiz-level-inline">
            ${isReview ? "<span>🔁 Ôn hôm nay</span>" : `<label>Cấp:</label>${quizLevelSelectHtml()}`}
          </div>
          <span>Câu ${quizIndex + 1} / ${quizQuestions.length}</span>
          <span>🎯 Điểm: ${quizScore}</span>
        </div>

        <div class="quiz-question-card">
          ${q.review ? '<div class="qq-review-tag">🔁 Từ cần ôn lại</div>' : ""}
          ${quizPromptHtml(q)}
        </div>

        <div class="quiz-options-grid" id="quizOptionsGrid">
          ${optsHtml}
        </div>

        <div class="quiz-feedback-box hidden" id="quizFeedback">
          <div id="quizFeedbackText"></div>
          <button class="btn-next-quiz" id="btnNextQuiz">${quizIndex < quizQuestions.length - 1 ? "Câu tiếp theo ▶" : "Xem kết quả 🎉"}</button>
        </div>
      </div>
    `;

    bindQuizControls(container);

    const btnSpeakQuiz = document.getElementById("btnSpeakQuiz");
    if (btnSpeakQuiz) {
      btnSpeakQuiz.addEventListener("click", () => {
        speak(q.target.hanzi, btnSpeakQuiz);
      });
      // Listening plays the word straight away (rendering always follows a tap, so mobile browsers allow it)
      if (q.mode === "listen") speak(q.target.hanzi, btnSpeakQuiz);
    }

    container.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const isRight = btn.dataset.key === q.answer;

        if (isRight) {
          quizScore++;
          if (window.AudioManager) AudioManager.playCandy();
          btn.classList.add("btn-correct");
        } else {
          if (window.AudioManager && typeof AudioManager.playBonk === "function") {
            AudioManager.playBonk();
          }
          btn.classList.add("btn-wrong");
          container.querySelectorAll(".quiz-opt-btn").forEach((b) => {
            if (b.dataset.key === q.answer) b.classList.add("btn-correct");
          });
        }

        // Update SRS review status (a wrong word comes back in the next quizzes, daily lessons and Ôn hôm nay)
        recordSRSReview(q.target.hanzi, isRight);
        if (!isRight && !quizMissed.includes(q.target)) quizMissed.push(q.target);
        updateReviewBadge();

        const fbBox = document.getElementById("quizFeedback");
        const fbText = document.getElementById("quizFeedbackText");
        fbText.innerHTML = quizFeedbackHtml(q, isRight);
        fbBox.classList.remove("hidden");
      });
    });

    const btnNext = document.getElementById("btnNextQuiz");
    if (btnNext) {
      btnNext.addEventListener("click", () => {
        quizIndex++;
        quizAnswered = false;
        renderQuizQuestion();
      });
    }
  }

  // ---------- Ôn hôm nay ----------
  // Every HSK word (all levels) that was answered wrong and not re-learned yet, or whose review date has come.
  const REVIEW_ROUND = 10;

  function getReviewWords() {
    const srsMap = getSRSMap();
    const now = Date.now();
    const out = [];
    Object.keys(HSK_DATA).filter((lvl) => lvl !== "love").forEach((lvl) => {
      HSK_DATA[lvl].forEach((w) => {
        const s = srsMap[w.hanzi];
        if (isWeakSRS(s, now)) out.push({ ...w, level: lvl, mistakes: s.mistakes || 0, dueAt: s.dueDate || 0 });
      });
    });
    return out.sort((a, b) => b.mistakes - a.mistakes || a.dueAt - b.dueAt);
  }

  function updateReviewBadge() {
    const el = document.getElementById("zhReviewCount");
    if (!el) return;
    const n = getReviewWords().length;
    el.textContent = n > 99 ? "99+" : String(n);
    el.classList.toggle("zero", n === 0);
  }

  function renderReviewTab() {
    const container = document.getElementById("chineseTabContent");
    const words = getReviewWords();
    updateReviewBadge();
    if (!words.length) {
      container.innerHTML = `
        <div class="chinese-quiz-wrap">
          <div class="flashcard-empty-box">
            <div style="font-size: 36px; margin-bottom: 8px;">🎉</div>
            <h3>Hôm nay không còn từ nào cần ôn!</h3>
            <p>Từ nào em trả lời sai, hoặc đến ngày cần nhắc lại (sau 1, 3, 7 ngày…), sẽ tự gom về đây để em ôn một lượt nha 💕</p>
            <div class="quiz-actions">
              <button class="btn-summary-action btn-summary-pink" id="btnReviewToDaily">🎯 Học 5 từ hôm nay</button>
              <button class="btn-summary-action btn-summary-cream" id="btnReviewToQuiz">✍️ Làm trắc nghiệm</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById("btnReviewToDaily").addEventListener("click", () => switchTab("daily"));
      document.getElementById("btnReviewToQuiz").addEventListener("click", () => switchTab("quiz"));
      return;
    }
    const chips = words.slice(0, 24).map((w) => `<span class="review-chip" title="${w.meaning}">${w.hanzi}</span>`).join("");
    container.innerHTML = `
      <div class="chinese-quiz-wrap">
        <div class="review-box">
          <h3>🔁 Có <strong>${words.length}</strong> từ cần ôn hôm nay</h3>
          <p class="chinese-help-text">Gồm từ em từng trả lời sai và từ đến ngày nhắc lại. Mỗi lượt ôn tối đa ${REVIEW_ROUND} từ, trộn nhiều kiểu câu hỏi. Lượt ôn tính chung giới hạn thưởng học mỗi ngày.</p>
          <div class="review-chips">${chips}${words.length > 24 ? `<span class="review-chip more">+${words.length - 24}</span>` : ""}</div>
          <button class="btn-summary-action btn-summary-pink" id="btnStartReview">Bắt đầu ôn (${Math.min(REVIEW_ROUND, words.length)} từ) ▶</button>
        </div>
      </div>
    `;
    document.getElementById("btnStartReview").addEventListener("click", () => {
      if (window.AudioManager) AudioManager.playClick();
      startQuiz("review");
    });
  }

  let matchWords = [];
  let matchHanziCards = [];
  let matchPinyinCards = [];
  let matchSelectedHanzi = null;
  let matchSelectedPinyin = null;
  let matchedIds = new Set();
  let matchRewarded = false;
  let matchRewardPaid = false;
  let matchLocked = false;

  function startMatchGame() {
    const list = currentLevel === "starred" ? getAllStarredWords() : (HSK_DATA[currentLevel] || HSK_DATA.hsk4);
    if (list.length < 4) {
      const container = document.getElementById("chineseTabContent");
      container.innerHTML = `
        <div class="chinese-match-wrap">
          <div class="chinese-level-bar">
            <div class="clb-left">
              <label>🏷️ Cấp độ:</label>
              <select id="selMatchLevel" class="pixel-select">
                <option value="hsk4" selected>HSK 4 (Của Ngọc 💕)</option>
                <option value="hsk5">HSK 5</option>
                <option value="hsk6">HSK 6</option>
                <option value="hsk3">HSK 3</option>
                <option value="hsk2">HSK 2</option>
                <option value="hsk1">HSK 1</option>
                <option value="starred">⭐ Sổ Tay Yêu Thích (${getAllStarredWords().length} từ)</option>
              </select>
            </div>
          </div>
          <div class="flashcard-empty-box">
            <div style="font-size: 36px; margin-bottom: 8px;">🧩</div>
            <h3>Cần ít nhất 4 từ để chơi nối chữ!</h3>
            <p>Sổ tay yêu thích của em cần có từ 4 từ trở lên để tạo ván nối chữ. Em hãy đổi cấp độ hoặc lưu thêm từ vào sổ tay nhé 💕</p>
          </div>
        </div>
      `;
      const selM = document.getElementById("selMatchLevel");
      if (selM) {
        selM.addEventListener("change", (e) => {
          setLevel(e.target.value);
          startMatchGame();
        });
      }
      return;
    }

    const shuffled = [...list].sort(() => Math.random() - 0.5);
    matchWords = shuffled.slice(0, 5).map((w, idx) => ({ ...w, uid: `m_${idx}_${w.hanzi}` }));

    matchHanziCards = matchWords.map((w) => ({ uid: w.uid, hanzi: w.hanzi })).sort(() => Math.random() - 0.5);
    matchPinyinCards = matchWords.map((w) => ({ uid: w.uid, pinyin: w.pinyin, meaning: w.meaning, hanzi: w.hanzi })).sort(() => Math.random() - 0.5);

    matchSelectedHanzi = null;
    matchSelectedPinyin = null;
    matchedIds = new Set();
    matchRewarded = false;
    matchLocked = false;

    renderMatchBoard();
  }

  function renderMatchBoard() {
    const container = document.getElementById("chineseTabContent");
    const isCompleted = matchedIds.size === matchWords.length && matchWords.length > 0;

    if (isCompleted) {
      if (!matchRewarded) {
        matchRewarded = true;
        matchRewardPaid = false;
        if (window.GameState) {
          matchRewardPaid = window.GameState.grantStudyReward("match", 10, STUDY_CANDY.match).granted;
        }
        if (window.AudioManager) AudioManager.playCelebration();
      }

      container.innerHTML = `
        <div class="quiz-result-wrap match-result-wrap">
          <div style="font-size: 40px; margin-bottom: 8px;">🎉</div>
          <h3>Xuất Sắc! Hoàn Thành Nối Từ</h3>
          <p class="quiz-score-text">Ngọc đã nối chính xác trọn vẹn <strong>${matchWords.length}/${matchWords.length}</strong> cặp chữ Hán & Pinyin (${getLevelLabel(currentLevel)})!</p>
          <p class="quiz-cheer">Trí nhớ của em siêu đỉnh luôn nè 💕 ${matchRewardPaid ? `(+${STUDY_CANDY.match} 🍬 Kẹo & +10 XP)` : "(Hôm nay em đã nhận đủ thưởng học rồi, mai nhận tiếp nha 💕)"}</p>
          <div class="quiz-actions">
            <button class="btn-summary-action btn-summary-pink" id="btnRestartMatch">Chơi Ván Mới 🧩</button>
            <button class="btn-summary-action btn-summary-cream" id="btnMatchToStarred">Xem Sổ Tay ⭐</button>
          </div>
        </div>
      `;

      document.getElementById("btnRestartMatch").addEventListener("click", startMatchGame);
      document.getElementById("btnMatchToStarred").addEventListener("click", () => switchTab("starred"));
      return;
    }

    let hanziHtml = "";
    matchHanziCards.forEach((c) => {
      const isMatched = matchedIds.has(c.uid);
      const isSelected = matchSelectedHanzi && matchSelectedHanzi.uid === c.uid;
      hanziHtml += `
        <button class="match-card match-card-hanzi ${isMatched ? "matched" : ""} ${isSelected ? "selected" : ""}" data-uid="${c.uid}" ${isMatched ? "disabled" : ""}>
          <span class="mc-hanzi">${c.hanzi}</span>
          ${isMatched ? '<span class="mc-check">✓</span>' : ""}
        </button>
      `;
    });

    let pinyinHtml = "";
    matchPinyinCards.forEach((c) => {
      const isMatched = matchedIds.has(c.uid);
      const isSelected = matchSelectedPinyin && matchSelectedPinyin.uid === c.uid;
      pinyinHtml += `
        <button class="match-card match-card-pinyin ${isMatched ? "matched" : ""} ${isSelected ? "selected" : ""}" data-uid="${c.uid}" ${isMatched ? "disabled" : ""}>
          <span class="mc-pinyin">${c.pinyin}</span>
          <span class="mc-meaning">${c.meaning}</span>
          ${isMatched ? '<span class="mc-check">✓</span>' : ""}
        </button>
      `;
    });

    container.innerHTML = `
      <div class="chinese-match-wrap">
        <div class="quiz-progress-track">
          <div class="quiz-progress-fill" style="width: ${(matchedIds.size / Math.max(1, matchWords.length)) * 100}%"></div>
        </div>

        <div class="chinese-level-bar">
          <div class="clb-left">
            <label>🏷️ Cấp:</label>
            <select id="selMatchLevel" class="pixel-select">
              <option value="hsk4" ${currentLevel === "hsk4" ? "selected" : ""}>HSK 4 💕</option>
              <option value="hsk5" ${currentLevel === "hsk5" ? "selected" : ""}>HSK 5</option>
              <option value="hsk6" ${currentLevel === "hsk6" ? "selected" : ""}>HSK 6</option>
              <option value="hsk3" ${currentLevel === "hsk3" ? "selected" : ""}>HSK 3</option>
              <option value="hsk2" ${currentLevel === "hsk2" ? "selected" : ""}>HSK 2</option>
              <option value="hsk1" ${currentLevel === "hsk1" ? "selected" : ""}>HSK 1</option>
              <option value="starred" ${currentLevel === "starred" ? "selected" : ""}>⭐ Sổ Tay (${getAllStarredWords().length})</option>
            </select>
          </div>
          <div class="clb-right">
            <span class="fc-counter">🧩 <strong>${matchedIds.size}/${matchWords.length}</strong></span>
            <button class="btn-dict" id="btnNewMatchRound" title="Đổi sang 5 từ khác">🎲 Đổi ván</button>
          </div>
        </div>

        <div class="match-columns-grid">
          <div class="match-col match-col-left">
            <div class="match-col-title">🀄 Chữ Hán</div>
            ${hanziHtml}
          </div>
          <div class="match-col match-col-right">
            <div class="match-col-title">📖 Pinyin & Nghĩa</div>
            ${pinyinHtml}
          </div>
        </div>
      </div>
    `;

    bindMatchEvents();
  }

  function bindMatchEvents() {
    const sel = document.getElementById("selMatchLevel");
    if (sel) {
      sel.addEventListener("change", (e) => {
        setLevel(e.target.value);
        startMatchGame();
      });
    }

    const btnNew = document.getElementById("btnNewMatchRound");
    if (btnNew) {
      btnNew.addEventListener("click", startMatchGame);
    }

    document.querySelectorAll(".match-card-hanzi").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (matchLocked) return;
        const uid = btn.dataset.uid;
        if (matchedIds.has(uid)) return;

        matchSelectedHanzi = matchHanziCards.find((c) => c.uid === uid);
        checkMatchAttempt();
      });
    });

    document.querySelectorAll(".match-card-pinyin").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (matchLocked) return;
        const uid = btn.dataset.uid;
        if (matchedIds.has(uid)) return;

        matchSelectedPinyin = matchPinyinCards.find((c) => c.uid === uid);
        checkMatchAttempt();
      });
    });
  }

  function checkMatchAttempt() {
    if (!matchSelectedHanzi || !matchSelectedPinyin) {
      renderMatchBoard();
      return;
    }

    const isCorrect = matchSelectedHanzi.uid === matchSelectedPinyin.uid;
    const targetWord = matchWords.find((w) => w.uid === matchSelectedHanzi.uid);

    if (isCorrect) {
      matchedIds.add(matchSelectedHanzi.uid);
      if (window.AudioManager && typeof AudioManager.playCandy === "function") {
        AudioManager.playCandy();
      }
      if (targetWord) speak(targetWord.hanzi);
      matchSelectedHanzi = null;
      matchSelectedPinyin = null;
      renderMatchBoard();
    } else {
      matchLocked = true;
      if (window.AudioManager && typeof AudioManager.playBonk === "function") {
        AudioManager.playBonk();
      }
      
      try {
        const hBtn = document.querySelector(`.match-card-hanzi[data-uid="${matchSelectedHanzi.uid}"]`);
        const pBtn = document.querySelector(`.match-card-pinyin[data-uid="${matchSelectedPinyin.uid}"]`);
        if (hBtn) hBtn.classList.add("shake-wrong");
        if (pBtn) pBtn.classList.add("shake-wrong");
      } catch {}

      setTimeout(() => {
        matchSelectedHanzi = null;
        matchSelectedPinyin = null;
        matchLocked = false;
        renderMatchBoard();
      }, 700);
    }
  }

  function renderLoveTab() {
    const container = document.getElementById("chineseTabContent");
    const list = HSK_DATA.love;

    let itemsHtml = "";
    list.forEach((item, idx) => {
      itemsHtml += `
        <div class="love-quote-card">
          <div class="lqc-top">
            <span class="lqc-badge">💕 Câu #${idx + 1}</span>
            <div class="lqc-actions">
              <button class="btn-star btn-star-love ${isStarred(item.hanzi) ? "active" : ""}" data-hanzi="${item.hanzi}" title="${isStarred(item.hanzi) ? "Bỏ lưu câu" : "Lưu câu yêu thích"}">${isStarred(item.hanzi) ? "⭐" : "☆"}</button>
              <button class="btn-speak" data-text="${item.hanzi}">🔊 Nghe</button>
              <button class="btn-dict btn-copy" data-copy="${item.hanzi} (${item.pinyin}): ${item.meaning}">📋 Copy</button>
            </div>
          </div>
          <div class="lqc-hanzi">${item.hanzi}</div>
          <div class="lqc-pinyin">${item.pinyin}</div>
          <div class="lqc-meaning">👉 ${item.meaning}</div>
          <div class="lqc-note">💌 <em>${item.note}</em></div>
        </div>
      `;
    });

    container.innerHTML = `
      <div class="chinese-love-wrap">
        <p class="chinese-help-text">💌 Những câu tiếng Trung dịu dàng Khánh dành tặng Ngọc. Em có thể bấm 🔊 để nghe giọng đọc ấm áp hoặc sao chép để nhắn tin cho anh nhé!</p>
        <div class="love-quotes-list">
          ${itemsHtml}
        </div>
      </div>
    `;

    document.querySelectorAll(".btn-speak").forEach((btn) => {
      btn.addEventListener("click", () => speak(btn.dataset.text, btn));
    });

    document.querySelectorAll(".btn-star-love").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hanzi = btn.dataset.hanzi;
        const card = btn.closest(".love-quote-card");
        const meaning = card?.querySelector(".lqc-meaning")?.textContent?.replace("👉", "").trim() || "";
        const pinyin = card?.querySelector(".lqc-pinyin")?.textContent || "";
        const starred = toggleStar({ hanzi, pinyin, meaning, type: "Lời Yêu Thương" });
        btn.classList.toggle("active", starred);
        btn.textContent = starred ? "⭐" : "☆";
      });
    });

    document.querySelectorAll(".btn-copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          if (window.showToast) window.showToast("📋 Đã sao chép câu nói ngọt ngào!");
        } catch {
          if (window.showToast) window.showToast("Đã sao chép vào bộ nhớ!");
        }
      });
    });
  }

  let starredFilter = "all";

  function renderStarredTab() {
    const container = document.getElementById("chineseTabContent");
    const allStarred = getAllStarredWords();

    let filtered = allStarred;
    if (starredFilter !== "all") {
      filtered = allStarred.filter((w) => w.level === starredFilter);
    }

    if (allStarred.length === 0) {
      container.innerHTML = `
        <div class="chinese-starred-wrap">
          <div class="flashcard-empty-box">
            <div style="font-size: 40px; margin-bottom: 10px;">⭐</div>
            <h3>Sổ Tay Yêu Thích Đang Trống</h3>
            <p>Góc nhỏ này dành riêng để Ngọc lưu lại những từ vựng khó nhớ hoặc những câu nói ngọt ngào muốn ôn tập lại.</p>
            <p style="font-size: 11.5px; color: #8c7365; margin: 12px 0;">Em chỉ cần bấm nút <strong>☆ Lưu từ</strong> ở mục <strong>5 Từ Hôm Nay</strong> hoặc <strong>Flashcard</strong> là từ sẽ xuất hiện ngay tại đây nhé 💕</p>
            <button class="btn-empty-action" id="btnGoToDaily">🎯 Đến Học 5 Từ Hôm Nay</button>
          </div>
        </div>
      `;
      const btnGo = document.getElementById("btnGoToDaily");
      if (btnGo) btnGo.addEventListener("click", () => switchTab("daily"));
      return;
    }

    let itemsHtml = "";
    filtered.forEach((w) => {
      itemsHtml += `
        <div class="chinese-word-card starred-card">
          <div class="cwc-top">
            <span class="cwc-hanzi">${w.hanzi}</span>
            <div class="cwc-meta">
              <span class="cwc-pinyin">${w.pinyin || ""}</span>
              <span class="cwc-type">${w.level ? w.level.toUpperCase() : "ĐÃ LƯU"}</span>
            </div>
            <div class="cwc-actions">
              <button class="btn-speak" data-text="${w.hanzi}" title="Nghe phát âm chuẩn">🔊 Nghe</button>
              <a class="btn-dict" href="https://hanzii.net/search/word/${encodeURIComponent(w.hanzi)}?hl=vi" target="_blank" rel="noopener" title="Tra nét viết trên Hanzii">📖 Hanzii</a>
              <button class="btn-star-remove" data-hanzi="${w.hanzi}" title="Bỏ lưu khỏi sổ tay">🗑️ Bỏ lưu</button>
            </div>
          </div>
          <div class="cwc-meaning">👉 <strong>${w.meaning || ""}</strong></div>
          ${w.example ? `
            <div class="cwc-example">
              <span class="cwc-ex-hanzi">"${w.example}"</span>
              ${w.examplePinyin ? `<span class="cwc-ex-pinyin">${w.examplePinyin}</span>` : ""}
              ${w.exampleMeaning ? `<span class="cwc-ex-meaning">💬 ${w.exampleMeaning}</span>` : ""}
            </div>
          ` : ""}
        </div>
      `;
    });

    container.innerHTML = `
      <div class="chinese-starred-wrap">
        <div class="chinese-level-bar">
          <div class="clb-left">
            <label>⭐ Lọc:</label>
            <select id="selStarredFilter" class="pixel-select">
              <option value="all" ${starredFilter === "all" ? "selected" : ""}>Tất cả (${allStarred.length} từ)</option>
              <option value="hsk4" ${starredFilter === "hsk4" ? "selected" : ""}>HSK 4</option>
              <option value="hsk5" ${starredFilter === "hsk5" ? "selected" : ""}>HSK 5</option>
              <option value="hsk6" ${starredFilter === "hsk6" ? "selected" : ""}>HSK 6</option>
              <option value="hsk3" ${starredFilter === "hsk3" ? "selected" : ""}>HSK 3</option>
              <option value="hsk2" ${starredFilter === "hsk2" ? "selected" : ""}>HSK 2</option>
              <option value="hsk1" ${starredFilter === "hsk1" ? "selected" : ""}>HSK 1</option>
              <option value="love" ${starredFilter === "love" ? "selected" : ""}>Lời Yêu Thương</option>
            </select>
          </div>
          <div class="clb-right-actions">
            <button class="btn-dict" id="btnStarredToFlashcard" title="Lật thẻ Flashcard riêng với các từ này">📇 Ôn Flashcard</button>
          </div>
        </div>

        <p class="chinese-help-text">⭐ Sổ tay riêng của Ngọc với <strong>${allStarred.length}</strong> từ vựng đã chọn lọc. Em có thể bấm <strong>📇 Ôn Flashcard</strong> để luyện nhớ hoặc bấm <strong>🔊 Nghe</strong> để nghe lại bất cứ lúc nào!</p>

        <div class="chinese-daily-list">
          ${itemsHtml.length > 0 ? itemsHtml : '<div class="empty-filter-notice" style="text-align: center; padding: 20px; color: #8c7365; font-size: 12px;">Không có từ nào thuộc cấp này trong sổ tay của em.</div>'}
        </div>
      </div>
    `;

    const sel = document.getElementById("selStarredFilter");
    if (sel) {
      sel.addEventListener("change", (e) => {
        starredFilter = e.target.value;
        renderStarredTab();
      });
    }

    const btnToFc = document.getElementById("btnStarredToFlashcard");
    if (btnToFc) {
      btnToFc.addEventListener("click", () => {
        setLevel("starred");
        switchTab("flashcard");
      });
    }

    document.querySelectorAll(".btn-speak").forEach((btn) => {
      btn.addEventListener("click", () => speak(btn.dataset.text, btn));
    });

    document.querySelectorAll(".btn-star-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hanzi = btn.dataset.hanzi;
        toggleStar(hanzi);
        renderStarredTab();
      });
    });
  }

  function switchTab(tabKey) {
    currentTab = tabKey;
    document.querySelectorAll(".chinese-nav-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tabKey);
    });

    if (tabKey === "daily") renderDailyTab();
    else if (tabKey === "flashcard") renderFlashcardTab();
    else if (tabKey === "quiz") startQuiz();
    else if (tabKey === "match") startMatchGame();
    else if (tabKey === "starred") renderStarredTab();
    else if (tabKey === "love") renderLoveTab();
    else if (tabKey === "review") renderReviewTab();
    updateReviewBadge();
  }

  function open() {
    switchTab("daily");
    const modal = document.getElementById("modalChinese");
    if (modal) modal.classList.remove("hidden");
  }

  function init() {
    document.querySelectorAll(".chinese-nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (window.AudioManager) AudioManager.playClick();
        switchTab(btn.dataset.tab);
      });
    });
  }

  // HSK words answered right 3+ times (badge "Đã thuộc"); app.js sums both languages for words_50 / words_200.
  function masteredCount() {
    const map = getSRSMap();
    return Object.keys(HSK_DATA).filter((lvl) => lvl !== "love")
      .reduce((n, lvl) => n + HSK_DATA[lvl].filter((w) => map[w.hanzi] && map[w.hanzi].repetition >= 3).length, 0);
  }

  return {
    init,
    open,
    speak,
    stopSpeech,
    masteredCount
  };
})();
