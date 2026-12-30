"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { toIso } from "../lib/dates";

type ContactFormProps = {
  villas: readonly string[];
  initialVilla?: string;
  arrival: string;
  departure: string;
  onDatesChange: (arrival: string, departure: string) => void;
};

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

declare global {
  interface Window {
    grecaptcha: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, opts: { action: string }) => Promise<string>;
    };
  }
}

async function getRecaptchaToken(): Promise<string> {
  if (!SITE_KEY || typeof window === "undefined" || !window.grecaptcha) return "";
  return new Promise((resolve) => {
    window.grecaptcha.ready(() => {
      window.grecaptcha.execute(SITE_KEY, { action: "contact" }).then(resolve);
    });
  });
}

export function ContactForm({ villas, initialVilla, arrival, departure, onDatesChange }: ContactFormProps) {
  const t = useTranslations("contact");
  const tBooking = useTranslations("booking");
  const [villa, setVilla] = React.useState(initialVilla ?? villas[0] ?? "");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [honeypot, setHoneypot] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "sending" | "success" | "error">("idle");

  React.useEffect(() => {
    if (!SITE_KEY) return;
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${SITE_KEY}`;
    script.async = true;
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const wrongOrder = arrival !== "" && departure !== "" && departure <= arrival;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || wrongOrder) return;

    setStatus("sending");
    try {
      const recaptchaToken = await getRecaptchaToken();
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ villa, arrival, departure, name, email, message, recaptchaToken, website: honeypot }),
      });

      if (!response.ok) {
        setStatus("error");
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="relative grid gap-x-5 gap-y-5 sm:grid-cols-2">
      {/* Honeypot: hidden from humans, bots fill it and get silently rejected */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <input
          type="text"
          name="website"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <Field label={t("villaLabel")} wide>
        <select value={villa} onChange={(event) => setVilla(event.target.value)} className="field">
          {villas.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </Field>
      <Field label={tBooking("arrival")}>
        <input
          type="date"
          min={toIso(new Date())}
          value={arrival}
          onChange={(event) => onDatesChange(event.target.value, departure)}
          className="field"
        />
      </Field>
      <Field label={tBooking("departure")}>
        <input
          type="date"
          min={arrival || toIso(new Date())}
          value={departure}
          onChange={(event) => onDatesChange(arrival, event.target.value)}
          className="field"
        />
      </Field>
      {wrongOrder && (
        <p role="alert" className="font-semibold text-vesna sm:col-span-2">
          {tBooking("order")}
        </p>
      )}
      <Field label={t("nameLabel")}>
        <input value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" className="field" />
      </Field>
      <Field label={t("yourEmailLabel")}>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
          className="field"
        />
      </Field>
      <Field label={t("messageLabel")} wide>
        <textarea value={message} onChange={(event) => setMessage(event.target.value)} required rows={5} className="field" />
      </Field>

      <div className="sm:col-span-2">
        <button type="submit" disabled={status === "sending"} className="button">
          {status === "sending" ? t("sending") : t("submit")}
        </button>
        <div aria-live="polite">
          {status === "success" && <Notice title={t("successTitle")} text={t("successText")} />}
          {status === "error" && <Notice title={t("errorTitle")} text={t("errorText")} />}
        </div>
      </div>
    </form>
  );
}

function Field({ label, wide = false, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`grid gap-1.5 ${wide ? "sm:col-span-2" : ""}`}>
      <span className="text-base">{label}</span>
      {children}
    </label>
  );
}

function Notice({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-5 border-t border-field pt-4">
      <p className="font-semibold">{title}</p>
      <p>{text}</p>
    </div>
  );
}
