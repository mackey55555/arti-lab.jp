import {
  BUDGETS,
  CATEGORIES,
  FIELD_MAX,
  MESSAGE_MAX,
  MIN_ELAPSED_MS,
  TIMINGS,
  type ContactErrors,
} from "@/lib/contact";

/** Discord の embed description の上限(4096)に余裕を持たせた切り詰め位置 */
const DESCRIPTION_MAX = 3500;
/**
 * Discord は日本語の長文(3,500字 ≒ 10KB)を 413 で拒否することがある(実測)。
 * そのときは本文を UTF-8 のバイト数でこの順に短くして再送する。
 */
const RETRY_DESCRIPTION_BYTES = [4000, 2000];
const OMITTED = "…（以下省略）";
/** 本文中の URL がこの数以上なら、通知タイトルに [要確認] を付ける */
const SUSPICIOUS_URL_COUNT = 3;
/** リクエストボディの上限(バイト)。本文 5,000 字 + 他項目に十分な大きさ */
const BODY_MAX_BYTES = 64 * 1024;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"?&#]+@[^\s@<>()[\]\\,;:"?&#]+\.[^\s@<>()[\]\\,;:"?&#]+$/;
const URL_RE = /https?:\/\/|www\./gi;

const REPLY_SUBJECT = "Re: arti-lab.jp へのご相談について";

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

/** 文字の途中で切らないように、UTF-8 で maxBytes 以内に収まる先頭部分を返す */
function truncateBytes(text: string, maxBytes: number): string {
  const encoder = new TextEncoder();
  let bytes = 0;
  let out = "";
  for (const ch of text) {
    bytes += encoder.encode(ch).length;
    if (bytes > maxBytes) break;
    out += ch;
  }
  return out;
}

function json(body: unknown, status = 200) {
  return Response.json(body, { status });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > BODY_MAX_BYTES) {
    return json({ error: "payload_too_large" }, 413);
  }

  let raw: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error();
    raw = parsed as Record<string, unknown>;
  } catch {
    return json({ error: "invalid_request" }, 400);
  }

  // スパム対策: honeypot に値がある / 表示から送信までが短すぎる → 成功を装って捨てる
  const elapsed = Number(raw.elapsed);
  if (str(raw.website) !== "" || !Number.isFinite(elapsed) || elapsed < MIN_ELAPSED_MS) {
    return json({ ok: true });
  }

  const data = {
    name: str(raw.name),
    company: str(raw.company),
    email: str(raw.email),
    phone: str(raw.phone),
    category: str(raw.category),
    budget: str(raw.budget),
    timing: str(raw.timing),
    message: str(raw.message),
  };

  const errors: ContactErrors = {};
  if (!data.name) errors.name = "お名前を入力してください。";
  if (!data.email) errors.email = "メールアドレスを入力してください。";
  else if (!EMAIL_RE.test(data.email))
    errors.email = "メールアドレスの形式が正しくありません。";
  if (!(CATEGORIES as readonly string[]).includes(data.category))
    errors.category = "ご相談の種類を選択してください。";
  if (data.budget && !(BUDGETS as readonly string[]).includes(data.budget))
    errors.budget = "ご予算感の選択肢が正しくありません。";
  if (data.timing && !(TIMINGS as readonly string[]).includes(data.timing))
    errors.timing = "ご希望の時期の選択肢が正しくありません。";
  if (!data.message) errors.message = "ご相談内容を入力してください。";
  else if (data.message.length > MESSAGE_MAX)
    errors.message = `ご相談内容は${MESSAGE_MAX.toLocaleString()}字以内で入力してください。`;
  for (const key of ["name", "company", "email", "phone"] as const) {
    if (!errors[key] && data[key].length > FIELD_MAX) {
      errors[key] = `${FIELD_MAX}字以内で入力してください。`;
    }
  }
  if (Object.keys(errors).length > 0) {
    return json({ error: "validation", errors }, 400);
  }

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error("[contact] CONTACT_WEBHOOK_URL is not set");
    return json({ error: "unavailable" }, 503);
  }

  const urlCount = data.message.match(URL_RE)?.length ?? 0;
  const descriptions = [
    data.message.length > DESCRIPTION_MAX
      ? `${data.message.slice(0, DESCRIPTION_MAX)}${OMITTED}`
      : data.message,
    ...RETRY_DESCRIPTION_BYTES.map((max) => {
      const cut = truncateBytes(data.message, max);
      return cut.length < data.message.length ? `${cut}${OMITTED}` : cut;
    }),
  ];
  const mailto = `mailto:${data.email}?subject=${encodeURIComponent(REPLY_SUBJECT)}`;
  const orDash = (v: string) => v || "—";

  const buildPayload = (description: string) => ({
    // 本文中の @everyone / @here / ユーザー・ロールのメンションを無効化する
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: `${urlCount >= SUSPICIOUS_URL_COUNT ? "[要確認] " : ""}ご相談: ${data.category}`,
        description,
        color: 0xc35823,
        fields: [
          { name: "お名前", value: data.name, inline: true },
          { name: "会社・団体名", value: orDash(data.company), inline: true },
          { name: "メール", value: data.email, inline: false },
          { name: "電話", value: orDash(data.phone), inline: true },
          { name: "ご予算感", value: orDash(data.budget), inline: true },
          { name: "ご希望の時期", value: orDash(data.timing), inline: true },
          { name: "返信用リンク", value: mailto, inline: false },
        ],
        timestamp: new Date().toISOString(),
      },
    ],
  });

  // 長さが原因の拒否(413/400)のときだけ、本文を短くして再送する
  let lastDescription = "";
  for (const description of descriptions) {
    if (description === lastDescription) continue;
    lastDescription = description;
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(description)),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return json({ ok: true });
      // Webhook の URL はログに出さない
      console.error(`[contact] webhook responded ${res.status}`);
      if (res.status !== 413 && res.status !== 400) break;
    } catch (e) {
      console.error(`[contact] webhook request failed: ${(e as Error).name}`);
      break;
    }
  }

  return json({ error: "unavailable" }, 503);
}
