/*
 * Hũ Kẹo Của Sún - Vietnamese Lunar Calendar Module (Âm Lịch)
 * Based on astronomical algorithms by Ho Ngoc Duc (Jean Meeus, 1998)
 * Optimized for UTC+7 (Vietnam Timezone)
 */
window.Amlich = (() => {
  const PI = Math.PI;

  function INT(d) {
    return Math.floor(d);
  }

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) {
      a = jd + 32044;
      b = INT((4 * a + 3) / 146097);
      c = a - INT((b * 146097) / 4);
    } else {
      b = 0;
      c = jd + 32082;
    }
    const d = INT((4 * c + 3) / 1461);
    const e = c - INT((1461 * d) / 4);
    const m = INT((5 * e + 2) / 153);
    const day = e - INT((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * INT(m / 10);
    const year = b * 100 + d - 4800 + INT(m / 10);
    return [day, month, year];
  }

  function newMoon(k) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const dr = PI / 180;
    const Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(2 * dr * Mpr);
    C1 = C1 - 0.0004 * Math.sin(3 * dr * Mpr);
    C1 = C1 + 0.0104 * Math.sin(2 * dr * F) - 0.0051 * Math.sin((M + Mpr) * dr);
    C1 = C1 - 0.0074 * Math.sin((M - Mpr) * dr) + 0.0004 * Math.sin((2 * F + M) * dr);
    C1 = C1 - 0.0004 * Math.sin((2 * F - M) * dr) - 0.0006 * Math.sin((2 * F + Mpr) * dr);
    C1 = C1 + 0.0010 * Math.sin((2 * F - Mpr) * dr) + 0.0005 * Math.sin((2 * Mpr + M) * dr);
    let deltat;
    if (T < -11) {
      deltat = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3;
    } else {
      deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
    }
    return Jd1 + C1 - deltat;
  }

  function getSunLongitude(jdn, timeZone) {
    const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
    const T2 = T * T;
    const dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL = DL + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = L0 + DL;
    L = L * dr;
    L = L - PI * 2 * INT(L / (PI * 2));
    return INT(L / PI * 6);
  }

  function getNewMoonDay(k, timeZone) {
    return INT(newMoon(k) + 0.5 + timeZone / 24);
  }

  // The moon tonight (room window, Flappy's night sky): days since the last new moon at this instant, from the same
  // new-moon formula as the calendar (good to a few hours). phase 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last
  // quarter; lit = illuminated fraction of the disc (0–1).
  const SYNODIC = 29.530588853;
  function moonAge(date = new Date()) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    let k = INT((jd - 2415021.076998695) / SYNODIC);
    while (newMoon(k) > jd) k--;
    while (newMoon(k + 1) <= jd) k++;
    const age = jd - newMoon(k);
    const phase = Math.min(0.9999, age / (newMoon(k + 1) - newMoon(k))); // lunations run 29.3–29.8 days
    return { age, phase, lit: (1 - Math.cos(2 * PI * phase)) / 2 };
  }

  function getLunarMonth11(yy, timeZone) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k, timeZone);
    const sunLong = getSunLongitude(nm, timeZone);
    if (sunLong >= 9) {
      nm = getNewMoonDay(k - 1, timeZone);
    }
    return nm;
  }

  function getLeapMonthOffset(a11, timeZone) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0;
    let i = 1;
    let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  function convertSolar2Lunar(dd, mm, yy, timeZone = 7) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, timeZone);
    if (monthStart > dayNumber) {
      monthStart = getNewMoonDay(k, timeZone);
    }
    let a11 = getLunarMonth11(yy, timeZone);
    let b11 = a11;
    let lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, timeZone);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, timeZone);
    }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = 0;
    let lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
      if (diff >= leapMonthDiff) {
        lunarMonth = diff + 10;
        if (diff === leapMonthDiff) {
          lunarLeap = 1;
        }
      }
    }
    if (lunarMonth > 12) {
      lunarMonth = lunarMonth - 12;
    }
    if (lunarMonth >= 11 && diff < 4) {
      lunarYear -= 1;
    }
    return [lunarDay, lunarMonth, lunarYear, lunarLeap];
  }

  // Returns full Tết event info for any date (defaults to current system date)
  function getTetInfo(date = new Date()) {
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const [lunarDay, lunarMonth, lunarYear, lunarLeap] = convertSolar2Lunar(day, month, year, 7);

    // Tết mode is active from 23 Tháng Chạp (23/12 Âm Lịch) through end of Mùng 3 Tết (3/1 Âm Lịch)
    const isTet = !lunarLeap && (
      (lunarMonth === 12 && lunarDay >= 23) ||
      (lunarMonth === 1 && lunarDay <= 3)
    );

    let phase = "";
    let phaseName = "";
    if (isTet) {
      if (lunarMonth === 12) {
        if (lunarDay === 23) {
          phase = "ong_tao";
          phaseName = "Tết Ông Công Ông Táo 🐟";
        } else if (lunarDay >= 29) {
          phase = "giao_thua";
          phaseName = "Đêm Giao Thừa & Tất Niên 🎆";
        } else {
          phase = "tat_nien";
          phaseName = "Sắp Tết Rồi Nè! 🧧";
        }
      } else if (lunarMonth === 1) {
        if (lunarDay === 1) {
          phase = "mung_1";
          phaseName = "Mùng 1 Tết Bình An 🌸";
        } else if (lunarDay === 2) {
          phase = "mung_2";
          phaseName = "Mùng 2 Tết Vui Vẻ 🌼";
        } else if (lunarDay === 3) {
          phase = "mung_3";
          phaseName = "Mùng 3 Tết Sum Vầy 🧧";
        }
      }
    }

    return {
      isTet,
      phase,
      phaseName,
      lunarDay,
      lunarMonth,
      lunarYear,
      lunarDateText: `${lunarDay}/${lunarMonth} Âm Lịch`
    };
  }

  return {
    convertSolar2Lunar,
    getTetInfo,
    moonAge,
    jdFromDate,
    jdToDate
  };
})();

