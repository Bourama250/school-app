import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "SchoolApp",
  description: "A comprehensive school management application",
  icons: {
    icon: '/school-icon.png', // Path relative to the public folder
    apple: '/school-icon.png', // For iOS devices
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
