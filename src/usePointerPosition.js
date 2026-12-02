import { useEffect, useRef } from 'react'

export default function usePointerPosition(xProperty, yProperty) {
  const pending = useRef(null)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  return function trackPointer(event) {
    if (event.pointerType === 'touch') return
    pending.current = { element: event.currentTarget, x: event.clientX, y: event.clientY }
    if (frame.current) return

    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const { element, x, y } = pending.current
      const bounds = element.getBoundingClientRect()
      element.style.setProperty(xProperty, (x - bounds.left) + 'px')
      element.style.setProperty(yProperty, (y - bounds.top) + 'px')
    })
  }
}
