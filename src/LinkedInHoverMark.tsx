const LINKEDIN_URL = 'https://linkedin.com/in/lakshyagupta10';

type LinkedInHoverMarkProps = {
  visible: boolean;
  size?: number;
};

/** Pre-cycle LinkedIn mark — centered under the wordmark on hover. */
export default function LinkedInHoverMark({ visible, size = 28 }: LinkedInHoverMarkProps) {
  return (
    <a
      href={LINKEDIN_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="LinkedIn profile"
      tabIndex={visible ? 0 : -1}
      className={`mx-auto flex items-center justify-center rounded-[6px] transition-all duration-200 ${
        visible
          ? 'pointer-events-auto opacity-100'
          : 'pointer-events-none opacity-0'
      }`}
      style={{
        width: size,
        height: size,
        background: 'rgba(10, 102, 194, 0.92)',
        boxShadow: visible ? '0 4px 18px rgba(10, 102, 194, 0.35)' : 'none',
      }}
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="white" aria-hidden>
        <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
      </svg>
    </a>
  );
}

export { LINKEDIN_URL };
