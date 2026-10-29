import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Little Home — Caitlyn’s cozy world",
  description: "Explore Caitlyn’s home, find small joys, and enjoy a cozy afternoon in this interactive house game.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
