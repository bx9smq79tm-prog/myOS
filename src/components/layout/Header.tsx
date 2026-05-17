import { useState } from "react"

import { TileEngine } from "../../engine/TileEngine"

export default function Header() {
  const [query, setQuery] =
    useState("")

  function handleSearch(
    value: string
  ) {
    setQuery(value)

    TileEngine.search(value)
  }

  return (
    <header style={header}>
      <div style={brand}>
        Modevate OS
      </div>

      <input
        value={query}
        onChange={(e) =>
          handleSearch(
            e.target.value
          )
        }
        placeholder="Search worlds..."
        style={search}
      />
    </header>
  )
}

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "18px 24px",
  borderBottom:
    "1px solid var(--border)",
  background: "var(--surface)"
}

const brand: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 700
}

const search: React.CSSProperties = {
  width: 260,
  maxWidth: "40vw",
  padding: "10px 14px",
  borderRadius: 12,
  border:
    "1px solid var(--border)",
  background: "var(--bg)",
  color: "var(--text)",
  outline: "none"
}