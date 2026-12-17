interface Props {
  tamano?: number
}

export function Logo({ tamano = 36 }: Props) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="var(--marca)" />
      <circle cx="12" cy="13" r="4" fill="#7dd3c8" />
      <circle cx="28" cy="13" r="4" fill="#9db8ff" />
      <circle cx="20" cy="29" r="4" fill="#ffb4a8" />
      <path d="M12 13 L20 29 L28 13" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="3" fill="#fff" />
    </svg>
  )
}
