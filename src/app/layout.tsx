import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/src/components/layout/Navbar";
import Footer from "@/src/components/layout/Footer";
import Floating from "@/src/components/ui/Floating";
import { AuthProvider } from "@/src/context/AuthContext";

const inter = Inter({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "NEXT CONNECTION GROUP | Planificación Financiera y Patrimonial",
  description:
    "NEXT CONNECTION GROUP: Soluciones financieras y patrimoniales diseñadas con visión estratégica, claridad y acompañamiento a largo plazo.",
  keywords: [
    "NEXT CONNECTION GROUP",
    "Planificación financiera",
    "Gestión patrimonial",
    "Protección patrimonial",
    "Estrategia financiera",
    "Fintech",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body
        className={`${inter.variable} ${jakarta.variable} font-sans antialiased min-h-screen bg-white text-[#111827] selection:bg-[#EAF1F8] selection:text-[#123B68] flex flex-col`}
      >
        <AuthProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Floating />
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
