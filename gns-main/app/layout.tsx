import type { Metadata } from "next";
import "@fontsource/poppins/300.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SideTabs from "@/components/SideTabs";
import SmoothScroll from "@/components/fx/SmoothScroll";
import ScrollProgress from "@/components/fx/ScrollProgress";
import ChatbotWidget from "@/components/ChatbotWidget";
import MobileDock from "@/components/MobileDock";
import Preloader from "@/components/Preloader";
import Providers from "@/components/Providers";
import Chrome from "@/components/site/Chrome";
import AnnouncementBar from "@/components/site/AnnouncementBar";
import RegisterSW from "@/components/site/RegisterSW";
import PanelKitBridge from "@/components/site/PanelKitBridge";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import NoticeWatcher from "@/components/site/NoticeWatcher";
import { siteUrl, school } from "@/lib/site-data";
import { settings } from "@/lib/content";
import { OG_IMAGE } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `Gyan Niketan School Patna | CBSE School | Admissions ${settings.admissions.session}`,
    template: "%s",
  },
  description:
    "CBSE-affiliated school in Patna for Nursery to Class XII since 1986: holistic, value-based education with hostel, smart classrooms and STEM lab.",
  applicationName: "Gyan Niketan School, Patna",
  authors: [{ name: "Gyan Niketan School, Patna" }],
  creator: "Gyan Niketan School, Patna",
  publisher: "Gyan Niketan School, Patna",
  category: "education",
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: "Gyan Niketan School, Patna",
    locale: "en_IN",
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Google Search Console: set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION in Vercel to the code Google gives you.
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="shortcut icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <meta name="theme-color" content="#002763" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="geo.region" content="IN-BR" />
        <meta name="geo.placename" content="Patna, Bihar" />
        <meta name="geo.position" content="25.6198848;85.0500403" />
        <meta name="ICBM" content="25.6198848, 85.0500403" />
        {/* Performance: DNS prefetch for external services */}
        <link rel="dns-prefetch" href="//maps.googleapis.com" />
        <link rel="preconnect" href="https://maps.googleapis.com" />
        {/* Structured data: the school and the website (Google knowledge panel, sitelinks) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": ["School", "EducationalOrganization"],
                  "@id": siteUrl + "/#school",
                  name: "Gyan Niketan School",
                  alternateName: ["Gyan Niketan School, Patna", "GNS Patna", "Gyan Niketan Patna"],
                  url: siteUrl + "/",
                  logo: siteUrl + "/logo.png",
                  image: siteUrl + "/og-image.jpg",
                  description:
                    "Gyan Niketan School, Patna is a CBSE-affiliated school (Affiliation No. 330010) offering holistic, value-based education from Nursery to Class XII since 1986.",
                  foundingDate: "1986",
                  founder: [
                    { "@type": "Person", name: "Acharya Kishore Kunal" },
                    { "@type": "Person", name: "Anita Kunal" },
                  ],
                  identifier: [
                    { "@type": "PropertyValue", propertyID: "CBSE Affiliation No.", value: "330010" },
                    { "@type": "PropertyValue", propertyID: "CBSE School Code", value: "65009" },
                  ],
                  telephone: "+91 " + settings.phone,
                  email: settings.email,
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: "Vitthal Vihar Complex, Ranjan Path, Gola Road (Danapur Cantt.)",
                    addressLocality: "Patna",
                    addressRegion: "Bihar",
                    postalCode: "801503",
                    addressCountry: "IN",
                  },
                  geo: { "@type": "GeoCoordinates", latitude: 25.6198848, longitude: 85.0500403 },
                  hasMap: settings.mapUrl || undefined,
                  areaServed: "Patna, Bihar",
                  sameAs: Object.values(settings.social).filter(Boolean),
                },
                {
                  "@type": "WebSite",
                  "@id": siteUrl + "/#website",
                  url: siteUrl + "/",
                  name: "Gyan Niketan School, Patna",
                  inLanguage: ["en-IN", "hi-IN"],
                  publisher: { "@id": siteUrl + "/#school" },
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      </head>

      <body>
        <Providers>
          <a href="#main" className="skip-link">Skip to content</a>
          <RegisterSW />
          <PanelKitBridge />
          <NoticeWatcher />
          <Analytics />
          <SpeedInsights />
          <Chrome
            before={
              <>
                <Preloader />
                <SmoothScroll />
                <ScrollProgress />
                <Navbar />
                {/* Room for the flashing admissions bar at the top of the header */}
                {settings.admissions?.open !== false && <div aria-hidden className="h-9 md:h-10" />}
              </>
            }
            after={
              <>
                <Footer />
                <SideTabs />
                <AnnouncementBar />
                <MobileDock phoneHref={school.phoneHref} whatsapp={settings.whatsapp} />
                <aside aria-label="Chat assistant">
                  <ChatbotWidget aiEnabled={settings.ai?.enabled !== false} contact={{ phone: settings.phone, email: settings.email, whatsapp: settings.whatsapp }} />
                </aside>
              </>
            }
          >
            {children}
          </Chrome>
        </Providers>
      </body>
    </html>
  );
}
