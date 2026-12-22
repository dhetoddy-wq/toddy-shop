import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { parseCoords, validCoords } from "@/lib/geo";

const HEADERS = { "User-Agent": "KayaloramToddyShop/1.0 (local-admin-geocoder)" };

export async function GET(request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim();
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");

  // Reverse geocode: lat & lng -> address
  if (latParam !== null && lngParam !== null) {
    const lat = Number(latParam);
    const lng = Number(lngParam);
    if (!validCoords(lat, lng)) {
      return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: HEADERS }
      );
      if (!res.ok) return NextResponse.json({ error: "Address lookup failed" }, { status: 502 });
      const data = await res.json();
      return NextResponse.json({ lat, lng, address: data.display_name || "" });
    } catch {
      return NextResponse.json({ error: "Address lookup unavailable" }, { status: 502 });
    }
  }

  if (!q) {
    return NextResponse.json({ error: "Enter an address, place name, or Google Maps link" }, { status: 400 });
  }

  // Direct coordinates or full Google Maps link
  const direct = parseCoords(q);
  if (direct) {
    return NextResponse.json({ lat: direct.lat, lng: direct.lng, address: "" });
  }

  // Resolve short Google Maps links (maps.app.goo.gl / goo.gl/maps)
  if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)\//i.test(q)) {
    try {
      const res = await fetch(q, { redirect: "follow", headers: HEADERS });
      const resolved = parseCoords(res.url);
      if (resolved) {
        return NextResponse.json({ lat: resolved.lat, lng: resolved.lng, address: "" });
      }
    } catch {
      return NextResponse.json({ error: "Could not resolve that short link." }, { status: 400 });
    }
  }

  // Forward geocode via OpenStreetMap Nominatim
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`,
      { headers: HEADERS }
    );
    if (!res.ok) return NextResponse.json({ error: "Location search failed" }, { status: 502 });
    const results = await res.json();
    const hit = results?.[0];
    if (!hit) {
      return NextResponse.json({ error: "Place not found. Try adding district or Kerala (e.g. Kumarakom, Kottayam)." }, { status: 404 });
    }
    return NextResponse.json({
      lat: Number(Number(hit.lat).toFixed(6)),
      lng: Number(Number(hit.lon).toFixed(6)),
      address: hit.display_name || q,
    });
  } catch {
    return NextResponse.json({ error: "Location search unavailable" }, { status: 502 });
  }
}
