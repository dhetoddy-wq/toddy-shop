"use client";

export default function Error({ reset }) {
  return (
    <div className="panel narrow" style={{ marginTop: "2rem", textAlign: "center" }}>
      <h2>Something went wrong</h2>
      <p>The page took too long to load. Please try again in a moment.</p>
      <button type="button" className="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
