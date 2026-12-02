import { motion } from 'motion/react'
import { useState } from 'react'
import { EMOJI_CATEGORIES, type EmojiCategory } from '@/data/emojis'

interface EmojiPickerProps {
  onSelectEmoji: (emoji: string) => void
}

/**
 * Compact frosted-glass emoji popover matching ChatApp's Stitch aesthetic.
 */
export function EmojiPicker({ onSelectEmoji }: EmojiPickerProps) {
  const [activeCategory, setActiveCategory] =
    useState<EmojiCategory['id']>('smileys')

  const currentCategory =
    EMOJI_CATEGORIES.find((cat) => cat.id === activeCategory) ??
    EMOJI_CATEGORIES[0]

  return (
    <motion.div
      role="dialog"
      aria-label="Emoji picker"
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
      className="absolute right-0 bottom-full mb-gutter-sm z-40 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-light-outline-variant/70 bg-light-surface-container-lowest/95 p-gutter-md shadow-md backdrop-blur-md"
    >
      {/* Category Tabs */}
      <div
        role="tablist"
        aria-label="Emoji categories"
        className="mb-gutter-sm flex items-center gap-1 rounded-full bg-light-surface-container p-1"
      >
        {EMOJI_CATEGORIES.map((category) => {
          const isSelected = category.id === activeCategory
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveCategory(category.id)}
              className={`flex-1 rounded-full px-gutter-sm py-1 font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                isSelected
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {category.label}
            </button>
          )
        })}
      </div>

      {/* Emoji Grid */}
      <div className="grid grid-cols-8 gap-1">
        {currentCategory.emojis.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSelectEmoji(emoji)}
            aria-label={`Insert ${emoji}`}
            className="flex h-8 w-8 items-center justify-center rounded-md text-lg transition-transform duration-state-change ease-state-change hover:bg-light-surface-container active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            {emoji}
          </button>
        ))}
      </div>
    </motion.div>
  )
}
