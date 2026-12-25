var Astro = (function () {
  'use strict';
  var PI = Math.PI, D2R = PI / 180, R2D = 180 / PI;

  // ---- 儒略日 ----
  function toJD(y, m, d, h, mi, s) { // 公历(格里高利)，UT
    h = h || 0; mi = mi || 0; s = s || 0;
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 + (h + mi / 60 + s / 3600) / 24;
  }
  function fromJD(jd) {
    var Z = Math.floor(jd + 0.5);
    var secs = Math.round((jd + 0.5 - Z) * 86400);
    if (secs >= 86400) { Z += 1; secs -= 86400; }
    var A = Z;
    if (Z >= 2299161) { var al = Math.floor((Z - 1867216.25) / 36524.25); A = Z + 1 + al - Math.floor(al / 4); }
    var B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C), E = Math.floor((B - D) / 30.6001);
    var d = B - D - Math.floor(30.6001 * E);
    var m = E < 14 ? E - 1 : E - 13, y = m > 2 ? C - 4716 : C - 4715;
    return { y: y, m: m, d: d, h: Math.floor(secs / 3600), mi: Math.floor((secs % 3600) / 60), s: secs % 60 };
  }
  function jdn(y, m, d) { return Math.floor(toJD(y, m, d, 12)); } // 整数日序（正午）
  function dowJDN(n) { return (n + 1) % 7; } // 0=周日

  // ---- ΔT (秒)，Espenak & Meeus 多项式 ----
  function deltaT(year) {
    var y = year, t;
    if (y < 1860) { t = y - 1800; return 13.72 - 0.332447 * t + 0.0068612 * t * t + 0.0041116 * t * t * t - 0.00037436 * t * t * t * t + 0.0000121272 * Math.pow(t, 5) - 0.0000001699 * Math.pow(t, 6) + 0.000000000875 * Math.pow(t, 7); }
    if (y < 1900) { t = y - 1860; return 7.62 + 0.5737 * t - 0.251754 * t * t + 0.01680668 * t * t * t - 0.0004473624 * Math.pow(t, 4) + Math.pow(t, 5) / 233174; }
    if (y < 1920) { t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t * t * t - 0.000197 * Math.pow(t, 4); }
    if (y < 1941) { t = y - 1920; return 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * t * t * t; }
    if (y < 1961) { t = y - 1950; return 29.07 + 0.407 * t - t * t / 233 + t * t * t / 2547; }
    if (y < 1986) { t = y - 1975; return 45.45 + 1.067 * t - t * t / 260 - t * t * t / 718; }
    if (y < 2005) { t = y - 2000; return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t + 0.000651814 * Math.pow(t, 4) + 0.00002373599 * Math.pow(t, 5); }
    if (y < 2015) { t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t * t; }
    if (y < 2050) { t = y - 2015; return 67.6 + 0.35 * t + 0.0035 * t * t; } // 近年实测约69s，平滑外推
    if (y < 2150) { return -20 + 32 * Math.pow((y - 1820) / 100, 2) - 0.5628 * (2150 - y); }
    t = (y - 1820) / 100; return -20 + 32 * t * t;
  }
  function jdUTtoTT(jd) { var y = 2000 + (jd - 2451545) / 365.25; return jd + deltaT(y) / 86400; }
  function jdTTtoUT(jd) { var y = 2000 + (jd - 2451545) / 365.25; return jd - deltaT(y) / 86400; }

  // ---- VSOP87D 地球（Meeus 附录III截断版） ----
  var L0 = [[175347046, 0, 0], [3341656, 4.6692568, 6283.07585], [34894, 4.6261, 12566.1517], [3497, 2.7441, 5753.3849], [3418, 2.8289, 3.5231], [3136, 3.6277, 77713.7715], [2676, 4.4181, 7860.4194], [2343, 6.1352, 3930.2097], [1324, 0.7425, 11506.7698], [1273, 2.0371, 529.691], [1199, 1.1096, 1577.3435], [990, 5.233, 5884.927], [902, 2.045, 26.298], [857, 3.508, 398.149], [780, 1.179, 5223.694], [753, 2.533, 5507.553], [505, 4.583, 18849.228], [492, 4.205, 775.523], [357, 2.92, 0.067], [317, 5.849, 11790.629], [284, 1.899, 796.298], [271, 0.315, 10977.079], [243, 0.345, 5486.778], [206, 4.806, 2544.314], [205, 1.869, 5573.143], [202, 2.458, 6069.777], [156, 0.833, 213.299], [132, 3.411, 2942.463], [126, 1.083, 20.775], [115, 0.645, 0.98], [103, 0.636, 4694.003], [102, 0.976, 15720.839], [102, 4.267, 7.114], [99, 6.21, 2146.17], [98, 0.68, 155.42], [86, 5.98, 161000.69], [85, 1.3, 6275.96], [85, 3.67, 71430.7], [80, 1.81, 17260.15], [79, 3.04, 12036.46], [75, 1.76, 5088.63], [74, 3.5, 3154.69], [74, 4.68, 801.82], [70, 0.83, 9437.76], [62, 3.98, 8827.39], [61, 1.82, 7084.9], [57, 2.78, 6286.6], [56, 4.39, 14143.5], [56, 3.47, 6279.55], [52, 0.19, 12139.55], [52, 1.33, 1748.02], [51, 0.28, 5856.48], [49, 0.49, 1194.45], [41, 5.37, 8429.24], [41, 2.4, 19651.05], [39, 6.17, 10447.39], [37, 6.04, 10213.29], [37, 2.57, 1059.38], [36, 1.71, 2352.87], [36, 1.78, 6812.77], [33, 0.59, 17789.85], [30, 0.44, 83996.85], [30, 2.74, 1349.87], [25, 3.16, 4690.48]];
  var L1 = [[628331966747, 0, 0], [206059, 2.678235, 6283.07585], [4303, 2.6351, 12566.1517], [425, 1.59, 3.523], [119, 5.796, 26.298], [109, 2.966, 1577.344], [93, 2.59, 18849.23], [72, 1.14, 529.69], [68, 1.87, 398.15], [67, 4.41, 5507.55], [59, 2.89, 5223.69], [56, 2.17, 155.42], [45, 0.4, 796.3], [36, 0.47, 775.52], [29, 2.65, 7.11], [21, 5.34, 0.98], [19, 1.85, 5486.78], [19, 4.97, 213.3], [17, 2.99, 6275.96], [16, 0.03, 2544.31], [16, 1.43, 2146.17], [15, 1.21, 10977.08], [12, 2.83, 1748.02], [12, 3.26, 5088.63], [12, 5.27, 1194.45], [12, 2.08, 4694], [11, 0.77, 553.57], [10, 1.3, 6286.6], [10, 4.24, 1349.87], [9, 2.7, 242.73], [9, 5.64, 951.72], [8, 5.3, 2352.87], [6, 2.65, 9437.76], [6, 4.67, 4690.48]];
  var L2 = [[52919, 0, 0], [8720, 1.0721, 6283.0758], [309, 0.867, 12566.152], [27, 0.05, 3.52], [16, 5.19, 26.3], [16, 3.68, 155.42], [10, 0.76, 18849.23], [9, 2.06, 77713.77], [7, 0.83, 775.52], [5, 4.66, 1577.34], [4, 1.03, 7.11], [4, 3.44, 5573.14], [3, 5.14, 796.3], [3, 6.05, 5507.55], [3, 1.19, 242.73], [3, 6.12, 529.69], [3, 0.31, 398.15], [3, 2.28, 553.57], [2, 4.38, 5223.69], [2, 3.75, 0.98]];
  var L3 = [[289, 5.844, 6283.076], [35, 0, 0], [17, 5.49, 12566.15], [3, 5.2, 155.42], [1, 4.72, 3.52], [1, 5.3, 18849.23], [1, 5.97, 242.73]];
  var L4 = [[114, 3.142, 0], [8, 4.13, 6283.08], [1, 3.84, 12566.15]];
  var L5 = [[1, 3.14, 0]];
  var R0 = [[100013989, 0, 0], [1670700, 3.0984635, 6283.07585], [13956, 3.05525, 12566.1517], [3084, 5.1985, 77713.7715], [1628, 1.1739, 5753.3849], [1576, 2.8469, 7860.4194], [925, 5.453, 11506.77], [542, 4.564, 3930.21], [472, 3.661, 5884.927], [346, 0.964, 5507.553], [329, 5.9, 5223.694], [307, 0.299, 5573.143], [243, 4.273, 11790.629], [212, 5.847, 1577.344], [186, 5.022, 10977.079], [175, 3.012, 18849.228], [110, 5.055, 5486.778], [98, 0.89, 6069.78], [86, 5.69, 15720.84], [86, 1.27, 161000.69], [65, 0.27, 17260.15], [63, 0.92, 529.69], [57, 2.01, 83996.85], [56, 5.24, 71430.7], [49, 3.25, 2544.31], [47, 2.58, 775.52], [45, 5.54, 9437.76], [43, 6.01, 6275.96], [39, 5.36, 4694], [38, 2.39, 8827.39], [37, 0.83, 19651.05], [37, 4.9, 12139.55], [36, 1.67, 12036.46], [35, 1.84, 2942.46], [33, 0.24, 7084.9], [32, 0.18, 5088.63], [32, 1.78, 398.15], [28, 1.21, 6286.6], [28, 1.9, 6279.55], [26, 4.59, 10447.39]];
  var R1 = [[103019, 1.10749, 6283.07585], [1721, 1.0644, 12566.1517], [702, 3.142, 0], [32, 1.02, 18849.23], [31, 2.84, 5507.55], [25, 1.32, 5223.69], [18, 1.42, 1577.34], [10, 5.91, 10977.08], [9, 1.42, 6275.96], [9, 0.27, 5486.78]];
  var R2 = [[4359, 5.7846, 6283.0758], [124, 5.579, 12566.152], [12, 3.14, 0], [9, 3.63, 77713.77], [6, 1.87, 5573.14], [3, 5.47, 18849.23]];
  var R3 = [[145, 4.273, 6283.076], [7, 3.92, 12566.15]];
  var R4 = [[4, 2.56, 6283.08]];
  function ser(T, tau) { var s = 0; for (var i = 0; i < T.length; i++) s += T[i][0] * Math.cos(T[i][1] + T[i][2] * tau); return s; }

  function nutation(jde) { // 低精度章动，单位：度
    var T = (jde - 2451545) / 36525;
    var Om = (125.04452 - 1934.136261 * T + 0.0020708 * T * T + T * T * T / 450000) * D2R;
    var L = (280.4665 + 36000.7698 * T) * D2R, Lp = (218.3165 + 481267.8813 * T) * D2R;
    var dpsi = (-17.20 * Math.sin(Om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * Om)) / 3600;
    var deps = (9.20 * Math.cos(Om) + 0.57 * Math.cos(2 * L) + 0.10 * Math.cos(2 * Lp) - 0.09 * Math.cos(2 * Om)) / 3600;
    var eps0 = 23.4392911111 - (46.8150 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600;
    return { dpsi: dpsi, deps: deps, eps: eps0 + deps };
  }
  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function sunApparentLon(jde) { // 太阳视黄经（度），jde为力学时
    var tau = (jde - 2451545) / 365250;
    var L = (ser(L0, tau) + ser(L1, tau) * tau + ser(L2, tau) * tau * tau + ser(L3, tau) * Math.pow(tau, 3) + ser(L4, tau) * Math.pow(tau, 4) + ser(L5, tau) * Math.pow(tau, 5)) / 1e8;
    var R = (ser(R0, tau) + ser(R1, tau) * tau + ser(R2, tau) * tau * tau + ser(R3, tau) * Math.pow(tau, 3) + ser(R4, tau) * Math.pow(tau, 4)) / 1e8;
    var th = norm360(L * R2D + 180);
    th += -0.09033 / 3600; // FK5
    var n = nutation(jde);
    th += n.dpsi - 20.4898 / 3600 / R;
    return { lon: norm360(th), R: R, nut: n };
  }
  // 求太阳视黄经 = target 的时刻（返回UT儒略日），jdGuess为UT近似
  function solveSunLon(target, jdGuess) {
    var jde = jdUTtoTT(jdGuess);
    for (var i = 0; i < 12; i++) {
      var d = target - sunApparentLon(jde).lon;
      d = ((d + 540) % 360) - 180;
      jde += d * 365.2422 / 360;
      if (Math.abs(d) < 1e-7) break;
    }
    return jdTTtoUT(jde);
  }
  // 公历某年的24节气：i=0 小寒(285°) ... i=23 冬至(270°)；偶数=节，奇数=中气
  var TERM_NAMES = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'];
  var _termCache = {};
  function yearTerms(y) {
    if (_termCache[y]) return _termCache[y];
    var jan1 = toJD(y, 1, 1, 0), out = [];
    for (var i = 0; i < 24; i++) {
      var target = norm360(285 + 15 * i);
      var guess = jan1 + 5.6 + i * 15.2184;
      out.push(solveSunLon(target, guess));
    }
    _termCache[y] = out;
    return out;
  }
  function termJD(y, i) { return yearTerms(y)[i]; }

  // 均时差（分钟）：真太阳时 - 平太阳时
  function equationOfTime(jdUT) {
    var jde = jdUTtoTT(jdUT), tau = (jde - 2451545) / 365250;
    var L0m = norm360(280.4664567 + 360007.6982779 * tau + 0.03032028 * tau * tau + Math.pow(tau, 3) / 49931 - Math.pow(tau, 4) / 15300 - Math.pow(tau, 5) / 2000000);
    var s = sunApparentLon(jde), lam = s.lon * D2R, eps = s.nut.eps * D2R;
    var alpha = norm360(Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * R2D);
    var E = L0m - 0.0057183 - alpha + s.nut.dpsi * Math.cos(eps);
    E = ((E + 540) % 360) - 180;
    return E * 4;
  }

  // ---- 新月（Meeus 第49章），返回UT儒略日 ----
  function newMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    var JDE = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;
    var E = 1 - 0.002516 * T - 0.0000074 * T2;
    var M = (2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3) * D2R;
    var Mp = (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4) * D2R;
    var F = (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4) * D2R;
    var Om = (124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3) * D2R;
    var s = Math.sin;
    var c = -0.4072 * s(Mp) + 0.17241 * E * s(M) + 0.01608 * s(2 * Mp) + 0.01039 * s(2 * F) + 0.00739 * E * s(Mp - M) - 0.00514 * E * s(Mp + M) + 0.00208 * E * E * s(2 * M) - 0.00111 * s(Mp - 2 * F) - 0.00057 * s(Mp + 2 * F) + 0.00056 * E * s(2 * Mp + M) - 0.00042 * s(3 * Mp) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * Mp - M) - 0.00017 * s(Om) - 0.00007 * s(Mp + 2 * M) + 0.00004 * s(2 * Mp - 2 * F) + 0.00004 * s(3 * M) + 0.00003 * s(Mp + M - 2 * F) + 0.00003 * s(2 * Mp + 2 * F) - 0.00003 * s(Mp + M + 2 * F) + 0.00003 * s(Mp - M + 2 * F) - 0.00002 * s(Mp - M - 2 * F) - 0.00002 * s(3 * Mp + M) + 0.00002 * s(4 * Mp);
    var A = [[299.77, 0.107408, -0.009173, 325], [251.88, 0.016321, 0, 165], [251.83, 26.651886, 0, 164], [349.42, 36.412478, 0, 126], [84.66, 18.206239, 0, 110], [141.74, 53.303771, 0, 62], [207.14, 2.453732, 0, 60], [154.84, 7.30686, 0, 56], [34.52, 27.261239, 0, 47], [207.19, 0.121824, 0, 42], [291.34, 1.844379, 0, 40], [161.72, 24.198154, 0, 37], [239.56, 25.513099, 0, 35], [331.55, 3.592518, 0, 23]];
    var add = 0;
    for (var i = 0; i < A.length; i++) add += A[i][3] * 1e-6 * Math.sin((A[i][0] + A[i][1] * k + A[i][2] * T2) * D2R);
    return jdTTtoUT(JDE + c + add);
  }

  // ---- 农历 ----
  // 历法日：以北京时间(1929年前用东经116°25'平太阳时)判日
  function cnDayOf(jdUT) {
    var off = jdUT < 2425611.5 ? (116.4167 / 15) / 24 : 8 / 24; // 2425611.5 = 1929-01-01
    return Math.floor(jdUT + off + 0.5);
  }
  var _suiCache = {};
  // 岁：含Y-1年冬至的十一月 至 含Y年冬至的十一月之前
  function sui(Y) {
    if (_suiCache[Y]) return _suiCache[Y];
    var dz1 = cnDayOf(termJD(Y - 1, 23)), dz2 = cnDayOf(termJD(Y, 23));
    var k = Math.floor((Y - 1 - 2000) * 12.3685 + (11.2 / 12) * 12.3685) - 2;
    var nm = [];
    for (var i = 0; i < 20; i++) nm.push(cnDayOf(newMoon(k + i)));
    var s0 = -1;
    for (i = 0; i < nm.length - 1; i++) if (nm[i] <= dz1 && nm[i + 1] > dz1) { s0 = i; break; }
    var e0 = -1;
    for (i = s0; i < nm.length - 1; i++) if (nm[i] <= dz2 && nm[i + 1] > dz2) { e0 = i; break; }
    var n = e0 - s0; // 12 或 13
    // 中气日
    var zq = [];
    for (var yy = Y - 1; yy <= Y; yy++) for (var t = 1; t < 24; t += 2) zq.push(cnDayOf(termJD(yy, t)));
    var months = [], leapFound = false, num = 11;
    for (i = 0; i <= n; i++) {
      var st = nm[s0 + i], en = nm[s0 + i + 1], hasZ = false;
      for (var z = 0; z < zq.length; z++) if (zq[z] >= st && zq[z] < en) { hasZ = true; break; }
      var isLeap = false;
      if (i > 0) {
        if (n === 13 && !leapFound && !hasZ) { isLeap = true; leapFound = true; }
        else { num = num % 12 + 1; }
      }
      months.push({ start: st, end: en, num: num, leap: isLeap });
    }
    // 年份标注：正月(含)之后为Y年
    var yr = Y - 1;
    for (i = 0; i < months.length; i++) { if (months[i].num === 1 && !months[i].leap) yr = Y; months[i].year = yr; }
    months.pop(); // 最后一个是下一岁的十一月起点，丢弃
    _suiCache[Y] = months;
    return months;
  }
  function solarToLunar(y, m, d) {
    var day = jdn(y, m, d);
    for (var Y = y; Y <= y + 1; Y++) {
      var ms = sui(Y);
      for (var i = 0; i < ms.length; i++) if (day >= ms[i].start && day < ms[i].end) {
        return { year: ms[i].year, month: ms[i].num, leap: ms[i].leap, day: day - ms[i].start + 1, monthDays: ms[i].end - ms[i].start };
      }
    }
    return null;
  }
  function lunarMonthsOfYear(Y) { // 农历Y年的所有月
    var res = [], all = sui(Y).concat(sui(Y + 1));
    for (var i = 0; i < all.length; i++) if (all[i].year === Y) res.push(all[i]);
    return res;
  }
  function lunarToSolar(Y, M, leap, D) {
    var ms = lunarMonthsOfYear(Y);
    for (var i = 0; i < ms.length; i++) if (ms[i].num === M && !!ms[i].leap === !!leap) {
      var len = ms[i].end - ms[i].start;
      if (D > len) return { error: '该月只有' + len + '天' };
      var r = fromJD(ms[i].start + D - 1);
      return { y: r.y, m: r.m, d: r.d };
    }
    return { error: leap ? ('农历' + Y + '年没有闰' + M + '月') : '日期无效' };
  }
  function leapMonthOf(Y) { var ms = lunarMonthsOfYear(Y); for (var i = 0; i < ms.length; i++) if (ms[i].leap) return ms[i].num; return 0; }

  return {
    toJD: toJD, fromJD: fromJD, jdn: jdn, dowJDN: dowJDN, deltaT: deltaT,
    sunApparentLon: sunApparentLon, solveSunLon: solveSunLon, yearTerms: yearTerms, termJD: termJD, TERM_NAMES: TERM_NAMES,
    equationOfTime: equationOfTime, newMoon: newMoon, cnDayOf: cnDayOf, sui: sui,
    solarToLunar: solarToLunar, lunarToSolar: lunarToSolar, lunarMonthsOfYear: lunarMonthsOfYear, leapMonthOf: leapMonthOf,
    jdUTtoTT: jdUTtoTT, jdTTtoUT: jdTTtoUT
  };
})();

