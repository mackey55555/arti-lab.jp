import { WORKS } from "@/lib/works";
import Reveal from "./Reveal";
import SectionShell from "./SectionShell";

export default function Works() {
  return (
    <SectionShell
      id="works"
      no="02"
      code="02"
      label="Works"
      title="実績"
      watermark="OPERE"
      watermarkSide="left"
      className="pt-16 pb-20 sm:pt-28 sm:pb-28"
    >
      <Reveal
        as="p"
        className="text-[0.95rem] leading-[1.9] text-sumi/90 sm:text-base"
      >
        代表の槇原がこれまでに担当した案件の一部です。
      </Reveal>

      <ul className="mt-8 grid gap-5 lg:grid-cols-2">
        {WORKS.map((w, i) => (
          <Reveal
            as="li"
            key={w.title}
            delay={(i % 2) * 80}
            className="flex flex-col border border-aitetsu/15 border-t-2 border-t-shu/70 bg-nama p-5 sm:p-6"
          >
            <p className="text-xs text-aitetsu/70">{w.industry}</p>
            <h3 className="mt-1.5 text-base leading-[1.6] font-medium text-aitetsu">
              {w.title}
            </h3>
            <p className="mt-3 text-[0.85rem] leading-[1.9] text-sumi/85">
              {w.body}
            </p>

            {w.result && (
              <div className="mt-4">
                <p className="text-xs font-medium tracking-wide text-shu">成果</p>
                <p className="mt-1 text-[0.85rem] leading-[1.8] text-sumi/90">
                  {w.result}
                </p>
              </div>
            )}

            <div className="mt-auto pt-5">
              <p className="sr-only">担当範囲</p>
              <ul className="flex flex-wrap gap-1.5">
                {w.roles.map((r) => (
                  <li
                    key={r}
                    className="rounded-sm border border-aitetsu/25 px-2 py-0.5 text-[0.7rem] leading-relaxed text-aitetsu/85"
                  >
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ul>

      <p className="mt-6 text-xs leading-relaxed text-sumi/60">
        守秘義務のため、社名・詳細は伏せて掲載しています。
      </p>
    </SectionShell>
  );
}
