import Reveal from "./Reveal";
import SectionShell from "./SectionShell";

const STEPS = [
  {
    title: "ご相談（無料）",
    body: "オンライン・対面どちらでも。まだ要件が固まっていない段階でもお気軽にどうぞ。",
  },
  {
    title: "ヒアリング・業務の整理",
    body: "いまの業務の流れと課題を伺い、システムにすべき範囲を一緒に整理します。",
  },
  {
    title: "ご提案・お見積り",
    body: "実現方法と費用感を、選択肢を添えてご提示します。要件定義・仕様書の作成だけのご依頼も承ります。",
  },
  {
    title: "開発",
    body: "定期的に、実際に動く画面を見ていただきながら進めます。途中での認識ずれを早い段階で解消します。",
  },
  {
    title: "リリース・運用保守",
    body: "本番公開とデータ移行のあとも、改修や機能追加まで継続して伴走します。",
  },
];

export default function Process() {
  return (
    <SectionShell
      id="process"
      no="03"
      code="03"
      label="Process"
      title="進め方"
      watermark="PROCESSO"
      watermarkSide="right"
      className="pt-16 pb-20 sm:pt-28 sm:pb-28"
    >
      <ol className="relative">
        {STEPS.map((s, i) => {
          const last = i === STEPS.length - 1;
          return (
            <Reveal
              as="li"
              key={s.title}
              delay={i * 60}
              className="relative flex gap-5 sm:gap-7"
            >
              {/* 番号 + 縦線(藍鉄) */}
              <div className="flex flex-col items-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-aitetsu/40 bg-nama font-montserrat text-sm font-semibold text-shu tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {!last && (
                  <span aria-hidden className="w-px flex-1 bg-aitetsu/35" />
                )}
              </div>

              <div className={last ? "pb-0" : "pb-8 sm:pb-10"}>
                <h3 className="pt-1.5 text-base font-medium text-aitetsu sm:text-lg">
                  {s.title}
                </h3>
                <p className="mt-2 text-[0.9rem] leading-[1.9] text-sumi/85 sm:text-[0.95rem]">
                  {s.body}
                </p>
              </div>
            </Reveal>
          );
        })}
      </ol>

      <Reveal
        as="p"
        delay={120}
        className="mt-10 border-t border-aitetsu/15 pt-6 text-[0.85rem] leading-[1.9] text-sumi/80 sm:text-[0.9rem]"
      >
        契約形態は、請負（成果物納品）・準委任（稼働ベース）のどちらにも対応します。
      </Reveal>
    </SectionShell>
  );
}