// Calendar helpers shared by app.js and room.js (they used to keep two copies of the special-day rules).
window.SpecialDays = (() => {
  // Which special day a date falls on, or null. Single-day events are checked before the multi-day Noel / Tết windows,
  // so 11/02 and 14/02 still get their own day in the years Tết covers them.
  function getActive(date = new Date()) {
    if (window.previewSpecialDay) return window.previewSpecialDay;
    const m = date.getMonth() + 1;
    const d = date.getDate();
    if (m === 4 && d === 15) return "ngoc";
    if (m === 6 && d === 1) return "khanh";
    if (m === 2 && d === 11) return "anniversary";
    if (m === 2 && d === 14) return "valentine";
    if (m === 3 && d === 8) return "women83";
    if (m === 10 && d === 20) return "women2010";
    const [lunarDay, lunarMonth, , lunarLeap] = window.Amlich.convertSolar2Lunar(d, m, date.getFullYear(), 7);
    if (!lunarLeap && lunarMonth === 8 && lunarDay === 15) return "trungthu";
    if (m === 12 && d >= 20 && d <= 26) return "noel";
    if (window.Amlich.getTetInfo(date).isTet) return "tet";
    return null;
  }

  // Whole local days from today until a "YYYY-MM-DD" date (0 = today); null when unset, invalid or already past.
  function daysUntil(dateStr, now = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || "");
    if (!m) return null;
    const target = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((target - today) / 86400000);
    return days >= 0 ? days : null;
  }

  // Local "YYYY-MM-DD" (toISOString would give the UTC day, which is still yesterday before 7:00 in Vietnam).
  function localDateKey(date = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  // Day N together: day 1 = GAME_DATA.anniversary (the HUD's "Ngày thứ N bên nhau"); 0 when the date is missing.
  function daysTogether(now = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((window.GAME_DATA && window.GAME_DATA.anniversary) || "");
    if (!m) return 0;
    const start = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(1, Math.round((today - start) / 86400000) + 1);
  }

  // A round number worth a small celebration in the room (it pays nothing anywhere): every 100th day together
  // ({ kind: "days", n: 300 }), or the anniversary's day of the month ({ kind: "month", n: 10 } = "tròn 10 tháng"),
  // except the anniversary itself (11/02 is its own special day). `key` names it for the once-only greeting.
  function milestone(now = new Date()) {
    if (window.previewMilestone) return window.previewMilestone;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((window.GAME_DATA && window.GAME_DATA.anniversary) || "");
    if (!m) return null;
    const days = daysTogether(now);
    if (days >= 100 && days % 100 === 0) return { kind: "days", n: days, key: `d${days}` };
    const months = (now.getFullYear() - Number(m[1])) * 12 + (now.getMonth() + 1 - Number(m[2]));
    if (now.getDate() === Number(m[3]) && months > 0 && months % 12 !== 0) return { kind: "month", n: months, key: `m${months}` };
    return null;
  }

  // The week of the one-year book (js/yearbook.js): one year after GAME_DATA.anniversary and the six days that follow.
  // "before", "open" or "after"; it never comes round again.
  function firstYear(now = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((window.GAME_DATA && window.GAME_DATA.anniversary) || "");
    if (!m) return "before";
    const start = Date.UTC(Number(m[1]) + 1, Number(m[2]) - 1, Number(m[3]));
    const day = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 86400000);
    return day < 0 ? "before" : day < 7 ? "open" : "after";
  }

  return { getActive, daysUntil, localDateKey, daysTogether, milestone, firstYear };
})();
