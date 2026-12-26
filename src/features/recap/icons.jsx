// src/features/recap/icons.jsx

// The shared frame for the small icons below. Each icon takes nothing and returns a drawing.
const Icon = ({ children, size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
    {children}
  </svg>
);

export const CloseIcon = () => (
  <Icon size={22}><path d="M5 5l14 14M19 5L5 19" /></Icon>
);

export const ArrowRight = () => (
  <Icon><path d="M4 12h16M14 6l6 6-6 6" /></Icon>
);

export const ArrowUp = () => (
  <Icon size={26}><path d="M12 20V4M6 10l6-6 6 6" /></Icon>
);

export const ArrowDown = () => (
  <Icon size={26}><path d="M12 4v16M6 14l6 6 6-6" /></Icon>
);

export const CameraIcon = () => (
  <Icon size={18}>
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
    <circle cx="12" cy="13" r="3.5" />
  </Icon>
);

export const StarIcon = () => (
  <Icon size={14}><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z" /></Icon>
);

export const ShareIcon = () => (
  <Icon size={18}>
    <circle cx="6" cy="12" r="2.5" /><circle cx="17" cy="6" r="2.5" /><circle cx="17" cy="18" r="2.5" />
    <path d="M8.2 10.8l6.6-3.6M8.2 13.2l6.6 3.6" />
  </Icon>
);

export const SparkleIcon = () => (
  <Icon size={46} strokeWidth="1.4">
    <path d="M12 3c.6 4.2 2.1 5.7 6.3 6.3-4.2.6-5.7 2.1-6.3 6.3-.6-4.2-2.1-5.7-6.3-6.3 4.2-.6 5.7-2.1 6.3-6.3z" />
    <path d="M19 15c.3 1.8.9 2.4 2.7 2.7-1.8.3-2.4.9-2.7 2.7-.3-1.8-.9-2.4-2.7-2.7 1.8-.3 2.4-.9 2.7-2.7z" />
    <circle cx="5" cy="19" r="1.4" />
  </Icon>
);
