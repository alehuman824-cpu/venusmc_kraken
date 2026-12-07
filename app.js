(() => {
  const CFG = window.CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const NS = "http://www.w3.org/2000/svg";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  // ---------- 핫스팟 좌표 ----------
  // 사선 뷰: viewBox 1200 x 675
  const SHIP = "105,580 240,500 322,444 248,414 208,400 202,335 215,300 240,340 305,296 380,245 405,242 460,190 490,195 545,188 600,195 630,215 700,140 830,88 930,58 1020,32 1055,45 1105,95 1100,140 1085,215 1040,255 1015,300 960,320 850,335 745,425 665,470 600,490 590,560 548,605 520,590 430,570 330,585 240,605 180,607";
  // 사선 뷰의 뒤쪽 선체(패드 뒤: 함교·엔진): 누르면 포구 상점. 앞쪽 선체는 누를 수 없어요.
  const HULL_REAR = "630,215 700,140 830,88 930,58 1020,32 1055,45 1105,95 1100,140 1085,215 1040,255 1015,300 960,320 850,335 745,425 700,420 700,404 860,308 860,206 830,204 700,232 630,228";
  // 앞쪽 선체의 크라켄 그림: 누르면 청해진 만남의 장소 (검은 문양판에 맞춘 영역)
  const EMBLEM = "327,484 349,477 349,498 330,507";
  // 890 점프: viewBox 1088 x 640 (890.webp 윤곽)
  const HANGAR890 = "213,441 308,341 345,336 442,396 444,413 330,452 250,469";
  const SHIP890 = "1087,169 1082,162 1070,160 1057,149 1039,146 1035,116 952,101 951,54 947,46 879,6 857,0 807,0 798,5 748,9 719,19 655,53 601,92 562,129 533,171 417,184 403,190 400,203 390,213 374,219 254,343 226,384 162,444 141,468 140,482 127,486 124,498 98,508 94,518 73,536 14,537 0,551 7,607 14,612 140,639 162,639 344,572 370,556 644,437 809,388 900,344 973,292 1044,228 1087,176";
  const PAD_REGION = "222,352 312,290 398,240 488,192 598,188 630,228 575,268 700,232 830,204 860,206 860,308 602,462 360,470 322,438 350,420 300,418";

  // 상단 뷰: viewBox 2576 x 1449. 소형 패드 1~4, 중형 패드 5·6
  // 소형 패드는 실제 패드 윤곽(왼쪽 위가 사선인 사다리꼴)을 따라가요. 패드 1 기준 좌표를 옆으로 밀어서 2~4를 만들어요.
  const S_SHAPE = [[1361,266],[1452,266],[1469,300],[1469,512],[1452,557],[1366,557],[1358,546],[1295,546],[1287,538],[1287,431],[1351,291]];
  const sPts = (dx) => S_SHAPE.map(([x, y]) => `${x + dx},${y}`).join(" ");
  const PADS = [
    { id: 1, size: "S", name: "소형 패드 1", pts: sPts(0),    label: [1378, 410] },
    { id: 2, size: "S", name: "소형 패드 2", pts: sPts(-242), label: [1136, 410] },
    { id: 3, size: "S", name: "소형 패드 3", pts: sPts(-485), label: [893, 410] },
    { id: 4, size: "S", name: "소형 패드 4", pts: sPts(-727), label: [651, 410] },
    { id: 5, size: "M", name: "중형 패드 5", pts: "718,668 1005,668 1005,882 718,882",   label: [861, 790] },
    { id: 6, size: "M", name: "중형 패드 6", pts: "1153,788 1437,788 1437,1000 1153,1000", label: [1295, 910] }
  ];
  // 패드 화면의 오른쪽 선체(엔진·본체): 누르면 포구 상점으로 가요. 패드보다 아래에 깔려 있어서 패드가 먼저 눌려요.
  const HULL_TOP = "1473,395 1559,382 1868,258 1963,249 1980,387 2401,430 2427,533 2530,567 2527,825 2427,834 2401,928 1980,928 1963,1134 1894,1134 1877,1014 1825,808 1585,808 1473,567";

  // 헐C · 스콜피우스: 첫 화면 전용 클릭 영역 (viewBox 2576 x 1449)
  const HULLC = "1654.7,548.1 1611.1,548.1 1610.7,553.6 1600.1,558.2 1589.9,558.2 1584.8,553.1 1584.8,548.1 1555.6,548.1 1555.2,553.6 1536.5,559.5 1519.6,568.0 1505.6,581.5 1495.0,581.5 1458.6,561.2 1424.7,563.3 1424.3,595.5 1398.5,594.7 1384.5,590.0 1378.1,590.0 1377.3,607.4 1351.9,622.6 1341.7,622.6 1336.6,619.6 1328.6,621.3 1324.3,640.4 1318.4,648.0 1318.0,659.0 1307.8,659.0 1288.7,646.3 1282.8,645.9 1282.4,662.9 1268.4,671.7 1268.4,683.2 1270.1,685.3 1270.1,712.0 1268.4,718.8 1295.1,734.4 1295.1,744.6 1266.3,761.1 1259.1,767.5 1251.1,769.6 1226.9,787.4 1224.8,791.6 1215.5,799.2 1214.6,816.2 1202.8,824.7 1195.1,838.6 1190.1,838.6 1190.1,864.0 1195.1,864.0 1218.4,874.2 1218.9,879.7 1249.8,879.7 1250.6,873.8 1260.4,870.4 1270.5,861.5 1272.2,857.7 1304.8,842.0 1312.0,836.1 1319.7,834.4 1327.7,826.8 1332.0,826.8 1338.7,823.0 1348.9,823.0 1349.7,856.8 1356.1,858.1 1378.1,870.8 1380.2,874.2 1384.1,874.2 1384.5,879.7 1420.5,879.7 1420.9,864.5 1423.9,862.3 1424.3,848.8 1443.3,848.8 1444.6,851.3 1461.6,853.5 1465.0,857.3 1471.7,856.8 1471.7,837.8 1477.7,836.5 1481.9,833.1 1483.2,825.9 1492.1,820.8 1502.2,820.8 1508.6,824.7 1514.9,825.1 1520.9,803.5 1526.8,795.4 1527.2,786.5 1537.8,786.5 1556.4,798.0 1561.9,798.0 1562.4,781.0 1577.2,772.1 1577.2,725.1 1558.1,714.1 1558.1,703.9 1582.7,698.9 1602.6,698.4 1609.8,695.5 1647.5,692.5 1675.5,676.0 1681.0,667.9 1686.1,667.9 1686.1,609.1 1681.0,609.1 1675.9,604.0 1656.4,601.4 1650.0,593.0 1650.0,582.4 1656.8,569.2 1657.2,559.1";
  const HC_HULL = "1190.9,852.2 1196.4,833.1 1215.5,820.4 1236.7,795.0 1257.8,773.8 1283.2,756.9 1317.1,739.9 1342.5,727.2 1363.7,725.1 1378.5,734.9 1384.9,773.8 1379.8,790.8 1368.0,803.5 1338.3,819.6 1304.4,834.0 1266.3,858.5 1240.9,875.5 1223.9,880.1 1200.6,869.1";   // 헐C 확대 화면: 화물 앞쪽 선체
  const HC_CARGO = ["1271.4,671.3 1298.1,658.2 1354.4,689.1 1355.2,725.1 1327.7,739.1 1295.9,732.3 1271.4,719.6", "1351.0,623.5 1376.4,610.8 1416.7,636.2 1417.9,703.9 1397.6,712.4 1351.9,689.1", "1427.3,567.1 1452.7,570.5 1495.0,583.2 1495.0,657.3 1471.7,667.1 1427.3,663.7", "1484.4,712.4 1514.1,695.5 1575.5,723.0 1574.7,774.7 1558.6,780.2 1484.4,735.7", "1413.3,754.8 1435.7,739.9 1495.0,757.7 1495.9,805.6 1474.7,829.7 1427.3,818.3 1413.3,795.0", "1351.9,811.9 1382.8,795.8 1415.4,816.2 1416.7,852.2 1406.1,864.9 1376.4,875.5 1351.9,860.7"];   // 헐C 확대 화면: 화물 컨테이너 6곳
  const UEX_URL = "https://uexcorp.space";
  const UEX_ROUTES_URL = "https://uexcorp.space/trade/routes";
  const SC_POLY = [
    "1401.4,252.9 1400.7,305.9 1396.0,326.7 1380.6,328.7 1380.6,373.0 1535.5,373.0 1535.5,309.9 1493.9,312.6 1489.2,303.2 1472.5,302.5 1467.1,290.5 1435.6,289.8 1432.9,252.9",
    "1984.0,315.3 1983.3,368.3 1978.6,389.1 1963.2,391.1 1963.2,435.4 2118.1,435.4 2118.1,372.3 2076.6,375.0 2071.9,365.6 2055.1,364.9 2049.7,352.9 2018.2,352.2 2015.5,315.3",
    "896.9,933.1 896.2,986.1 891.6,1006.9 876.1,1008.9 876.1,1053.2 1031.1,1053.2 1031.1,990.2 989.5,992.8 984.8,983.4 968.0,982.8 962.6,970.7 931.1,970.0 928.4,933.1",
    "1359.1,1013.6 1358.4,1066.6 1353.8,1087.4 1338.3,1089.4 1338.3,1133.7 1493.3,1133.7 1493.3,1070.6 1451.7,1073.3 1447.0,1063.9 1430.2,1063.3 1424.8,1051.2 1393.3,1050.5 1390.6,1013.6"
  ];
  // 스콜피우스 교신: 기체마다 콜네임, 대사는 눌러서 랜덤으로 나와요 ({콜네임} = 말하는 기체 자신의 콜네임)
  const SC_CALLS = ["백호-1", "백호-2", "백호-3", "백호-4"];
  const SC_LINES = [
    "{콜네임}, 안전 운행 책임지고 호위하겠습니다.",
    "{콜네임}, 호위 개시! 오늘도 무사히 모시겠습니다.",
    "{콜네임}, 항로 이상 무. 마음 놓고 가세요.",
    "{콜네임}, 목적지까지 끝까지 따라붙겠습니다.",
    "{콜네임}, 안전 운행을 위해 저희가 최선을 다하겠습니다!",
    "{콜네임}, 전방 클리어. 그대로 직진하세요.",
    "{콜네임}, 오늘 항해도 무사 귀환이 목표입니다. 함께 가요!",
    "{콜네임}, 호위기 전원 위치 이상 무. 출항 준비 완료입니다.",
    "{콜네임}, 별빛 아래 안전 항해는 저희가 책임집니다!",
    "{콜네임}, 레이더 이상 없음. 편안한 비행 되세요.",
    "{콜네임}, 저희가 앞장서겠습니다. 뒤따라오세요.",
    "{콜네임}, 어떤 상황에서도 곁을 지키겠습니다.",
    "{콜네임}, 속도 유지하세요. 주변 경계는 저희가 합니다.",
    "{콜네임}, 하늘길은 저희가 열어 두겠습니다.",
    "{콜네임}, 무기 점검 완료. 오늘도 안전 운행 이상 없습니다."
  ];
  const S_TEXT_MAX = 150; // 소형 패드 안에서 "사용중(핸들)"이 차지할 최대 가로 길이

  const svgF = $("#svgFleet"), cheonma = $("#cheonma"), hangar = $("#hangar"), fMsg = $("#fMsg");
  const stage = $("#stage"), shop = $("#shop"), lobby = $("#lobby"), intro = $("#intro"), discord = $("#discord"), meet = $("#meet");
  const svgP = $("#svgPersp"), svgT = $("#svgTop"), svg8 = $("#svg890"), hint = $("#hint");
  let state = "home";
  let dcFromHeader = false; // 헤더 디스코드 버튼으로 들어왔으면 뒤로가 첫 화면으로
  let padStatus = {};      // 패드 번호 -> {handle, ship, expires_at}
  let statusSkew = 0;      // 서버 시계 - 내 시계
  let pollTimer = null;
  let kraken = null;       // 청해진 상태 (운행·정비·폐쇄)
  const stopName = (k) => k.mode === "폐쇄" ? "운영 폐쇄" : "정비";

  function poly(parent, pts, cls, title, onClick) {
    const p = document.createElementNS(NS, "polygon");
    p.setAttribute("points", pts);
    p.setAttribute("class", cls);
    p.setAttribute("tabindex", "0");
    p.setAttribute("role", "button");
    p.setAttribute("aria-label", title);
    p.addEventListener("click", onClick);
    p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } });
    const t = document.createElementNS(NS, "title"); t.textContent = title; p.appendChild(t);
    parent.appendChild(p); return p;
  }
  function text(parent, x, y, str, cls, maxW) {
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", x); t.setAttribute("y", y); t.setAttribute("class", cls);
    t.textContent = str; parent.appendChild(t);
    // 패드보다 길면 글자를 가로로 줄여서 패드 안에 맞춰요
    if (maxW) {
      try { if (t.getComputedTextLength() > maxW) { t.setAttribute("textLength", maxW); t.setAttribute("lengthAdjust", "spacingAndGlyphs"); } } catch (_) {}
    }
    return t;
  }

  // 사선 뷰 핫스팟: 상태에 따라 구성이 달라요
  function buildPersp() {
    svgP.innerHTML = "";
    svg8.innerHTML = "";
    svgF.innerHTML = "";
    if (state === "home") {
      poly(svgF, HULLC, "hs ship", "사공의 무역선(Hull C)", () => go("zhc"));
      SC_POLY.forEach((pts, i) => poly(svgF, pts, "hs ship", SC_CALLS[i] + "(Scorpius)", () => sayScorpius(i)));
    } else if (state === "zhc") {
      HC_CARGO.forEach(pts => poly(svgF, pts, "hs ship", "화물 · UEX 무역 루트 열기", () => window.open(UEX_ROUTES_URL, "_blank", "noopener")));
      poly(svgF, HC_HULL, "hs ship", "선체 · 금성상회 사공 천마 만나기", () => go("cheonma"));
    }
    if (state === "home") {
      poly(svg8, SHIP890, "hs ship", "금성 원(890 JUMP)", () => go("z890"));
      poly(svgP, SHIP, "hs ship", "청해진(Kraken Privateer)", () => go("zoom"));
    } else if (state === "z890") {
      poly(svg8, SHIP890, "hs ship", "금성 원 선체 · 승무원 안내", () => go("lobby"));
      poly(svg8, HANGAR890, "hs ship", "격납고 문 · 정비중", () => go("hangar"));
    } else if (state === "zoom") {
      poly(svgP, HULL_REAR, "hs", "선체 · 상점", () => go("shop"));
      poly(svgP, PAD_REGION, "hs", "패드 · 이착륙 신고", () => go("pads"));
      poly(svgP, EMBLEM, "hs", "청해진", () => go("meet"));
    }
  }
  function buildTop() {
    svgT.innerHTML = "";
    poly(svgT, HULL_TOP, "hs", "선체 · 포구 상점", () => go("shop"));
    PADS.forEach(p => {
      const busy = padStatus[p.id];
      const off = !busy && !!(kraken && kraken.blocked); // 착륙해 있는 패드는 '사용중'을 계속 보여줘요
      const title = busy ? `${p.name} · 사용중 (${busy.handle})` : off ? `${p.name} · 패드 사용 중단` : p.name;
      poly(svgT, p.pts, busy ? "hs busy" : off ? "hs closed" : "hs", title, () => openReport(p));
      const small = p.size === "S";
      text(svgT, p.label[0], p.label[1], String(p.id), `hs-label${small ? " s" : ""}${off ? " off" : ""}`);
      if (off) text(svgT, p.label[0], p.label[1] + (small ? 48 : 56), "패드 사용 중단", small ? "hs-off s" : "hs-off", small ? S_TEXT_MAX : 0);
      if (busy) {
        text(svgT, p.label[0], p.label[1] + (small ? 48 : 56), `사용중(${Array.from(busy.handle).slice(0, 5).join("")})`,
          small ? "hs-busy s" : "hs-busy", small ? S_TEXT_MAX : 0);
      }
    });
  }

  // ---------- 패드 사용 상태 ----------
  async function loadStatus() {
    if (!CFG.REPORT_ENDPOINT) return;
    try {
      const r = await fetch(CFG.REPORT_ENDPOINT, { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      padStatus = d.pads || {};
      kraken = d.kraken || null;
      statusSkew = (d.now || Date.now()) - Date.now();
      if (state === "pads") { buildTop(); showHint(); }
    } catch (_) {}
  }
  function startPolling() {
    if (pollTimer || !CFG.REPORT_ENDPOINT) return;
    loadStatus();
    pollTimer = setInterval(loadStatus, 15000);
  }
  function stopPolling() { clearInterval(pollTimer); pollTimer = null; }
  const minLeft = (b) => Math.max(1, Math.ceil((b.expires_at - (Date.now() + statusSkew)) / 60000));

  // 헤더·하단 안내 높이를 재서 장면 크기에 반영
  (function sizeVars() {
    const top = document.querySelector("header.top"), dock = $("#dock"), root = document.documentElement;
    const upd = () => {
      if (top) root.style.setProperty("--hdr", top.offsetHeight + "px");
      if (dock) root.style.setProperty("--bar", (dock.offsetHeight + 8) + "px");
    };
    upd(); window.addEventListener("resize", upd);
    if (window.ResizeObserver) { const ro = new ResizeObserver(upd); if (top) ro.observe(top); if (dock) ro.observe(dock); }
  })();

  // 패드 화면 하단 안내줄: 정비·폐쇄(예정 포함)면 상태를 알려줘요
  const PADS_HINT = "<b>패드 번호</b>를 누르면 착륙·이륙 요청, 오른쪽 <b>선체</b>를 누르면 포구 상점 페이지로 넘어가요.";
  const HINTS = {
    home: "<b>청해진(Drake Kraken Privateer)</b>은 착륙 신청과 포구 상점, <b>금성 원(890 JUMP)</b>은 890 JUMP 소개, <b>헐C</b>는 사공 천마, <b>금성</b>은 금성상회 안내를 확인할 수 있어요.",
    zoom: "<b>패드</b>를 누르면 착륙·이륙 요청, <b>선체</b>를 누르면 포구 상점 페이지로 넘어가요.",
    pads: PADS_HINT,
    zhc: "앞쪽 <b>선체</b>를 누르면 금성상회 사공 천마를 만나고, <b>화물</b>을 누르면 UEX 무역 루트 페이지가 새 탭으로 열려요.",
    z890: "왼쪽 <b>격납고 문</b>은 현재 정비 중이고, <b>선체</b>를 누르면 승무원 안내 페이지로 넘어가요."
  };
  function showHint() {
    let html = HINTS[state] || "", tone = "";
    const k = kraken;
    if (state === "pads" && k && (k.blocked || k.pending)) {
      const closed = k.mode === "폐쇄";
      const when = k.initial ? "2949년~현재 제작 및 정비 작업중" : k.period || "";
      const head = `${closed ? "⛔" : "🔧"} 청해진 ${stopName(k)} ${k.pending ? "예정" : "중"}`;
      tone = closed ? "closed" : "maint";
      html = `<strong>${head}</strong>${when ? " · " + esc(when) : ""}<br>` + (k.blocked
        ? "착륙 신청은 받지 않으며 이륙 신고만 가능해요. 오른쪽 <b>선체</b>를 누르면 포구 상점 페이지로 넘어가요."
        : PADS_HINT);
    }
    hint.className = tone ? `hint ${tone}` : "hint";
    hint.hidden = !html;
    if (html && hint.innerHTML !== html) hint.innerHTML = html;
  }

  function go(next) {
    state = next;
    const inShop = next === "shop", inLobby = next === "lobby", inIntro = next === "intro", inDiscord = next === "discord", inMeet = next === "meet", inCheonma = next === "cheonma", inHangar = next === "hangar";
    meet.hidden = !inMeet; cheonma.hidden = !inCheonma; hangar.hidden = !inHangar;
    stage.hidden = inShop || inLobby || inIntro || inDiscord || inMeet || inCheonma || inHangar; shop.hidden = !inShop; lobby.hidden = !inLobby; intro.hidden = !inIntro; discord.hidden = !inDiscord;
    if (!inShop && !inLobby && !inIntro && !inDiscord && !inMeet && !inCheonma && !inHangar) { stage.dataset.state = next; }
    document.body.classList.toggle("on-stage", !(inShop || inLobby || inIntro || inDiscord || inMeet || inCheonma || inHangar));
    hideMsg();
    if (inLobby) lobbyStart(); else lobbyStop();
    if (inCheonma) cmStart(); else cmStop();
    $("#navfab").hidden = next === "home";
    showHint();
    buildPersp();
    if (next === "pads") { buildTop(); startPolling(); } else stopPolling();
    if (next === "shop") { showPort("port"); loadMarket(); }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }


  // ---------- 스콜피우스 교신 메시지 ----------
  // 표시 방식 4가지(A 토스트 / B 말풍선 / C 무전 교신창 / D 자막). 주소 뒤에 ?msg=A~D 로 바꿔 볼 수 있어요.
  const MSG_STYLE = (new URLSearchParams(location.search).get("msg") || "C").toUpperCase();
  document.body.dataset.msg = "ABCD".includes(MSG_STYLE) ? MSG_STYLE : "C";
  let msgTimer = null, typeTimer = null, lastLine = -1;
  function hideMsg() {
    clearTimeout(msgTimer); clearInterval(typeTimer);
    fMsg.classList.remove("show");
    setTimeout(() => { if (!fMsg.classList.contains("show")) fMsg.hidden = true; }, 380);
  }
  function sayScorpius(i) {
    let n; do { n = Math.floor(Math.random() * SC_LINES.length); } while (n === lastLine && SC_LINES.length > 1);
    lastLine = n;
    const text = SC_LINES[n].replace("{콜네임}", SC_CALLS[i]);
    fMsg.querySelector(".who").textContent = SC_CALLS[i];
    const txt = fMsg.querySelector(".txt");
    clearTimeout(msgTimer); clearInterval(typeTimer);
    fMsg.hidden = false;
    if (document.body.dataset.msg === "B") {
      const r = svgF.getBoundingClientRect(), W = 2576, H = 1449;
      const xs = SC_POLY[i].split(" ").map(s => s.split(",").map(Number));
      const cx = r.left + (Math.min(...xs.map(p => p[0])) + Math.max(...xs.map(p => p[0]))) / 2 / W * r.width;
      const top = r.top + Math.min(...xs.map(p => p[1])) / H * r.height;
      const half = 150, x = Math.max(half + 8, Math.min(innerWidth - half - 8, cx));
      fMsg.style.left = x + "px"; fMsg.style.top = (top - 8) + "px";
      fMsg.style.setProperty("--tail", (150 + (cx - x)) + "px");
    } else { fMsg.style.left = fMsg.style.top = ""; }
    if (document.body.dataset.msg === "C") {   // 무전: 한 글자씩
      let k = 0; txt.textContent = "";
      typeTimer = setInterval(() => { txt.textContent = text.slice(0, ++k); if (k >= text.length) clearInterval(typeTimer); }, 28);
    } else txt.textContent = text;
    fMsg.classList.remove("show"); void fMsg.offsetWidth; fMsg.classList.add("show");
    msgTimer = setTimeout(hideMsg, 4500);
  }

  function goBack() {
    if (state === "pads") go("zoom");
    else if (state === "shop" && portView !== "port") showPort("port");
    else if (state === "shop" || state === "meet") go("zoom");
    else if (state === "z890") go("home");
    else if (state === "discord") go(dcFromHeader ? "home" : "z890");
    else if (state === "lobby") go("z890");
    else if (state === "cheonma") go("zhc");
    else if (state === "hangar") go("z890");
    else if (state === "zhc") go("home");
    else go("home");
  }
  // 화면 안쪽 뒤로 버튼 (상단 헤더의 뒤로와 같은 동작)
  $("#fabBack").addEventListener("click", goBack);
  // 홈 버튼: 첫 화면으로 돌아가며 페이지를 새로고침해요
  $("#fabHome").addEventListener("click", () => { go("home"); location.reload(); });
  $("#btnIntro").addEventListener("click", () => go("intro"));
  $("#btnShop").addEventListener("click", () => go("shop"));
  $("#btnDiscord").addEventListener("click", () => { dcFromHeader = true; go("discord"); });
  // 첫 화면의 금성을 누르면 금성상회 소개 페이지로
  document.querySelector(".venus").addEventListener("click", () => { if (state === "home") go("intro"); });
  // 소개 페이지: 섹터 메뉴를 누르면 그 섹터만 보여줘요
  const introNav = $("#introNav");
  function showSector(id) {
    introNav.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.sec === id)));
    intro.querySelectorAll(".ip").forEach(p => { p.hidden = p.dataset.sec !== id; });
  }
  introNav.addEventListener("click", e => { const b = e.target.closest("button"); if (b) showSector(b.dataset.sec); });
  // 로고·사이트명을 누르면 첫 화면으로 돌아가며 페이지를 새로고침해요
  document.querySelectorAll(".brand-home").forEach(el => el.addEventListener("click", e => {
    e.preventDefault();
    go("home");
    location.reload();
  }));

  // ---------- 모달 ----------
  const modal = $("#modal"), mBody = $("#mBody");
  const open = (html) => { mBody.innerHTML = html; modal.hidden = false; };
  const close = () => { modal.hidden = true; mBody.innerHTML = ""; };
  $("#mClose").addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

  // ---------- 이착륙 신고 ----------
  function openReport(pad) {
    const saved = JSON.parse(localStorage.getItem("gs_reporter") || "{}");
    // ships.js: 이 패드에 착륙 가능한 함선만 크기별로 나눠서 보여줘요.
    const allowed = (window.shipsForPad ? window.shipsForPad(pad.id) : []);
    const names = allowed.map(s => s[0]);
    const sel = names.includes(saved.ship) ? saved.ship : "";
    const opt = (list) => list.map(s => `<option value="${esc(s[0])}"${s[0] === sel ? " selected" : ""}>${esc(s[0])}</option>`).join("");
    const groups = [["S", "소형함"], ["M", "중형함"], ["L", "대형함"]]
      .map(([k, label]) => [label, allowed.filter(s => s[1] === k)])
      .filter(([, list]) => list.length);
    const shipOpts = groups.map(([label, list]) => `<optgroup label="${label}">${opt(list)}</optgroup>`).join("");
    const kinds = groups.map(([label]) => label).join("·");
    const off = !!(kraken && kraken.blocked); // 정비·폐쇄 중에는 이륙만
    open(`
      <h2>이착륙 신고 · ${esc(pad.name)}</h2>
      ${padStatus[pad.id] ? `<p class="msg err">현재 ${esc(padStatus[pad.id].handle)} (${esc(padStatus[pad.id].ship)})이 사용 중이에요. 약 ${minLeft(padStatus[pad.id])}분 뒤 자동 해제돼요.</p>` : ""}
      ${off ? `<p class="msg err">청해진이 ${stopName(kraken)} 중이라 착륙 신청을 받지 않아요. 이륙 신고만 할 수 있어요.</p>` : ""}
      <p class="sub">제출하면 금성상회 디스코드 채널에 올라가요.${off ? "" : " 착륙하면 30분 동안 사용중으로 표시돼요."}</p>
      <form id="rf" autocomplete="off">
        <div class="seg">
          <input type="radio" name="kind" id="k1" value="착륙" ${off ? "disabled" : "checked"}><label for="k1">착륙</label>
          <input type="radio" name="kind" id="k2" value="이륙" ${off ? "checked" : ""}><label for="k2">이륙</label>
        </div>
        <label for="nick">닉네임 (인게임 핸들)</label>
        <input id="nick" name="nick" maxlength="32" required value="${esc(saved.nick || "")}">
        <label for="ship">함선 (${kinds})</label>
        <select id="ship" name="ship" required>
          <option value="" disabled${sel ? "" : " selected"}>함선을 선택하세요</option>
          ${shipOpts}
        </select>
        <label for="memo">메모 (선택)</label>
        <textarea id="memo" name="memo" rows="2" maxlength="120" placeholder="예: 화물 하역 후 곧 이륙"></textarea>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="submit" type="submit">신고하기</button>
        <div class="msg" id="rmsg"></div>
      </form>`);
    $("#rf").addEventListener("submit", e => submitReport(e, pad));
  }

  async function submitReport(e, pad) {
    e.preventDefault();
    const f = e.target, msg = $("#rmsg"), btn = f.querySelector(".submit");
    const data = {
      pad: pad.id, padName: pad.name,
      kind: f.kind.value, nick: f.nick.value.trim(), ship: f.ship.value.trim(),
      memo: f.memo.value.trim(), website: f.website.value
    };
    localStorage.setItem("gs_reporter", JSON.stringify({ nick: data.nick, ship: data.ship }));
    const line = `[금성상회] ${data.kind} 신고 · ${data.padName} · ${data.nick} / ${data.ship}${data.memo ? " · " + data.memo : ""}`;

    if (!CFG.REPORT_ENDPOINT) {
      try { await navigator.clipboard.writeText(line); } catch (_) {}
      msg.className = "msg ok";
      msg.textContent = "데모 모드예요(디스코드 미연결). 신고 문구를 복사해뒀어요: " + line;
      return;
    }
    btn.disabled = true; msg.className = "msg"; msg.textContent = "전송 중…";
    try {
      const r = await fetch(CFG.REPORT_ENDPOINT, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
      });
      if (r.status === 409) {
        msg.className = "msg err"; msg.textContent = await r.text();
        btn.disabled = false; loadStatus();
        return;
      }
      if (!r.ok) throw new Error((await r.text()) || r.status);
      msg.className = "msg ok"; msg.textContent = "신고가 접수됐어요. 안전 비행하세요!";
      loadStatus();
      setTimeout(close, 1400);
    } catch (err) {
      msg.className = "msg err"; msg.textContent = "전송에 실패했어요. 잠시 후 다시 시도해주세요.";
      btn.disabled = false;
    }
  }

  // ---------- 위치 ----------
  function ago(iso) {
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (isNaN(m)) return "";
    if (m < 1) return "방금 전";
    if (m < 60) return `${m}분 전`;
    if (m < 1440) return `${Math.floor(m / 60)}시간 전`;
    return `${Math.floor(m / 1440)}일 전`;
  }
  function locHtml(k) {
    const card = (top, big, lines, note, cls) => `<h2>청해진 위치</h2>
      <div class="loc-card">
        <div class="when">${esc(top)}</div>
        <div class="big ${cls || ""}">${esc(big)}</div>
        ${lines.filter(Boolean).map(l => `<div class="when">${esc(l)}</div>`).join("")}
      </div>
      <p class="sub" style="margin-top:12px">${esc(note)}</p>`;
    const system = `${k.system || "Stanton"} 시스템`;
    const soon = k.pending ? `${stopName(k)} 예정: ${k.period}` : "";
    if (k.initial) return card(system, "정비중", ["2949년~현재 제작 및 정비 작업중"], "해당 위치는 청해진이 운영될 때 업데이트 됩니다.");
    if (k.blocked && k.mode === "폐쇄") return card("청해진 운영 안내", "운영 폐쇄", [`사유: ${k.reason}`, `폐쇄 기간: ${k.period}`], "착륙 신청은 받지 않으며, 이륙 신고는 가능합니다.", "closed");
    if (k.blocked) return card(system, "정비중", [`정비 기간: ${k.period}`], "정비 중에는 착륙 신청을 받지 않아요. 이륙 신고는 할 수 있어요.");
    // 운행 중 (예약만 있고 위치를 정한 적이 없으면 위치 미정)
    return card(system, k.place || "위치 미정", [k.pending ? soon : `운행중 · ${k.updated} 갱신`], "패드를 눌러 착륙을 신청할 수 있어요.");
  }
  async function openLoc() {
    open(`<h2>청해진 위치</h2><p class="sub">불러오는 중…</p>`);
    if (CFG.REPORT_ENDPOINT) {
      try {
        const live = await (await fetch(CFG.REPORT_ENDPOINT, { cache: "no-store" })).json();
        if (live.kraken) { kraken = live.kraken; open(locHtml(kraken)); return; }
      } catch (_) {} // 상태를 못 읽으면 파일에 적힌 위치를 보여줘요
    }
    try {
      const d = await (await fetch("data/location.json", { cache: "no-cache" })).json();
      open(`<h2>청해진 위치</h2>
        <div class="loc-card">
          <div class="when">${esc(d.system)} 시스템</div>
          <div class="big">${esc(d.place)}</div>
          <div class="when">${d.status ? esc(d.status) : `마지막 갱신 ${esc(ago(d.updated))} · ${esc(new Date(d.updated).toLocaleString("ko-KR"))}`}</div>
        </div>
        <p class="sub" style="margin-top:12px">${esc(d.note)}</p>`);
    } catch (_) {
      open(`<h2>청해진 위치</h2><p class="msg err">위치 정보를 불러오지 못했어요.</p>`);
    }
  }
  $("#btnLoc").addEventListener("click", openLoc);

  // ---------- 포구 상점 ----------
  const PT_TITLE = { shop: "포구 상점", private: "프라이빗 상점", notice: "공지사항" };
  let market = null, portView = "port";
  const isPrivate = (s) => s.private || s.status === "private";
  // 대표 품목은 2개까지: 대표 품목 + 가격이 다른 첫 번째 품목
  const topItems = (s) => {
    // 프라이빗 카드는 3개까지, 나머지는 눌렀을 때 상세 창에서 보여줘요
    if (isPrivate(s)) return (s.items || []).slice(0, 3).map(i => [i.n, i.p]);
    const x = (s.items || []).find(i => `${i.p} aUEC` !== s.price);
    return [[s.item, s.price], ...(x ? [[x.n, x.p.includes("%") ? x.p : `${x.p} aUEC`]] : [])];
  };
  const shopCard = (s) => {
    const wait = s.status === "pending";
    return `<button type="button" class="pt-card${wait ? " pending" : ""}" data-id="${esc(s.id)}">
      <small>${esc(s.kind)}${wait ? " · 입점 대기" : ""}</small><b>${esc(s.name)}</b>
      ${!wait && isPrivate(s) ? `<span class="pt-note">${esc(s.note)}</span>` : ""}
      ${!wait && s.owner ? `<span class="pt-who">상인 ${esc(s.owner)}</span>` : ""}
      <em>${wait ? "입점 문의: @MNJN_VENUS_CO" : topItems(s).map(([n, p]) => `<span>${esc(n)}<br><strong>${esc(p)}</strong></span>`).join("")}</em>
    </button>`;
  };
  function renderPort() {
    $("#ptHome").hidden = portView !== "port";
    $("#ptPage").hidden = portView === "port";
    if (portView === "port") return;
    const shops = $("#ptShops"), cards = $("#ptCards"), body = $("#ptBody");
    $("#ptTitle").textContent = PT_TITLE[portView];
    const isNotice = portView === "notice";
    shops.hidden = isNotice;
    body.hidden = !isNotice;
    shops.classList.toggle("private", portView === "private");
    $("#ptAboutShop").hidden = portView !== "shop";
    $("#ptAboutPrivate").hidden = portView !== "private";
    cards.innerHTML = body.innerHTML = "";
    $("#ptSub").textContent = "";
    if (!market) { (isNotice ? body : cards).innerHTML = `<p class="msg">불러오는 중…</p>`; return; }
    $("#ptSub").textContent = [market.sample ? "예시 데이터" : "", portView === "notice" ? "" : "거래는 Star Citizen 인게임에서 해요"].filter(Boolean).join(" · ");
    const list = (market.shops || []).filter(s => isPrivate(s) === (portView === "private"));
    if (!isNotice) cards.innerHTML = list.map(shopCard).join("");
    else body.innerHTML = `<div class="pt-list pt-panel">${(market.notices || []).map(n => `
      <div class="pt-row"><i>${esc(n.tag)}</i><div><b>${esc(n.title)}</b><p>${esc(n.body)}</p></div><time>${esc(n.date)}</time></div>`).join("")}</div>`;
  }
  function showPort(view) {
    portView = view; renderPort();
    window.scrollTo({ top: 0 });
  }
  async function loadMarket() {
    if (market) return;
    try {
      const r = await fetch("data/market.json", { cache: "no-cache" });
      market = await r.json();
      renderPort();
    } catch (_) {
      $("#ptCards").innerHTML = $("#ptBody").innerHTML = `<p class="msg err">상점 정보를 불러오지 못했어요.</p>`;
    }
  }
  function openShop(id) {
    const s = (market && market.shops || []).find(x => String(x.id) === String(id));
    if (!s) return;
    if (s.status === "pending") {
      open(`<div class="sd-kind">${esc(s.kind)}</div><h2>${esc(s.name)}</h2>
        <p class="sub">입점 대기 중이에요. 입점이 확정되면 품목과 가격이 이곳에 공개돼요. 입점 문의: @MNJN_VENUS_CO</p>`);
      return;
    }
    open(`<div class="sd-kind">${esc(s.kind)}</div>
      <h2>${esc(s.name)}</h2>
      ${s.owner ? `<p class="pt-who">상인 ${esc(s.owner)}</p>` : ""}
      <p class="sub">${esc(s.note)}</p>
      <div class="sd-table"><div><span>품목</span><span>가격 (aUEC)</span></div>
        ${(s.items || []).map(it => `<div><span>${esc(it.n)}</span><b>${esc(it.p)}</b></div>`).join("")}</div>
      <p class="sub">${esc(s.hours)}</p>`);
  }
  shop.addEventListener("click", e => {
    const c = e.target.closest(".pt-card");
    if (c) return openShop(c.dataset.id);
    const t = e.target.closest("[data-port]");
    if (t) showPort(t.dataset.port);
  });
  shop.addEventListener("keydown", e => {
    const t = e.target.closest(".pt-hs");
    if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); showPort(t.dataset.port); }
  });

  // ---------- 금성 원 로비 (승무원 대화) ----------
  // 대사는 여기서 고쳐요. 선택 뒤 이어지는 대화는 구현 예정이에요.
  const LOBBY_SCRIPT = {
    greet:  { name: "승무원", text: "어서 오세요. 금성상회 민준의 금성 원에 오신 것을 환영합니다." },
    male:   { name: "연오", text: "저는 금성 원의 승무원 연오입니다.\n금성 원은 오리진사에서 제작한 캐피털급 함선 890 JUMP이며,\n내부와 금성상회에 대해 설명해 드리겠습니다." },
    female: { name: "세오", text: "저는 금성 원의 승무원 세오입니다.\n금성 원은 오리진사에서 제작한 캐피털급 함선 890 JUMP이며,\n내부와 금성상회에 대해 설명해 드리겠습니다." }
  };
  const lbText = $("#lobbyText"), lbName = $("#lobbyName"), lbMore = $("#lobbyMore");
  let lbTimer = null, lbFull = "", lbTyping = false, lbDone = null;
  function lbFinish() {
    clearInterval(lbTimer); lbText.textContent = lbFull; lbTyping = false;
    if (lbDone) lbDone();
  }
  function lbSay(entry, done) {
    clearInterval(lbTimer);
    lbName.textContent = entry.name; lbFull = entry.text; lbDone = done || null;
    lbText.textContent = ""; lbTyping = true; lbMore.classList.remove("show");
    let i = 0;
    lbTimer = setInterval(() => { lbText.textContent = lbFull.slice(0, ++i); if (i >= lbFull.length) lbFinish(); }, 32);
  }
  // 대화 기록: 이전/다음 화살표로 넘겨 볼 수 있어요
  let lbSteps = [], lbPos = 0;
  const lbPrev = $("#lobbyPrev"), lbNext = $("#lobbyNext");
  function lbSetWho(who) {
    const solo = !!who;
    $("#lobbyCrew").classList.toggle("solo", solo);
    $("#lmMale").classList.toggle("keep", who === "male");
    $("#lmMale").classList.toggle("gone", who === "female");
    $("#lmFemale").classList.toggle("keep", who === "female");
    $("#lmFemale").classList.toggle("gone", who === "male");
    $("#lobbyChoices").classList.toggle("hide", solo);
  }
  function lbShow(animate) {
    const key = lbSteps[lbPos], isWho = key !== "greet";
    lbSetWho(isWho ? key : null);
    lbPrev.parentElement.hidden = lbPos === 0; // 첫 인사말(승무원 선택)에서는 화살표 숨김
    lbPrev.disabled = lbPos === 0;
    lbNext.disabled = lbPos >= lbSteps.length - 1;
    if (animate) { lbSay(LOBBY_SCRIPT[key], isWho ? () => lbMore.classList.add("show") : null); return; }
    clearInterval(lbTimer); lbTyping = false; lbDone = null;
    lbName.textContent = LOBBY_SCRIPT[key].name; lbFull = LOBBY_SCRIPT[key].text; lbText.textContent = lbFull;
    lbMore.classList.toggle("show", isWho);
  }
  function lobbyStart() {
    ["#lmMale", "#lmFemale"].forEach(s => $(s).classList.remove("keep", "gone"));
    lbSteps = ["greet"]; lbPos = 0; lbShow(true);
  }
  function lobbyStop() { clearInterval(lbTimer); lbTyping = false; }
  // ---------- 헐C 사공 천마 대화 ----------
  // 대사·선택지·이미지는 여기서 고쳐요. next = 눌렀을 때 이동할 단계, card = 왼쪽 위에 띄울 이미지(없으면 null)
  const CM = {
    greet: { text: "어서 오세요. 금성상회 사공 천마입니다. 금성상회의 무역선 Hull C에 오신 것을 환영합니다.\n궁금하신 내용이 있으시면 언제든 여쭤봐주세요.", card: null,
      choices: [{ next: "ref", label: "> 무역로를 짤 때 참고하는 게 있나요?" }, { next: "route", label: "> 추천 무역로가 있나요?" }, { next: "price", label: "> 5일장 시세표가 있다면서요?" }] },
    // pages가 있으면 ◀ ▶ 로 넘겨 보고, 마지막 쪽에서만 choices가 나와요
    ref: { card: null, pages: [
        "무역로는 UEX를 참고해서 짜고 있어요.\nUEX 시세는 플레이어들이 직접 제보한 값이라, 오래됐거나 잘못 올라온 제보도 있을 수 있어요.\n제보 시각과 신뢰도를 같이 보시고, 거래 직전에는 실시간 시세를 꼭 다시 확인해 주세요.",
        "인기가 많은 품목은 재고 변동이 특히 심해요.\nLaranite(라라나이트), Medical Supplies(의료품), Gold(금)이 그래요.\nUEX에서 보고 갔는데 가격, 재고, 수요량이 다를 수 있는 점은 고려해야 해요.",
        "스탠턴은 거대 기업들이 지배하고 치안이 유지돼서, 비교적 안전하게 무역할 수 있어요.\n반면 파이로는 무법지대라 스테이션 근처도 안전하지 않아요.\n닉스도 최근 해적과 반둘의 활동이 늘면서 점점 위험해지고 있어요."],
      choices: [{ next: "greet", label: "> 처음으로" }] },
    price: { text: "5일장 장부는 닷새마다 UEX 제보 시세로 뽑는 품목별 순위표예요.\n마진율, SCU당 이익, 유동성, 가격 안정성을 합친 점수 순으로 줄을 세웠어요.", card: "img/cm_ledger.webp",
      choices: [{ next: "trust", label: "> 신뢰도가 뭐에요?" }, { next: "greet", label: "> 처음으로" }] },
    trust: { text: "신뢰도는 UEX 제보가 얼마나 최근인지를 알려 드려요.\n높음은 24시간 이내 제보, 보통은 72시간 이내 제보예요.\n거래 직전에는 UEX 실시간 시세를 꼭 확인해 주세요.", card: "img/cm_ledger.webp",
      choices: [{ next: "greet", label: "> 처음으로" }] },
    route: { text: "수익금 10만 aUEC 이상 되는 길 위주로 골랐어요.\n모든 배는 화물칸을 가득 채웠을 때를 기준으로 했어요.", card: "img/cm_journal.webp",
      choices: [{ next: "money", label: "> 투자금과 수익금은 뭐가 달라요?" }, { next: "greet", label: "> 처음으로" }] },
    money: { text: "투자금은 화물칸을 가득 채우는 데 드는 돈이에요.\n수익금은 다 팔았을 때 예상되는 이익이고요. 팔면서 값이 내려가면 조금 줄 수 있어요.", card: "img/cm_journal.webp",
      choices: [{ next: "greet", label: "> 처음으로" }] }
  };
  const cmText = $("#cmText"), cmChoices = $("#cmChoices"), cmCard = $("#cmCard"), cmCardImg = $("#cmCardImg");
  const cmLight = $("#cmLightbox"), cmLightImg = $("#cmLightImg");
  const cmNav = $("#cmNav"), cmPrev = $("#cmPrev"), cmNext = $("#cmNext");
  let cmTimer = null, cmFull = "", cmTyping = false, cmKey = "greet", cmPage = 0;
  function cmFinish() { clearInterval(cmTimer); cmText.textContent = cmFull; cmTyping = false; }
  function cmShow(key, page) {
    cmKey = key; cmPage = page || 0; const s = CM[key];
    const pages = s.pages || [s.text], last = cmPage >= pages.length - 1;
    clearInterval(cmTimer); cmFull = pages[cmPage]; cmText.textContent = ""; cmTyping = true;
    if (s.card) { if (cmCardImg.getAttribute("src") !== s.card) { cmCardImg.src = s.card; cmCard.hidden = true; void cmCard.offsetWidth; } cmCard.hidden = false; }
    else cmCard.hidden = true;
    cmNav.hidden = pages.length < 2; cmChoices.classList.toggle("with-nav", pages.length > 1); cmPrev.disabled = cmPage === 0; cmNext.disabled = last;
    cmChoices.innerHTML = "";
    if (last) s.choices.forEach(c => { const b = document.createElement("button"); b.type = "button"; b.dataset.next = c.next; b.textContent = c.label; cmChoices.appendChild(b); });
    let i = 0;
    cmTimer = setInterval(() => { cmText.textContent = cmFull.slice(0, ++i); if (i >= cmFull.length) cmFinish(); }, 32);
  }
  cmPrev.addEventListener("click", () => { if (cmPage > 0) cmShow(cmKey, cmPage - 1); });
  cmNext.addEventListener("click", () => { const n = (CM[cmKey].pages || []).length; if (cmPage < n - 1) cmShow(cmKey, cmPage + 1); });
  function cmStart() { cmShow("greet"); }
  function cmStop() { clearInterval(cmTimer); cmTyping = false; cmLight.hidden = true; }
  $(".cm-dialog").addEventListener("click", e => { if (cmTyping && !e.target.closest("button")) cmFinish(); });
  cmChoices.addEventListener("click", e => { const b = e.target.closest("button"); if (b) cmShow(b.dataset.next); });
  cmCard.addEventListener("click", () => { cmLightImg.src = cmCardImg.src; cmLight.hidden = false; });
  cmLight.addEventListener("click", () => { cmLight.hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") cmLight.hidden = true; });

  $(".lobby-dialog").addEventListener("click", e => { if (lbTyping && !e.target.closest("button")) lbFinish(); });
  lbPrev.addEventListener("click", () => { if (lbPos > 0) { lbPos--; lbShow(false); } });
  lbNext.addEventListener("click", () => { if (lbPos < lbSteps.length - 1) { lbPos++; lbShow(false); } });
  $("#lobbyChoices").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    lbSteps = lbSteps.slice(0, lbPos + 1); lbSteps.push(b.dataset.who); lbPos++;
    lbShow(true);
  });

  go("home");
})();
