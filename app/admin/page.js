import Link from "next/link";
import AdminMenuSearch from "@/components/AdminMenuSearch";
import ConfirmDeleteButton from "@/components/ConfirmDeleteButton";
import ImageUploadField from "@/components/ImageUploadField";
import LocationPicker from "@/components/LocationPicker";
import { currentUser, sessionSecret } from "@/lib/auth";
import { getGallery, getMenu, getReviews, getSettings, query } from "@/lib/db";
import { DAYS } from "@/lib/hours";
import {
  addGalleryItem,
  addItem,
  addReview,
  changePassword,
  deleteGalleryItem,
  deleteItem,
  deleteReview,
  login,
  logout,
  register,
  requestPasswordReset,
  resetPassword,
  saveDetails,
  saveLocation,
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
  registration_closed: "Registration is closed because an owner account already exists. Please log in.",
  reset_sent: "If an account exists for that email, a password reset link has been generated.",
  bad_recovery: "Email or recovery key (ADMIN_PASSWORD) is incorrect.",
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
    const [{ count: userCount }] = await query("select count(*)::int as count from users");
    const canRegister = userCount === 0;
    return (
      <div className="panel narrow">
        <div className="auth-tabs">
          <Link href="/admin?mode=login" className={mode === "login" ? "active" : ""}>Log in</Link>
          {canRegister && (
            <Link href="/admin?mode=register" className={mode === "register" ? "active" : ""}>Register</Link>
          )}
          <Link href="/admin?mode=forgot" className={mode === "forgot" ? "active" : ""}>Forgot password</Link>
        </div>

        {message && <p className="notice" role="status">{message}</p>}
        {!sessionSecret() && <p className="notice">Set SESSION_SECRET or ADMIN_PASSWORD in .env.local and restart.</p>}

        {params.token && mode === "forgot" && (
          <p className="notice">
            Reset link ready:{" "}
            <Link href={`/admin?mode=reset&token=${encodeURIComponent(params.token)}`}>
              Click here to reset your password
            </Link>
          </p>
        )}

        {mode === "register" && (
          canRegister ? (
            <form action={register}>
              <h1>Create owner account</h1>
              <Field label="Full name" name="name" placeholder="Your name" required />
              <Field label="Email" name="email" type="email" placeholder="owner@example.com" required />
              <Field label="Password (min 6 characters)" name="password" type="password" minLength={6} required />
              <Field label="Confirm password" name="confirm" type="password" minLength={6} required />
              <button className="button">Register</button>
            </form>
          ) : (
            <p className="notice">
              Owner registration is locked because an account already exists.{" "}
              <Link href="/admin?mode=login">Log in instead</Link>.
            </p>
          )
        )}

        {mode === "forgot" && (
          <form action={requestPasswordReset}>
            <h1>Forgot password</h1>
            <p>Enter your registered email and your ADMIN_PASSWORD recovery key from Vercel / .env.local to reset your password.</p>
            <Field label="Email" name="email" type="email" placeholder="owner@example.com" required />
            <Field label="Recovery key (ADMIN_PASSWORD)" name="recovery_key" type="password" placeholder="Your ADMIN_PASSWORD" required />
            <button className="button">Continue to reset password</button>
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

  const [s, menu, gallery, reviews] = await Promise.all([
    getSettings(),
    getMenu(),
    getGallery(),
    getReviews(),
  ]);
  const categories = [...new Set([...DEFAULT_CATEGORIES, ...menu.map((i) => i.category)])];
  const activeCategories = [...new Set(menu.map((i) => i.category))];
  const unavailableCount = menu.filter((i) => !i.available).length;
  const usingSupabaseDb = Boolean(process.env.DATABASE_URL);
  const usingSupabaseStorage = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
  const validTabs = ["overview", "menu", "gallery", "reviews", "location", "details", "account", "all"];
  const tab = validTabs.includes(params.tab) ? params.tab : "overview";
  const show = (section) => tab === "all" || tab === section;

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "menu", label: "Menu & Rates", count: menu.length },
    { id: "gallery", label: "Gallery Photos", count: gallery.length },
    { id: "reviews", label: "Guest Reviews", count: reviews.length },
    { id: "location", label: "Shop Location" },
    { id: "details", label: "Details & Banner" },
    { id: "account", label: "Password & Account" },
    { id: "all", label: "All Sections" },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar-head">
          <h1>Admin Panel</h1>
          <p className="admin-user">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </p>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => (
            <Link
              key={item.id}
              href={`/admin?tab=${item.id}`}
              className={`admin-nav-link${tab === item.id ? " active" : ""}`}
            >
              <span>{item.label}</span>
              {item.count !== undefined && <span className="admin-badge">{item.count}</span>}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <Link href="/" className="button ghost">View live site</Link>
          <form action={logout}><button className="button ghost">Log out</button></form>
        </div>
      </aside>

      <div className="admin-main">
        {message && <p className="notice" role="status">{message}</p>}

        <datalist id="menu-categories">
          {categories.map((c) => <option key={c} value={c} />)}
        </datalist>

        {show("overview") && (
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
                <Link href="/admin?tab=menu">Manage menu →</Link>
              </div>

              <div className="admin-stat-card">
                <span className="admin-stat-label">Announcement Banner</span>
                <strong>{s.announcement_active ? "Active" : "Hidden"}</strong>
                <p>{s.announcement ? s.announcement : "No announcement text set"}</p>
                <Link href="/admin?tab=details">Edit banner &amp; details →</Link>
              </div>

              <div className="admin-stat-card">
                <span className="admin-stat-label">Map &amp; Location</span>
                <strong>{s.location_confirmed ? "Confirmed" : "Needs confirmation"}</strong>
                <p>{s.address || "Address not set yet"}</p>
                <Link href="/admin?tab=location">Update location →</Link>
              </div>

              <div className="admin-stat-card">
                <span className="admin-stat-label">Gallery &amp; Reviews</span>
                <strong>{gallery.length} photos · {reviews.length} reviews</strong>
                <p>Showcase photos and guest feedback shown on the home page.</p>
                <div className="row">
                  <Link href="/admin?tab=gallery">Gallery →</Link>
                  <Link href="/admin?tab=reviews">Reviews →</Link>
                </div>
              </div>

              <div className="admin-stat-card">
                <span className="admin-stat-label">Database &amp; Uploads</span>
                <strong>{usingSupabaseDb ? "Supabase Postgres" : "Local PGlite"}</strong>
                <p>
                  Image uploads: {usingSupabaseStorage ? "Supabase Storage (cloud)" : "Local disk (/uploads)"}
                </p>
              </div>
            </div>
          </section>
        )}

        {show("menu") && (
          <>
            <form action={addItem} className="panel">
              <input type="hidden" name="tab" value={tab} />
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
                      <input type="hidden" name="tab" value={tab} />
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
        )}

        {show("gallery") && (
          <section className="panel">
            <h2>Gallery photos ({gallery.length})</h2>
            <form action={addGalleryItem} className="admin-item">
              <input type="hidden" name="tab" value={tab} />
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
                <input type="hidden" name="tab" value={tab} />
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
        )}

        {show("reviews") && (
          <section className="panel">
            <h2>Guest reviews ({reviews.length})</h2>
            <form action={addReview} className="admin-item">
              <input type="hidden" name="tab" value={tab} />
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
                <input type="hidden" name="tab" value={tab} />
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
        )}

        {show("location") && (
          <LocationPicker
            lat={s.latitude}
            lng={s.longitude}
            address={s.address}
            landmark={s.landmark}
            directions={s.directions}
            mapUrl={s.map_url}
            action={saveLocation}
          />
        )}

        {show("details") && (
          <form action={saveDetails} className="panel">
            <input type="hidden" name="tab" value={tab} />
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
        )}

        {show("account") && (
          <form action={changePassword} className="panel">
            <h2>Change admin password</h2>
            <p>Signed in as <strong>{user.email}</strong>. Update your login password below.</p>
            <Field label="Current password" name="current_password" type="password" required />
            <Field label="New password (min 6 characters)" name="new_password" type="password" minLength={6} required />
            <Field label="Confirm new password" name="confirm" type="password" minLength={6} required />
            <button className="button">Update password</button>
          </form>
        )}
      </div>
    </div>
  );
}
