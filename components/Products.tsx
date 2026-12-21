import Link from "next/link";
import Reveal from "./Reveal";
import SectionShell from "./SectionShell";

type ProductLink = { label: string; href: string; external: boolean };

const ITEMS: { name: string; body: string; links: ProductLink[] }[] = [
  {
    name: "IT Streak",
    body: "IT資格の学習アプリ。App Storeで公開中。",
    links: [
      {
        label: "基本情報版",
        href: "https://apps.apple.com/jp/app/it-streak-%E5%9F%BA%E6%9C%AC%E6%83%85%E5%A0%B1%E6%8A%80%E8%A1%93%E8%80%85%E8%A9%A6%E9%A8%93/id6758322757",
        external: true,
      },
      {
        label: "Iパス版",
        href: "https://apps.apple.com/jp/app/it-streak-it%E3%83%91%E3%82%B9%E3%83%9D%E3%83%BC%E3%83%88%E5%AF%BE%E7%AD%96/id6760613886",
        external: true,
      },
    ],
  },
  {
    name: "Benchbook",
    body: "バスケットボールの控えスコアアプリ。App Storeで公開中。",
    links: [{ label: "詳しく見る", href: "/products/benchbook", external: false }],
  },
  {
    name: "ritocco",
    body: "AIで作ったデザインに、ピンでフィードバックできるレビューツール。Claude や ChatGPT とつながり、コメントを読んで直してもらえる。Webで公開中。",
    links: [{ label: "ritocco.jp", href: "https://ritocco.jp", external: true }],
  },
  {
    name: "ナイショ",
    body: "回答がほかの参加者に見えない日程調整。全員の回答を見られるのは幹事だけ。登録不要・無料。Webで公開中。",
    links: [
      { label: "naisho.arti-lab.jp", href: "https://naisho.arti-lab.jp", external: true },
      { label: "開発記事（Zenn）", href: "https://zenn.dev/mackey_55/articles/4875282995f082", external: true },
    ],
  },
  {
    name: "TechGuild",
    body: "岡山のエンジニアコミュニティを主宰（メンバー100名以上）。月例の座談会やハッカソンを開催。",
    links: [{ label: "techguild.jp", href: "https://techguild.jp", external: true }],
  },
];

const linkClass =
  "inline-flex items-center gap-1.5 text-sm text-aitetsu underline decoration-shu decoration-2 underline-offset-4 transition-colors hover:text-shu";

export default function Products() {
  return (
    <SectionShell
      id="products"
      no="05"
      code="05"
      label="Products"
      title="自社プロダクトとコミュニティ"
      watermark="GILDA"
      watermarkSide="right"
      className="pt-16 pb-20 sm:pt-28 sm:pb-28"
    >
      <Reveal
        as="p"
        className="text-[0.95rem] leading-[1.9] text-sumi/90 sm:text-base"
      >
        企画から公開まで、自分たちのプロダクトも作り、運用しています。
      </Reveal>

      <div className="mt-8 grid gap-10 sm:grid-cols-2 sm:gap-x-8">
        {ITEMS.map((item, i) => (
          <Reveal
            key={item.name}
            delay={i * 80}
            className="flex flex-col border-t-2 border-shu/70 pt-5"
          >
            <h3 className="font-montserrat text-lg font-medium tracking-wide text-aitetsu">
              {item.name}
            </h3>
            <p className="mt-3 grow text-[0.9rem] leading-[1.9] text-sumi/85">
              {item.body}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              {item.links.map((l) =>
                l.external ? (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {l.label}
                    <span aria-hidden>↗</span>
                  </a>
                ) : (
                  <Link key={l.href} href={l.href} className={linkClass}>
                    {l.label}
                    <span aria-hidden>→</span>
                  </Link>
                ),
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}
