"use client";

import { useEffect, useState } from "react";
import { useBusiness } from "@/lib/business-context";
import {
  getAISettings,
  listWidgetLeads,
  updateAISettings,
  WidgetLead,
} from "@/lib/business-api";
import { ApiError } from "@/lib/api";
import { AIService, AIFaqItem } from "@/lib/types";

type ServiceRow = { name: string; durationMinutes: string; price: string };
type FaqRow = { question: string; answer: string };

const PERSONALITIES = [
  {
    id: "default",
    name: "Standard",
    label: "FRIENDLY & PROFESSIONAL",
    description: "A balanced, approachable style for everyday calls.",
    gender: "DEFAULT",
  },
  {
    id: "maya",
    name: "Maya",
    label: "WARM & NATURAL",
    description: "Friendly and reassuring, without sounding scripted.",
    gender: "FEMALE",
  },
  {
    id: "mike",
    name: "Mike",
    label: "DIRECT & GROUNDED",
    description: "Clear, confident, and straight to the point.",
    gender: "MALE",
  },
  {
    id: "lena",
    name: "Lena",
    label: "CALM & REASSURING",
    description: "Patient and composed, especially when callers are unsure.",
    gender: "FEMALE",
  },
  {
    id: "alex",
    name: "Alex",
    label: "BRIGHT & UPBEAT",
    description: "Positive and energetic while staying professional.",
    gender: "MALE",
  },
] as const;

const LANGUAGES = [
  { code: "en-US", label: "English" },
  { code: "de-DE", label: "German" },
  { code: "es-ES", label: "Spanish" },
  { code: "fr-FR", label: "French" },
  { code: "it-IT", label: "Italian" },
  { code: "pt-BR", label: "Portuguese" },
  { code: "nl-NL", label: "Dutch" },
];

