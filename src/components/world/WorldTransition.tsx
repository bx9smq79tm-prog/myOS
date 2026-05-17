import type { ReactNode } from "react"

interface Props {
  children: ReactNode
}

export default function WorldTransition({
  children
}: Props) {
  return (
    <div style={wrapper}>
      {children}
    </div>
  )
}

const wrapper: React.CSSProperties = {
  width: "100%",
  height: "100%",
  transition:
    "all 320ms cubic-bezier(0.22,1,0.36,1)"
}