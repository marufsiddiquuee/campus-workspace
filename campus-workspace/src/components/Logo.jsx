export default function Logo({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="9" y="7" width="22" height="28" rx="3" fill="#b4532a" transform="rotate(-10 20 20)" />
      <rect
        x="8"
        y="8"
        width="22"
        height="28"
        rx="3"
        fill="#fffdf7"
        stroke="#1f3b4d"
        strokeWidth="2"
        transform="rotate(6 19 22)"
      />
      <path
        d="M13 17h12M13 22h12M13 27h8"
        stroke="#1f3b4d"
        strokeWidth="1.6"
        strokeLinecap="round"
        transform="rotate(6 19 22)"
      />
    </svg>
  )
}
