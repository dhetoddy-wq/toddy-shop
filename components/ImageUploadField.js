"use client";
import { useState } from "react";

export default function ImageUploadField({ label = "Photo", name = "image_url", defaultValue = "", required = false }) {
  const [url, setUrl] = useState(defaultValue || "");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatus("Uploading…");
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: data });
      const json = await res.json();
      if (!res.ok) {
        setStatus(json.error || "Upload failed.");
      } else {
        setUrl(json.url);
        setStatus("Uploaded! Click Save / Add to apply.");
      }
    } catch {
      setStatus("Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="upload-field">
      <label>
        {label}
        <input
          name={name}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="/images/... or upload below"
          required={required}
        />
      </label>
      <div className="upload-row">
        <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFileChange} disabled={busy} />
        {url && <img src={url} alt="Preview" className="upload-preview" />}
      </div>
      {status && <p className="upload-status">{status}</p>}
    </div>
  );
}
