import {
  useEffect,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react'

interface OtpInputGroupProps {
  digits: string[]
  onChange: (nextDigits: string[]) => void
  disabled?: boolean
  hasError?: boolean
}

/**
 * Six-box numeric OTP input with auto-advance, backspace navigation, and paste support.
 */
export function OtpInputGroup({
  digits,
  onChange,
  disabled = false,
  hasError = false,
}: OtpInputGroupProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRefs.current[0]?.focus()
    }, 80)
    return () => window.clearTimeout(timer)
  }, [])

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '')
    const char = cleaned.slice(-1)

    const next = [...digits]
    next[index] = char
    onChange(next)

    if (char && index < digits.length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits]
        next[index] = ''
        onChange(next)
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus()
      }
      return
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault()
      inputRefs.current[index - 1]?.focus()
    } else if (event.key === 'ArrowRight' && index < digits.length - 1) {
      event.preventDefault()
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, digits.length)

    if (!pasted) return
    event.preventDefault()

    const next = Array.from({ length: digits.length }, (_, idx) => {
      return pasted[idx] ?? ''
    })
    onChange(next)

    const focusIndex = Math.min(pasted.length, digits.length - 1)
    inputRefs.current[focusIndex]?.focus()
  }

  return (
    <fieldset className="flex flex-col gap-gutter-sm">
      <legend className="mb-gutter-xs font-label text-label-lg text-light-on-surface">
        6-digit code
      </legend>
      <div className="grid grid-cols-6 gap-gutter-sm">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            disabled={disabled}
            value={digit}
            aria-label={`Digit ${index + 1}`}
            placeholder="•"
            onChange={(e) => handleDigitChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={`h-12 w-full rounded-md border bg-light-surface-container-low text-center font-mono text-title-lg text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant transition-transform duration-state-change ease-state-change focus:scale-105 focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 disabled:opacity-60 ${
              hasError
                ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                : 'border-light-outline-variant/70 focus:border-light-primary-container focus:ring-light-primary-container/20'
            }`}
          />
        ))}
      </div>
    </fieldset>
  )
}
