import type { Metadata, Viewport } from "next";
import { Montserrat, Noto_Sans_JP } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const title = "Arti｜岡山のシステム開発・アプリ開発 — 要件定義から運用まで";
const description =
  "岡山の受託開発 Arti。業務システム・Webシステム・モバイルアプリ・LINEミニアプリの開発を、要件定義から設計・開発・データ移行・運用保守まで一貫してお引き受けします。初回のご相談は無料です。";

// ブラウザの枠(iPhone Safari のステータスバー・ツールバーなど)の色。指定がないと Safari は
// ページ上下の色をスクロール中ずっと読み取って色を合わせ直すため、めくれる演出の負担になる
export const viewport: Viewport = {
  themeColor: "#F5F3EC",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  keywords: [
    "岡山 システム開発",
    "岡山 アプリ開発",
    "岡山 受託開発",
    "業務システム開発",
    "システムリプレイス",
    "データ移行",
    "要件定義",
    "LINEミニアプリ",
    "Arti",
    "槇原瑛",
  ],
  authors: [{ name: SITE.representativeEn }],
  creator: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: SITE.url,
    siteName: SITE.name,
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

// 構造化データ(JSON-LD)。事業者情報は lib/site.ts から組み立てる。
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${SITE.url}/#organization`,
  name: SITE.name,
  alternateName: SITE.nameKana,
  url: SITE.url,
  email: SITE.email,
  description,
  logo: `${SITE.url}/logo-lockup.png`,
  image: `${SITE.url}/logo-lockup.png`,
  address: {
    "@type": "PostalAddress",
    addressRegion: SITE.region,
    addressLocality: SITE.locality.replace(SITE.region, ""),
    addressCountry: "JP",
  },
  areaServed: [
    { "@type": "AdministrativeArea", name: "岡山県" },
    { "@type": "Country", name: "日本" },
  ],
  founder: {
    "@type": "Person",
    name: SITE.representative.replace(/\s/g, ""),
    alternateName: SITE.representativeEn,
  },
  knowsAbout: [
    "業務システム開発",
    "Webシステム開発",
    "モバイルアプリ開発",
    "LINEミニアプリ(LIFF)開発",
    "システムリプレイス",
    "データ移行",
    "要件定義",
    "プロジェクトマネジメント",
    "AWS",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${montserrat.variable} ${notoSansJP.variable} h-full`}
    >
      <body className="min-h-full">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <noscript>
          {/* JS 無効時はフェードイン用の初期非表示を解除 */}
          <style>{`.reveal{opacity:1 !important;transform:none !important;}`}</style>
        </noscript>
        {/* 図面の外周フレーム: 「一枚の図面の中にいる」構造 */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-3 z-30 border border-aitetsu/20 sm:inset-4"
        />
        {children}
      </body>
    </html>
  );
}
