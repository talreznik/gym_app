import { Drawer } from '@base-ui/react/drawer'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  leading?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

/** Bottom sheet: swipe down or tap outside to close */
export function Sheet({ open, onClose, title, subtitle, leading, children, footer }: Props) {
  usePageStaysPut(open)
  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Drawer.Portal>
        <Drawer.Backdrop className="sheet-backdrop" />
        <Drawer.Viewport className="sheet-viewport">
          <Drawer.Popup className="sheet">
            <div className="sheet-handle" />
            <Drawer.Content className="sheet-content">
              <header className="sheet-head">
                {leading}
                <div className="sheet-titles">
                  <Drawer.Title className="sheet-title">{title}</Drawer.Title>
                  {subtitle && <Drawer.Description className="sheet-subtitle">{subtitle}</Drawer.Description>}
                </div>
              </header>
              {children}
            </Drawer.Content>
            {footer && <div className="sheet-footer">{footer}</div>}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

/**
 * On iPhone, the keyboard opening inside a sheet scrolls the page underneath, and it stays
 * scrolled after the sheet closes. Remember where the page was and put it back on close
 * (unless she has moved to another screen meanwhile).
 */
function usePageStaysPut(open: boolean) {
  const saved = useRef<{ y: number; hash: string } | null>(null)
  useEffect(() => {
    if (open) {
      saved.current = { y: window.scrollY, hash: window.location.hash }
      return
    }
    const s = saved.current
    saved.current = null
    if (!s) return
    const restore = () => {
      if (window.location.hash === s.hash && Math.abs(window.scrollY - s.y) > 1) window.scrollTo(0, s.y)
    }
    const raf = requestAnimationFrame(restore)
    // the page lock is released a moment after closing; check once more after that
    const t = window.setTimeout(restore, 120)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(t)
    }
  }, [open])
}
