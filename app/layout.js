import "@fontsource/fraunces/600.css";
import "@fontsource/noto-sans-malayalam/400.css";
import "@fontsource/noto-sans-malayalam/600.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import Link from "next/link";
import { LanguageProvider } from "@/components/LanguageContext";
import ScrollSpyNav from "@/components/ScrollSpyNav";
import { getSettings } from "@/lib/db";
import { directionsUrl } from "@/lib/geo";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const s = await getSettings();
  const title = s.name_ml ? `${s.name} · ${s.name_ml}` : s.name;
  const description = `${s.tagline} Food menu, rates, timings and directions for ${s.name}.`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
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
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: s.name,
    description: s.tagline,
    servesCuisine: "Kerala",
    telephone: s.phone || undefined,
    address: s.address ? { "@type": "PostalAddress", streetAddress: s.address, addressRegion: "Kerala", addressCountry: "IN" } : undefined,
    geo: s.location_confirmed ? { "@type": "GeoCoordinates", latitude: s.latitude, longitude: s.longitude } : undefined,
    image: "/images/shop-entrance.jpg",
  };
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <LanguageProvider>
          <ScrollSpyNav name={s.name} nameMl={s.name_ml} />
          <main>{children}</main>
          <footer>
            <p>
              <strong>{s.name}</strong>
              <br />
              {s.address}
            </p>
            <p>
              Alcohol consumption is injurious to health. This website gives food and location information only. It does not
              sell or take orders for liquor.
            </p>
            <p>
              <Link href="/admin">Owner login</Link>
            </p>
          </footer>
          {/* Always one tap away on phones. */}
          {s.location_confirmed && (
            <a className="float" href={directionsUrl(s.latitude, s.longitude)} target="_blank" rel="noreferrer">
              Get directions
            </a>
          )}
        </LanguageProvider>
      </body>
    </html>
  );
}
