import type { Metadata } from "next";
import "./landing.css";
import "./landing-extras.css";
import PraxislineLanding from "@/components/PraxislineLanding";

export const metadata: Metadata = {
  title: "WellSpring.AI — Kein Anruf geht mehr verloren",
  description:
    "WellSpring.AI nimmt Anrufe für Ihr Unternehmen entgegen, beantwortet häufige Fragen und vereinbart Termine – auch wenn Ihr Team gerade beschäftigt ist.",
  metadataBase: new URL("https://wellspringai.de"),
  openGraph: {
    type: "website",
    locale: "de_DE",
    url: "/",
    siteName: "WellSpring.AI",
    title: "WellSpring.AI — Kein Anruf geht mehr verloren",
    description:
      "KI-Telefonassistenz für Unternehmen: Anrufe entgegennehmen, Fragen beantworten und Termine vereinbaren.",
    images: [
      {
        url: "/logo.png",
        width: 1020,
        height: 604,
        alt: "WellSpring.AI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WellSpring.AI — Kein Anruf geht mehr verloren",
    description:
      "KI-Telefonassistenz für Unternehmen: Anrufe entgegennehmen, Fragen beantworten und Termine vereinbaren.",
    images: ["/logo.png"],
  },
};

export default function Home() {
  return <PraxislineLanding />;
}
