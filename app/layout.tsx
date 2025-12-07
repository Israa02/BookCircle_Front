import type React from "react"
import type { Metadata, Viewport } from "next"
import Script from "next/script"
import { Inter, Merriweather } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Providers } from "@/components/providers"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const merriweather = Merriweather({
  weight: ["300", "400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-merriweather",
})

export const metadata: Metadata = {
  title: "BookCircle - Partagez vos lectures",
  description: "Découvrez, recommandez et partagez vos livres préférés avec une communauté passionnée de lecteurs.",
  keywords: ["livres", "recommandations", "lecture", "communauté", "avis"],
  authors: [{ name: "BookCircle" }],
    generator: 'v0.app'
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#1a1d23" },
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
  ],
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${inter.variable} ${merriweather.variable} font-sans antialiased`}>
        <Script
          id="theme-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  // Force toujours le mode dark pour fond noir permanent
                  document.documentElement.classList.remove('light', 'dark');
                  document.documentElement.classList.add('dark');
                  localStorage.setItem('bookcircle_theme', 'dark');
                } catch (e) {}
              })();
            `,
          }}
        />
        <Providers>
          <div className="flex min-h-screen flex-col">
            <div className="flex-1">{children}</div>
          </div>
        </Providers>
        <Analytics />
      </body>
    </html>
  )
}
