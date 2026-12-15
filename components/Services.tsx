import Reveal from "./Reveal";
import SectionShell from "./SectionShell";

// 技術の分類ではなく、発注する側の課題の言葉で並べる
const SERVICES = [
  {
    no: "01",
    title: "Excelや紙で回している業務を、システムにしたい",
    body: "受発注・在庫・入出金、勤怠・日報、申請・承認など。いまの業務の流れを一緒に整理するところから始め、現場で使い続けられる仕組みに落とし込みます。",
  },
  {
    no: "02",
    title: "古くなったシステムを作り直したい",
    body: "既存システムのリプレイスと、クラウド(AWS)への移行。長年蓄積したデータを新しいシステムへ確実に移す「データ移行」を、設計から本番切替まで担当します。",
  },
  {
    no: "03",
    title: "アプリやLINEで、顧客や現場とつながりたい",
    body: "iOS / Android アプリ、LINE 上で完結するミニアプリ(LIFF)、Webシステムの新規開発。会員証・予約・日報入力など、使う人が迷わない画面をつくり、ストア申請まで伴走します。",
  },
  {
    no: "04",
    title: "社内にシステムが分かる人がいない",
    body: "要件定義・仕様書の作成、開発会社の選定や進行管理、技術面の相談役まで。発注する側の立場に立って、プロジェクトを前に進めます。要件定義だけのご依頼も承ります。",
  },
  {
    no: "05",
    title: "外注した開発が、途中で止まってしまった",
    body: "オフショア開発や他社に委託したシステムが完成しない、仕様どおりに動かない、担当者と連絡が取れない。そんな状態から、コードと仕様を読み解いて現状を整理し、完成・運用まで立て直します。",
  },
  {
    no: "06",
    title: "生成AIを、業務に組み込みたい",
    body: "社内のデータや資料に答えるAIアシスタント、既存の業務フローへの組み込みなど。試してみて終わりではなく、本番で使い続けられる形を目指します。",
  },
];

export default function Services() {
  return (
    <SectionShell
      id="services"
      no="01"
      code="01"
      label="Services"
      title="ご相談いただけること"
      watermark="OFFICINA"
      watermarkSide="right"
      className="pt-24 pb-16 sm:pt-40 sm:pb-24"
    >
      <ul className="border-t border-aitetsu/15">
        {SERVICES.map((s, i) => (
          <Reveal
            as="li"
            key={s.no}
            delay={i * 60}
            className="border-b border-aitetsu/15 py-6 sm:py-7"
          >
            <div className="flex gap-5 sm:gap-7">
              <span className="w-6 shrink-0 font-montserrat text-sm font-semibold tracking-wider text-shu">
                {s.no}
              </span>
              <div>
                <h3 className="text-base font-medium text-aitetsu sm:text-lg">
                  {s.title}
                </h3>
                <p className="mt-2 text-[0.9rem] leading-[1.9] text-sumi/85 sm:text-[0.95rem]">
                  {s.body}
                </p>
              </div>
            </div>
          </Reveal>
        ))}
      </ul>

      <Reveal
        as="aside"
        delay={120}
        className="mt-10 border-l-2 border-shu bg-aitetsu/[0.03] py-4 pr-4 pl-5 sm:pl-6"
      >
        <p className="text-sm font-medium text-aitetsu">体制について</p>
        <p className="mt-1.5 text-[0.85rem] leading-[1.9] text-sumi/85 sm:text-[0.9rem]">
          案件の規模に応じて、信頼できるエンジニアとチームを組んで対応します。お客様との窓口、設計、品質の責任は、代表の槇原が一貫して持ちます。
        </p>
      </Reveal>
    </SectionShell>
  );
}
