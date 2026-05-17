import type { ReactNode } from "react"

interface Props {
  children: ReactNode
  onClick?: () => void
}

export default function WorldButton({
  children,
  onClick
}: Props) {
  return (
    <button
      onClick={onClick}
      style={button}
    >
      {children}
    </button>
  )
}

const button: React.CSSProperties = {
  padding: "14px 18px",
  borderRadius: 14,
  border:
    "1px solid var(--border)",
  background: "var(--surface)",
  color: "var(--text)",
  cursor: "pointer"
}