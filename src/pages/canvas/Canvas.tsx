import { useState, useEffect, useRef } from "react"

import Header from "../../components/layout/Header"

import {
  tileTree,
  TileEngine
} from "../../engine/TileEngine"

import type {
  TileNode
} from "../../engine/TileEngine"

export default function Canvas() {
  const [stack, setStack] =
    useState<TileNode[][]>([tileTree])

  const [searchResults, setSearchResults] =
    useState<TileNode[] | null>(null)

  const [hovered, setHovered] =
    useState<string | null>(null)

  const mouse = useRef({
    x: 0,
    y: 0
  })

  const [camera, setCamera] =
    useState({
      x: 0,
      y: 0
    })

  const [zoom, setZoom] =
    useState(1)

  // -----------------------------
  // DEVICE / SPATIAL MODE
  // -----------------------------
  const [spatialMode, setSpatialMode] =
    useState({
      isMobile: false,
      isTouch: false,
      cinematic: true
    })

  // -----------------------------
  // DETECT DEVICE MODE
  // -----------------------------
  useEffect(() => {
    const updateMode = () => {
      const isMobile =
        window.innerWidth < 900

      const isTouch =
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0

      setSpatialMode({
        isMobile,
        isTouch,

        // desktop cinematic only
        cinematic:
          !isMobile && !isTouch
      })
    }

    updateMode()

    window.addEventListener(
      "resize",
      updateMode
    )

    return () =>
      window.removeEventListener(
        "resize",
        updateMode
      )
  }, [])

  const current =
    stack[stack.length - 1]

  const isSearch =
    searchResults !== null

  const renderView = isSearch
    ? current.filter((tile) =>
        searchResults!.some(
          (s) => s.id === tile.id
        )
      )
    : current

  const centerIndex =
    Math.floor(renderView.length / 2)

  // -----------------------------
  // SEARCH SYSTEM
  // -----------------------------
  useEffect(() => {
    TileEngine.subscribe((results) => {
      setSearchResults(
        results?.length
          ? results
          : null
      )
    })
  }, [])

  // -----------------------------
  // POINTER TRACKING
  // -----------------------------
  useEffect(() => {
    const updatePointer = (
      x: number,
      y: number
    ) => {
      mouse.current = {
        x:
          (x / window.innerWidth - 0.5) *
          2,

        y:
          (y /
            window.innerHeight -
            0.5) *
          2
      }
    }

    const onMouseMove = (
      e: MouseEvent
    ) => {
      updatePointer(
        e.clientX,
        e.clientY
      )
    }

    const onTouchMove = (
      e: TouchEvent
    ) => {
      const touch =
        e.touches[0]

      if (!touch) return

      updatePointer(
        touch.clientX,
        touch.clientY
      )
    }

    window.addEventListener(
      "mousemove",
      onMouseMove
    )

    window.addEventListener(
      "touchmove",
      onTouchMove,
      { passive: true }
    )

    return () => {
      window.removeEventListener(
        "mousemove",
        onMouseMove
      )

      window.removeEventListener(
        "touchmove",
        onTouchMove
      )
    }
  }, [])

  // -----------------------------
  // CAMERA LOOP
  // -----------------------------
  useEffect(() => {
    // mobile-safe mode
    if (!spatialMode.cinematic) {
      setCamera({
        x: 0,
        y: 0
      })

      return
    }

    let frame = 0

    const animate = () => {
      setCamera((prev) => ({
        x:
          prev.x +
          (mouse.current.x - prev.x) *
            0.05,

        y:
          prev.y +
          (mouse.current.y - prev.y) *
            0.05
      }))

      frame =
        requestAnimationFrame(
          animate
        )
    }

    animate()

    return () =>
      cancelAnimationFrame(frame)
  }, [spatialMode.cinematic])

  // -----------------------------
  // ENTER WORLD
  // -----------------------------
  function enter(tile: TileNode) {
    if (!tile.children) return

    setZoom(1.12)

    setTimeout(() => {
      setStack((prev) => [
        ...prev,
        tile.children!
      ])

      setSearchResults(null)

      setZoom(1)
    }, 360)
  }

  // -----------------------------
  // BACK WORLD
  // -----------------------------
  function back() {
    if (stack.length <= 1) return

    setZoom(0.96)

    setTimeout(() => {
      setStack((prev) =>
        prev.slice(0, -1)
      )

      setSearchResults(null)

      setZoom(1)
    }, 260)
  }

  return (
    <>
      <Header />

      <div style={page}>
        <div style={hud}>
          <button
            onClick={back}
            style={backButton}
          >
            ← Back
          </button>

          <div style={depth}>
            {isSearch
              ? `Search Focus (${renderView.length})`
              : `Depth ${stack.length}`}
          </div>
        </div>

        <main
          style={{
            ...canvasArea,

            transform:
              spatialMode.cinematic
                ? `
                  perspective(1400px)
                  scale(${zoom})
                  rotateX(${camera.y * -5}deg)
                  rotateY(${camera.x * 5}deg)
                `
                : `
                  scale(${zoom})
                `,

            transition:
              "transform 420ms cubic-bezier(0.22,1,0.36,1)"
          }}
        >
          <section style={grid}>
            {renderView.map(
              (tile, i) => {
                const isHovered =
                  hovered === tile.id

                const distance =
                  Math.abs(
                    i - centerIndex
                  )

                const depthFactor =
                  1 -
                  distance * 0.08

                const isHighlighted =
                  isSearch &&
                  searchResults!.some(
                    (s) =>
                      s.id === tile.id
                  )

                return (
                  <button
                    key={tile.id}
                    onClick={() =>
                      enter(tile)
                    }
                    onMouseEnter={() =>
                      setHovered(tile.id)
                    }
                    onMouseLeave={() =>
                      setHovered(null)
                    }
                    style={{
                      ...card,

                      transform:
                        spatialMode.cinematic
                          ? `
                            translateY(${distance * 7}px)
                            scale(${isHovered ? 1.14 : 0.92 + depthFactor * 0.12})
                            translateZ(${isHovered ? 40 : 0}px)
                          `
                          : `
                            scale(${isHovered ? 1.04 : 1})
                          `,

                      opacity:
                        isHighlighted
                          ? 1
                          : isHovered
                            ? 1
                            : 0.45 +
                              depthFactor *
                                0.4,

                      filter:
                        spatialMode.cinematic
                          ? isHighlighted
                            ? "brightness(1.45) saturate(1.2)"
                            : isHovered
                              ? "brightness(1.3)"
                              : `brightness(${0.7 + depthFactor * 0.3})`
                          : "none",

                      transition:
                        "transform 180ms ease, opacity 180ms ease, filter 220ms ease",

                      cursor: "pointer"
                    }}
                  >
                    <div
                      style={{
                        ...glow,
                        opacity:
                          isHovered
                            ? 1
                            : 0.4
                      }}
                    />

                    <div style={content}>
                      <p style={eyebrow}>
                        {isSearch
                          ? "Focused Signal"
                          : "Spatial Node"}
                      </p>

                      <h2 style={title}>
                        {tile.title}
                      </h2>

                      {tile.description && (
                        <p
                          style={
                            description
                          }
                        >
                          {
                            tile.description
                          }
                        </p>
                      )}
                    </div>
                  </button>
                )
              }
            )}
          </section>
        </main>
      </div>
    </>
  )
}

