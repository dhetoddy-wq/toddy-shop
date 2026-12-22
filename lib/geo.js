// Straight-line distance in kilometres (haversine formula).
export function distanceKm(lat1, lon1, lat2, lon2) {
  const rad = (d) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

export function validCoords(lat, lng) {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}

// Accepts "9.6175, 76.4301" or a full Google Maps link.
export function parseCoords(input) {
  let text = String(input ?? "").trim();
  try {
    text = decodeURIComponent(text);
  } catch {}
  const num = "(-?\\d{1,3}(?:\\.\\d+)?)";
  const patterns = [
    new RegExp(`!3d${num}!4d${num}`), // the exact pin in a place link
    new RegExp(`[?&](?:q|query|destination|ll)=${num},\\s*\\+?${num}`),
    new RegExp(`@${num},${num}`), // the map centre
    new RegExp(`^${num}\\s*,\\s*${num}$`),
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const lat = Number(match[1]);
      const lng = Number(match[2]);
      if (validCoords(lat, lng)) return { lat, lng };
    }
  }
  return null;
}

export const directionsUrl = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
export const placeUrl = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
export const mapLink = (s) => (s?.map_url && /^https?:\/\//i.test(s.map_url) ? s.map_url : directionsUrl(s?.latitude, s?.longitude));
