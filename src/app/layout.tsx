import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LoadNet",
  description: "Prepaid internet demo powered by Stellar testnet micropayments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
