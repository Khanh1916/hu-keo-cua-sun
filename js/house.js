// Small, interactive rooms. Progress comes from the shared save, animations only run while open.
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const modal = byId("modalHouse");
  const canvas = byId("houseCanvas");
  const ctx = canvas.getContext("2d");
  const P = PixelSprites;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const rooms = [
    ["Bếp", "Nấu mì", "Mở tủ", "Hai đứa nấu mì, để riêng cho Bông một đĩa cá."],
    ["Ban công", "Tưới cây", "Bật quạt", "Khánh cầm bình, Ngọc đỡ chậu. Hôm nay cây có thêm một nụ!"],
    ["Góc học", "Chơi đôi", "Kéo rèm", "Khánh và Ngọc đỡ bóng được 10 lượt. Bông làm trọng tài."],
    ["Sân thượng", "Ngắm sao", "Thắp đèn", "Tìm được sao băng rồi. Nhắm mắt ước đi em!"],
    ["Phòng ngủ", "Xem phim", "Đổi ga", "Phim tối nay kể chuyện một chú mèo đi tìm cá."]
  ];
  const sets = [
    ["Dã ngoại", ["n_sundress", "k_shirt", "b_frog"], ["plant", "rug"], "#9cd7bd"],
    ["Đêm nhạc", ["n_blue", "k_jacket", "b_bell"], ["mck_vinyl", "fairy_lights"], "#c7b1e9"],
    ["Tết nhà mình", ["n_aodai", "k_aodai", "b_bow"], ["tea_table", "couple_mugs"], "#f4a18c"]
  ];
  let area = 0, active = false, frameId, lastPaint, holiday;
  let rally;
  function nextBall() {
    const left = rally.hits % 2 === 0;
    byId("houseLine").textContent = `${rally.hits}/10 · ${left ? "Khánh bên trái" : "Ngọc bên phải"} đỡ khi bóng tới vạch vàng!`;
    rally.elapsed = calm.matches || !rally.hits ? 1 : 0;
  }
  function returnBall(side) {
    if (area !== 2 || !active) return;
    if (rally.hits % 2 !== side || rally.elapsed < 0.7) {
      byId("houseLine").textContent = "Chờ bóng tới vạch vàng bên " + (rally.hits % 2 ? "phải" : "trái") + " nhé!";
      return;
    }
    rally.hits++;
    AudioManager.playCombo(rally.hits);
    if (rally.hits === 10) {
      active = false;
      Journey.remember(rooms[2][3]);
      refresh("🏆 10/10 · " + rooms[2][3]);
      return;
    }
    nextBall();
    draw(calm.matches ? 0 : Math.floor(performance.now()*0.06));
  }
  const ink = "#503440", light = "#fff4d3", wood = "#bc7056", green = "#398569";
  const px = (x,y,w,h,color) => P.px(ctx,x,y,w,h,color);
  function panel(x,y,w,h,color) {
    px(x,y,w,h,ink);
    px(x+2,y+2,w-4,h-4,color);
    px(x+2,y+2,w-4,2,"#ffffff50");
  }
  function mood(s) {
    const now = Date.now();
    if (now - s.lastBongPet < 60000) return "vui";
    if (RoomScene.isBedtime()) return "buồn ngủ";
    if (now - (s.lastBongMeal || 0) > 6*3600000) return "đói";
    if (now - (s.lastBongPet || 0) > 12*3600000) return "buồn";
    return "muốn được vuốt ve";
  }
  function draw(t) {
    const s = GameState.get(), home = s.home, look = s.wornOutfits;
    const on = home.switches[area], sky = area === 3;
    const accent = sets[home.theme]?.[3] || "#f7b7ae";
    const wave = Math.round(3*Math.sin(t/12));
    px(0,0,240,157,sky ? "#3a396a" : area === 1 ? "#a0d9ea" : "#ffe2bd");
    if (area === 1 || sky) {
      if (sky) {
        P.drawMoon(ctx,177,29,14,0.45);
        for (let i=0; i<24; i++) px(i*43%240,i*37%73,2,2,light);
        if (active) for (let i=0; i<9; i++) px(t*2%310-i*3, 15+(t%155)/3-i, 2, 2, i<3 ? light : "#aca8df");
      } else P.drawSoftCloud(ctx, 64+wave, 34, "small", { edgeTop: light, top: light, body: "white", under: "#d7eff1", edgeUnder: light }, {x0:0,y0:0,x1:240,y1:80});
      for (let x=0; x<240; x+=20) {
        const y=49+x*3%33;
        px(x,y,18,110-y,sky ? "#242148" : "#7098b0");
        for (let u=y+5;u<100;u+=10) px(x+5,u,5,4,sky ? "#ffcb61" : "#d0f6ed");
        px(x,80,3,31,ink);
      }
      px(0,77,240,5,ink);
    } else {
      for (let x=0; x<240; x+=12) px(x,0,3,110,"#ffceac");
      panel(77,12,86,64,"#98cddb");
      px(116,14,5,58,light);
      px(78,42,82,4,light);
      const curtain = area === 2 && on ? 42 : 11;
      for (const x of [77,163-curtain]) px(x,12,curtain,64,accent);
      px(0,103,240,7,wood);
    }
    for (let y=110; y<157; y+=10) {
      px(0,y,240,10,"#a45d54");
      px(0,y,240,8,"#e7a579");
      for (let x=y%30; x<240; x+=55) px(x,y,2,8,wood);
    }
    panel(38,117,164,30,accent);
    px(45,124,150,16,"#fff1cb60");
    if (area === 0) {
      for (const x of [6,174]) {
        panel(x,22,60,49,wood);
        if (on) {
          px(x+4,27,52,39,ink);
          for(let j=0;j<4;j++) panel(x+6+12*j,46-j%2*8,11,19+j%2*8,[light,accent][j%2]);
        } else for (const d of [4,31]) panel(x+d,26,25,41,light);
      }
    }
    if (area === 1) {
      px(28,60,4,46,ink);
      for(let i=0;i<4;i++) {
        const angle = Math.PI*i/2 + (on ? t/5 : 0);
        for(let j=4;j<19;j++) px(26+j*Math.cos(angle),55+j*Math.sin(angle),6,6,"#216f80");
      }
      panel(25,54,9,9,light);
    }
    if (area === 4) {
      panel(3,63,71,47,wood);
      panel(6,72,66,31,on ? "#a6d9dc" : accent);
      for(let i=0;i<4;i++) panel(10+i*15,77,12,10,light);
    }
    if ((sky && on) || holiday) {
      for(let i=0;i<10;i++) {
        const y=7+Math.round(6*Math.sin(i*Math.PI/9));
        px(8+i*24,0,1,y,ink);
        panel(4+i*24,y,10,12,i%2 ? "#ffd260" : "#ff756d");
      }
    }
    const awards = s.journey.trophies;
    ctx.font = "14px sans-serif";
    awards.forEach((prize,i) => ctx.fillText(prize.split(" ")[0], 9+18*i, 19));
    P.drawKhanh(ctx,82,119,active ? "happy" : "idle",t,look.khanh);
    P.drawNgoc(ctx,157,119,-1,active ? "happy" : "idle",t,look.ngoc);
    if (sky) {
      if (active) P.drawCatchItem(ctx,{ x:120,y:55+wave,kind:"star" },t);
    } else {
      panel(81,106,78,10,wood);
      for (const x of [86,147]) px(x,116,6,13,ink);
      if (area === 0) {
        panel(101,89,38,18,green);
        px(97,90,46,4,ink);
        if(active) {
          for (let i=0;i<3;i++) px(107+10*i+wave,78+(i*7+t)%11,3,6,light);
          px(120+wave,81,3,13,wood);
          panel(84,99,13,7,light);
        }
      } else if (area === 1) {
        panel(107,92,26,14,wood);
        px(118,70,4,23,green);
        for(let i=0;i<5;i++) px(110+(i%2)*10,73+i*4,12,5,green);
        if(active) {
          panel(114,64,12,12,"#ff7887");
          for(let i=0;i<5;i++) px(94+i*4,66+(t+i*5)%26,2,4,"#3e87bb");
        }
      } else {
        panel(94,68,52,37,"#283352");
        px(115,105,10,3,ink);
        if (active && area===2) {
          px(98,80+wave,3,13,light);
          px(139,80-wave,3,13,light);
          const left = rally.hits % 2 === 0;
          px(left ? 111 : 128,74,1,25,"#ffe171");
          const x = left ? 135 - 33*rally.elapsed : 102 + 33*rally.elapsed;
          px(x,85 - 10*Math.sin(Math.PI*rally.elapsed),4,4,"#ffe171");
        } else if (active) {
          P.drawBong(ctx,115+wave,94,1,"walk",t);
          px(131,84+wave,6,4,"#fdab60");
        } else px(116,84,8,3,light);
      }
    }
    const feeling=mood(s);
    if (feeling==="buồn ngủ") P.drawBongCurled(ctx,196,140,t,look.bong);
    else P.drawBong(ctx,195,140,-1,feeling==="vui" ? "happy" : feeling==="buồn" ? "blinkHalf" : "lookUp",t,look.bong);
    if (feeling==="đói") panel(173,139,14,6,light);
    if (feeling==="vui") P.drawCatchItem(ctx,{x:202,y:115+wave,kind:"heart"},t);
  }
  function loop(now) {
    if (modal.classList.contains("hidden")) return;
    if (!document.hidden && now-lastPaint >= 50) {
      if (active && area === 2) {
        // The ball waits at each paddle, so a sleeping tab or a slow partner never costs a point.
        rally.elapsed = Math.min(1, rally.elapsed + Math.min(100, now-lastPaint)/(1300-55*rally.hits));
      }
      draw(Math.floor(now*0.06));
      lastPaint=now;
    }
    if (!calm.matches) frameId=requestAnimationFrame(loop);
  }
  function button(parent,text,fn,selected=false) {
    const el=document.createElement("button");
    el.className="pixel-btn btn-sm "+(selected ? "btn-pink" : "btn-cream");
    el.textContent=text;
    el.onclick=fn;
    parent.append(el);
  }
  function refresh(message) {
    const s=GameState.get(), home=s.home;
    const [title,action,prop,line]=rooms[area];
    const tabs=byId("houseTabs"), controls=byId("houseActions");
    byId("houseTitle").textContent="🏡 "+title;
    // (a holiday shows its greeting: the gift label looked like a present waiting here, but it is given on opening the app)
    byId("houseLine").textContent=message || `Bông đang ${mood(s)}. ${GAME_DATA.specialDays[holiday]?.banner || "Cả nhà làm gì hôm nay nhỉ?"}`;
    tabs.replaceChildren();
    rooms.forEach(([name],i)=>button(tabs,name,()=>{area=i; active=false; refresh();},i===area));
    const paddles = byId("rallyControls");
    paddles.classList.toggle("hidden", area!==2 || !active);
    if (area===2 && active && !paddles.childElementCount) {
      button(paddles,"🏓 Khánh · Trái",()=>returnBall(0));
      button(paddles,"Ngọc · Phải 🏓",()=>returnBall(1));
    }
    controls.replaceChildren();
    button(controls,active ? "Nghỉ một chút" : action,()=>{
      active=!active;
      if (active && area === 2) {
        rally = { hits: 0, elapsed: 1 };
        refresh();
        nextBall();
      } else {
        if (active) Journey.remember(line);
        refresh(active ? line : "");
      }
    },active);
    button(controls,home.switches[area] ? ["Đóng tủ","Tắt quạt","Mở rèm","Tắt đèn","Đổi ga"][area] : prop,()=>{
      home.switches[area]=!home.switches[area];
      refresh();
    },home.switches[area]);
    button(controls,"Vuốt Bông",()=>{
      byId("btnPetSun").click();
      refresh("Bông rừ rừ, dụi đầu vào tay em.");
    });
    if (mood(s)==="đói") button(controls,"Mời ăn",()=>{
      modal.classList.add("hidden");
      byId("btnFeed").click();
    });
    const list=byId("collections");
    list.replaceChildren();
    for(const [i,[name,clothes,decor]] of sets.entries()) {
      const missing=[...clothes,...decor].filter(k=>![...s.ownedOutfits,...s.ownedDecor].includes(k));
      const row=document.createElement("p");
      list.append(row);
      row.textContent=name+" · "+(5-missing.length)+"/5 ";
      if(missing.length) row.textContent+="Còn thiếu "+missing.map(k=>[...GAME_DATA.outfits,...GAME_DATA.decorItems].find(x=>x.id===k).name).join(", ");
      else button(row,"Mặc cả bộ",()=>{
        home.theme=i;
        [s.wornOutfits.ngoc,s.wornOutfits.khanh,s.wornOutfits.bong]=clothes;
        for(const id of decor) if(!s.placedDecor.includes(id)) s.placedDecor.push(id);
        GameState.checkAchievements();
        GameState.renderHUD();
        Journey.remember("Cả nhà diện bộ "+name);
        refresh(name+" · Đã thay đồ và đặt nội thất ở phòng chính.");
      });
    }
    const history=byId("houseHistory");
    history.replaceChildren();
    for(const entry of s.journey.entries) {
      const item=document.createElement("li");
      item.textContent=entry.day+" · "+entry.text;
      history.append(item);
    }
    if (!history.children.length) history.textContent="Chọn một hoạt động để ghi lại kỷ niệm đầu tiên.";
    GameState.save();
    draw(calm.matches ? 0 : Math.floor(performance.now()*0.06));
  }
  byId("visitHouse").onclick=()=>{
    const s=GameState.get();
    Journey.calendar(s);
    s.home ||= { switches: [] };
    holiday=SpecialDays.getActive();
    active=false;
    window.openAppModal("modalHouse");
    refresh();
    cancelAnimationFrame(frameId);
    lastPaint=0;
    if (!calm.matches) frameId=requestAnimationFrame(loop);
  };
})();
