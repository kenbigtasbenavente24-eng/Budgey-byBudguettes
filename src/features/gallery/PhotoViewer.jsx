// src/features/gallery/PhotoViewer.jsx
import DeleteConfirm from "./DeleteConfirm";
import { MONTHS } from "./galleryFilter";

// Takes: a date string. Returns: the time, like "3:05 PM".
const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

// Full photo screen with Delete and Edit Details.
export default function PhotoViewer({
  entry,
  confirming,
  onBack,
  onDelete,
  onCancelDelete,
  onConfirmDelete,
  onEdit,
}) {
  const date = new Date(entry.createdAt);
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label="Photo">
      <header className="viewer__head">
        <button
          className="viewer__back"
          onClick={onBack}
          aria-label="Back"
        >
          <svg width="34" height="24" viewBox="0 0 34 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round"
               strokeLinejoin="round" aria-hidden="true">
            <path d="M32 12H3" />
            <path d="M12 3 3 12l9 9" />
          </svg>
        </button>
        <div>
          <strong>
            {MONTHS[date.getMonth()]}, {date.getFullYear()}
          </strong>
          <span>{formatTime(entry.createdAt)}</span>
        </div>
      </header>

      <div className="viewer__photo">
        <img src={entry.photo} alt={entry.name} />
      </div>

      <footer className="viewer__bar">
        <button onClick={onDelete}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M9 2h6l1 2h4a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2h4l1-2z" />
            <path d="M5 8h14l-1 12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 8zm4 3v8h2v-8H9zm4 0v8h2v-8h-2z" fillRule="evenodd" />
          </svg>
          Delete
        </button>
        <button onClick={() => onEdit?.(entry)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" strokeWidth="2" strokeLinecap="round"
               strokeLinejoin="round" aria-hidden="true">
            <path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" />
            <path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L12 14.8 8 16l1.2-4 9.2-9.4z" />
          </svg>
          Edit Details
        </button>
      </footer>

      {confirming && (
        <DeleteConfirm onCancel={onCancelDelete} onConfirm={onConfirmDelete} />
      )}
    </div>
  );
}
