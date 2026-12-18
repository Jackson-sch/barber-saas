import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  themeColor: "#F4F6F9",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "BarberOS — El Sistema Operativo Moderno para Barberías",
  description:
    "Plataforma multi-tenant de gestión integral para barberías y salones de alta gama. Agenda interactiva, control de caja, POS, fichas técnicas de estilo y comisiones en tiempo real.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "BarberOS",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('barberos-theme');var r=document.documentElement;var c=t==='dark'?'#07080B':'#F4F6F9';if(t==='dark'){r.classList.remove('light');r.classList.add('dark');r.style.colorScheme='dark';}else{r.classList.remove('dark');r.classList.add('light');r.style.colorScheme='light';}document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content',c);});}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased light`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)] font-sans"
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
