import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rumba Cubana — Manager Portal",
  description: "Internal intranet for Rumba Cubana restaurant group",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
