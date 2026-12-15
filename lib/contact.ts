/** 問い合わせフォームの定義。フロント(ContactForm)とサーバー(api/contact)で共有する。 */

export const CATEGORIES = [
  "新規システム・アプリの開発",
  "既存システムの改修・作り直し",
  "要件定義・PM支援",
  "まだ決まっていない・相談したい",
  "その他",
] as const;

export const BUDGETS = [
  "未定",
  "〜100万円",
  "100〜300万円",
  "300〜1,000万円",
  "1,000万円〜",
] as const;

export const TIMINGS = [
  "未定",
  "できるだけ早く",
  "3ヶ月以内",
  "半年以内",
  "それ以降",
] as const;

/** ご相談内容の上限文字数 */
export const MESSAGE_MAX = 5000;
/** ご相談内容以外の項目の上限文字数 */
export const FIELD_MAX = 200;
/** フォーム表示からこれより早い送信は機械的な送信とみなして捨てる(ミリ秒) */
export const MIN_ELAPSED_MS = 3000;

export type ContactField =
  | "name"
  | "company"
  | "email"
  | "phone"
  | "category"
  | "budget"
  | "timing"
  | "message";

export type ContactErrors = Partial<Record<ContactField, string>>;
