import type { Metadata } from "next";
import "@fontsource-variable/montserrat";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Imam Riyaad Islamic Foundation", template: "%s | IRIF" },
  description: "Knowledge, Compassion, Service. Imam Riyaad Islamic Foundation and Qur'an Academy.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
