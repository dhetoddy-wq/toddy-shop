import Link from "next/link";
import AdminMenuSearch from "@/components/AdminMenuSearch";
import AdminTabs from "@/components/AdminTabs";
import ConfirmDeleteButton from "@/components/ConfirmDeleteButton";
import ImageUploadField from "@/components/ImageUploadField";
import LocationPicker from "@/components/LocationPicker";
import { currentUser, sessionSecret } from "@/lib/auth";
import { getCarousel, getGallery, getMenu, getReviews, getSettings, query } from "@/lib/db";
import { DAYS } from "@/lib/hours";
import {
  addAllowedAdminEmail,
  addCarouselItem,
  addGalleryItem,
  addItem,
  addReview,
  changePassword,
  deleteCarouselItem,
  deleteGalleryItem,
  deleteItem,
  deleteReview,
  login,
  logout,
  register,
  removeAllowedAdminEmail,
  requestPasswordReset,
  resetPassword,
  saveDetails,
  saveLocation,
  updateCarouselItem,
  updateGalleryItem,
  updateItem,
  updateReview,
} from "./actions";

const MESSAGES = {
  wrong: "Invalid email or password.",
  saved: "Saved.",
  location: "Location saved. It now shows on the Find us section.",
  badlocation: "That location is not valid.",
  registered: "Account created! You are now signed in.",
  logged_out: "You have been logged out.",
  bad_email: "Please enter your name and a valid email address.",
  short_password: "Password must be at least 6 characters.",
  mismatch: "Passwords do not match.",
  email_taken: "An account with that email already exists.",
  not_authorized: "This email is not authorized to register. Ask an existing admin to add it under Password & Account.",
  reset_sent: "If an account exists for that email, a password reset link has been sent to your inbox.",
  email_not_configured: "Email sending is not configured yet (set GMAIL_USER and GMAIL_APP_PASSWORD in Vercel / .env.local).",
  email_failed: "Could not send the reset email right now. Check your Gmail App Password / email settings.",
  admin_email_added: "Email added to the admin allowlist. They can now register at /admin?mode=register.",
  admin_email_removed: "Email removed from the admin allowlist.",
  cannot_remove_self: "You cannot remove your own currently signed-in email.",
  wrong_current: "Your current password is incorrect.",
  password_updated: "Password updated successfully.",
  invalid_token: "That reset link is invalid or has expired. Please request a new one.",
  reset_done: "Your password has been updated. You can log in now.",
};

const DEFAULT_CATEGORIES = [
  "Toddy / കള്ള്",
  "Fish & seafood",
  "Meat",
  "Kappa & breads",
  "Vegetarian",
  "Specials",
];

export const metadata = { title: "Owner account & admin", robots: { index: false } };

function Field({ label, name, value, area, ...rest }) {
  return (
    <label>
      {label}
      {area ? <textarea name={name} defaultValue={value} rows={5} {...rest} /> : <input name={name} defaultValue={value} {...rest} />}
    </label>
  );
}

