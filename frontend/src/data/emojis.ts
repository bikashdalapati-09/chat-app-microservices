export interface EmojiCategory {
  id: 'smileys' | 'gestures' | 'objects'
  label: string
  emojis: string[]
}

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    id: 'smileys',
    label: 'Smileys',
    emojis: [
      '😀',
      '😂',
      '🥹',
      '😊',
      '😍',
      '🤩',
      '🥳',
      '😎',
      '🤔',
      '😅',
      '🙌',
      '👏',
      '🙏',
      '❤️',
      '🔥',
      '✨',
    ],
  },
  {
    id: 'gestures',
    label: 'Gestures',
    emojis: [
      '👍',
      '👎',
      '👌',
      '✌️',
      '🤞',
      '🫶',
      '🤝',
      '💪',
      '👀',
      '🫡',
      '🤗',
      '😴',
      '🤯',
      '😭',
      '😡',
      '🎉',
    ],
  },
  {
    id: 'objects',
    label: 'Objects',
    emojis: [
      '💬',
      '📎',
      '📷',
      '💻',
      '📱',
      '☕',
      '🚀',
      '✅',
      '⚡',
      '💡',
      '📌',
      '📅',
      '🎵',
      '🌟',
      '🌈',
      '🍕',
    ],
  },
]
