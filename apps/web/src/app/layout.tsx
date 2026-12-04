import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VYRO — Create. Remix. Discover.",
  description: "A global creative community for AI-generated images and videos.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
