import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Avatar & Sigil Designer",
  description: "AI-powered symbolic identity designer for members and communities",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
