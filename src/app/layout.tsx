import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: {
    default: "Sakay Na | Toledo City",
    template: "%s | Sakay Na",
  },
  description: "Emergency transport and resource coordination for Toledo City.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full font-sans antialiased"><ToastProvider>{children}</ToastProvider></body>
    </html>
  );
}
