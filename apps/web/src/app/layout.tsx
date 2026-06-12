import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "National Passenger Insurance Portal (NPIP)",
  description: "NPIP is the National Passenger Insurance Portal where transport operators can easily secure passenger travel cover notes and manage compliant travel ticket policies online.",
  keywords: "NPIP, National Passenger Insurance Portal, Tanzania Passenger Insurance, Passenger Travel Cover, Fleet Insurance, Ticket Insurance, Tanzania transport, TIRA passenger cover note",
};

import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AutoLogout } from "@/components/auth/auto-logout";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${jakartaSans.variable} ${jetbrainsMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" disableTransitionOnChange>
          <AuthProvider>
            <AutoLogout />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
