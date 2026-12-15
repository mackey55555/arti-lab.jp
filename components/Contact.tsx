import { SITE } from "@/lib/site";
import ContactForm from "./ContactForm";
import Reveal from "./Reveal";
import SectionShell from "./SectionShell";

export default function Contact() {
  return (
    <SectionShell
      id="contact"
      no="06"
      code="06"
      label="Contact"
      title="ご相談・お問い合わせ"
      className="pt-16 pb-24 sm:pt-24 sm:pb-32"
    >
      <Reveal className="max-w-2xl">
        <p className="text-[0.95rem] leading-[1.9] text-sumi/90 sm:text-base">
          初回のご相談は無料です。要件が固まっていなくても構いません。いまの困りごとをそのままお聞かせください。
        </p>
      </Reveal>

      <div className="relative mt-10 max-w-2xl">
        <ContactForm />
        <p className="mt-8 text-xs leading-relaxed text-sumi/65">
          資料やRFPがある場合は、メール（
          <a
            href={`mailto:${SITE.email}`}
            className="underline decoration-aitetsu/40 underline-offset-2 hover:text-shu"
          >
            {SITE.email}
          </a>
          ）でもお送りいただけます。
        </p>
      </div>
    </SectionShell>
  );
}
