import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Image Background Remover - Remove Background Free & Fast",
  description:
    "Remove image background instantly with AI. Free online tool, no signup required. Upload your photo and download transparent PNG in seconds.",
  keywords: [
    "image background remover",
    "remove background from image",
    "bg remover",
    "transparent background maker",
    "remove background free",
  ],
  openGraph: {
    title: "Image Background Remover - Free & Fast",
    description: "Remove image background instantly with AI. No signup required.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-white text-gray-900 min-h-screen flex flex-col`} suppressHydrationWarning>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
