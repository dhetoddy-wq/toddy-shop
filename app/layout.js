import "@fontsource/fraunces/600.css";
import "@fontsource/noto-sans-malayalam/400.css";
import "@fontsource/noto-sans-malayalam/600.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import Link from "next/link";
import { LanguageProvider } from "@/components/LanguageContext";
import ScrollSpyNav from "@/components/ScrollSpyNav";
import { getSettings } from "@/lib/db";
import { mapLink } from "@/lib/geo";
import { DAYS, formatTime } from "@/lib/hours";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const s = await getSettings();
  const title = s.name_ml ? `${s.name} · ${s.name_ml}` : s.name;
  const description = `${s.tagline} Food menu, rates, timings and directions for ${s.name}.`;
  return {
    metadataBase: new URL("https://www.dhetoddyfamilyrestaurant.com"),
    title,
    description,
    keywords: [
      s.name,
      "Dhe Toddy Family Restaurant",
      "Toddy shop Thalavattampara",
      "Toddy shop near NSS College",
      "Kerala family restaurant Palakkad",
      "Nadan food Palakkad",
      "Ayalur Road restaurant",
      "Karimeen Pollichathu Palakkad",
      "Fresh coconut toddy Palakkad",
    ],
    alternates: { canonical: "/" },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: "https://www.dhetoddyfamilyrestaurant.com",
      siteName: s.name,
      type: "website",
      images: [{ url: "/images/shop-entrance.jpg", width: 1200, height: 630, alt: s.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/shop-entrance.jpg"],
    },
  };
}

export default async function RootLayout({ children }) {
  const s = await getSettings();
  const openDays = DAYS.filter((_, i) => i !== s.closed_day);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: s.name,
    description: s.tagline,
    url: "https://www.dhetoddyfamilyrestaurant.com",
    servesCuisine: "Kerala",
    priceRange: "₹₹",
    telephone: s.phone ? `+91${s.phone.replace(/\D/g, "").slice(-10)}` : undefined,
    address: s.address
      ? {
          "@type": "PostalAddress",
          streetAddress: s.address,
          addressLocality: "Thalavattampara, Palakkad",
          addressRegion: "Kerala",
          addressCountry: "IN",
        }
      : undefined,
    geo: s.location_confirmed ? { "@type": "GeoCoordinates", latitude: s.latitude, longitude: s.longitude } : undefined,
    hasMap: s.location_confirmed ? mapLink(s) : undefined,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: openDays,
      opens: s.open_time,
      closes: s.close_time,
    },
    image: "https://www.dhetoddyfamilyrestaurant.com/images/shop-entrance.jpg",
  };
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <LanguageProvider>
          <ScrollSpyNav name={s.name} nameMl={s.name_ml} />
          <main>{children}</main>
          <footer className="site-footer">
            <div className="footer-grid">
              <div className="footer-col">
                <strong className="footer-brand">{s.name}</strong>
                {s.name_ml && <p lang="ml" className="footer-ml">{s.name_ml}</p>}
                {s.address && <p>{s.address}</p>}
                <p className="footer-meta">
                  Open {formatTime(s.open_time)} – {formatTime(s.close_time)} ·{" "}
                  {s.closed_day >= 0 && DAYS[s.closed_day] ? `Closed ${DAYS[s.closed_day]}` : "Open all week"}
                </p>
              </div>

              <div className="footer-col">
                <h3>Quick Links</h3>
                <ul className="footer-links">
                  <li><Link href="/#menu">Menu &amp; Rates</Link></li>
                  <li><Link href="/#gallery">Gallery</Link></li>
                  <li><Link href="/#story">Our Story</Link></li>
                  <li><Link href="/#find-us">Find Us</Link></li>
                </ul>
              </div>

              <div className="footer-col">
                <h3>Visit &amp; Contact</h3>
                <ul className="footer-links">
                  {s.phone && (
                    <li>
                      <a
                        className="footer-call-link"
                        href={`tel:${s.phone.replace(/[^\d+]/g, "").replace(/^(\d{10})$/, "+91$1")}`}
                      >
                        Call {s.phone}
                      </a>
                    </li>
                  )}
                  {s.whatsapp && (
                    <li>
                      <a
                        className="footer-wa-link"
                        href={`https://wa.me/${s.whatsapp.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp Us
                      </a>
                    </li>
                  )}
                  {s.location_confirmed && (
                    <li>
                      <a href={mapLink(s)} target="_blank" rel="noreferrer">
                        Get Directions (Google Maps) →
                      </a>
                    </li>
                  )}
                </ul>
                {s.landmark && <p className="footer-meta">{s.landmark}</p>}
              </div>
            </div>

            <div className="footer-bottom">
              <p>
                Alcohol consumption is injurious to health. This website gives food and location information only. It does not
                sell or take orders for liquor.
              </p>
              <p className="footer-copy">
                <Link href="/admin" className="secret-admin-link" aria-label="Owner login">&copy;</Link>{" "}
                {new Date().getFullYear()} {s.name}
              </p>
            </div>
          </footer>
          {/* Always one tap away on phones. */}
          {s.location_confirmed && (
            <a className="float" href={mapLink(s)} target="_blank" rel="noreferrer">
              📍 Get directions
            </a>
          )}
        </LanguageProvider>
      </body>
    </html>
  );
}
