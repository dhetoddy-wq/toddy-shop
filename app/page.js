import { readdir } from "node:fs/promises";
import path from "node:path";
import FindUs from "@/components/FindUs";
import InquiryBuilder from "@/components/InquiryBuilder";
import { LangText } from "@/components/LanguageContext";
import LocationGuideSvg from "@/components/LocationGuideSvg";
import MenuExplorer from "@/components/MenuExplorer";
import OpenBadge from "@/components/OpenBadge";
import PhotoCarousel from "@/components/PhotoCarousel";
import PrintRatesButton from "@/components/PrintRatesButton";
import ReviewCarousel from "@/components/ReviewCarousel";
import ShapedGallery from "@/components/ShapedGallery";
import { getGallery, getMenu, getReviews, getSettings } from "@/lib/db";
import { mapLink } from "@/lib/geo";
import { DAYS, formatTime } from "@/lib/hours";

const DEFAULT_IMAGES = {
  "Fresh Coconut Toddy (1 Litre)": "/images/fresh-coconut-toddy.jpg",
  "Fresh Coconut Toddy (500 ml)": "/images/fresh-coconut-toddy.jpg",
  "Kallummakkaya (Mussels)": "/images/kallummakkaya-mussels.jpg",
  "Chemmeen (Prawns)": "/images/chemmeen-prawns.jpg",
  "Erunthu (Clams)": "/images/erunthu-clams.jpg",
  "Podi Meen (Small Fish)": "/images/podi-meen.jpg",
  "Koonthal (Squid)": "/images/koonthal-squid.jpg",
  "Crab Lollipop": "/images/crab-lollipop.jpg",
  "Karimeen Pollichathu": "/images/karimeen-pollichathu.jpg",
  "Kappa": "/images/kappa-meen-curry.jpg",
  "Duck": "/images/menu-duck.jpg",
  "Pork": "/images/menu-pork.jpg",
  "Rabbit": "/images/menu-rabbit.jpg",
  "Beef": "/images/shop-beef-fry.jpg",
  "Beef Liver": "/images/menu-beef-liver.jpg",
  "Mutton Head (Attinthala)": "/images/menu-mutton-head.jpg",
  "Quail (Kada)": "/images/menu-quail.jpg",
  "Chicken Chilli": "/images/menu-chicken-chilli.jpg",
  "Chicken Roast": "/images/menu-chicken-roast.jpg",
  "Chicken Parts": "/images/menu-chicken-parts.jpg",
  "Boti": "/images/menu-boti.jpg",
  "Pidikozhi (Country Chicken)": "/images/menu-pidikozhi.jpg",
  "Chapathi": "/images/shop-porotta.jpg",
  "Nice Pathiri": "/images/shop-porotta.jpg",
  "Ayala (Mackerel)": "/images/shop-fish-clams.jpg",
  "Meen Thalakari (Fish Head Curry)": "/images/menu-meen-thalakari.jpg",
  "Nutter Pollichathu": "/images/menu-nutter-pollichathu.jpg",
  "Meen Mutta (Fish Roe)": "/images/menu-meen-mutta.jpg",
  "Manthal (Sole Fish)": "/images/menu-manthal.jpg",
  "Chemballi (Red Snapper)": "/images/menu-chemballi.jpg",
  "Kalanji (Sea Bass)": "/images/menu-kalanji.jpg",
};

