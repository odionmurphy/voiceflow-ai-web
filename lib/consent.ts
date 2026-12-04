export const CONSENT_STORAGE_KEY = "wsx-cookie-consent";
export const CONSENT_CHANGE_EVENT = "wsx-cookie-consent-change";
export const CONSENT_SETTINGS_EVENT = "wsx-cookie-settings-open";

export type ConsentChoice = "all" | "necessary";

export function isConsentChoice(value: unknown): value is ConsentChoice {
  return value === "all" || value === "necessary";
}
