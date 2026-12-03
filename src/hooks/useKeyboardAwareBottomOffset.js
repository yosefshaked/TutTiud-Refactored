import { useEffect, useState } from 'react'

// Minimum height (px) that counts as an on-screen keyboard rather than
// browser chrome (address bar collapsing, etc.).
const KEYBOARD_MIN_HEIGHT = 120

function isEditableElement(el) {
  if (!el || typeof el !== 'object') return false
  if (el.isContentEditable) return true
  const tag = el.tagName
  if (tag === 'TEXTAREA') return true
  if (tag !== 'INPUT') return false
  const type = String(el.type || 'text').toLowerCase()
  return !['button', 'checkbox', 'radio', 'submit', 'reset', 'file', 'range', 'color', 'hidden', 'image'].includes(type)
}

// Returns the number of pixels the on-screen keyboard overlaps the visual viewport bottom.
// Uses the VisualViewport API when available; otherwise returns 0.
export default function useKeyboardAwareBottomOffset() {
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const vv = typeof window !== 'undefined' && window.visualViewport
    if (!vv) {
      setOffset(0)
      return
    }

    const compute = () => {
      try {
        // keyboard height approx = layout viewport height - visual viewport height - offsetTop
        const layoutH = window.innerHeight || 0
        const visualH = vv.height || 0
        const top = vv.offsetTop || 0
        const keyboard = Math.max(0, Math.round(layoutH - visualH - top))
        setOffset(keyboard)
      } catch {
        setOffset(0)
      }
    }

    compute()
    vv.addEventListener('resize', compute)
    vv.addEventListener('scroll', compute)

    return () => {
      vv.removeEventListener('resize', compute)
      vv.removeEventListener('scroll', compute)
    }
  }, [])

  return offset
}

// Returns true while the on-screen (virtual) keyboard is open.
// Handles both browser behaviours:
// - Visual viewport shrinks while the layout viewport stays (modern Chrome/Safari)
// - The whole window shrinks (older Android / some WebViews)
// Requires a focused editable element so viewport changes from browser chrome
// or orientation changes are not mistaken for a keyboard.
export function useIsKeyboardOpen() {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const vv = window.visualViewport

    let baseline = { width: window.innerWidth, height: window.innerHeight }

    const compute = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const editableFocused = isEditableElement(document.activeElement)

      // Baseline = window height without a keyboard. Reset on rotation / width change,
      // follow the current height while nothing is being edited.
      if (width !== baseline.width || !editableFocused) {
        baseline = { width, height }
      } else if (height > baseline.height) {
        baseline = { width, height }
      }

      if (!editableFocused) {
        setIsOpen(false)
        return
      }

      const visualOverlap = vv
        ? Math.max(0, height - (vv.height || 0) - (vv.offsetTop || 0))
        : 0
      const windowShrink = Math.max(0, baseline.height - height)

      setIsOpen(visualOverlap >= KEYBOARD_MIN_HEIGHT || windowShrink >= KEYBOARD_MIN_HEIGHT)
    }

    // Leaving a text field (blur, or focus moving to a link/button that was tapped):
    // wait before re-checking. Closing immediately would shift the layout between
    // finger-down and finger-up, so a tap on a search result would land elsewhere.
    const recheckLater = () => {
      window.setTimeout(compute, 300)
    }
    // Focus entering a text field happens before the keyboard animates in,
    // so check now and again shortly after.
    const onFocusIn = (event) => {
      if (!isEditableElement(event?.target)) {
        recheckLater()
        return
      }
      compute()
      window.setTimeout(compute, 300)
    }
    const onFocusOut = recheckLater

    compute()
    vv?.addEventListener('resize', compute)
    vv?.addEventListener('scroll', compute)
    window.addEventListener('resize', compute)
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)

    return () => {
      vv?.removeEventListener('resize', compute)
      vv?.removeEventListener('scroll', compute)
      window.removeEventListener('resize', compute)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])

  return isOpen
}
