import { useEffect, useState } from "react"

export interface SpatialMode {
  isMobile: boolean
  isTouch: boolean
  reducedMotion: boolean
  cinematic: boolean
}

export function useSpatialMode(): SpatialMode {
  const [mode, setMode] = useState<SpatialMode>({
    isMobile: false,
    isTouch: false,
    reducedMotion: false,
    cinematic: true
  })

  useEffect(() => {
    const update = () => {
      const isMobile =
        window.innerWidth < 900

      const isTouch =
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0

      const reducedMotion =
        window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches

      setMode({
        isMobile,
        isTouch,
        reducedMotion,

        // cinematic disabled on mobile/touch
        cinematic:
          !isMobile &&
          !isTouch &&
          !reducedMotion
      })
    }

    update()

    window.addEventListener(
      "resize",
      update
    )

    return () =>
      window.removeEventListener(
        "resize",
        update
      )
  }, [])

  return mode
}