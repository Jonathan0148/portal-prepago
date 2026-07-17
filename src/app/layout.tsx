import type { Metadata } from "next";
import { ThemeRegistry } from "@/components/ThemeRegistry";
import { CardNumberProvider } from "@/contexts/CardNumberContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portal Prepago",
  description: "Portal Prepago Coltefinanciera",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <ThemeRegistry>
          <CardNumberProvider>{children}</CardNumberProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
