"use client";
import { useEffect, useRef } from "react";

const pin = (kind) => ({ className: `pin ${kind}`, iconSize: [22, 22], iconAnchor: [11, 11] });

// OpenStreetMap map: free, no API key. Pass onPick to let the user move the pin.
export default function Map({ lat, lng, label, visitor, onPick }) {
  const box = useRef(null);
  const state = useRef(null);
  const pick = useRef(onPick);
  const latest = useRef({});
  const safeLat = Number.isFinite(Number(lat)) ? Number(lat) : 10.7285;
  const safeLng = Number.isFinite(Number(lng)) ? Number(lng) : 76.6852;
  pick.current = onPick;
  latest.current = { lat: safeLat, lng: safeLng, visitor };

  function draw() {
    const s = state.current;
    if (!s) return;
    const { lat, lng, visitor } = latest.current;
    s.shop.setLatLng([lat, lng]);
    s.you?.remove();
    s.line?.remove();
    s.you = s.line = null;
    if (visitor) {
      s.you = s.L.marker([visitor.lat, visitor.lng], { icon: s.L.divIcon(pin("you")) }).addTo(s.map).bindTooltip("You");
      s.line = s.L.polyline([[visitor.lat, visitor.lng], [lat, lng]], { dashArray: "6 8", color: "#9c3d22" }).addTo(s.map);
      s.map.fitBounds(s.line.getBounds(), { padding: [40, 40], maxZoom: 16 });
    } else {
      s.map.panTo([lat, lng]);
    }
  }

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then(({ default: L }) => {
      if (cancelled || !box.current) return;
      const { lat, lng } = latest.current;
      const map = L.map(box.current, { scrollWheelZoom: false }).setView([lat, lng], 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      const draggable = Boolean(pick.current);
      const shop = L.marker([lat, lng], { icon: L.divIcon(pin("shop")), draggable }).addTo(map);
      if (label) shop.bindTooltip(label);
      if (draggable) {
        const move = (p) => pick.current(p.lat, p.lng);
        shop.on("dragend", () => move(shop.getLatLng()));
        map.on("click", (e) => move(e.latlng));
      }
      state.current = { L, map, shop };
      draw();
      setTimeout(() => {
        if (!cancelled) map.invalidateSize();
      }, 150);
    });
    return () => {
      cancelled = true;
      state.current?.map.remove();
      state.current = null;
    };
  }, []);

  useEffect(draw, [lat, lng, visitor]);

  return <div ref={box} className="map" />;
}
