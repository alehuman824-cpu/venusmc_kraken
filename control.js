// 청해진 관제: /청해진운행 · /청해진정비 · /청해진폐쇄
// 상태는 D1(kraken_state)에 저장하고, 안내와 기록은 봇(DISCORD_BOT_TOKEN)이 채널에 올려요.
// 아래 ID들은 비밀 값이 아니에요.
const ANNOUNCE_CHANNEL = "1572672215890272296";
const LOG_CHANNEL = "1578063105466826813";
const OPERATOR_ROLES = ["1572314191145214022", "1572315208716783636", "1572667178929492090"]; // 상회장, 대등, 화랑

const SYSTEMS = [["스탠턴 (Stanton)", "Stanton"], ["파이로 (Pyro)", "Pyro"], ["닉스 (Nyx)", "Nyx"]];
const base = { type: 1, contexts: [0], integration_types: [0] };
const dateOpt = (name, description) => ({ type: 3, name, description, required: true, max_length: 12 });

export const CONTROL_COMMANDS = [
  { ...base, name: "청해진운행", description: "청해진 운행 시작·위치 변경 안내 (운영진)", options: [
    { type: 3, name: "시스템", description: "현재 시스템", required: true, choices: SYSTEMS.map(([name, value]) => ({ name, value })) },
    { type: 3, name: "장소", description: "직접 입력 (예: Seraphim Station 인근)", required: true, max_length: 60 },
  ] },
  { ...base, name: "청해진정비", description: "청해진 정비 안내 (운영진)", options: [
    dateOpt("정비시작일", "예: 2026.12.05"),
    dateOpt("정비종료일", "예: 2026.12.07 또는 미정"),
  ] },
  { ...base, name: "청해진폐쇄", description: "청해진 운영 폐쇄 안내 (운영진)", options: [
    { type: 3, name: "사유", description: "폐쇄 사유 (사이트에 공개돼요)", required: true, max_length: 100 },
    dateOpt("폐쇄시작일", "예: 2026.12.10"),
    dateOpt("폐쇄종료일", "예: 2026.12.20 또는 미정"),
  ] },
];
export const CONTROL_NAMES = CONTROL_COMMANDS.map((c) => c.name);

// ---------- 일시: 인게임일시(실제일시), 한국 시간. 인게임 연도 = 실제 연도 + 930 ----------
const KST = 9 * 3600 * 1000;
const two = (n) => String(n).padStart(2, "0");
const both = (y, rest) => `${y + 930}.${rest} (${y}.${rest})`;
export const fmtDate = (iso) => (iso ? both(Number(iso.slice(0, 4)), iso.slice(5).replace("-", ".")) : "미정");
export const fmtTime = (ms) => {
  const d = new Date(ms + KST);
  return both(d.getUTCFullYear(), `${two(d.getUTCMonth() + 1)}.${two(d.getUTCDate())} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`);
};
const dayStart = (iso) => Date.parse(iso + "T00:00:00+09:00");

// "2026.12.05" -> "2026-12-05". 틀리면 null
export function parseDate(v) {
  const m = String(v ?? "").trim().match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})\.?$/);
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number);
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (y < 2020 || y > 2100 || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return `${y}-${two(mo)}-${two(d)}`;
}

// ---------- 상태 ----------
const initTable = (db) => db.prepare(
  "CREATE TABLE IF NOT EXISTS kraken_state (id INTEGER PRIMARY KEY, mode TEXT NOT NULL, system TEXT, place TEXT, reason TEXT, start_date TEXT, end_date TEXT, hold INTEGER NOT NULL DEFAULT 0, updated_by TEXT, updated_at INTEGER NOT NULL)"
).run();

// 첫 명령 전에는 '제작 및 정비중'이라 착륙을 받지 않아요.
const INITIAL = { initial: true, mode: "정비", system: "Stanton", place: null, hold: 1 };

export async function readState(db, now = Date.now()) {
  await initTable(db);
  const row = (await db.prepare("SELECT * FROM kraken_state WHERE id = 1").first()) || INITIAL;
  const stopped = row.mode !== "운행";
  // 예약: 시작일 0시(한국 시간) 전에는 착륙을 받아요. 이미 막혀 있던 상태(hold)면 계속 막아요.
  const blocked = stopped && (!!row.hold || !row.start_date || now >= dayStart(row.start_date));
  return { ...row, blocked, pending: stopped && !blocked };
}

export const blockedText = (s) =>
  `청해진이 ${s.mode === "폐쇄" ? "운영 폐쇄" : "정비"} 중이라 착륙 신청을 받지 않아요. 이륙 신고는 할 수 있어요.`;

