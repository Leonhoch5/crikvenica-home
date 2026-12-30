import type { Metadata } from "next";
import "@fontsource/marcellus/400.css";
import "@fontsource-variable/albert-sans/index.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://crikvenica-villas.com"),
  title: "Crikvenica Villas",
  description: "Restored stone villas in Crikvenica on Croatia's Kvarner coast.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
