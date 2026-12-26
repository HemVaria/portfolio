import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import Script from "next/script"
import { ThemeProvider } from "@/components/theme-provider"
import SmoothScroll from "@/components/smooth-scroll"
import CustomCursor from "@/components/custom-cursor"
import { SITE_URL } from "@/lib/site"
import "./globals.css"

const sans = Geist({ subsets: ["latin"], variable: "--font-story-sans" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-story-mono" })

const title = "Hem Varia | AI Automation and Full-Stack Engineer"
const description =
  "Hem Varia builds AI automation and full-stack systems: Meta Ads automation, order workflows on Cloudflare Workers, AI voice agents and SEO tooling."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Hem Varia", title, description, url: "/" },
  twitter: { card: "summary_large_image", title, description },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f5f5f3", // browser chrome on phones matches the paper background
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Hides only the hero name before first paint so its agent reveal never flashes; the pitch and buttons stay visible for clients. Safety timeout in case JS fails. */}
        <style>{`.agents h1[data-agent]{clip-path:inset(0% 100% 100% 0%)}`}</style>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(matchMedia("(prefers-reduced-motion: no-preference)").matches){var d=document.documentElement;d.classList.add("agents");setTimeout(function(){d.classList.remove("agents")},1500)}}catch(e){}`,
          }}
        />
      </head>
      <body className={`font-sans antialiased ${sans.variable} ${mono.variable}`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <SmoothScroll>
            <CustomCursor />
            {children}
          </SmoothScroll>
        </ThemeProvider>
        {/* Microsoft Clarity, production only. The id must not be "clarity": it would become window.clarity and break the tag. */}
        {process.env.NODE_ENV === "production" && (
          <Script id="ms-clarity">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zz219959m8");`}
          </Script>
        )}
      </body>
    </html>
  )
}
