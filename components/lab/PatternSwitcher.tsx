import Link from "next/link";
import { PATTERNS, PATTERN_LABELS, type Pattern } from "./patterns";

/** lab 専用のパターン切替UI(画面右下) */
export default function PatternSwitcher({
  current,
  available,
  note,
}: {
  current: Pattern;
  available: readonly Pattern[];
  note?: string;
}) {
  return (
    <nav
      aria-label="演出パターンの切り替え"
      className="fixed right-3 bottom-3 z-[60] flex flex-col items-end gap-1 sm:right-5 sm:bottom-5"
    >
      {note && (
        <p className="rounded-sm bg-aitetsu px-2 py-1 text-[0.65rem] leading-none text-nama">{note}</p>
      )}
      <div className="flex gap-1 rounded-sm border border-aitetsu/25 bg-nama/95 p-1 text-[0.7rem] shadow-sm backdrop-blur">
      {PATTERNS.map((p) => {
        const ready = available.includes(p);
        const active = p === current;
        return (
          <Link
            key={p}
            href={`/lab/transitions?pattern=${p}`}
            aria-current={active ? "page" : undefined}
            className={`rounded-sm px-2.5 py-1.5 leading-none whitespace-nowrap transition-colors ${
              active ? "bg-aitetsu text-nama" : "text-aitetsu hover:bg-aitetsu/10"
            } ${ready ? "" : "opacity-50"}`}
          >
            {PATTERN_LABELS[p]}
            {!ready && "(準備中)"}
          </Link>
        );
      })}
      </div>
    </nav>
  );
}
