# arti-lab.jp

受託開発 Arti の公式サイト。
発注を検討している方が、相談先として判断するための1ページ完結の LP(問い合わせフォーム付き)。

Next.js (App Router) + TypeScript + Tailwind CSS v4 / Vercel デプロイ。
ページは静的生成、問い合わせ API(`/api/contact`)のみ動的。

## 開発

```bash
npm run dev     # 開発サーバ (http://localhost:3000)
npm run build   # 本番ビルド
npm run start   # 本番サーバ
```

## 環境変数

| 名前 | 用途 |
|---|---|
| `CONTACT_WEBHOOK_URL` | 問い合わせの通知先(Discord Webhook)。ローカルは `.env.local`、本番は Vercel の環境変数に設定する。**URL はリポジトリに書かない** |

未設定のときは問い合わせ API が 503 を返し、フォームにメールでの連絡先を表示する。

## 構成

```
app/
  layout.tsx           メタデータ・OGP・JSON-LD・フォント (Montserrat / Noto Sans JP)
  page.tsx             セクションの組み立て
  api/contact/route.ts 問い合わせ受付(入力チェック・スパム対策・Discord 通知)
  globals.css          デザイントークン(生成り/藍鉄/朱/墨)・reveal・ノイズ
  icon.svg             favicon(モノグラム)
  apple-icon.tsx       apple touch icon(next/og で生成)
  opengraph-image.tsx  OGP 1200×630(生成り地 + 横並びロゴ + 朱の一線)
  sitemap.ts / robots.ts
components/
  Header / Hero / Footer
  Services             01 ご相談いただけること
  Works                02 実績(データは lib/works.ts)
  Process              03 進め方
  About                04 Arti について
  Products             05 自社プロダクトとコミュニティ
  Contact              06 ご相談・お問い合わせ(フォームは ContactForm.tsx)
  Logo.tsx             public/ の実ロゴPNGを next/image で表示
  SectionShell.tsx     非対称2カラム枠(sticky表題欄 + 巨大番号 + 寸法線ディバイダ)
  Watermark.tsx        巨大欧文ウォーターマーク(視差 / reduced-motion 尊重)
  Reveal.tsx           IntersectionObserver フェードイン(reduced-motion 尊重)
lib/
  site.ts              事業者情報の単一ソース(屋号・所在地・登録番号など。法人化時はここを差し替える)
  works.ts             実績の一覧
  contact.ts           フォームの選択肢・文字数上限(フロント/API で共有)
public/
  logo-lockup.png      横並びロゴ(ヘッダー)
  logo-monogram.png    六角モノグラム(Hero/Footer/アイコン)
```

## デザイン

- カラーは名刺と共通(生成り #F5F3EC / 藍鉄 #545472 / 朱 #C35823 / 墨 #26241F)
- 「朱の一線」を全体のモチーフに。各見出し下・Hero・フッター上端に一本
- 生成り地で固定(ダークモード非対応)

## デプロイ (Vercel)

1. GitHub リポジトリ作成 → Vercel にインポート
2. ドメイン設定に `arti-lab.jp` / `www.arti-lab.jp` を追加
3. DNS にレコード追加:
   - apex: A レコード → Vercel 指定 IP
   - www: CNAME → `cname.vercel-dns.com`
   - **既存の MX / TXT(SPF・DKIM・DMARC・site-verification)は絶対に削除しない**(Google Workspace のメールが止まる)
4. www → apex のリダイレクトを Vercel 側で設定
