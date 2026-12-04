"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CONSENT_CHANGE_EVENT,
  CONSENT_SETTINGS_EVENT,
  CONSENT_STORAGE_KEY,
  type ConsentChoice,
} from "@/lib/consent";

type Language = "de" | "en";

const COPY = {
  de: {
    label: "Cookie-Einstellungen",
    message:
      "Wir speichern Ihre Spracheinstellung und Auswahl im Browser. Google Analytics wird nur nach Ihrer Zustimmung geladen. Mehr dazu in unserer",
    privacy: "Datenschutzerklärung",
    necessary: "Nur notwendige",
    all: "Alle akzeptieren",
    settings: "Cookie-Einstellungen",
  },
  en: {
    label: "Cookie preferences",
    message:
      "We store your language preference and choice in your browser. Google Analytics loads only after you consent. Learn more in our",
    privacy: "privacy policy",
    necessary: "Necessary only",
    all: "Accept all",
    settings: "Cookie settings",
  },
};

export default function CookieConsent({ lang }: { lang: Language }) {
  const [visible, setVisible] = useState(false);
  const copy = COPY[lang];

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        setVisible(saved !== "all" && saved !== "necessary");
      } catch (error) {
        console.warn("Could not read the cookie consent choice.", error);
        setVisible(true);
      }
    });
    const openSettings = () => setVisible(true);
    window.addEventListener(CONSENT_SETTINGS_EVENT, openSettings);
    return () => {
      active = false;
      window.removeEventListener(CONSENT_SETTINGS_EVENT, openSettings);
    };
  }, []);

  function choose(choice: ConsentChoice) {
    setVisible(false);
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch (error) {
      console.warn("Could not save the cookie consent choice.", error);
    }
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGE_EVENT, { detail: choice }));
  }

  if (!visible) return null;

  return (
    <aside className="wsx-cookie-banner" role="region" aria-label={copy.label}>
      <p>
        {copy.message}{" "}
        <Link href="/privacy">{copy.privacy}</Link>.
      </p>
      <div className="wsx-cookie-actions">
        <button type="button" onClick={() => choose("necessary")}>
          {copy.necessary}
        </button>
        <button
          className="wsx-cookie-accept"
          type="button"
          onClick={() => choose("all")}
        >
          {copy.all}
        </button>
      </div>
    </aside>
  );
}