export default async function Home() {
  const [s, rawMenu, gallery, reviews, carouselFiles] = await Promise.all([
    getSettings(),
    getMenu(),
    getGallery(),
    getReviews(),
    readdir(path.join(process.cwd(), "public", "carousel")).catch(() => []),
  ]);
  const carouselImages = carouselFiles
    .filter((f) => /\.(jpe?g|png|webp|gif|avif)$/i.test(f))
    .sort()
    .map((f) => `/carousel/${encodeURIComponent(f)}`);
  const menu = rawMenu.map((item) => ({
    ...item,
    image_url: item.image_url || DEFAULT_IMAGES[item.name] || "",
  }));

  const availableCount = menu.filter((i) => i.available).length;
  const phone = (s.phone || "").replace(/[^\d+]/g, "");
  const telHref = phone ? `tel:${phone.length === 10 ? `+91${phone}` : phone}` : "";
  const whatsapp = (s.whatsapp || "").replace(/\D/g, "");
  const waHref = whatsapp
    ? `https://wa.me/${whatsapp.length === 10 ? "91" : ""}${whatsapp}?text=${encodeURIComponent(`Hi ${s.name}, I would like to inquire about today's menu and seating.`)}`
    : "";
  const heroBg = s.hero_image || "/images/shop-entrance.jpg";
  const g0 = gallery[0] || {
    title: s.name,
    caption: "Illuminated family dining on Ayalur Road, Palakkad.",
    image_url: "/images/restaurant-exterior.jpg",
  };
  const g1 = gallery[1] || {
    title: "Nadan Specials & Seafood",
    caption: "Fresh backwater fish, duck, beef, and kappa cooked to order.",
    image_url: "/images/specials-collage.jpg",
  };
  const g2 = gallery[2] || {
    title: "Traditional Banana-Leaf Specials",
    caption: "Pearl spot, prawns, and mussels roasted with Kerala spices.",
    image_url: "/images/karimeen-pollichathu.jpg",
  };
  const extraGallery = gallery.slice(3);
  const featuredReview = reviews[0];
  const otherReviews = reviews.slice(1);

  return (
    <>
      {s.announcement_active && s.announcement && (
        <div className="announcement-banner" role="status">
          <strong><LangText en="Today's update:" ml="ഇന്നത്തെ അറിയിപ്പ്:" /></strong> {s.announcement}
        </div>
      )}

      <section className="hero-banner">
        <img src={heroBg} alt={s.name} className="hero-banner-bg" fetchPriority="high" />
        <div className="hero-banner-content">
          {s.location_confirmed && (
            <a
              className="mobile-entrance-guide"
              href={mapLink(s)}
              target="_blank"
              rel="noreferrer"
              aria-label="Click here for location on Google Maps"
            >
              <LocationGuideSvg className="mobile-entrance-svg" />
              <span className="mobile-entrance-badge">
                <span className="hero-guide-main">
                  <span className="hero-guide-dot" aria-hidden="true" />
                  <span>Click here for location!</span>
                </span>
                <span lang="ml" className="hero-guide-ml">ലൊക്കേഷനായി ഇവിടെ ക്ലിക്ക് ചെയ്യുക</span>
              </span>
            </a>
          )}
          <span className="eyebrow">
            <LangText en="Kerala Family Restaurant · Palakkad" ml="കേരള ഫാമിലി റെസ്റ്റോറന്റ് · പാലക്കാട്" />
          </span>
          <h1>{s.name}</h1>
          <p className="lead">{s.tagline}</p>
          <OpenBadge settings={s} />
          <p className="actions">
            <a className="button" href="#menu"><LangText en="Explore Menu & Rates" ml="മെനുവും നിരക്കുകളും" /></a>
            {waHref && (
              <a className="button btn-whatsapp" href={waHref} target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.19-1.18-1.57-1.18-2.99 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.15.26.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                </svg>
                <LangText en="WhatsApp" ml="വാട്ട്സ്ആപ്പ്" />
              </a>
            )}
            {telHref && (
              <a className="button btn-call" href={telHref}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                  <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
                </svg>
                <LangText en={`Call ${s.phone}`} ml={`വിളിക്കുക ${s.phone}`} />
              </a>
            )}
          </p>
          {s.location_confirmed && (
            <a
              className="location-hero-cta"
              href={mapLink(s)}
              target="_blank"
              rel="noreferrer"
            >
              <span className="location-pulse-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                </svg>
              </span>
              <span className="location-hero-text">
                <strong>
                  <LangText en="Click here to get the location" ml="ലൊക്കേഷൻ ലഭിക്കാൻ ഇവിടെ ക്ലിക്ക് ചെയ്യുക" />
                </strong>
                <span>{s.landmark || s.address} · Google Maps →</span>
              </span>
            </a>
          )}
          {s.location_confirmed && (
            <a
              className="hero-guide"
              href={mapLink(s)}
              target="_blank"
              rel="noreferrer"
              aria-label="Click here to get the location on Google Maps"
            >
              <LocationGuideSvg className="hero-guide-svg" />
              <span className="hero-guide-badge">
                <span className="hero-guide-main">
                  <span className="hero-guide-dot" aria-hidden="true" />
                  <span>Click here for location!</span>
                </span>
                <span lang="ml" className="hero-guide-ml">ലൊക്കേഷനായി ഇവിടെ ക്ലിക്ക് ചെയ്യുക</span>
              </span>
            </a>
          )}
        </div>
      </section>

      <PhotoCarousel images={carouselImages} />

      <section id="gallery" className="bento-grid">
        <article className="bento-tall">
          <img src={g0.image_url} alt={g0.title} />
          <div className="bento-tall-overlay">
            <h3>{g0.title}</h3>
            <p>{g0.caption}</p>
          </div>
        </article>

        <div className="bento-stack">
          <article className="bento-horiz warm">
            <div>
              <h3>{g1.title}</h3>
              <p>{g1.caption}</p>
              <div className="row">
                <a href="#menu">VIEW MENU →</a>
              </div>
            </div>
            <img src={g1.image_url} alt={g1.title} className="bento-circle-img" />
          </article>

          <article className="bento-horiz peach">
            <img src={g2.image_url} alt={g2.title} className="bento-circle-img" />
            <div>
              <h3>{g2.title}</h3>
              <p>{g2.caption}</p>
              <div className="row">
                <a href="#menu">VIEW MENU →</a>
              </div>
            </div>
          </article>
        </div>
      </section>

      {extraGallery.length > 0 && (
        <div className="gallery-grid">
          {extraGallery.map((g) => (
            <figure className="gallery-card" key={g.id}>
              <img src={g.image_url} alt={g.title} loading="lazy" />
              <figcaption>
                <strong>{g.title}</strong>
                {g.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <section className="pop-section">
        <h2><LangText en="Browse by Category" ml="വിഭാഗങ്ങൾ" /></h2>
        <div className="pop-grid">
          <article className="pop-card">
            <img src="/images/fresh-coconut-toddy.jpg" alt="Toddy" className="pop-img" loading="lazy" />
            <h3>Toddy / കള്ള്</h3>
            <p>{menu.filter((i) => /toddy|കള്ള്/i.test(i.category)).length} options</p>
            <a href="#menu">VIEW ALL →</a>
          </article>
          <article className="pop-card">
            <img src="/images/chemmeen-prawns.jpg" alt="Fish and Seafood" className="pop-img" loading="lazy" />
            <h3>Fish &amp; Seafood</h3>
            <p>{menu.filter((i) => /fish/i.test(i.category)).length} dishes</p>
            <a href="#menu">VIEW ALL →</a>
          </article>
          <article className="pop-card">
            <img src="/images/specials-collage.jpg" alt="Meats" className="pop-img" loading="lazy" />
            <h3>Meats</h3>
            <p>{menu.filter((i) => /meat/i.test(i.category)).length} dishes</p>
            <a href="#menu">VIEW ALL →</a>
          </article>
          <article className="pop-card">
            <img src="/images/kappa-meen-curry.jpg" alt="Kappa and Breads" className="pop-img" loading="lazy" />
            <h3>Kappa &amp; Breads</h3>
            <p>{menu.filter((i) => /kappa|bread/i.test(i.category)).length} sides</p>
            <a href="#menu">VIEW ALL →</a>
          </article>
        </div>
      </section>

      <section id="kitchen" className="section">
        <div className="feature-split">
          <div className="feature-circle-wrap">
            <img src="/images/kappa-meen-curry.jpg" alt="Kappa and Kerala fish curry" className="feature-circle-img" loading="lazy" />
          </div>
          <div>
            <h2><LangText en="Why families love dining here" ml="ഞങ്ങളുടെ പ്രത്യേകതകൾ" /></h2>
            <div className="icon-grid-2x2">
              <article className="icon-card">
                <span className="icon-badge clay" aria-hidden="true">🍽</span>
                <h3>Family Dining</h3>
                <p>Clean, comfortable seating tailored for families and groups.</p>
              </article>
              <article className="icon-card">
                <span className="icon-badge leaf" aria-hidden="true">₹</span>
                <h3>Honest Counter Rates</h3>
                <p>Transparent daily rates for meats, breads, seafood, and toddy.</p>
              </article>
              <article className="icon-card">
                <span className="icon-badge turmeric" aria-hidden="true">🌶</span>
                <h3>Nadan Recipes</h3>
                <p>Slow-cooked in seasoned clay pots with fresh roasted spices.</p>
              </article>
              <article className="icon-card">
                <span className="icon-badge lagoon" aria-hidden="true">📍</span>
                <h3>Easy to Reach</h3>
                <p>
                  {formatTime(s.open_time)} – {formatTime(s.close_time)}
                  {s.closed_day >= 0 ? ` · Closed ${DAYS[s.closed_day]}s` : " · Open all week"}
                </p>
              </article>
            </div>
          </div>
        </div>

        <figure className="highlight-view-card">
          <div className="highlight-view-frame">
            <img
              src="/images/rocky-hill-view.jpg"
              alt="Scenic rocky hill view beside Dhe... Toddy Family Restaurant"
              loading="lazy"
            />
          </div>
          <figcaption className="highlight-view-caption">
            <strong>
              <LangText en="Scenic Hill & Countryside View" ml="പ്രകൃതിരമണീയമായ പാറക്കെട്ടുകളും പച്ചപ്പും" />
            </strong>
            <span>
              Enjoy fresh nadan food beside the breezy rocky hills and greenery of Thalavattampara, Palakkad.
            </span>
          </figcaption>
        </figure>
      </section>

      <section id="menu" className="section">
        <div className="section-head">
          <h2><LangText en="Our Menu & Rates" ml="ഞങ്ങളുടെ മെനുവും നിരക്കുകളും" /></h2>
          <div className="row">
            <span>{availableCount} items available today</span>
            <PrintRatesButton />
          </div>
        </div>
        <p className="lead">
          Food availability depends on market availability. Fish prices vary according to market price.
          {" "}<span lang="ml">(മാർക്കറ്റ് ലഭ്യത അനുസരിച്ച് ആയിരിക്കും ഭക്ഷണലഭ്യത. മാർക്കറ്റ് വില അനുസരിച്ച് മത്സ്യവില മാറുന്നതാണ്.)</span>
        </p>

        <div className="menu-split">
          <MenuExplorer items={menu} />
          <aside className="menu-side-card no-print">
            <img src="/images/menu-rate-card.jpg" alt="Today's Rate Card" loading="lazy" />
            <div className="menu-side-caption">
              <strong>Today&apos;s Rate Card</strong>
            </div>
          </aside>
        </div>
      </section>

      <ShapedGallery />

      <section id="story" className="section">
        <h2><LangText en="Our story" ml="ഞങ്ങളുടെ ചരിത്രം" /></h2>
        <div className="story-grid">
          <article className="story-box">
            <img src="/images/shop-owners.jpg" alt="Owners of Dhe... Toddy Family Restaurant" className="story-owners-img" loading="lazy" />
            {s.story.split(/\n+/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
          </article>
          <aside className="quote-card">
            <h3>Kitchen traditions</h3>
            <p>Every plate follows the rhythm of Kerala&apos;s nadan kitchens:</p>
            <ul>
              <li><strong>Early market:</strong> Fresh fish, prawns, crab, and farm meats selected daily.</li>
              <li><strong>Earthen pots:</strong> Curries rest in clay <em>chatti</em> so flavours deepen naturally.</li>
              <li><strong>Warm hospitality:</strong> Unhurried meals served with steamed kappa, chapathi, and pathiri.</li>
            </ul>
          </aside>
        </div>
      </section>

      <section id="reviews" className="section">
        <h2><LangText en="Guest notes & FAQ" ml="അഭിപ്രായങ്ങളും ചോദ്യങ്ങളും" /></h2>

        <ReviewCarousel reviews={reviews} />

        <div className="faq-list">
          <details>
            <summary><LangText en="Is there a separate seating area for families?" ml="കുടുംബങ്ങൾക്ക് പ്രത്യേക ഇരിപ്പിടം ഉണ്ടോ?" /></summary>
            <p>Yes, we have a quiet, dedicated family dining space away from the main counter.</p>
          </details>
          <details>
            <summary><LangText en="What is the best time to visit for fresh fish & specials?" ml="പുതിയ മീൻ വിഭവങ്ങൾക്ക് വരാൻ ഏറ്റവും നല്ല സമയം ഏതാണ്?" /></summary>
            <p>Lunch hours between 12:00 PM and 2:30 PM usually have the widest selection of the morning catch.</p>
          </details>
          <details>
            <summary><LangText en="Do you accept UPI / digital payments?" ml="യുപിഐ (UPI) വഴി പണം അടയ്ക്കാമോ?" /></summary>
            <p>Yes, UPI (GPay / PhonePe) and cash are accepted at the counter.</p>
          </details>
          <details>
            <summary><LangText en="Is parking available for cars and bikes?" ml="കാർ, ബൈക്ക് പാർക്കിംഗ് സൗകര്യം ഉണ്ടോ?" /></summary>
            <p>Yes, roadside and courtyard parking is available near the shop. Check the How to reach card below for exact notes.</p>
          </details>
        </div>
      </section>

      <section id="find-us" className="section">
        <h2><LangText en="Find us" ml="ഞങ്ങളെ കണ്ടെത്താൻ" /></h2>
        <OpenBadge settings={s} />
        {s.location_confirmed ? (
          <FindUs name={s.name} lat={s.latitude} lng={s.longitude} mapUrl={s.map_url} />
        ) : (
          <p className="notice">The map pin has not been set yet. Owner: log in and set the shop&apos;s location.</p>
        )}
        <div className="cards find-us-cards">
          <article className="card accent-clay">
            <h3>Address</h3>
            <p>{s.address}</p>
            {s.landmark && <p><strong>Landmark:</strong> {s.landmark}</p>}
            {s.location_confirmed && (
              <p style={{ marginBottom: 0 }}>
                <a href={mapLink(s)} target="_blank" rel="noreferrer">
                  <strong>📍 Open in Google Maps →</strong>
                </a>
              </p>
            )}
          </article>
          <article className="card accent-lagoon">
            <h3>How to reach &amp; Parking</h3>
            <p className="lines">{s.directions}</p>
            <img src="/images/shop-parking.jpg" alt="Open parking area at the restaurant" className="parking-img" loading="lazy" />
          </article>
          <article className="card accent-turmeric">
            <h3>Opening hours</h3>
            <p>{formatTime(s.open_time)} – {formatTime(s.close_time)}</p>
            <p>{s.closed_day >= 0 ? `Weekly holiday: ${DAYS[s.closed_day]}s` : "Open every day of the week."}</p>
          </article>
          <article className="card accent-leaf">
            <h3>Contact</h3>
            <p>Tap to call or message us directly for today&apos;s catch or family seating.</p>
            {(telHref || waHref) ? (
              <div className="row" style={{ marginTop: ".65rem" }}>
                {telHref && (
                  <a className="button btn-call" href={telHref}>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                      <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
                    </svg>
                    Call {s.phone}
                  </a>
                )}
                {waHref && (
                  <a className="button btn-whatsapp" href={waHref} target="_blank" rel="noreferrer">
                    <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.19-1.18-1.57-1.18-2.99 0-1.43.75-2.13 1.01-2.42.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.44.29.15.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.15.26.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                    </svg>
                    WhatsApp us
                  </a>
                )}
              </div>
            ) : (
              <p>Phone number coming soon.</p>
            )}
          </article>
        </div>

        <InquiryBuilder shopName={s.name} whatsapp={s.whatsapp} />
      </section>
    </>
  );
}
