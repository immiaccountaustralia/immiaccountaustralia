import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ImmiAccount | Department of Home Affairs",
  description: "Official Visa & Immigration Online Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-[#1a1a1a]">{children}</body>
    </html>
  );
}