export default async function Admin({ searchParams }) {
  const params = await searchParams;
  const message = MESSAGES[params.message];
  const mode = params.mode || "login";
  const user = await currentUser();

  if (!user) {
    return (
      <div className="panel narrow">
        <div className="auth-tabs">
          <Link href="/admin?mode=login" className={mode === "login" ? "active" : ""}>Log in</Link>
          <Link href="/admin?mode=register" className={mode === "register" ? "active" : ""}>Register</Link>
          <Link href="/admin?mode=forgot" className={mode === "forgot" ? "active" : ""}>Forgot password</Link>
        </div>

        {message && <p className="notice" role="status">{message}</p>}
        {!sessionSecret() && <p className="notice">Set SESSION_SECRET or ADMIN_PASSWORD in .env.local and restart.</p>}

        {mode === "register" && (
          <form action={register}>
            <h1>Register admin account</h1>
            <p>Only emails added by an existing owner in Admin Access can register.</p>
            <Field label="Full name" name="name" placeholder="Your name" required />
            <Field label="Authorized email" name="email" type="email" placeholder="owner@example.com" required />
            <Field label="Password (min 6 characters)" name="password" type="password" minLength={6} required />
            <Field label="Confirm password" name="confirm" type="password" minLength={6} required />
            <button className="button">Register</button>
          </form>
        )}

        {mode === "forgot" && (
          <form action={requestPasswordReset}>
            <h1>Forgot password</h1>
            <p>Enter your registered email address and we&apos;ll send a reset link to your inbox.</p>
            <Field label="Email" name="email" type="email" placeholder="owner@example.com" required />
            <button className="button">Send reset link</button>
          </form>
        )}

        {mode === "reset" && (
          params.token ? (
            <form action={resetPassword}>
              <h1>Reset password</h1>
              <input type="hidden" name="token" value={params.token} />
              <Field label="New password (min 6 characters)" name="password" type="password" minLength={6} required />
              <Field label="Confirm new password" name="confirm" type="password" minLength={6} required />
              <button className="button">Update password</button>
            </form>
          ) : (
            <p className="notice">
              Missing reset token. <Link href="/admin?mode=forgot">Request a new password reset link</Link>.
            </p>
          )
        )}

        {(mode === "login" || !["register", "forgot", "reset"].includes(mode)) && (
          <form action={login}>
            <h1>Owner login</h1>
            <Field label="Email" name="email" type="email" placeholder="owner@example.com" required />
            <Field label="Password" name="password" type="password" required />
            <div className="row">
              <button className="button">Log in</button>
              <Link href="/admin?mode=forgot">Forgot password?</Link>
            </div>
          </form>
        )}
      </div>
    );
  }

  const [s, menu, carousel, gallery, reviews, allowedEmails, registeredUsers] = await Promise.all([
    getSettings(),
    getMenu(),
    getCarousel(),
    getGallery(),
    getReviews(),
    query("select id, email from allowed_admin_emails order by id asc"),
    query("select id, name, email from users order by id asc"),
  ]);
  const categories = [...new Set([...DEFAULT_CATEGORIES, ...menu.map((i) => i.category)])];
  const activeCategories = [...new Set(menu.map((i) => i.category))];
  const unavailableCount = menu.filter((i) => !i.available).length;
  const usingSupabaseDb = Boolean(process.env.DATABASE_URL);
  const usingSupabaseStorage = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
  const validTabs = ["overview", "menu", "carousel", "gallery", "reviews", "location", "details", "account", "all"];
  const tab = validTabs.includes(params.tab) ? params.tab : "overview";

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "menu", label: "Menu & Rates", count: menu.length },
    { id: "carousel", label: "Carousel Photos", count: carousel.length },
    { id: "gallery", label: "Gallery Photos", count: gallery.length },
    { id: "reviews", label: "Guest Reviews", count: reviews.length },
    { id: "location", label: "Shop Location" },
    { id: "details", label: "Details & Banner" },
    { id: "account", label: "Password & Account" },
    { id: "all", label: "All Sections" },
  ];

  const sections = {
    overview: (
      <section className="panel">
        <div className="section-head">
          <h2>Shop Overview</h2>
          <span>Quick status &amp; shortcuts</span>
        </div>
        <div className="admin-overview-grid">
          <div className="admin-stat-card">
            <span className="admin-stat-label">Menu &amp; Rates</span>
            <strong>{menu.length} items</strong>
            <p>
              {activeCategories.length} categories ·{" "}
              {unavailableCount > 0 ? `${unavailableCount} unavailable today` : "All available today"}
            </p>
            <Link href="/admin?tab=menu#admin-content">Manage menu →</Link>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Announcement Banner</span>
            <strong>{s.announcement_active ? "Active" : "Hidden"}</strong>
            <p>{s.announcement ? s.announcement : "No announcement text set"}</p>
            <Link href="/admin?tab=details#admin-content">Edit banner &amp; details →</Link>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Map &amp; Location</span>
            <strong>{s.location_confirmed ? "Confirmed" : "Needs confirmation"}</strong>
            <p>{s.address || "Address not set yet"}</p>
            <Link href="/admin?tab=location#admin-content">Update location →</Link>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Carousel, Gallery &amp; Reviews</span>
            <strong>{carousel.length} carousel · {gallery.length} gallery · {reviews.length} reviews</strong>
            <p>Showcase photos and guest feedback shown on the home page.</p>
            <div className="row">
              <Link href="/admin?tab=carousel#admin-content">Carousel →</Link>
              <Link href="/admin?tab=gallery#admin-content">Gallery →</Link>
              <Link href="/admin?tab=reviews#admin-content">Reviews →</Link>
            </div>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Database &amp; Uploads</span>
            <strong>{usingSupabaseDb ? "Supabase Postgres" : "Local PGlite"}</strong>
            <p>
              Image uploads: {usingSupabaseStorage ? "Supabase Storage (cloud)" : "Local disk (/uploads)"}
            </p>
          </div>

          <div className="admin-stat-card">
            <span className="admin-stat-label">Admin Access &amp; Password</span>
            <strong>{allowedEmails.length} authorized {allowedEmails.length === 1 ? "email" : "emails"}</strong>
            <p>Manage who can register as admin or update your password.</p>
            <Link href="/admin?tab=account#admin-content">Manage access &amp; password →</Link>
          </div>
        </div>
      </section>
    ),
    menu: (
      <>
        <datalist id="menu-categories">
          {categories.map((c) => <option key={c} value={c} />)}
        </datalist>
        <form action={addItem} className="panel">
          <input type="hidden" name="tab" value="menu" />
          <h2>Add food or toddy item</h2>
          <div className="admin-grid">
            <Field label="Item name" name="name" placeholder="e.g. Karimeen pollichathu or Fresh Coconut Toddy (1L)" required />
            <Field label="Name in Malayalam" name="name_ml" placeholder="e.g. കരിമീൻ പൊള്ളിച്ചത് or തെങ്ങിൻ കള്ള്" />
            <Field label="Category" name="category" list="menu-categories" placeholder="Toddy / കള്ള് or Fish & seafood" required />
            <Field label="Rate (₹)" name="price" type="number" min="0" placeholder="e.g. 140" />
          </div>
          <Field label="Description" name="description" placeholder="Short note about the dish, portion, or tap" />
          <ImageUploadField label="Photo URL or upload" name="image_url" />
          <div className="row">
            <label className="check"><input type="checkbox" name="available" defaultChecked /> Available today</label>
            <button className="button">Add item</button>
          </div>
        </form>

        <section className="panel">
          <div className="section-head">
            <h2>Menu &amp; rates ({menu.length} items)</h2>
            <span>Edit any field and click Save</span>
          </div>
          <AdminMenuSearch categories={activeCategories} />
          {!menu.length && <p>No items yet. Add your first food or toddy item above.</p>}
          {activeCategories.map((category) => (
            <div key={category} className="admin-cat" data-cat={category}>
              <h3>{category}</h3>
              {menu.filter((i) => i.category === category).map((i) => (
                <form
                  action={updateItem}
                  className="admin-item"
                  data-search={`${i.name} ${i.name_ml || ""} ${i.description || ""} ${i.category}`}
                  data-available={String(Boolean(i.available))}
                  key={`${i.id}-${i.category}-${i.name}-${i.name_ml}-${i.description}-${i.price}-${i.available}-${i.image_url}`}
                >
                  <input type="hidden" name="id" value={i.id} />
                  <input type="hidden" name="tab" value="menu" />
                  <div className="admin-grid">
                    <label>
                      Name
                      <input name="name" defaultValue={i.name} required />
                    </label>
                    <label>
                      Malayalam
                      <input name="name_ml" defaultValue={i.name_ml} />
                    </label>
                    <label>
                      Category
                      <input name="category" list="menu-categories" defaultValue={i.category} required />
                    </label>
                    <label>
                      Rate (₹)
                      <input name="price" type="number" min="0" defaultValue={i.price ?? ""} placeholder="Optional" />
                    </label>
                  </div>
                  <label>
                    Description
                    <input name="description" defaultValue={i.description} />
                  </label>
                  <ImageUploadField label="Photo URL or upload" name="image_url" defaultValue={i.image_url} />
                  <div className="row">
                    <label className="check"><input type="checkbox" name="available" defaultChecked={i.available} /> Available</label>
                    <button className="button">Save</button>
                    <ConfirmDeleteButton formAction={deleteItem} message={`Delete "${i.name}" from the menu?`} />
                  </div>
                </form>
              ))}
            </div>
          ))}
        </section>
      </>
    ),
    carousel: (
      <section className="panel">
        <div className="section-head">
          <h2>Carousel photos ({carousel.length})</h2>
          <span>Shown in the sliding photo carousel below the hero</span>
        </div>
        <form action={addCarouselItem} className="admin-item">
          <input type="hidden" name="tab" value="carousel" />
          <div className="admin-grid">
            <Field label="Title / alt text (optional)" name="title" placeholder="e.g. Dining hut view" />
            <Field label="Order" name="sort_order" type="number" defaultValue={carousel.length + 1} />
          </div>
          <ImageUploadField label="Photo URL or upload" name="image_url" required />
          <button className="button">Add carousel photo</button>
        </form>
        {!carousel.length && <p>No carousel photos yet. Add your first photo above.</p>}
        {carousel.map((c) => (
          <form action={updateCarouselItem} className="admin-item" key={`${c.id}-${c.title}-${c.sort_order}-${c.image_url}`}>
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="tab" value="carousel" />
            <div className="admin-grid">
              <label>Title / alt text<input name="title" defaultValue={c.title} /></label>
              <label>Order<input name="sort_order" type="number" defaultValue={c.sort_order} /></label>
            </div>
            <ImageUploadField label="Photo URL or upload" name="image_url" defaultValue={c.image_url} required />
            <div className="row">
              <button className="button">Save</button>
              <ConfirmDeleteButton formAction={deleteCarouselItem} message={`Delete carousel photo "${c.title || c.id}"?`} />
            </div>
          </form>
        ))}
      </section>
    ),
    gallery: (
      <section className="panel">
        <h2>Gallery photos ({gallery.length})</h2>
        <form action={addGalleryItem} className="admin-item">
          <input type="hidden" name="tab" value="gallery" />
          <div className="admin-grid">
            <Field label="Title" name="title" placeholder="e.g. Backwater Dining" required />
            <Field label="Caption" name="caption" placeholder="Short description of the photo" />
          </div>
          <ImageUploadField label="Photo URL or upload" name="image_url" required />
          <button className="button">Add gallery photo</button>
        </form>
        {gallery.map((g) => (
          <form action={updateGalleryItem} className="admin-item" key={`${g.id}-${g.title}-${g.caption}-${g.image_url}`}>
            <input type="hidden" name="id" value={g.id} />
            <input type="hidden" name="tab" value="gallery" />
            <div className="admin-grid">
              <label>Title<input name="title" defaultValue={g.title} required /></label>
              <label>Caption<input name="caption" defaultValue={g.caption} /></label>
            </div>
            <ImageUploadField label="Photo URL or upload" name="image_url" defaultValue={g.image_url} required />
            <div className="row">
              <button className="button">Save</button>
              <ConfirmDeleteButton formAction={deleteGalleryItem} message={`Delete gallery photo "${g.title}"?`} />
            </div>
          </form>
        ))}
      </section>
    ),
    reviews: (
      <section className="panel">
        <h2>Guest reviews ({reviews.length})</h2>
        <form action={addReview} className="admin-item">
          <input type="hidden" name="tab" value="reviews" />
          <div className="admin-grid">
            <Field label="Guest name & place" name="author" placeholder="e.g. Rajesh & Family, Kochi" required />
            <label>
              Rating
              <select name="rating" defaultValue={5}>
                <option value={5}>5 ★</option>
                <option value={4}>4 ★</option>
                <option value={3}>3 ★</option>
              </select>
            </label>
          </div>
          <Field label="Quote" name="quote" placeholder="What they loved about the food or seating" required />
          <ImageUploadField label="Reviewer / dish photo (optional)" name="image_url" />
          <button className="button">Add review</button>
        </form>
        {reviews.map((r) => (
          <form action={updateReview} className="admin-item" key={`${r.id}-${r.author}-${r.rating}-${r.quote}-${r.image_url || ""}`}>
            <input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="tab" value="reviews" />
            <div className="admin-grid">
              <label>
                Guest name &amp; place
                <input name="author" defaultValue={r.author} required />
              </label>
              <label>
                Rating
                <select name="rating" defaultValue={r.rating}>
                  <option value={5}>5 ★</option>
                  <option value={4}>4 ★</option>
                  <option value={3}>3 ★</option>
                </select>
              </label>
            </div>
            <label>
              Quote
              <input name="quote" defaultValue={r.quote} required />
            </label>
            <ImageUploadField label="Reviewer / dish photo (optional)" name="image_url" defaultValue={r.image_url || ""} />
            <div className="row">
              <button className="button">Save</button>
              <ConfirmDeleteButton formAction={deleteReview} message={`Delete review by "${r.author}"?`} />
            </div>
          </form>
        ))}
      </section>
    ),
    location: (
      <LocationPicker
        lat={Number(s.latitude) || 10.7285}
        lng={Number(s.longitude) || 76.6852}
        address={s.address || ""}
        landmark={s.landmark || ""}
        directions={s.directions || ""}
        mapUrl={s.map_url || ""}
        action={saveLocation}
      />
    ),
    details: (
      <form action={saveDetails} className="panel">
        <input type="hidden" name="tab" value="details" />
        <h2>Shop details &amp; announcement</h2>
        <Field label="Today's announcement banner (shown at top when enabled)" name="announcement" value={s.announcement} placeholder="e.g. Fresh Karimeen & Crab arrived today!" />
        <label className="check" style={{ marginBottom: "1rem" }}>
          <input type="checkbox" name="announcement_active" defaultChecked={s.announcement_active} />
          Show announcement banner on home page
        </label>
        <Field label="Shop name" name="name" value={s.name} required />
        <Field label="Name in Malayalam" name="name_ml" value={s.name_ml} />
        <Field label="One-line description" name="tagline" value={s.tagline} />
        <ImageUploadField label="Hero photo (optional, replaces illustration)" name="hero_image" defaultValue={s.hero_image} />
        <Field label="Our story" name="story" value={s.story} area />
        <Field label="Phone" name="phone" value={s.phone} type="tel" />
        <Field label="WhatsApp number" name="whatsapp" value={s.whatsapp} type="tel" />
        <Field label="Opens at" name="open_time" value={s.open_time} type="time" required />
        <Field label="Closes at" name="close_time" value={s.close_time} type="time" required />
        <label>
          Weekly holiday
          <select name="closed_day" defaultValue={s.closed_day}>
            <option value={-1}>None</option>
            {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
          </select>
        </label>
        <button className="button">Save details</button>
      </form>
    ),
    account: (
      <>
        <section className="panel">
          <h2>Admin Accessible Emails ({allowedEmails.length})</h2>
          <p>Add email addresses that are allowed to register for an admin account at <code>/admin?mode=register</code>.</p>
          <form action={addAllowedAdminEmail} className="row" style={{ marginBottom: "1rem" }}>
            <input name="email" type="email" placeholder="partner@example.com" required aria-label="Authorized admin email" />
            <button className="button">Add admin email</button>
          </form>
          {allowedEmails.map((a) => (
            <form action={removeAllowedAdminEmail} className="row item" key={a.id}>
              <input type="hidden" name="email" value={a.email} />
              <span>
                <strong>{a.email}</strong>
                {registeredUsers.some((u) => u.email.toLowerCase() === a.email.toLowerCase()) ? " · Registered" : " · Invited (not registered yet)"}
              </span>
              {a.email.toLowerCase() !== user.email.toLowerCase() && (
                <ConfirmDeleteButton formAction={removeAllowedAdminEmail} message={`Remove "${a.email}" from admin access?`} />
              )}
            </form>
          ))}
          {registeredUsers
            .filter((u) => !allowedEmails.some((a) => a.email.toLowerCase() === u.email.toLowerCase()))
            .map((u) => (
              <div className="row item" key={u.id}>
                <span><strong>{u.email}</strong> · Registered ({u.name})</span>
              </div>
            ))}
        </section>

        <form action={changePassword} className="panel">
          <h2>Change admin password</h2>
          <p>Signed in as <strong>{user.email}</strong>. Update your login password below.</p>
          <Field label="Current password" name="current_password" type="password" required />
          <Field label="New password (min 6 characters)" name="new_password" type="password" minLength={6} required />
          <Field label="Confirm new password" name="confirm" type="password" minLength={6} required />
          <button className="button">Update password</button>
        </form>
      </>
    ),
  };

  return (
    <AdminTabs
      initialTab={tab}
      user={user}
      navItems={navItems}
      logoutAction={logout}
      message={message}
      sections={sections}
    />
  );
}
