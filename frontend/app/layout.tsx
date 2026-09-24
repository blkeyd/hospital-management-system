import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import MyNotifications from "@/components/notifications";

const plex = IBM_Plex_Sans({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-plex",
});

export const metadata: Metadata = {
  title: "Hospital Management System",
  description: "Staff accounts, departments and permissions",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="hms" className={plex.variable}>
      <body style={{ fontFamily: "var(--font-plex)" }}>
        {children}
        <MyNotifications />
      </body>
    </html>
  );
}