import { ChevronLeft } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Button, ToggleSwitch } from '@/components/common'
import { TEXT_SIZE_OPTIONS } from '@/data/mockSettings'
import type {
  SettingsPreferences,
  SettingsSectionId,
  TextSizeOption,
  UserProfileSummary,
} from '@/types'
import { ProfileIdentityCard } from './ProfileIdentityCard'

interface SettingsDetailProps {
  sectionTitle: string
  activeSection: SettingsSectionId
  profile: UserProfileSummary
  preferences: SettingsPreferences
  isMobileDetailOpen: boolean
  isSavingProfile?: boolean
  profileError?: string | null
  profileSuccess?: string | null
  onClearProfileFeedback?: () => void
  onBack: () => void
  onSaveProfile: (payload: { name: string; avatar: string }) => Promise<boolean>
  onUpdatePreference: <K extends keyof SettingsPreferences>(
    key: K,
    value: SettingsPreferences[K],
  ) => void
  onClearCache: () => void
  onSignOut: () => void
}

interface SettingToggleRowProps {
  title: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function SettingToggleRow({
  title,
  description,
  checked,
  onChange,
}: SettingToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
      <div className="flex flex-col">
        <span className="font-body text-body-md text-light-on-surface">
          {title}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {description}
        </span>
      </div>
      <ToggleSwitch checked={checked} onChange={onChange} ariaLabel={title} />
    </div>
  )
}

/**
 * Main settings detail pane matching Stitch Settings design.
 */
