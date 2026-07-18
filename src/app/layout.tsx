import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/features/shared/providers";

export const metadata: Metadata = {
  title: "Freelancer Operations Portal",
  description: "Backend-focused freelancer and agency operations system built with Next.js, Prisma, and PostgreSQL.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[var(--color-canvas)] text-[var(--color-ink)]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