function SectionCard({
  icon,
  title,
  description,
  children,
  headerRight,
}: {
  icon: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  headerRight?: React.ReactNode;
}) {
  return (
    <div className="rounded-[22px] border border-border bg-panel p-6 shadow-[0_20px_45px_-30px_rgba(30,39,64,0.35)] transition-shadow duration-200 hover:shadow-[0_24px_50px_-28px_rgba(216,155,60,0.25)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-soft text-base">
            {icon}
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-ink">{title}</h2>
            {description && <p className="mt-0.5 text-xs text-ink-soft">{description}</p>}
          </div>
        </div>
        {headerRight}
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default function AISettingsPage() {
  const { activeBusiness } = useBusiness();
  const isOwner = activeBusiness?.role === "owner";
  const [loadedBusinessId, setLoadedBusinessId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [greeting, setGreeting] = useState("");
  const [assistantName, setAssistantName] = useState("");
  const [voiceId, setVoiceId] = useState("default");
  const [language, setLanguage] = useState("en-US");
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [faq, setFaq] = useState<FaqRow[]>([]);
  const [minNoticeHours, setMinNoticeHours] = useState("");
  const [bufferMinutes, setBufferMinutes] = useState("");
  const [maxPerDay, setMaxPerDay] = useState("");
  const [forwardingNumber, setForwardingNumber] = useState("");
  const [notifyEmail, setNotifyEmail] = useState("");
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState("");
  const [websiteDomainsText, setWebsiteDomainsText] = useState("");
  const [widgetLeads, setWidgetLeads] = useState<WidgetLead[]>([]);
  const [leadsError, setLeadsError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const loading = Boolean(activeBusiness && loadedBusinessId !== activeBusiness.id);

  useEffect(() => {
    const businessId = activeBusiness?.id;
    if (!businessId) return;
    let cancelled = false;
    getAISettings(businessId)
      .then((data) => {
        if (cancelled) return;
        setGreeting(data.greeting ?? "");
        setVoiceId(data.voice_id ?? "default");
        setAssistantName(data.booking_rules?.assistantName ?? "");
        setLanguage(data.booking_rules?.language ?? "en-US");
        setServices(
          (data.services ?? []).map((s: AIService) => ({
            name: s.name,
            durationMinutes: String(s.durationMinutes),
            price: String(s.price),
          }))
        );
        setFaq(
          (data.faq ?? []).map((f: AIFaqItem) => ({ question: f.question, answer: f.answer }))
        );
        setMinNoticeHours(
          data.booking_rules?.minNoticeHours != null
            ? String(data.booking_rules.minNoticeHours)
            : ""
        );
        setBufferMinutes(
          data.booking_rules?.bufferMinutes != null
            ? String(data.booking_rules.bufferMinutes)
            : ""
        );
        setMaxPerDay(
          data.booking_rules?.maxPerDay != null ? String(data.booking_rules.maxPerDay) : ""
        );
        setForwardingNumber(data.booking_rules?.forwardingNumber ?? "");
        setNotifyEmail(data.booking_rules?.notifyEmail ?? "");
        setPrivacyPolicyUrl(data.booking_rules?.privacyPolicyUrl ?? "");
        setWebsiteDomainsText((data.booking_rules?.websiteDomains ?? []).join("\n"));
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSettingsError(
            err instanceof ApiError ? err.message : "Could not load AI settings."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoadedBusinessId(businessId);
      });
    return () => {
      cancelled = true;
    };
  }, [activeBusiness?.id]);

  useEffect(() => {
    if (!activeBusiness) return;
    let cancelled = false;
    listWidgetLeads(activeBusiness.id)
      .then((leads) => {
        if (!cancelled) {
          setWidgetLeads(leads);
          setLeadsError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLeadsError(
            err instanceof ApiError
              ? err.message
              : "Could not load website enquiries."
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeBusiness]);

  function addService() {
    setServices((prev) => [...prev, { name: "", durationMinutes: "30", price: "0" }]);
  }
  function removeService(i: number) {
    setServices((prev) => prev.filter((_, idx) => idx !== i));
  }
  function updateService(i: number, field: keyof ServiceRow, value: string) {
    setServices((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  }

  function addFaq() {
    setFaq((prev) => [...prev, { question: "", answer: "" }]);
  }
  function removeFaq(i: number) {
    setFaq((prev) => prev.filter((_, idx) => idx !== i));
  }
  function updateFaq(i: number, field: keyof FaqRow, value: string) {
    setFaq((prev) => prev.map((f, idx) => (idx === i ? { ...f, [field]: value } : f)));
  }

  async function handleSave() {
    if (!activeBusiness) return;
    setSaving(true);
    setSaved(false);
    setSaveError(null);
    try {
      const websiteDomains = Array.from(
        new Set(
          websiteDomainsText
            .split(/[\n,]/)
            .map((origin) => origin.trim())
            .filter(Boolean)
        )
      );
      await updateAISettings(activeBusiness.id, {
        greeting,
        voiceId,
        services: services.map((s) => ({
          name: s.name,
          durationMinutes: Number(s.durationMinutes),
          price: Number(s.price),
        })),
        faq,
        bookingRules: {
          minNoticeHours: minNoticeHours ? Number(minNoticeHours) : undefined,
          bufferMinutes: bufferMinutes ? Number(bufferMinutes) : undefined,
          maxPerDay: maxPerDay ? Number(maxPerDay) : undefined,
          assistantName: assistantName || undefined,
          forwardingNumber: forwardingNumber || undefined,
          notifyEmail: notifyEmail || undefined,
          privacyPolicyUrl: privacyPolicyUrl || undefined,
          websiteDomains,
          language,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setSaveError(
        err instanceof ApiError ? err.message : "Could not save AI settings."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!activeBusiness) return null;
  if (loading) return <p className="text-sm text-ink-soft">Loading...</p>;

  // Deliberately no width utility here - callers that need full width add "w-full"
  // themselves. The Services row needs "flex-1"/"w-20" instead, which would otherwise
  // conflict with a baked-in "w-full" on the same element (that bug made the service
  // name input collapse to ~26px while the duration/price inputs inherited w-full).
  const inputClass =
    "rounded-lg border border-border px-3 py-2 text-sm text-ink outline-none focus:border-navy focus:ring-2 focus:ring-navy/10 disabled:opacity-60";
  const labelClass = "mb-1.5 block text-sm font-medium text-ink-soft";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-2.5">
        <span className="pulse-dot h-2 w-2 rounded-full bg-signal text-signal" />
        <h1 className="font-display text-2xl font-semibold text-ink">AI Settings</h1>
      </div>
      <p className="mt-1 text-sm text-ink-soft">
        Configure how your AI receptionist greets callers and handles bookings.
      </p>
      {settingsError && (
        <p role="alert" className="mt-3 text-sm text-red">{settingsError}</p>
      )}
      {!isOwner && (
        <p className="mt-3 rounded-lg bg-amber-soft px-3 py-2 text-xs font-medium text-amber-deep">
          Only the business owner can edit AI settings. You&apos;re viewing this as staff.
        </p>
      )}

      <fieldset disabled={!isOwner || Boolean(settingsError)} className="m-0 mt-6 space-y-6 border-0 p-0">
        <legend className="sr-only">AI settings</legend>
        <SectionCard
          icon="🎙️"
          title="Choose your AI receptionist's personality"
          description="Pick the conversational style that feels right for your practice."
        >
          <div
            role="group"
            aria-label="Receptionist personality"
            className="grid gap-3 sm:grid-cols-2"
          >
            {PERSONALITIES.map((personality) => {
              const selected = voiceId === personality.id;
              return (
                <div
                  key={personality.id}
                  className={`relative rounded-2xl border p-4 transition ${
                    selected
                      ? "border-navy bg-navy/[0.04] shadow-[0_0_0_2px_rgba(37,99,235,0.12)]"
                      : "border-border bg-panel hover:border-navy/40"
                  }`}
                >
                  {selected && (
                    <span
                      aria-label="Selected"
                      className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-navy text-xs font-bold text-white"
                    >
                      ✓
                    </span>
                  )}
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setVoiceId(personality.id)}
                    className="w-full pr-7 text-left"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-fuchsia-500 text-xl text-white shadow-sm">
                      〰
                    </span>
                    <span className="mt-3 flex items-center gap-2">
                      <span className="font-display text-base font-semibold text-ink">
                        {personality.name}
                      </span>
                      <span className="rounded-full bg-navy/10 px-2 py-0.5 text-[9px] font-bold tracking-wide text-navy">
                        {personality.gender}
                      </span>
                    </span>
                    <span className="mt-1 block text-[10px] font-bold tracking-[0.12em] text-navy">
                      {personality.label}
                    </span>
                    <span className="mt-2 block min-h-10 text-xs leading-relaxed text-ink-soft">
                      {personality.description}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-ink-soft">
            After you save, Twilio uses the selected male or female voice for
            future calls in your chosen language. The personality also guides
            how the receptionist phrases its replies.
          </p>
        </SectionCard>

        <SectionCard icon="🤖" title="Assistant" description="Name and greeting callers hear first">
          <div className="grid gap-4 sm:grid-cols-[1fr_1.4fr]">
            <div className="space-y-4">
              <div>
                <label htmlFor="assistant-name" className={labelClass}>Assistant name</label>
                <input
                  id="assistant-name"
                  value={assistantName}
                  onChange={(e) => setAssistantName(e.target.value)}
                  className={`${inputClass} w-full`}
                  placeholder="e.g. Klara"
                />
              </div>
              <div>
                <label htmlFor="assistant-language" className={labelClass}>Language</label>
                <select
                  id="assistant-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className={`${inputClass} w-full`}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-ink-soft">
                  What your AI receptionist speaks and understands on calls.
                </p>
              </div>
              <div>
                <label htmlFor="assistant-greeting" className={labelClass}>Greeting</label>
                <textarea
                  id="assistant-greeting"
                  value={greeting}
                  onChange={(e) => setGreeting(e.target.value)}
                  rows={4}
                  className={`${inputClass} w-full`}
                  placeholder="Hello! Thank you for calling..."
                />
              </div>
            </div>

            <div>
              <p className={labelClass}>Preview</p>
              <div className="flex h-[calc(100%-22px)] min-h-[132px] flex-col justify-between rounded-lg border border-amber/20 bg-navy-deep p-4">
                <div className="flex items-center gap-2">
                  <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-signal text-signal" />
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-white/50">
                    Incoming call
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-white">
                  {greeting || "Hello! Thank you for calling..."}
                </p>
                <p className="mt-3 text-xs font-medium text-amber">
                  — {assistantName || "Your AI receptionist"}
                </p>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon="💬"
          title="Website chat widget"
          description="Let website visitors ask questions, request an appointment, or contact your team."
        >
          <div className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="website-widget-domains">
                Websites allowed to show this widget
              </label>
              <textarea
                id="website-widget-domains"
                value={websiteDomainsText}
                onChange={(event) => setWebsiteDomainsText(event.target.value)}
                className={`${inputClass} min-h-24 w-full`}
                placeholder={"https://example.com\nhttps://www.example.com"}
                disabled={!isOwner}
              />
              <p className="mt-1 text-xs text-ink-soft">
                Enter one exact HTTPS website origin per line, without a page path.
                Add every version visitors use, such as both the www and non-www address.
              </p>
            </div>
            {websiteDomainsText.trim() && (
              <div>
                <p className={labelClass}>Add this code to your website</p>
                <pre className="max-w-full whitespace-pre-wrap break-all rounded-lg bg-paper p-3 text-xs text-ink">
{`<script src="https://wellspringai.de/praxisline-widget.js" data-business-id="${activeBusiness.id}" defer></script>`}
                </pre>
                <p className="mt-1 text-xs text-ink-soft">
                  Paste it before the closing &lt;/body&gt; tag. Save your allowed website
                  addresses first. Your FAQ, services, opening hours, and privacy link
                  power the assistant.
                </p>
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard
          icon="💼"
          title="Services"
          description="What callers can book, with duration and price"
          headerRight={
            <button onClick={addService} className="text-sm font-medium text-navy hover:underline">
              + Add service
            </button>
          }
        >
          <div className="space-y-2">
            {services.length === 0 && (
              <p className="text-sm text-ink-soft">No services yet.</p>
            )}
            {services.map((s, i) => (
              <div
                key={i}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-paper/60 p-2.5"
              >
                <input
                  aria-label={`Service ${i + 1} name`}
                  value={s.name}
                  onChange={(e) => updateService(i, "name", e.target.value)}
                  placeholder="Service name"
                  className={`${inputClass} min-w-full bg-panel sm:min-w-0 sm:flex-1`}
                />
                <input
                  aria-label={`Service ${i + 1} duration in minutes`}
                  value={s.durationMinutes}
                  onChange={(e) => updateService(i, "durationMinutes", e.target.value)}
                  placeholder="Min"
                  className={`${inputClass} w-24 bg-panel`}
                />
                <input
                  aria-label={`Service ${i + 1} price`}
                  value={s.price}
                  onChange={(e) => updateService(i, "price", e.target.value)}
                  placeholder="€"
                  className={`${inputClass} w-24 bg-panel`}
                />
                <button
                  type="button"
                  aria-label={`Remove service ${i + 1}`}
                  onClick={() => removeService(i)}
                  className="min-h-11 px-2 text-sm font-medium text-red hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          icon="❓"
          title="FAQ"
          description="Answers your AI can give without escalating"
          headerRight={
            <button onClick={addFaq} className="text-sm font-medium text-navy hover:underline">
              + Add FAQ
            </button>
          }
        >
          <div className="space-y-3">
            {faq.length === 0 && <p className="text-sm text-ink-soft">No FAQ entries yet.</p>}
            {faq.map((f, i) => (
              <div key={i} className="rounded-lg border border-border bg-paper/60 p-3">
                <div className="flex items-start gap-2">
                  <span className="mt-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-soft text-[10px] font-bold text-teal">
                    Q
                  </span>
                  <input
                    aria-label={`FAQ ${i + 1} question`}
                    value={f.question}
                    onChange={(e) => updateFaq(i, "question", e.target.value)}
                    placeholder="Question"
                    className={`${inputClass} w-full bg-panel`}
                  />
                </div>
                <div className="mt-2 flex items-start gap-2">
                  <span className="mt-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-soft text-[10px] font-bold text-amber-deep">
                    A
                  </span>
                  <input
                    aria-label={`FAQ ${i + 1} answer`}
                    value={f.answer}
                    onChange={(e) => updateFaq(i, "answer", e.target.value)}
                    placeholder="Answer"
                    className={`${inputClass} w-full bg-panel`}
                  />
                </div>
                <button
                  type="button"
                  aria-label={`Remove FAQ ${i + 1}`}
                  onClick={() => removeFaq(i)}
                  className="mt-2 ml-7 min-h-11 px-2 text-xs font-medium text-red hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard icon="📋" title="Booking rules" description="Guardrails your AI follows when booking">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="booking-min-notice" className={labelClass}>Min notice (hrs)</label>
              <input
                id="booking-min-notice"
                value={minNoticeHours}
                onChange={(e) => setMinNoticeHours(e.target.value)}
                inputMode="numeric"
                className={`${inputClass} w-full`}
              />
            </div>
            <div>
              <label htmlFor="booking-buffer" className={labelClass}>Buffer (min)</label>
              <input
                id="booking-buffer"
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(e.target.value)}
                inputMode="numeric"
                className={`${inputClass} w-full`}
              />
            </div>
            <div>
              <label htmlFor="booking-max-per-day" className={labelClass}>Max/day</label>
              <input
                id="booking-max-per-day"
                value={maxPerDay}
                onChange={(e) => setMaxPerDay(e.target.value)}
                inputMode="numeric"
                className={`${inputClass} w-full`}
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon="🚨"
          title="Escalation & notifications"
          description="Where things go when your AI can't handle it alone"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="forwarding-number" className={labelClass}>Forwarding number (emergencies)</label>
              <input
                id="forwarding-number"
                value={forwardingNumber}
                onChange={(e) => setForwardingNumber(e.target.value)}
                className={`${inputClass} w-full`}
                placeholder="+49 170 1234567"
              />
            </div>
            <div>
              <label htmlFor="notify-email" className={labelClass}>
                Notify email (call summaries and website enquiries)
              </label>
              <input
                id="notify-email"
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                type="email"
                className={`${inputClass} w-full`}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="privacy-policy-url" className={labelClass}>Privacy policy URL</label>
              <input
                id="privacy-policy-url"
                value={privacyPolicyUrl}
                onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
                className={`${inputClass} w-full`}
                placeholder="https://yourbusiness.de/datenschutz"
              />
            </div>
          </div>
        </SectionCard>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-deep disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save AI settings"}
          </button>
          {saved && <span className="text-sm font-medium text-teal">Saved</span>}
        </div>
      </fieldset>

      {saveError && (
        <p role="alert" className="mt-3 text-sm text-red">{saveError}</p>
      )}

      <section className="mt-6 rounded-[22px] border border-border bg-panel p-6">
        <h2 className="font-display text-base font-semibold text-ink">
          Website chat enquiries
        </h2>
        <p className="mt-0.5 text-xs text-ink-soft">
          Visitors who ask your team to follow up appear here.
        </p>
        {leadsError ? (
          <p role="alert" className="mt-4 text-sm text-red">{leadsError}</p>
        ) : widgetLeads.length === 0 ? (
          <p className="mt-4 text-sm text-ink-soft">No website enquiries yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {widgetLeads.map((lead) => (
              <li key={lead.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-medium text-ink">{lead.name}</p>
                  <time className="text-xs text-ink-soft">
                    {new Date(lead.created_at).toLocaleString()}
                  </time>
                </div>
                <p className="mt-1 text-sm text-ink-soft">{lead.message}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-sm">
                  {lead.email && (
                    <a className="text-amber-deep underline" href={`mailto:${lead.email}`}>
                      {lead.email}
                    </a>
                  )}
                  {lead.phone && (
                    <a className="text-amber-deep underline" href={`tel:${lead.phone}`}>
                      {lead.phone}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
