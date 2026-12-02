import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthCardLayout, OtpInputGroup } from '@/components/auth'
import { Button } from '@/components/common'
import { useAuth } from '@/hooks'
import { getAuthErrorMessage, requestOtp, verifyOtp } from '@/services'
import { toast } from '@/store'

const OTP_LENGTH = 6
const RESEND_COOLDOWN_SECONDS = 60

/**
 * Step 2 authentication screen: verifies 6-digit OTP and persists JWT via useAuthStore.
 */
export function VerifyPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { pendingEmail, setAuth, setPendingEmail, setError } = useAuth()

  const stateEmail = (location.state as { email?: string } | null)?.email
  const email = stateEmail ?? pendingEmail

  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length: OTP_LENGTH }, () => ''),
  )
  const [resendSeconds, setResendSeconds] = useState(RESEND_COOLDOWN_SECONDS)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  useEffect(() => {
    if (resendSeconds <= 0) return
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendSeconds])

  if (!email) {
    return <Navigate to="/login" replace />
  }

  const handleDigitsChange = (nextDigits: string[]) => {
    setDigits(nextDigits)
    if (formError) setFormError(null)
  }

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    setStatusNotice(null)
    setError(null)

    const otp = digits.join('')
    if (otp.length !== OTP_LENGTH) {
      setFormError('Please enter all 6 digits of your verification code.')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await verifyOtp({ email, otp })
      setAuth(response.user, response.token)
      toast.success('Welcome to ChatApp', `Signed in as ${response.user.email}`)
      navigate('/chats', { replace: true })
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        'Invalid or expired verification code.',
      )
      setFormError(message)
      setError(message)
      toast.error('Verification failed', message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResendOtp = async () => {
    if (resendSeconds > 0 || isResending) return

    setFormError(null)
    setStatusNotice(null)
    setIsResending(true)

    try {
      await requestOtp({ email })
      setResendSeconds(RESEND_COOLDOWN_SECONDS)
      setStatusNotice('A new verification code has been sent to your email.')
      toast.success('Code resent', `A new OTP was sent to ${email}.`)
    } catch (error) {
      const message = getAuthErrorMessage(
        error,
        'Could not resend verification code. Please wait and try again.',
      )
      setFormError(message)
      toast.error('Could not resend code', message)
    } finally {
      setIsResending(false)
    }
  }

  const handleChangeEmail = () => {
    setPendingEmail(email)
    navigate('/login')
  }

  return (
    <AuthCardLayout step={2}>
      <header className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface text-balance md:text-headline-lg">
          Verify your email
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Enter the verification code sent to your email.
        </p>

        {/* Entered Email Display Pill */}
        <div className="mt-1 inline-flex max-w-full items-center gap-gutter-sm self-start rounded-full border border-light-outline-variant/60 bg-light-surface-container-low px-gutter-md py-1.5">
          <MailCheck
            className="h-4 w-4 shrink-0 text-light-primary"
            aria-hidden="true"
          />
          <span className="truncate font-label text-label-md text-light-on-surface">
            {email}
          </span>
        </div>
      </header>

      <form onSubmit={handleVerify} className="flex flex-col gap-gutter-lg">
        <OtpInputGroup
          digits={digits}
          onChange={handleDigitsChange}
          disabled={isSubmitting}
          hasError={Boolean(formError)}
        />

        {formError && (
          <p
            role="alert"
            className="rounded-md border border-light-error/30 bg-light-error-container/30 px-gutter-md py-gutter-sm font-body text-body-sm text-light-error"
          >
            {formError}
          </p>
        )}

        {statusNotice && (
          <p
            role="status"
            className="rounded-md border border-success/30 bg-success/10 px-gutter-md py-gutter-sm font-body text-body-sm text-success"
          >
            {statusNotice}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={isSubmitting}
        >
          <span>{isSubmitting ? 'Verifying...' : 'Verify & Continue'}</span>
          {isSubmitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
        </Button>
      </form>

      {/* Secondary Actions: Resend OTP & Change Email */}
      <footer className="flex items-center justify-between gap-gutter-md border-t border-light-outline-variant/50 pt-gutter-md">
        <button
          type="button"
          disabled={resendSeconds > 0 || isResending}
          onClick={handleResendOtp}
          className="rounded-sm font-label text-label-md text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:cursor-not-allowed disabled:text-light-on-surface-variant disabled:no-underline"
        >
          {isResending
            ? 'Resending...'
            : resendSeconds > 0
              ? `Resend in ${resendSeconds}s`
              : 'Resend OTP'}
        </button>

        <button
          type="button"
          onClick={handleChangeEmail}
          className="inline-flex items-center gap-1 rounded-sm font-label text-label-md text-light-on-surface-variant transition-colors duration-state-change ease-state-change hover:text-light-on-surface hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Change email</span>
        </button>
      </footer>
    </AuthCardLayout>
  )
}
