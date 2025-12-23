import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Emotion Studio - Real-time Facial Emotion Detection",
  description: "Privacy-first emotion detection using your webcam. All processing happens on your device.",
  manifest: "/manifest.json",
  themeColor: "#3b82f6",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <footer className="bg-bg-secondary border-t border-border-color mt-12">
          <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-text-muted">
              Emotion detection is imperfect. Do not use for medical or diagnostic decisions.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