export function SettingsDetail({
  sectionTitle,
  activeSection,
  profile,
  preferences,
  isMobileDetailOpen,
  isSavingProfile = false,
  profileError = null,
  profileSuccess = null,
  onClearProfileFeedback,
  onBack,
  onSaveProfile,
  onUpdatePreference,
  onClearCache,
  onSignOut,
}: SettingsDetailProps) {
  const [isConfirmingSignOut, setIsConfirmingSignOut] = useState(false)
  const [cacheNotice, setCacheNotice] = useState(false)

  const visibilityClass = isMobileDetailOpen ? 'flex' : 'hidden md:flex'

  const showProfile = activeSection === 'general'
  const showReadReceipts =
    activeSection === 'general' || activeSection === 'privacy'
  const showTypingIndicators =
    activeSection === 'general' || activeSection === 'privacy'
  const showSoundEffects =
    activeSection === 'general' || activeSection === 'notifications'
  const showMessagingSection =
    showReadReceipts || showTypingIndicators || showSoundEffects

  const showTextSize =
    activeSection === 'general' || activeSection === 'appearance'
  const showAutoDownload =
    activeSection === 'general' || activeSection === 'storage'
  const showDisplaySection = showTextSize || showAutoDownload

  const showClearCache =
    activeSection === 'general' || activeSection === 'storage'
  const showSignOut = activeSection === 'general' || activeSection === 'privacy'
  const showAccountSection = showClearCache || showSignOut

  const handleClearCacheClick = () => {
    onClearCache()
    setCacheNotice(true)
  }

  return (
    <main
      id="settings-detail"
      className={`${visibilityClass} relative min-h-screen min-w-0 flex-1 flex-col bg-light-surface-container-lowest md:h-screen`}
    >
      {/* Sticky Glassmorphic Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/60 bg-light-surface-container-lowest/80 px-gutter-lg py-gutter-md backdrop-blur-md lg:px-gutter-xl">
        <div className="flex items-center gap-gutter-sm">
          <Button
            variant="icon-accent"
            size="sm"
            icon={ChevronLeft}
            onClick={onBack}
            aria-label="Back to settings"
            className="-ml-2 md:hidden"
          />
          <h2
            id="settings-header-title"
            className="font-title text-title-md text-light-on-surface"
          >
            {sectionTitle}
          </h2>
        </div>

        <span className="font-label text-label-sm text-light-on-surface-variant">
          ChatApp v2.4
        </span>
      </header>

      {/* Scrollable Settings Content */}
      <div className="macos-scroll flex-1 overflow-y-auto px-gutter-lg py-section lg:px-gutter-xl">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="mx-auto flex max-w-2xl flex-col gap-section"
        >
          {showProfile && (
            <ProfileIdentityCard
              profile={profile}
              isSaving={isSavingProfile}
              saveError={profileError}
              saveSuccess={profileSuccess}
              onClearFeedback={onClearProfileFeedback}
              onSaveProfile={onSaveProfile}
            />
          )}

          {showMessagingSection && (
            <section className="flex flex-col gap-gutter-sm">
              <h3 className="px-gutter-xs font-label text-label-md text-light-on-surface-variant">
                {activeSection === 'notifications'
                  ? 'Notifications'
                  : activeSection === 'privacy'
                    ? 'Privacy'
                    : 'Messaging'}
              </h3>
              <div className="divide-y divide-light-outline-variant/50 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/70">
                {showReadReceipts && (
                  <SettingToggleRow
                    title="Send Read Receipts"
                    description="Let contacts see when you have read their messages"
                    checked={preferences.sendReadReceipts}
                    onChange={(val) =>
                      onUpdatePreference('sendReadReceipts', val)
                    }
                  />
                )}

                {showTypingIndicators && (
                  <SettingToggleRow
                    title="Typing Indicators"
                    description="Show when you are composing a reply"
                    checked={preferences.typingIndicators}
                    onChange={(val) =>
                      onUpdatePreference('typingIndicators', val)
                    }
                  />
                )}

                {showSoundEffects && (
                  <SettingToggleRow
                    title="Play Sound Effects"
                    description="Subtle chime for incoming and sent messages"
                    checked={preferences.playSoundEffects}
                    onChange={(val) =>
                      onUpdatePreference('playSoundEffects', val)
                    }
                  />
                )}
              </div>
            </section>
          )}

          {showDisplaySection && (
            <section className="flex flex-col gap-gutter-sm">
              <h3 className="px-gutter-xs font-label text-label-md text-light-on-surface-variant">
                {activeSection === 'appearance'
                  ? 'Appearance'
                  : activeSection === 'storage'
                    ? 'Media'
                    : 'Display & Media'}
              </h3>
              <div className="divide-y divide-light-outline-variant/50 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/70">
                {showTextSize && (
                  <div className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
                    <div className="flex flex-col">
                      <span className="font-body text-body-md text-light-on-surface">
                        Text Size
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        Adjust message bubble typography scale
                      </span>
                    </div>

                    <div
                      role="radiogroup"
                      aria-label="Text Size"
                      className="inline-flex items-center rounded-full border border-light-outline-variant/50 bg-light-surface-container p-1"
                    >
                      {TEXT_SIZE_OPTIONS.map((option: TextSizeOption) => {
                        const isActive = preferences.textSize === option
                        return (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={isActive}
                            onClick={() =>
                              onUpdatePreference('textSize', option)
                            }
                            className={`rounded-full px-gutter-sm py-1 font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                              isActive
                                ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                                : 'text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            {option}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {showAutoDownload && (
                  <SettingToggleRow
                    title="Auto-Download Photos"
                    description="Save incoming images automatically on Wi-Fi"
                    checked={preferences.autoDownloadPhotos}
                    onChange={(val) =>
                      onUpdatePreference('autoDownloadPhotos', val)
                    }
                  />
                )}
              </div>
            </section>
          )}

          {showAccountSection && (
            <section className="flex flex-col gap-gutter-sm">
              <h3 className="px-gutter-xs font-label text-label-md text-light-on-surface-variant">
                Account
              </h3>
              <div className="divide-y divide-light-outline-variant/50 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/70">
                {showClearCache && (
                  <button
                    type="button"
                    onClick={handleClearCacheClick}
                    className={`flex w-full items-center justify-between px-gutter-lg py-gutter-md text-left text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container ${
                      showSignOut ? 'rounded-t-lg' : 'rounded-lg'
                    }`}
                  >
                    <span className="font-body text-body-md">
                      Clear Local Message Cache
                    </span>
                    {cacheNotice && (
                      <span className="font-label text-label-sm text-success">
                        Cleared
                      </span>
                    )}
                  </button>
                )}

                {showSignOut &&
                  (isConfirmingSignOut ? (
                    <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-b-lg bg-light-error-container/25 px-gutter-lg py-gutter-md">
                      <span className="font-body text-body-sm text-light-on-surface">
                        Sign out of ChatApp on this device?
                      </span>
                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => setIsConfirmingSignOut(false)}
                          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-1 font-label text-label-md text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={onSignOut}
                          className="rounded-full bg-light-error px-gutter-md py-1 font-label text-label-md text-light-on-error transition-colors duration-state-change ease-state-change hover:opacity-90"
                        >
                          Confirm Sign Out
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsConfirmingSignOut(true)}
                      className={`w-full px-gutter-lg py-gutter-md text-left text-light-error transition-colors duration-state-change ease-state-change hover:bg-light-error-container/30 ${
                        showClearCache ? 'rounded-b-lg' : 'rounded-lg'
                      }`}
                    >
                      <span className="font-body text-body-md">
                        Sign Out of ChatApp
                      </span>
                    </button>
                  ))}
              </div>
            </section>
          )}
        </motion.div>
      </div>
    </main>
  )
}
