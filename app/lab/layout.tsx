import type { Metadata } from "next";

// /lab 配下は試作用。検索エンジンに載せない(sitemap にも載せない)。
// robots.txt で Disallow すると noindex を読めなくなるため、meta robots で指定する。
export const metadata: Metadata = {
  title: "Lab | Arti",
  robots: { index: false, follow: false },
};

export default function LabLayout({ children }: { children: React.ReactNode }) {
  return children;
}
