import { imageUrl } from "../api/client";

// Inline SVG placeholder, shown when an employee has no picture (or the image fails to load)
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#e2e8f0"/><circle cx="32" cy="24" r="12" fill="#94a3b8"/><path d="M8 64c2-16 14-24 24-24s22 8 24 24z" fill="#94a3b8"/></svg>`
  );

export default function Avatar({ path, name, size = 48 }) {
  return (
    <img
      className="avatar"
      src={path ? imageUrl(path) : PLACEHOLDER}
      alt={path ? `Profile picture of ${name}` : `No profile picture for ${name}`}
      width={size}
      height={size}
      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER; }}
    />
  );
}