import { Drawer } from '@base-ui/react/drawer'
import type { ReactNode } from 'react'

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
