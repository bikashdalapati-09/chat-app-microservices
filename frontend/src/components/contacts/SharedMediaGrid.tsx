import { FileText, Link as LinkIcon } from 'lucide-react'
import type { SharedMediaItem } from '@/types'

interface SharedMediaGridProps {
  items: SharedMediaItem[]
}

/**
 * 3-column grid displaying shared photos, files, and links for a contact.
 */
export function SharedMediaGrid({ items }: SharedMediaGridProps) {
  return (
    <section className="flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between px-gutter-xs">
        <h3 className="font-label text-label-md text-light-on-surface-variant">
          Shared Media
        </h3>
        <span className="font-label text-label-sm text-light-primary">
          View all
        </span>
      </div>

      <div className="grid grid-cols-3 gap-gutter-md">
        {items.map((item) => {
          if (item.type === 'image' && item.url) {
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-md border border-light-outline-variant/50 bg-light-surface-container-low"
              >
                <img
                  src={item.url}
                  alt={item.title}
                  className="h-28 w-full object-cover"
                />
              </div>
            )
          }

          const Icon = item.type === 'file' ? FileText : LinkIcon

          return (
            <div
              key={item.id}
              className="flex h-28 flex-col justify-between rounded-md border border-light-outline-variant/50 bg-light-surface-container-low p-gutter-md"
            >
              <Icon className="h-5 w-5 text-light-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate font-label text-label-md text-light-on-surface">
                  {item.title}
                </p>
                {item.subtitle && (
                  <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                    {item.subtitle}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
