import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Breakline",
  description: "Open source paintball field layout designer",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 p-6 font-sans text-slate-900 antialiased">{children}</body>
    </html>
  );
}
