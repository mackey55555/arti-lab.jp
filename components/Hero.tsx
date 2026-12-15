import { Monogram } from "./Logo";

export default function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[92svh] flex-col items-center justify-center px-5 pt-24 pb-12 text-center"
    >
      <div className="reveal is-visible flex flex-col items-center">
        <Monogram
          size={160}
          priority
          className="h-auto w-[128px] sm:w-[156px]"
          title="Arti モノグラム"
        />

        <p className="label mt-10 text-[0.65rem] text-aitetsu/70 sm:text-[0.7rem]">
          OKAYAMA&nbsp;&nbsp;/&nbsp;&nbsp;SYSTEM DEVELOPMENT
        </p>

        <h1 className="mt-4 leading-[1.35] font-medium tracking-[0.04em] text-aitetsu [font-size:clamp(2rem,5vw,3.2rem)]">
          つくるを、一貫して。
        </h1>

        <p className="mt-6 max-w-xl text-[0.95rem] leading-[1.9] text-sumi/85 sm:text-base">
          業務システム・アプリの受託開発。
          <wbr />
          要件定義から開発、データ移行、運用保守まで、
          <wbr />
          岡山から一貫してお引き受けします。
        </p>

        {/* 朱の一線 */}
        <span aria-hidden className="mt-8 block h-[2px] w-10 rounded-full bg-shu" />

        <div className="mt-10 flex w-full max-w-xs flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:justify-center sm:gap-4">
          <a
            href="#contact"
            className="inline-flex items-center justify-center rounded-sm border border-shu bg-shu px-8 py-3.5 text-sm font-medium tracking-wide text-nama shadow-sm transition-colors duration-200 hover:border-[#a8481b] hover:bg-[#a8481b]"
          >
            無料で相談する
          </a>
          <a
            href="#works"
            className="inline-flex items-center justify-center rounded-sm border border-aitetsu px-8 py-3.5 text-sm font-medium tracking-wide text-aitetsu transition-colors duration-200 hover:bg-aitetsu hover:text-nama"
          >
            実績を見る
          </a>
        </div>
      </div>
    </section>
  );
}