/* ===== 八字核心：排盘、十神、藏干、长生、纳音、刑冲合害、神煞 ===== */
var BaziCore = (function (Astro) {
  'use strict';
  var GAN = '甲乙丙丁戊己庚辛壬癸'.split('');
  var ZHI = '子丑寅卯辰巳午未申酉戌亥'.split('');
  var SX = '鼠牛虎兔龙蛇马羊猴鸡狗猪'.split('');
  var WX = ['木', '火', '土', '金', '水'];
  var GAN_WX = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var ZHI_WX = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  function gz(s, b) { return ((6 * s - 5 * b) % 60 + 60) % 60; }
  function gzStr(i) { return GAN[i % 10] + ZHI[i % 12]; }
  function mod(a, n) { return ((a % n) + n) % n; }
  // 十神：other相对日主dm
  function cnDST(y, m, d, h) {
    var r = CN_DST[y]; if (!r) return 0;
    var v = m * 10000 + d * 100 + h, s = r[0] * 10000 + r[1] * 100 + 2, e = r[2] * 10000 + r[3] * 100 + 2;
    return (v >= s && v < e) ? 60 : 0;
  }
  function tzOffsetMin(tz, utcMs) {
    var dtf = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    var p = {}; dtf.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = x.value; });
    var asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, (+p.hour) % 24, +p.minute, +p.second);
    return Math.round((asUTC - utcMs) / 60000);
  }
  function msToJD(ms) { return ms / 86400000 + 2440587.5; }
  function jdToMs(jd) { return (jd - 2440587.5) * 86400000; }

  /* input: {y,m,d,h,mi, calendar:'solar'|'lunar', leap, timeUnknown, gender:1男/0女,
             place:{lon, tz:'CN'|IANA|'manual', utcOffset(h), name}, dst:'auto'|'on'|'off',
             trueSolar:true/false, zi:'next'|'split' } */
  function resolveTime(inp) {
    var y = inp.y, m = inp.m, d = inp.d, lunarIn = null;
    if (inp.calendar === 'lunar') {
      var r = Astro.lunarToSolar(y, m, !!inp.leap, d);
      if (r.error) return { error: r.error };
      lunarIn = { y: y, m: m, d: d, leap: !!inp.leap };
      y = r.y; m = r.m; d = r.d;
    }
    var h = inp.timeUnknown ? 12 : inp.h, mi = inp.timeUnknown ? 0 : (inp.mi || 0);
    var place = inp.place || { tz: 'CN', lon: null };
    var tz = place.tz || 'CN', offMin, dstMin = 0, note = [];
    if (tz === 'CN') {
      dstMin = cnDST(y, m, d, h);
      if (inp.dst === 'on') dstMin = 60; else if (inp.dst === 'off') dstMin = 0;
      offMin = 480 + dstMin;
      if (dstMin && inp.dst !== 'on') note.push('出生时间落在中国1986–1991年夏令时期间，已自动减去1小时');
    } else if (tz === 'manual') {
      dstMin = inp.dst === 'on' ? 60 : 0;
      offMin = Math.round((place.utcOffset || 0) * 60) + dstMin;
    } else {
      var guess = Date.UTC(y, m - 1, d, h, mi);
      var o1 = tzOffsetMin(tz, guess - tzOffsetMin(tz, guess) * 60000);
      var janO = tzOffsetMin(tz, Date.UTC(y, 0, 15)), julO = tzOffsetMin(tz, Date.UTC(y, 6, 15));
      var std = Math.min(janO, julO);
      offMin = o1; dstMin = o1 - std;
      if (inp.dst === 'off') { offMin = std; dstMin = 0; }
      else if (inp.dst === 'on' && dstMin === 0) { offMin = std + 60; dstMin = 60; }
      if (dstMin && inp.dst !== 'on') note.push('该地当时实行夏令时（+' + dstMin + '分钟），已自动扣除');
    }
    var utcMs = Date.UTC(y, m - 1, d, h, mi) - offMin * 60000;
    var jdUT = msToJD(utcMs);
    var useTST = !!inp.trueSolar && place.lon != null && !inp.timeUnknown;
    var lonCorr = 0, eot = 0, effMs;
    if (useTST) {
      lonCorr = place.lon * 4; // 分钟
      eot = Astro.equationOfTime(jdUT);
      effMs = utcMs + (lonCorr + eot) * 60000;
    } else {
      effMs = utcMs + (offMin - dstMin) * 60000; // 标准时（去夏令时）
    }
    var e = new Date(effMs);
    var eff = { y: e.getUTCFullYear(), m: e.getUTCMonth() + 1, d: e.getUTCDate(), h: e.getUTCHours(), mi: e.getUTCMinutes(), s: e.getUTCSeconds() };
    var clockStdMs = utcMs + (offMin - dstMin) * 60000;
    return {
      solar: { y: y, m: m, d: d, h: h, mi: mi }, lunarInput: lunarIn, jdUT: jdUT, utcMs: utcMs,
      offMin: offMin, dstMin: dstMin, useTST: useTST, lonCorr: lonCorr, eot: eot,
      totalCorr: useTST ? Math.round((effMs - clockStdMs) / 60000 * 10) / 10 : 0,
      eff: eff, effMs: effMs, notes: note, timeUnknown: !!inp.timeUnknown, tz: tz
    };
  }

  // 找出某时刻之前最近的"节"
  function jieAround(jdUT) {
    var y = Astro.fromJD(jdUT).y, list = [];
    for (var yy = y - 1; yy <= y + 1; yy++) { var t = Astro.yearTerms(yy); for (var i = 0; i < 24; i += 2) list.push({ jd: t[i], idx: i, year: yy }); }
    list.sort(function (a, b) { return a.jd - b.jd; });
    for (var k = 0; k < list.length - 1; k++) if (list[k].jd <= jdUT && list[k + 1].jd > jdUT) return { prev: list[k], next: list[k + 1] };
    return null;
  }
  // 某时刻前后的节气（含中气），用于展示
  function termsAround(jdUT) {
    var y = Astro.fromJD(jdUT).y, list = [];
    for (var yy = y - 1; yy <= y + 1; yy++) { var t = Astro.yearTerms(yy); for (var i = 0; i < 24; i++) list.push({ jd: t[i], idx: i, name: Astro.TERM_NAMES[i] }); }
    list.sort(function (a, b) { return a.jd - b.jd; });
    for (var k = 0; k < list.length - 1; k++) if (list[k].jd <= jdUT && list[k + 1].jd > jdUT) return { prev: list[k], next: list[k + 1] };
    return null;
  }

  // ---------------- 排四柱 ----------------
  function computePillars(T, opt) {
    var jd = T.jdUT;
    // 年柱：以立春为界
    var uy = Astro.fromJD(jd).y;
    var lc = Astro.termJD(uy, 2);
    var by = jd < lc ? uy - 1 : uy;
    var yGz = mod(by - 4, 60);
    // 月柱：以节为界
    var ja = jieAround(jd);
    var mBr = mod(ja.prev.idx / 2 + 1, 12);
    var mIdx = mod(mBr - 2, 12);
    var mStem = mod((yGz % 10) * 2 + 2 + mIdx, 10);
    var mGz = gz(mStem, mBr);
    // 日柱、时柱：用有效地方时（真太阳时或标准时）
    var e = T.eff, dayN = Astro.jdn(e.y, e.m, e.d), hourStemDay = dayN, ziNote = '';
    if (!T.timeUnknown && e.h >= 23) {
      if (opt.zi === 'split') { hourStemDay = dayN + 1; ziNote = '夜子时（23点后）：按"早晚子时"法，日柱仍用当天，时柱用次日子时'; }
      else { dayN += 1; hourStemDay = dayN; ziNote = '23点后进入子时，按"子时换日"法，日柱已换为次日'; }
    }
    var dGz = mod(dayN - 11, 60);
    var res = { year: yGz, month: mGz, day: dGz, hour: null, baziYear: by, jie: ja, ziNote: ziNote, dayJDN: dayN };
    if (!T.timeUnknown) {
      var hb = Math.floor((e.h + 1) / 2) % 12;
      var hsDay = mod(hourStemDay - 11, 60) % 10;
      var hs = mod(hsDay * 2 + hb, 10);
      res.hour = gz(hs, hb);
      // 距离时辰边界
      var minsInDay = e.h * 60 + e.mi + e.s / 60;
      var b0 = Math.floor((minsInDay + 60) / 120) * 120 - 60; // 当前时辰起点（分钟）
      res.toPrevBoundary = minsInDay - b0; res.toNextBoundary = b0 + 120 - minsInDay;
    }
    return res;
  }
  return {GAN,ZHI,WX,GAN_WX,ZHI_WX,gzStr,mod,resolveTime,computePillars};
})(Astro);
  function dayun(R) {
    var mod = BaziCore.mod, P = R.P, T = R.T, male = R.input.gender === 1;
    var forward = (P[0].gan % 2 === 0) === male;
    var ja = R.pl.jie;
    var diffDays = forward ? (ja.next.jd - T.jdUT) : (T.jdUT - ja.prev.jd);
    var startYears = diffDays / 3;
    var yrs = Math.floor(startYears), mf = (startYears - yrs) * 12, mos = Math.floor(mf), days = Math.round((mf - mos) * 30);
    if (days === 30) { days = 0; mos++; } if (mos === 12) { mos = 0; yrs++; }
    var startJD = T.jdUT + startYears * 365.2422;
    var list = [];
    for (var i = 0; i < 10; i++) {
      var g = mod(P[1].gz + (forward ? i + 1 : -(i + 1)), 60);
      var sJD = startJD + i * 10 * 365.2422, s = Astro.fromJD(sJD);
      list.push({ i: i, gz: g, gan: g % 10, zhi: g % 12, startJD: sJD, startYear: s.y, startMonth: s.m, ageStart: startYears + 10 * i });
    }
    var jieUsed = forward ? ja.next : ja.prev;
    return { forward: forward, diffDays: diffDays, startYears: startYears, yrs: yrs, mos: mos, days: days, startDate: Astro.fromJD(startJD), list: list, jieName: Astro.TERM_NAMES[jieUsed.idx], jieJD: jieUsed.jd };
  }
