import type { OrderView } from '../domain/types'
import { Icon } from './Icon'

/** Resolves the invoice URL against Vite's base path (GitHub Pages serves from /<repo>/). */
function invoiceHref(view: OrderView): string {
  return import.meta.env.BASE_URL + view.invoice.url.replace(/^\//, '')
}

export function InvoiceButton({
  view,
  variant = 'primary',
  compact = false,
}: {
  view: OrderView
  variant?: 'primary' | 'secondary'
  compact?: boolean
}) {
  if (!view.invoiceAvailable) {
    return (
      <button type="button" className={`btn btn-${variant}`} disabled title="Счёт появится после подбора товаров">
        <Icon name="clock" />
        Счёт готовится
      </button>
    )
  }
  return (
    <a
      className={`btn btn-${variant}`}
      href={invoiceHref(view)}
      download={`schet-${view.invoice.number}.pdf`}
      type="application/pdf"
    >
      <Icon name="download" />
      {compact ? 'Счёт PDF' : `Скачать счёт ${view.invoice.number}`}
    </a>
  )
}
