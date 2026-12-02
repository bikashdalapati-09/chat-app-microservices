import { Check, Loader2, Pencil } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Avatar, Button } from '@/components/common'
import { PRESET_AVATARS } from '@/data/presetAvatars'
import type { UserProfileSummary } from '@/types'

interface ProfileIdentityCardProps {
  profile: UserProfileSummary
  isSaving?: boolean
  saveError?: string | null
  saveSuccess?: string | null
  onClearFeedback?: () => void
  onSaveProfile: (payload: { name: string; avatar: string }) => Promise<boolean>
}

/**
 * Top identity block inside Settings showing user avatar, details, and inline Edit Profile with preset avatar selection.
 */
export function ProfileIdentityCard({
  profile,
  isSaving = false,
  saveError = null,
  saveSuccess = null,
  onClearFeedback,
  onSaveProfile,
}: ProfileIdentityCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState(profile.name)
  const [draftAvatar, setDraftAvatar] = useState(profile.avatar ?? '')
  const [localError, setLocalError] = useState<string | null>(null)

  const handleOpenEdit = () => {
    setDraftName(profile.name)
    setDraftAvatar(profile.avatar ?? '')
    setLocalError(null)
    onClearFeedback?.()
    setIsEditing(true)
  }

  const handleCancel = () => {
    setLocalError(null)
    onClearFeedback?.()
    setIsEditing(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return

    const trimmedName = draftName.trim()
    if (!trimmedName) {
      setLocalError('Display name cannot be empty.')
      return
    }

    setLocalError(null)
    const saved = await onSaveProfile({
      name: trimmedName,
      avatar: draftAvatar,
    })
    if (saved) {
      setIsEditing(false)
    }
  }

  const displayError = localError ?? saveError
  const previewName = isEditing ? draftName.trim() || profile.name : profile.name
  const previewAvatar = isEditing
    ? draftAvatar || undefined
    : profile.avatar || undefined

  return (
    <section className="rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/70 p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-lg">
        <div className="flex min-w-0 items-center gap-gutter-lg">
          <Avatar
            name={previewName}
            src={previewAvatar}
            size="xl"
            editable={!isEditing}
            ariaLabel="Change profile photo"
            onClick={isEditing ? undefined : handleOpenEdit}
          />
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate font-headline text-title-lg text-light-on-surface">
              {profile.name}
            </h3>
            {profile.email && (
              <p className="truncate font-body text-body-sm text-light-on-surface-variant">
                {profile.email}
              </p>
            )}
            {profile.deviceStatus && (
              <span className="mt-0.5 font-label text-label-sm text-success">
                {profile.deviceStatus}
              </span>
            )}
          </div>
        </div>

        {!isEditing && (
          <Button
            variant="secondary"
            size="sm"
            icon={Pencil}
            onClick={handleOpenEdit}
          >
            Edit Profile
          </Button>
        )}
      </div>

      {!isEditing && saveSuccess && (
        <p
          role="status"
          className="mt-gutter-md rounded-md border border-success/30 bg-success/10 px-gutter-md py-gutter-xs font-body text-body-sm text-success"
        >
          {saveSuccess}
        </p>
      )}

      {isEditing && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-gutter-lg flex flex-col gap-gutter-lg border-t border-light-outline-variant/50 pt-gutter-lg"
        >
          {/* Preset Avatar Picker */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Profile photo
            </span>

            <div
              role="radiogroup"
              aria-label="Choose a profile avatar"
              className="flex flex-wrap items-center gap-gutter-sm"
            >
              {/* Initials Default Option */}
              <button
                type="button"
                role="radio"
                aria-checked={draftAvatar === ''}
                aria-label="Use initials avatar"
                disabled={isSaving}
                onClick={() => setDraftAvatar('')}
                className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-state-change ease-state-change hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-60 ${
                  draftAvatar === ''
                    ? 'ring-2 ring-light-primary-container ring-offset-2 ring-offset-light-surface-container-low'
                    : 'ring-1 ring-light-outline-variant/60'
                }`}
              >
                <Avatar name={previewName} size="lg" />
                {draftAvatar === '' && (
                  <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container ring-2 ring-light-surface-container-low">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                )}
              </button>

              {PRESET_AVATARS.map((preset) => {
                const isSelected = draftAvatar === preset.url
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`${preset.label} avatar`}
                    disabled={isSaving}
                    onClick={() => setDraftAvatar(preset.url)}
                    className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-transform duration-state-change ease-state-change hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-60 ${
                      isSelected
                        ? 'ring-2 ring-light-primary-container ring-offset-2 ring-offset-light-surface-container-low'
                        : 'ring-1 ring-light-outline-variant/60'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="h-full w-full rounded-full object-cover"
                    />
                    {isSelected && (
                      <span className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-light-primary-container text-light-on-primary-container ring-2 ring-light-surface-container-low">
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Display name
            </span>
            <input
              type="text"
              disabled={isSaving}
              value={draftName}
              onChange={(e) => {
                setDraftName(e.target.value)
                if (displayError) {
                  setLocalError(null)
                  onClearFeedback?.()
                }
              }}
              required
              className="rounded-md border border-light-outline-variant/70 bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary-container focus:outline-none focus:ring-2 focus:ring-light-primary-container/20 disabled:opacity-60"
            />
          </label>

          {displayError && (
            <p
              role="alert"
              className="rounded-md border border-light-error/30 bg-light-error-container/30 px-gutter-md py-gutter-xs font-body text-body-sm text-light-error"
            >
              {displayError}
            </p>
          )}

          <div className="flex items-center justify-end gap-gutter-sm">
            <Button
              variant="secondary"
              size="sm"
              disabled={isSaving}
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isSaving}
            >
              {isSaving && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              <span>{isSaving ? 'Saving...' : 'Save'}</span>
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
