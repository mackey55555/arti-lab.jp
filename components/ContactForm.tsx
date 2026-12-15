"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  BUDGETS,
  CATEGORIES,
  FIELD_MAX,
  MESSAGE_MAX,
  TIMINGS,
  type ContactErrors,
  type ContactField,
} from "@/lib/contact";
import { SITE } from "@/lib/site";

type Status = "idle" | "sending" | "done" | "invalid" | "error";

const inputClass =
  "mt-2 block w-full rounded-sm border border-aitetsu/30 bg-white/70 px-3 py-2.5 text-[0.95rem] text-sumi transition-colors placeholder:text-sumi/40 focus:border-aitetsu focus:outline-none aria-[invalid=true]:border-shu";

function Field({
  id,
  label,
  required,
  error,
  children,
  className,
}: {
  id: ContactField;
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={`contact-${id}`} className="flex items-center gap-2 text-sm font-medium text-aitetsu">
        {label}
        {required ? (
          <span className="rounded-sm bg-shu px-1.5 py-px text-[0.65rem] font-medium text-nama">
            必須
          </span>
        ) : (
          <span className="text-[0.7rem] font-normal text-aitetsu/60">任意</span>
        )}
      </label>
      {children}
      {error && (
        <p id={`contact-${id}-error`} className="mt-1.5 text-xs text-shu">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactErrors>({});
  const shownAt = useRef(0);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (status === "done") doneRef.current?.focus();
  }, [status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setErrors({});

    const form = new FormData(e.currentTarget);
    const body = {
      ...Object.fromEntries(form.entries()),
      elapsed: Date.now() - shownAt.current,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setStatus("done");
        return;
      }
      if (res.status === 400) {
        const data = (await res.json().catch(() => ({}))) as { errors?: ContactErrors };
        if (data.errors && Object.keys(data.errors).length > 0) {
          setErrors(data.errors);
          setStatus("invalid");
          return;
        }
      }
      setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  const describedBy = (id: ContactField) =>
    errors[id] ? `contact-${id}-error` : undefined;
  const invalid = (id: ContactField) => (errors[id] ? true : undefined);

  if (status === "done") {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="border-l-2 border-shu bg-aitetsu/[0.03] py-5 pr-4 pl-5 focus:outline-none sm:pl-6"
      >
        <p className="text-[0.95rem] leading-[1.9] text-sumi/90">
          ご相談を受け付けました。内容を確認のうえ、ご入力のメールアドレスへ折り返しご連絡いたします。
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label="お名前" required error={errors.name}>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            maxLength={FIELD_MAX}
            autoComplete="name"
            aria-invalid={invalid("name")}
            aria-describedby={describedBy("name")}
            className={inputClass}
          />
        </Field>
        <Field id="company" label="会社・団体名" error={errors.company}>
          <input
            id="contact-company"
            name="company"
            type="text"
            maxLength={FIELD_MAX}
            autoComplete="organization"
            aria-invalid={invalid("company")}
            aria-describedby={describedBy("company")}
            className={inputClass}
          />
        </Field>
        <Field id="email" label="メールアドレス" required error={errors.email}>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            maxLength={FIELD_MAX}
            autoComplete="email"
            aria-invalid={invalid("email")}
            aria-describedby={describedBy("email")}
            className={inputClass}
          />
        </Field>
        <Field id="phone" label="電話番号" error={errors.phone}>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            maxLength={FIELD_MAX}
            autoComplete="tel"
            aria-invalid={invalid("phone")}
            aria-describedby={describedBy("phone")}
            className={inputClass}
          />
        </Field>
      </div>

      <Field id="category" label="ご相談の種類" required error={errors.category}>
        <select
          id="contact-category"
          name="category"
          required
          defaultValue=""
          aria-invalid={invalid("category")}
          aria-describedby={describedBy("category")}
          className={inputClass}
        >
          <option value="" disabled>
            選択してください
          </option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="budget" label="ご予算感" error={errors.budget}>
          <select
            id="contact-budget"
            name="budget"
            defaultValue={BUDGETS[0]}
            aria-invalid={invalid("budget")}
            aria-describedby={describedBy("budget")}
            className={inputClass}
          >
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </Field>
        <Field id="timing" label="ご希望の時期" error={errors.timing}>
          <select
            id="contact-timing"
            name="timing"
            defaultValue={TIMINGS[0]}
            aria-invalid={invalid("timing")}
            aria-describedby={describedBy("timing")}
            className={inputClass}
          >
            {TIMINGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="message" label="ご相談内容" required error={errors.message}>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={7}
          maxLength={MESSAGE_MAX}
          aria-invalid={invalid("message")}
          aria-describedby={describedBy("message")}
          className={`${inputClass} resize-y leading-[1.8]`}
        />
      </Field>

      {/* honeypot: 人には見えない入力欄。値が入っていたらサーバー側で捨てる */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">この欄は空欄のままにしてください</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div>
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex w-full items-center justify-center rounded-sm bg-shu px-10 py-3.5 text-sm font-medium tracking-wide text-nama shadow-sm transition-colors duration-200 hover:bg-[#a8481b] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {status === "sending" ? "送信中…" : "送信する"}
        </button>

        {/* 送信状態・エラーの通知(スクリーンリーダーに読み上げ) */}
        <div aria-live="polite" className="mt-4 text-sm leading-[1.8]">
          {status === "sending" && <p className="sr-only">送信しています。</p>}
          {status === "invalid" && (
            <p className="text-shu">入力内容に誤りがあります。各項目をご確認ください。</p>
          )}
          {status === "error" && (
            <p className="text-shu">
              送信できませんでした。お手数ですが、時間をおいて再度お試しいただくか、
              <a
                href={`mailto:${SITE.email}?subject=${encodeURIComponent("arti-lab.jp からのご相談")}`}
                className="underline decoration-shu decoration-2 underline-offset-4"
              >
                メール（{SITE.email}）
              </a>
              でご連絡ください。
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
