"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function AdminTabs({
  initialTab = "overview",
  user,
  navItems,
  logoutAction,
  message,
  sections,
}) {
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const selectTab = (id) => {
    setTab(id);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/admin?tab=${id}`);
      if (window.innerWidth < 820) {
        document.getElementById("admin-content")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const show = (id) => tab === "all" || tab === id;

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
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              className={`admin-nav-link${tab === item.id ? " active" : ""}`}
            >
              <span>{item.label}</span>
              {item.count !== undefined && <span className="admin-badge">{item.count}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <Link href="/" className="button ghost">View live site</Link>
          <form action={logoutAction}><button className="button ghost">Log out</button></form>
        </div>
      </aside>

      <div
        id="admin-content"
        className="admin-main"
        onClick={(e) => {
          const link = e.target.closest('a[href^="/admin?tab="]');
          if (!link) return;
          const url = new URL(link.href, window.location.origin);
          const nextTab = url.searchParams.get("tab");
          if (nextTab) {
            e.preventDefault();
            selectTab(nextTab);
          }
        }}
      >
        {message && <p className="notice" role="status">{message}</p>}
        {show("overview") && sections.overview}
        {show("menu") && sections.menu}
        {show("carousel") && sections.carousel}
        {show("gallery") && sections.gallery}
        {show("reviews") && sections.reviews}
        {show("location") && sections.location}
        {show("details") && sections.details}
        {show("account") && sections.account}
      </div>
    </div>
  );
}
