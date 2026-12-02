import { ArrowUp, Loader2, Paperclip, Smile, X } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Button } from '@/components/common'
import { EmojiPicker } from './EmojiPicker'

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024

interface MessageComposerProps {
  recipientName: string
  isSending?: boolean
  sendError?: string | null
  onClearError?: () => void
  onTyping?: () => void
  onStopTyping?: () => void
  onSendMessage: (payload: { text?: string; image?: File }) => Promise<boolean>
}

/**
 * Floating glassmorphic pill composer supporting text, emojis, and multipart image messages.
 */
export function MessageComposer({
  recipientName,
  isSending = false,
  sendError = null,
  onClearError,
  onTyping,
  onStopTyping,
  onSendMessage,
}: MessageComposerProps) {
  const [text, setText] = useState('')
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)
  const [isEmojiOpen, setIsEmojiOpen] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const messageInputRef = useRef<HTMLInputElement>(null)
  const emojiContainerRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<number | null>(null)
  const lastTypingEmitRef = useRef(0)

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      if (typingTimeoutRef.current !== null) {
        window.clearTimeout(typingTimeoutRef.current)
      }
    }
  }, [previewUrl])

  useEffect(() => {
    if (!isEmojiOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        emojiContainerRef.current &&
        !emojiContainerRef.current.contains(event.target as Node)
      ) {
        setIsEmojiOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setIsEmojiOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isEmojiOpen])

  const clearAttachment = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setPreviewUrl(null)
    setSelectedImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLocalError(null)
    onClearError?.()

    if (!file.type.startsWith('image/')) {
      setLocalError('Only image files are supported.')
      clearAttachment()
      return
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setLocalError('Image must be smaller than 5 MB.')
      clearAttachment()
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedImage(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const stopTypingNow = () => {
    if (typingTimeoutRef.current !== null) {
      window.clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = null
    }
    lastTypingEmitRef.current = 0
    onStopTyping?.()
  }

  const triggerTypingSignal = (nextValue: string) => {
    if (!nextValue.trim()) {
      stopTypingNow()
      return
    }

    const now = Date.now()
    if (now - lastTypingEmitRef.current > 1200) {
      lastTypingEmitRef.current = now
      onTyping?.()
    }

    if (typingTimeoutRef.current !== null) {
      window.clearTimeout(typingTimeoutRef.current)
    }
    typingTimeoutRef.current = window.setTimeout(() => {
      typingTimeoutRef.current = null
      lastTypingEmitRef.current = 0
      onStopTyping?.()
    }, 1500)
  }

  const handleSelectEmoji = (emoji: string) => {
    const input = messageInputRef.current
    const start = input?.selectionStart ?? text.length
    const end = input?.selectionEnd ?? text.length
    const nextValue = `${text.slice(0, start)}${emoji}${text.slice(end)}`

    setText(nextValue)
    triggerTypingSignal(nextValue)

    window.requestAnimationFrame(() => {
      if (!input) return
      input.focus()
      const nextCursor = start + emoji.length
      input.setSelectionRange(nextCursor, nextCursor)
    })
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSending) return

    const trimmed = text.trim()
    if (!trimmed && !selectedImage) return

    setIsEmojiOpen(false)
    stopTypingNow()
    setLocalError(null)
    const sent = await onSendMessage({
      text: trimmed || undefined,
      image: selectedImage ?? undefined,
    })

    if (sent) {
      setText('')
      clearAttachment()
    }
  }

  const displayError = localError ?? sendError
  const canSend =
    (text.trim().length > 0 || Boolean(selectedImage)) && !isSending

  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-light-outline-variant/40 bg-light-surface-container-lowest/90 px-gutter-md pt-gutter-sm pb-gutter-lg backdrop-blur-md md:static md:mt-auto md:z-20 md:border-t-0 md:px-gutter-lg lg:px-gutter-xl">
      {displayError && (
        <p
          role="alert"
          className="mb-gutter-sm rounded-md border border-light-error/30 bg-light-error-container/30 px-gutter-md py-gutter-xs font-body text-body-sm text-light-error"
        >
          {displayError}
        </p>
      )}

      {selectedImage && previewUrl && (
        <div className="mb-gutter-sm inline-flex items-center gap-gutter-sm rounded-md border border-light-outline-variant/60 bg-light-surface-container-low p-1.5 pr-gutter-sm">
          <img
            src={previewUrl}
            alt={selectedImage.name}
            className="h-10 w-10 rounded-sm object-cover"
          />
          <span className="max-w-[180px] truncate font-label text-label-sm text-light-on-surface">
            {selectedImage.name}
          </span>
          <button
            type="button"
            onClick={clearAttachment}
            aria-label="Remove attached image"
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <form
        id="composer-form"
        onSubmit={handleSubmit}
        className="flex items-center gap-gutter-xs rounded-full border border-light-outline-variant/80 bg-light-surface-container-lowest/85 px-gutter-sm py-1.5 shadow-sm backdrop-blur-md transition-colors duration-state-change ease-state-change focus-within:border-light-primary-container focus-within:ring-2 focus-within:ring-light-primary-container/15 md:gap-gutter-sm md:px-gutter-md md:py-gutter-sm"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
        />

        <Button
          variant="icon"
          size="md"
          icon={Paperclip}
          disabled={isSending}
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach image"
        />

        <input
          ref={messageInputRef}
          id="message-input"
          type="text"
          disabled={isSending}
          value={text}
          onChange={(e) => {
            const nextValue = e.target.value
            setText(nextValue)
            if (displayError) {
              setLocalError(null)
              onClearError?.()
            }
            triggerTypingSignal(nextValue)
          }}
          onBlur={stopTypingNow}
          aria-label={`Message ${recipientName}`}
          placeholder={`Message ${recipientName}...`}
          autoComplete="off"
          className="min-w-0 flex-1 border-0 bg-transparent px-gutter-xs py-1 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0 disabled:opacity-60"
        />

        <div ref={emojiContainerRef} className="relative flex shrink-0">
          <AnimatePresence>
            {isEmojiOpen && <EmojiPicker onSelectEmoji={handleSelectEmoji} />}
          </AnimatePresence>

          <Button
            variant="icon"
            size="md"
            icon={Smile}
            disabled={isSending}
            onClick={() => setIsEmojiOpen((prev) => !prev)}
            aria-label="Insert emoji"
            aria-expanded={isEmojiOpen}
            className={
              isEmojiOpen
                ? 'bg-light-surface-container text-light-primary'
                : undefined
            }
          />
        </div>

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:pointer-events-none disabled:opacity-50"
        >
          {isSending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </form>
    </footer>
  )
}
