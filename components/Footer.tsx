import Link from "next/link";
import { SITE } from "@/lib/site";
import { Monogram } from "./Logo";

const INFO = [
  { term: "屋号", desc: `${SITE.name}（${SITE.nameKana}）` },
  { term: "代表", desc: SITE.representative },
  { term: "所在地", desc: SITE.locality },
  { term: "事業内容", desc: SITE.business },
  { term: "適格請求書発行事業者登録番号", desc: SITE.invoiceNumber },
];

export default function Footer() {
  return (
    <footer className="relative z-10">
      {/* 上端の朱の一線(画面幅) */}
      <span aria-hidden className="block h-[2px] w-full bg-shu" />

      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <div className="flex flex-col items-center">
          <Monogram size={34} title="Arti モノグラム" />
        </div>

        {/* 事業者情報(lib/site.ts から読む) */}
        <dl className="mx-auto mt-8 grid max-w-2xl gap-x-6 gap-y-2.5 text-xs leading-relaxed sm:grid-cols-[auto_1fr]">
          {INFO.map((item) => (
            <div key={item.term} className="contents">
              <dt className="text-aitetsu/70">{item.term}</dt>
              <dd className="mb-2 text-sumi/85 sm:mb-0">{item.desc}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-col items-center gap-4 border-t border-aitetsu/15 pt-8">
          <Link
            href="/products/benchbook"
            className="label text-[0.65rem] text-aitetsu/80 transition-colors hover:text-shu"
          >
            Product&nbsp;&nbsp;/&nbsp;&nbsp;Benchbook
          </Link>
          <p className="label text-[0.65rem] text-aitetsu/70">© 2026 {SITE.name}</p>
        </div>
      </div>
    </footer>
  );
}