// -----------------------------
// STYLES
// -----------------------------

const page: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  background: "var(--bg)",
  color: "var(--text)",
  overflow: "hidden"
}

const hud: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "16px 20px",
  borderBottom:
    "1px solid var(--border)",
  background: "var(--surface)"
}

const backButton: React.CSSProperties = {
  background: "var(--surface)",
  border:
    "1px solid var(--border)",
  color: "var(--text)",
  padding: "10px 14px",
  borderRadius: 12,
  cursor: "pointer"
}

const depth: React.CSSProperties = {
  color: "var(--text-muted)",
  fontSize: 14
}

const canvasArea: React.CSSProperties = {
  flex: 1,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding:
    "clamp(20px, 4vw, 48px)"
}

const grid: React.CSSProperties = {
  width: "100%",
  maxWidth: 1200,
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit, minmax(240px, 1fr))",
  gap: 24
}

const card: React.CSSProperties = {
  position: "relative",
  overflow: "hidden",
  minHeight: 280,
  borderRadius: 28,
  border:
    "1px solid var(--border)",
  background: "var(--surface)",
  textAlign: "left",
  cursor: "pointer"
}

const glow: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background:
    "radial-gradient(circle at center, rgba(255,255,255,0.18), transparent 70%)"
}

const content: React.CSSProperties = {
  position: "relative",
  zIndex: 2,
  padding: 28,
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-end",
  height: "100%"
}

const eyebrow: React.CSSProperties = {
  fontSize: 10,
  opacity: 0.6,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  marginBottom: 10
}

const title: React.CSSProperties = {
  fontSize: "clamp(32px, 4vw, 52px)",
  margin: "10px 0",
  lineHeight: 0.95,
  letterSpacing: "-0.05em"
}

const description: React.CSSProperties = {
  opacity: 0.7,
  maxWidth: 260,
  lineHeight: 1.6
}