// 사이트에 내려주는 모양 (담당자는 보내지 않아요)
export const publicState = (s) => ({
  mode: s.mode, blocked: s.blocked, pending: s.pending, initial: !!s.initial,
  system: s.system || null, place: s.place || null, reason: s.mode === "폐쇄" ? s.reason : null,
  period: s.start_date ? `${fmtDate(s.start_date)} ~ ${fmtDate(s.end_date)}` : null,
  updated: s.updated_at ? fmtTime(s.updated_at) : null,
});

// ---------- 디스코드 메시지 (Components V2: 글 → 카드 → 글) ----------
const V2 = 1 << 15;
const txt = (content) => ({ type: 10, content });
const line = { type: 14, divider: true, spacing: 1 };
const card = (color, parts) => ({ type: 17, accent_color: color, components: parts });
const md = (s) => String(s ?? "").replace(/([\\*_~`|>#\[\]<])/g, "\\$1");
const field = (label, value) => txt(`**${label}**\n> ${value.split("\n").join("\n> ")}`);
const where = (system, place) => (place ? `${system} › **${md(place)}**` : "정보 없음");

const notice = (userId, second, color, parts) => ({
  flags: V2,
  allowed_mentions: { parse: [] }, // 담당자 언급은 이름만 보이고 알림은 안 가요
  components: [
    txt(`안녕하십니까. 상회원 여러분, 관제사 완도입니다.\n${second}`),
    card(color, parts),
    txt(`문의는 담당자(<@${userId}>)님에게 해주시면 감사하겠습니다.`),
  ],
});
const STOP_LINE = field("🛬 착륙 · 🛫 이륙", "❌ 착륙 신청 불가 · ✅ 이륙 가능");

export function buildNotice({ kind, userId, now, system, place, prev, reason, start, end, used }) {
  if (kind === "운행") {
    return notice(userId, "현재 청해진이 운행을 시작합니다.", 0x4cc38a, [
      txt("### 🚀 청해진 운행 안내"),
      field("📍 현재 위치", where(system, place)),
      field("🕘 운행 시각", fmtTime(now)),
      field("⚓ 패드", `소형 1~4 · 중형 5·6\n현재 ${used}/6 사용 중`),
      line,
      txt("-# 착륙 `/착륙` · 이륙 `/이륙` · 패드 확인 `/패드현황` · 함선 확인 `/함선정보`"),
    ]);
  }
  if (kind === "위치변경") {
    return notice(userId, "청해진 위치 변경을 안내드립니다.", 0x5b8def, [
      txt("### 🧭 청해진 위치 변경 안내"),
      field("📍 현재 위치", where(system, place)),
      field("↩️ 이전 위치", where(prev.system, prev.place)),
      field("🕘 변경 시각", fmtTime(now)),
      line,
      txt("-# 착륙 전 `/패드현황`으로 빈 패드를 확인해 주십시오."),
    ]);
  }
  const period = field(`🗓️ ${kind} 기간`, `시작 ${fmtDate(start)}\n종료 ${fmtDate(end)}`);
  if (kind === "정비") {
    return notice(userId, "청해진 정비 일정을 안내드립니다.", 0xf0b232, [
      txt("### 🔧 청해진 정비 안내"), period, STOP_LINE, line,
      txt("-# 패드에 계신 분은 `/이륙`으로 신고해 주십시오."),
    ]);
  }
  return notice(userId, "청해진 운영 폐쇄를 안내드립니다.", 0xe5534b, [
    txt("### ⛔ 청해진 운영 폐쇄 안내"), field("📝 사유", md(reason)), period, STOP_LINE, line,
    txt("-# 패드에 계신 분은 `/이륙`으로 신고해 주십시오. 운행이 재개되면 다시 안내드리겠습니다."),
  ]);
}

async function post(env, channel, body) {
  try {
    const r = await fetch(`https://discord.com/api/v10/channels/${channel}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bot ${env.DISCORD_BOT_TOKEN}` },
      body: JSON.stringify(body),
    });
    if (r.ok) return null;
    console.log("discord post failed", channel, r.status, await r.text());
    return String(r.status);
  } catch (e) {
    console.log("discord post error", channel, String(e));
    return "연결 실패";
  }
}

// ---------- 명령 처리 ----------
const json = (obj) => new Response(JSON.stringify(obj), { headers: { "Content-Type": "application/json" } });
const say = (content) => json({ type: 4, data: { content, flags: 64, allowed_mentions: { parse: [] } } });
const oneLine = (v, n) => String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);

