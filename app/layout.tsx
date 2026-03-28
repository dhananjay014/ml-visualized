import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";

export const metadata: Metadata = {
  title: "ML Visualized — Interactive ML Algorithm Simulations",
  description:
    "Interactive visualizations and simulations of machine learning algorithms including RLHF, Reinforcement Learning, LoRA, and Attention mechanisms.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-background text-text-primary">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
