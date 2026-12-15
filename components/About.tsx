import { SITE } from "@/lib/site";
import Reveal from "./Reveal";
import SectionShell from "./SectionShell";

const STATS = [
  { value: "9", unit: "年", label: "開発経験" },
  { value: "44", unit: "", label: "担当案件" },
  { value: "2〜20", unit: "名", label: "チーム規模" },
];

const TECH =
  "TypeScript / Next.js / React、PHP / Laravel、AWS(サーバーレス・IaC)、React Native / Flutter、Supabase、LINE(LIFF)";

export default function About() {
  return (
    <SectionShell
      id="about"
      no="04"
      code="04"
      label="About"
      title="Arti について"
      watermark="ARTIGIANO"
      watermarkSide="left"
      className="pt-16 pb-20 sm:pt-28 sm:pb-28"
    >
      <Reveal
        as="div"
        className="max-w-2xl text-[0.95rem] leading-[1.95] text-sumi/90 sm:text-base"
      >
        <p>
          Arti は、イタリア語で職人を意味する Artigiano(アルティジャーノ)から取りました。要件を聴き、構造を設計し、動くものを納める。
        </p>
      </Reveal>

      <Reveal
        as="div"
        delay={80}
        className="mt-10 max-w-2xl border-t border-aitetsu/15 pt-8"
      >
        <p className="text-aitetsu">
          <span className="text-xs text-aitetsu/70">代表</span>
          <span className="ml-3 text-lg font-medium tracking-wide">
            {SITE.representative}
          </span>
          <span className="ml-2 font-montserrat text-xs tracking-wider text-aitetsu/70">
            ({SITE.representativeEn})
          </span>
        </p>
        <p className="mt-4 text-[0.95rem] leading-[1.95] text-sumi/90 sm:text-base">
          岡山の受託開発会社で約9年、業務システム・Webシステム・モバイルアプリの開発に携わり、エンジニアリーダー・PMとして要件定義から保守までを担当。2026年に独立し、Arti として活動しています。
        </p>
        <p className="mt-5 text-[0.8rem] leading-[1.85] text-sumi/75 sm:text-[0.85rem]">
          <span className="font-medium text-aitetsu">主な技術: </span>
          {TECH}
        </p>
      </Reveal>

      <Reveal
        as="dl"
        delay={120}
        className="mt-10 grid max-w-2xl grid-cols-3 gap-4 border-t border-aitetsu/15 pt-8"
      >
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse">
            <dt className="mt-1 text-xs text-aitetsu/70">{s.label}</dt>
            <dd className="font-montserrat text-2xl font-medium text-aitetsu sm:text-3xl">
              {s.value}
              <span className="text-shu">{s.unit}</span>
            </dd>
          </div>
        ))}
      </Reveal>
    </SectionShell>
  );
}
