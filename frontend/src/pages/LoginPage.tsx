import { ArrowRight, CheckCircle2, Loader2, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthCardLayout } from '@/components/auth'
import { Button } from '@/components/common'
import { useAuth } from '@/hooks'
import { getAuthErrorMessage, requestOtp } from '@/services'
import { toast } from '@/store'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Step 1 authentication screen: collects email and requests an OTP via User Service.
 */
export function LoginPage() {
  const navigate = useNavigate()
  const { pendingEmail, setPendingEmail, setError } = useAuth()

  const [email, setEmail] = useState(pendingEmail ?? '')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const trimmedEmail = email.trim()
  const isEmailValid = EMAIL_REGEX.test(trimmedEmail)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    setError(null)

    if (!isEmailValid) {
      setFormError('Please enter a valid email address.')
      return
    }

    setIsSubmitting(true)
    try {
      await requestOtp({ email: trimmedEmail })
      setPendingEmail(trimmedEmail)
      toast.success(
        'Verification code sent',
        `Check ${trimmedEmail} for your 6-digit OTP.`,
      )
      navigate('/verify', { state: { email: trimmedEmail } })
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        'Failed to send verification code. Please try again.',
      )
      setFormError(message)
      setError(message)
      toast.error('Could not send code', message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCardLayout step={1}>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance md:text-headline-lg">
          Welcome to ChatApp
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Connect and chat with your people.
        </p>
      </header>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <label
            htmlFor="email-input"
            className="font-label text-label-lg text-light-on-surface"
          >
            Email address
          </label>

          <div className="relative flex items-center">
            <Mail
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <input
              id="email-input"
              name="email"
              type="email"
              required
              autoComplete="email"
              disabled={isSubmitting}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (formError) setFormError(null)
              }}
              placeholder="alex.mercer@chatapp.design"
              className={`w-full rounded-md border bg-light-surface-container-low py-gutter-md pr-10 pl-10 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant transition-colors duration-state-change ease-state-change focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 disabled:opacity-60 ${
                formError
                  ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                  : 'border-light-outline-variant/70 focus:border-light-primary-container focus:ring-light-primary-container/20'
              }`}
            />

            {isEmailValid && (
              <span
                className="absolute right-3.5 text-success"
                aria-hidden="true"
              >
                <CheckCircle2 className="h-4 w-4" />
              </span>
            )}
          </div>
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-md border border-light-error/30 bg-light-error-container/30 px-gutter-md py-gutter-sm font-body text-body-sm text-light-error"
          >
            {formError}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isSubmitting}
        >
          <span>{isSubmitting ? 'Sending code...' : 'Continue'}</span>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
      </form>

      <p className="font-body text-body-sm text-light-on-surface-variant text-pretty">
        We&apos;ll send you a verification code to your email.
      </p>
    </AuthCardLayout>
  )
}
