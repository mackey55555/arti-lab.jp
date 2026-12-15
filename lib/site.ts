/**
 * 事業者情報の単一ソース。
 * 法人化・移転などで情報が変わるときは、このファイルだけを差し替える。
 * 所在地は市区町村までに留め、番地は載せない。
 */
export const SITE = {
  url: "https://arti-lab.jp",
  name: "Arti",
  nameKana: "アルティ",
  representative: "槇原 瑛",
  representativeEn: "Akira Makihara",
  locality: "岡山県岡山市",
  region: "岡山県",
  email: "a.makihara@arti-lab.jp",
  invoiceNumber: "T8810962197180",
  business: "業務システム・Webシステム・モバイルアプリの受託開発、要件定義・PM支援",
} as const;
