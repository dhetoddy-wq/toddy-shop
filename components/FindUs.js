"use client";
import { useState } from "react";
import Map from "./Map";
import { directionsUrl, distanceKm, placeUrl } from "@/lib/geo";

export function geoMessage(error) {
  if (error.code === 1) return "Location permission was refused. Allow it in your browser settings and try again.";
  if (error.code === 3) return "Finding your location took too long. Please try again.";
  return "Your location is not available right now.";
}

export default function FindUs({ name, lat, lng, mapUrl = "" }) {
  const [visitor, setVisitor] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const googleMapsHref = mapUrl && /^https?:\/\//i.test(mapUrl) ? mapUrl : directionsUrl(lat, lng);
  const shareHref = mapUrl && /^https?:\/\//i.test(mapUrl) ? mapUrl : placeUrl(lat, lng);

  function locate() {
    if (!navigator.geolocation || !window.isSecureContext) {
      setStatus("Your browser only shares location on a secure (https) page. Use Get directions instead.");
      return;
    }
    setBusy(true);
    setStatus("Finding you…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setBusy(false);
        setVisitor({ lat: coords.latitude, lng: coords.longitude });
        const km = distanceKm(coords.latitude, coords.longitude, lat, lng);
        const text = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
        setStatus(`You are about ${text} away in a straight line. The road distance will be longer.`);
      },
      (error) => {
        setBusy(false);
        setStatus(geoMessage(error));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  async function share() {
    const data = { title: name, text: `${name}: location`, url: shareHref };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(data.url);
      setStatus("Location link copied.");
    } catch (error) {
      if (error.name !== "AbortError") setStatus(`Copy this link: ${data.url}`);
    }
  }

  return (
    <>
      <p className="actions">
        <a className="button" href={googleMapsHref} target="_blank" rel="noreferrer">📍 Open in Google Maps</a>
        <button className="button ghost" onClick={locate} disabled={busy}>How far am I?</button>
        <button className="button ghost" onClick={share}>Share location</button>
        <a
          className="button btn-whatsapp"
          href={`https://wa.me/?text=${encodeURIComponent(`${name} ${shareHref}`)}`}
          target="_blank"
          rel="noreferrer"
        >
          Send on WhatsApp
        </a>
      </p>
      <p role="status" className="status">{status}</p>
      <Map lat={lat} lng={lng} label={name} visitor={visitor} />
    </>
  );
}
