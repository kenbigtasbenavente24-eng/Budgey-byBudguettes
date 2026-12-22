// src/features/gallery/RecapBanner.jsx
// The button that opens last month's recap.
export default function RecapBanner({ recap, onOpen }) {
  return (
    <button className="recap-banner" onClick={onOpen}>
      <span className="recap-banner__logo" aria-hidden="true">b.</span>
      <span className="recap-banner__text">
        <b>Your {recap.label.replace(" · ", " ")} recap</b>
        <small>See your spending story</small>
      </span>
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 12h16M14 6l6 6-6 6" />
      </svg>
    </button>
  );
}
