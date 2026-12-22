"use client";
import { useState } from "react";
import Map from "./Map";
import { geoMessage } from "./FindUs";
import { parseCoords } from "@/lib/geo";

export default function LocationPicker({ lat, lng, address = "", landmark = "", directions = "", mapUrl = "", action }) {
  const [point, setPoint] = useState({ lat, lng });
  const [addr, setAddr] = useState(address);
  const [pasted, setPasted] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (la, ln, message) => {
    setPoint({ lat: Number(la.toFixed(6)), lng: Number(ln.toFixed(6)) });
    setStatus(`${message} Press Save address & location to keep it.`);
  };

  function useMine() {
    if (!navigator.geolocation || !window.isSecureContext) {
      setStatus("This needs https or localhost. Search your address or paste a Google Maps link instead.");
      return;
    }
    setStatus("Finding you…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => set(coords.latitude, coords.longitude, `Found (accurate to about ${Math.round(coords.accuracy)} m).`),
      (error) => setStatus(geoMessage(error)),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  async function findOnMap() {
    const query = pasted.trim();
    if (!query) {
      setStatus("Type an address, village name, or Google Maps link first.");
      return;
    }
    const direct = parseCoords(query);
    if (direct) return set(direct.lat, direct.lng, "Pin moved.");

    setBusy(true);
    setStatus("Searching location…");
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setStatus(data.error || "Could not find that location.");
      } else {
        if (data.address && !addr.trim()) setAddr(data.address);
        set(data.lat, data.lng, "Pin moved to matched location.");
      }
    } catch {
      setStatus("Could not reach location search right now.");
    } finally {
      setBusy(false);
    }
  }

  async function fillAddressFromPin() {
    setBusy(true);
    setStatus("Looking up address for this pin…");
    try {
      const res = await fetch(`/api/geocode?lat=${point.lat}&lng=${point.lng}`);
      const data = await res.json();
      if (!res.ok || !data.address) {
        setStatus(data.error || "Could not look up address for this pin.");
      } else {
        setAddr(data.address);
        setStatus("Address filled from pin. Edit if needed and press Save address & location.");
      }
    } catch {
      setStatus("Address lookup unavailable right now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form action={action} className="panel">
      <h2>Shop address &amp; map location</h2>
      <p>Search your place/address, paste any Google Maps link (including short links), use GPS, or click/drag on the map.</p>

      <div className="row" style={{ marginBottom: ".75rem" }}>
        <input
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          placeholder="Search address (e.g. Kumarakom, Kottayam) or paste Google Maps link"
          aria-label="Search address or Google Maps link"
        />
        <button type="button" className="button ghost" onClick={findOnMap} disabled={busy}>
          Find on map
        </button>
        <button type="button" className="button ghost" onClick={useMine} disabled={busy}>
          Use my location
        </button>
      </div>

      <p role="status" className="status">{status}</p>
      <Map lat={point.lat} lng={point.lng} onPick={(la, ln) => set(la, ln, "Pin moved.")} />
      <input type="hidden" name="latitude" value={point.lat} />
      <input type="hidden" name="longitude" value={point.lng} />

      <div className="row" style={{ marginBottom: ".75rem" }}>
        <span>Pin: <strong>{point.lat}, {point.lng}</strong></span>
        <button type="button" className="button ghost" onClick={fillAddressFromPin} disabled={busy}>
          Fill address from pin
        </button>
      </div>

      <label>
        Address
        <input
          name="address"
          value={addr}
          onChange={(e) => setAddr(e.target.value)}
          placeholder="Shop number, road, village, district"
          required
        />
      </label>
      <label>
        Landmark
        <input
          name="landmark"
          defaultValue={landmark}
          placeholder="e.g. Next to the boat jetty"
        />
      </label>
      <label>
        Google Maps link
        <input
          name="map_url"
          type="url"
          defaultValue={mapUrl}
          placeholder="https://maps.app.goo.gl/..."
        />
      </label>
      <label>
        How to reach
        <textarea
          name="directions"
          defaultValue={directions}
          rows={3}
          placeholder="Bus stop, boat jetty, and parking notes"
        />
      </label>

      <button className="button">Save address &amp; location</button>
    </form>
  );
}
