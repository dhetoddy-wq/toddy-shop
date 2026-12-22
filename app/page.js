import FindUs from "@/components/FindUs";
import InquiryBuilder from "@/components/InquiryBuilder";
import { LangText } from "@/components/LanguageContext";
import MenuExplorer from "@/components/MenuExplorer";
import OpenBadge from "@/components/OpenBadge";
import PrintRatesButton from "@/components/PrintRatesButton";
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
};

export default async function Home() {
  const [s, rawMenu, gallery, reviews] = await Promise.all([
    getSettings(),
    getMenu(),
    getGallery(),
    getReviews(),
  ]);
  const menu = rawMenu.map((item) => ({
    ...item,
    image_url: item.image_url || DEFAULT_IMAGES[item.name] || "",
  }));

  const availableCount = menu.filter((i) => i.available).length;
  const phone = s.phone.replace(/[^\d+]/g, "");
  const whatsapp = s.whatsapp.replace(/\D/g, "");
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
        <img src={heroBg} alt={s.name} className="hero-banner-bg" />
        <div className="hero-banner-content">
          <span className="eyebrow">
            <LangText en="Kerala Family Restaurant · Palakkad" ml="കേരള ഫാമിലി റെസ്റ്റോറന്റ് · പാലക്കാട്" />
          </span>
          <h1>{s.name}</h1>
          <p className="lead">{s.tagline}</p>
          <OpenBadge settings={s} />
          <p className="actions">
            <a className="button" href="#menu"><LangText en="Explore Menu & Rates" ml="മെനുവും നിരക്കുകളും" /></a>
            <a className="button ghost" href="#find-us"><LangText en="Find the Shop" ml="വിലാസം കാണുക" /></a>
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
              <svg viewBox="0 0 190 180" width="175" height="165" style={{ overflow: "visible" }} aria-hidden="true">
                {/* Soft ground shadow */}
                <ellipse cx="110" cy="164" rx="46" ry="8" fill="rgba(27, 94, 63, 0.14)" />
                {/* Big pulsing red location pin above pointing hand */}
                <g className="guide-pin-group" transform="translate(36, 62)">
                  <circle cx="0" cy="-2" r="22" className="guide-pin-ring" />
                  <path
                    d="M0-26c-8.8 0-16 7-16 15.6 0 11 16 26.4 16 26.4s16-15.4 16-26.4C16-19 8.8-26 0-26zm0 21a5.4 5.4 0 1 1 0-10.8 5.4 5.4 0 0 1 0 10.8z"
                    fill="#d95318"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
                {/* Mundu (lower wrap) */}
                <path d="M88 108 L132 108 L136 160 L84 160 Z" fill="#fdfaf2" stroke="#1b5e3f" strokeWidth="2.5" />
                <line x1="85" y1="151" x2="135" y2="151" stroke="#d49422" strokeWidth="3.5" />
                {/* Torso / shirt */}
                <path d="M82 64 Q110 56 138 64 L134 110 L86 110 Z" fill="#ffffff" stroke="#1b5e3f" strokeWidth="2.5" />
                <path d="M104 62 L110 74 L116 62" fill="none" stroke="#1b5e3f" strokeWidth="2" />
                {/* Right arm resting */}
                <path d="M136 68 Q148 88 140 107" fill="none" stroke="#e2a878" strokeWidth="9" strokeLinecap="round" />
                {/* Animated pointing arm & hand */}
                <g className="guide-arm">
                  <path d="M86 70 Q66 80 50 88" fill="none" stroke="#e2a878" strokeWidth="9.5" strokeLinecap="round" />
                  <circle cx="48" cy="88" r="5.5" fill="#e2a878" />
                  <path d="M46 88 L34 86" stroke="#e2a878" strokeWidth="4.5" strokeLinecap="round" />
                </g>
                {/* Neck & head */}
                <rect x="103" y="50" width="14" height="14" rx="5" fill="#e2a878" />
                <circle cx="110" cy="36" r="19" fill="#e2a878" stroke="#1b5e3f" strokeWidth="2" />
                {/* Hair */}
                <path d="M91 33 Q93 14 111 14 Q129 15 129 33 Q120 23 110 24 Q100 23 91 33 Z" fill="#231f1b" />
                {/* Eyes, mustache, smile */}
                <circle cx="103" cy="35" r="2.1" fill="#1f1c17" />
                <circle cx="116" cy="35" r="2.1" fill="#1f1c17" />
                <path d="M101 42 Q110 38 119 42" fill="none" stroke="#231f17" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M104 46 Q110 50 116 46" fill="none" stroke="#a83c0d" strokeWidth="2" strokeLinecap="round" />
              </svg>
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

        {featuredReview && (
          <article className="testimonial-hero">
            <img src="/images/chemmeen-prawns.jpg" alt="Kerala Chemmeen Roast" className="testimonial-dish" loading="lazy" />
            <div>
              <div className="stars" aria-label={`${featuredReview.rating} out of 5 stars`}>
                {"★".repeat(Math.max(1, Math.min(5, featuredReview.rating || 5)))}
              </div>
              <p style={{ fontSize: "1.08rem", margin: ".4rem 0" }}>&ldquo;{featuredReview.quote}&rdquo;</p>
              <div className="review-author">— {featuredReview.author}</div>
            </div>
          </article>
        )}

        {otherReviews.length > 0 && (
          <div className="cards">
            {otherReviews.map((r) => (
              <article className="review-card" key={r.id}>
                <div className="stars" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(Math.max(1, Math.min(5, r.rating || 5)))}</div>
                <p>&ldquo;{r.quote}&rdquo;</p>
                <div className="review-author">— {r.author}</div>
              </article>
            ))}
          </div>
        )}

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
        <div className="cards">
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
            {phone && <p><a href={`tel:${phone}`}>Call {s.phone}</a></p>}
            {whatsapp && <p><a href={`https://wa.me/${whatsapp.length === 10 ? "91" : ""}${whatsapp}`}>WhatsApp us</a></p>}
            {!phone && !whatsapp && <p>Phone number coming soon.</p>}
          </article>
        </div>

        <InquiryBuilder shopName={s.name} whatsapp={s.whatsapp} />
      </section>
    </>
  );
}
