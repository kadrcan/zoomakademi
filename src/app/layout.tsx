import type { Metadata } from "next";
import "./globals.css";
import siteConfig from "../config/siteConfig.json";
import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.branding.name} | ${siteConfig.branding.tagline}`,
    template: `%s | ${siteConfig.branding.name}`
  },
  description: siteConfig.branding.description,
  icons: {
    icon: "/favicon.ico",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Generate CSS custom properties from siteConfig to inject into the head
  const dynamicThemeVariables = `
    :root {
      --primary: ${siteConfig.theme.primary};
      --primary-hover: ${siteConfig.theme.primaryHover};
      --secondary: ${siteConfig.theme.secondary};
      --accent: ${siteConfig.theme.accent};
      --accent-hover: ${siteConfig.theme.accentHover};
      --background: ${siteConfig.theme.background};
      --foreground: ${siteConfig.theme.foreground};
      --card-background: ${siteConfig.theme.cardBackground};
      --border: ${siteConfig.theme.border};
      --text-muted: ${siteConfig.theme.textMuted};
      --font-family: ${siteConfig.theme.fontFamily};
    }
  `;

  return (
    <html lang="tr">
      <head>
        <style dangerouslySetInnerHTML={{ __html: dynamicThemeVariables }} />
      </head>
      <body>
        <Header />
        <main style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