async function apply(env, cmd, userId, now) {
  const prev = await readState(env.DB, now);
  const next = { mode: cmd.mode, system: prev.system, place: prev.place, reason: cmd.reason || null,
    start: cmd.start || null, end: cmd.end || null, hold: cmd.mode !== "운행" && prev.blocked ? 1 : 0 };
  if (cmd.mode === "운행") { next.system = cmd.system; next.place = cmd.place; }

  await env.DB.prepare(
    "INSERT INTO kraken_state (id, mode, system, place, reason, start_date, end_date, hold, updated_by, updated_at) VALUES (1, ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9) " +
    "ON CONFLICT(id) DO UPDATE SET mode=?1, system=?2, place=?3, reason=?4, start_date=?5, end_date=?6, hold=?7, updated_by=?8, updated_at=?9"
  ).bind(next.mode, next.system, next.place, next.reason, next.start, next.end, next.hold, userId, now).run();

  const moved = cmd.mode === "운행" && !prev.initial && !prev.blocked && prev.place &&
    (prev.system !== next.system || prev.place !== next.place);
  const kind = moved ? "위치변경" : cmd.mode;
  let used = 0;
  if (kind === "운행") {
    try { used = (await env.DB.prepare("SELECT COUNT(*) AS n FROM pads WHERE expires_at > ?").bind(now).first())?.n || 0; } catch { /* 패드 표가 아직 없으면 0 */ }
  }
  const failNotice = await post(env, ANNOUNCE_CHANNEL, buildNotice({ ...next, kind, userId, now, prev, used }));

  const detail = cmd.mode === "운행"
    ? `${where(next.system, next.place)}${moved ? ` (이전: ${where(prev.system, prev.place)})` : ""}`
    : `${cmd.mode} 기간 ${fmtDate(next.start)} ~ ${fmtDate(next.end)}${next.reason ? `\n사유: ${md(next.reason)}` : ""}`;
  const failLog = await post(env, LOG_CHANNEL, {
    flags: V2, allowed_mentions: { parse: [] },
    components: [card(0x80848e, [
      txt("### 📝 청해진 상태 변경 기록"),
      txt(`**${prev.mode} → ${next.mode}**\n${detail}\n실행 <@${userId}> · ${fmtTime(now)}${failNotice ? `\n⚠️ 안내 채널 게시 실패 (${failNotice})` : ""}`),
    ])],
  });

  let msg = `✅ 청해진 상태를 '${next.mode}'(으)로 바꿨어요. 사이트에도 반영돼요.`;
  if (next.mode !== "운행" && !next.hold && now < dayStart(next.start)) msg += `\n착륙 차단은 ${fmtDate(next.start)} 0시부터예요.`;
  msg += failNotice ? `\n⚠️ 안내 채널 게시에 실패했어요 (${failNotice}). 봇의 채널 권한을 확인해 주세요.` : "\n안내 채널에 게시했어요.";
  if (failLog) msg += `\n⚠️ 로그 채널 기록에 실패했어요 (${failLog}).`;
  return msg;
}

export async function handleControl(it, env, ctx) {
  const roles = it.member?.roles || [];
  if (!roles.some((r) => OPERATOR_ROLES.includes(r))) return say("❌ 상회장, 대등, 화랑만 쓸 수 있는 명령이에요.");
  if (!env.DB || !env.DISCORD_BOT_TOKEN) return say("❌ 저장소나 봇 토큰 설정이 빠져 있어요.");

  const o = Object.fromEntries((it.data.options || []).map((x) => [x.name, x.value]));
  const name = it.data.name;
  let cmd;
  if (name === "청해진운행") {
    const system = SYSTEMS.find(([, v]) => v === o["시스템"])?.[1];
    const place = oneLine(o["장소"], 60);
    if (!system || !place) return say("❌ 시스템과 장소를 입력해 주세요.");
    cmd = { mode: "운행", system, place };
  } else {
    const mode = name === "청해진정비" ? "정비" : "폐쇄";
    const start = parseDate(o[`${mode}시작일`]);
    const endRaw = String(o[`${mode}종료일`] ?? "").trim();
    const end = endRaw === "미정" ? null : parseDate(endRaw);
    if (!start) return say(`❌ ${mode}시작일은 \`2026.12.05\` 형식으로 입력해 주세요. (실제 날짜)`);
    if (endRaw !== "미정" && !end) return say(`❌ ${mode}종료일은 \`2026.12.07\` 형식이나 \`미정\`으로 입력해 주세요.`);
    if (end && end < start) return say("❌ 종료일이 시작일보다 빨라요.");
    const reason = mode === "폐쇄" ? oneLine(o["사유"], 100) : null;
    if (mode === "폐쇄" && !reason) return say("❌ 폐쇄 사유를 입력해 주세요.");
    cmd = { mode, start, end, reason };
  }

  const userId = it.member.user.id;
  // 디스코드는 3초 안에 답해야 해서, 먼저 '처리 중'으로 답하고 이어서 처리해요.
  ctx.waitUntil((async () => {
    let content;
    try { content = await apply(env, cmd, userId, Date.now()); }
    catch (e) { console.log("control failed", String(e)); content = "❌ 처리하지 못했어요. 잠시 뒤에 다시 해주세요."; }
    await fetch(`https://discord.com/api/v10/webhooks/${it.application_id}/${it.token}/messages/@original`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
    });
  })());
  return json({ type: 5, data: { flags: 64 } });
}
