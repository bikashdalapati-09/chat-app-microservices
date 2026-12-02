import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SettingsDetail, SettingsSidebar } from '@/components/settings'
import { SETTINGS_CATEGORIES } from '@/data/mockSettings'
import {
  useAppLayout,
  useAuth,
  useChat,
  useContacts,
  useSettings,
} from '@/hooks'
import {
  disconnectSocket,
  getAuthErrorMessage,
  updateUserName,
} from '@/services'
import { toast } from '@/store'
import type {
  SettingsPreferences,
  SettingsSectionId,
  UserProfileSummary,
} from '@/types'

/**
 * Settings screen integrating profile updates with User Service while persisting local UI preferences.
 */
export function SettingsPage() {
  const navigate = useNavigate()
  const { setHideMobileNav } = useAppLayout()
  const { user, setAuth, logout } = useAuth()
  const { resetChatState } = useChat()
  const { resetContactsState } = useContacts()
  const { preferences, updatePreference } = useSettings()

  const [activeSection, setActiveSection] =
    useState<SettingsSectionId>('general')
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)

  const profile: UserProfileSummary = useMemo(
    () => ({
      name: user?.name ?? 'User',
      email: user?.email ?? '',
      avatar: user?.avatar || undefined,
    }),
    [user?.avatar, user?.email, user?.name],
  )

  useEffect(() => {
    setHideMobileNav(isMobileDetailOpen)
    return () => setHideMobileNav(false)
  }, [isMobileDetailOpen, setHideMobileNav])

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return SETTINGS_CATEGORIES
    return SETTINGS_CATEGORIES.filter((category) =>
      category.label.toLowerCase().includes(query),
    )
  }, [searchQuery])

  const activeCategory = useMemo(
    () =>
      SETTINGS_CATEGORIES.find((cat) => cat.id === activeSection) ??
      SETTINGS_CATEGORIES[0],
    [activeSection],
  )

  const handleSelectSection = (sectionId: SettingsSectionId) => {
    setActiveSection(sectionId)
    setIsMobileDetailOpen(true)
  }

  const handleSaveProfile = async (payload: {
    name: string
    avatar: string
  }): Promise<boolean> => {
    setIsSavingProfile(true)
    setProfileError(null)
    setProfileSuccess(null)

    try {
      const response = await updateUserName({
        name: payload.name,
        avatar: payload.avatar,
      })
      setAuth(response.user, response.token)
      const successMessage =
        response.message || 'Profile updated successfully.'
      setProfileSuccess(successMessage)
      toast.success('Profile updated', successMessage)
      return true
    } catch (error) {
      const errorMessage = getAuthErrorMessage(
        error,
        'Failed to update profile.',
      )
      setProfileError(errorMessage)
      toast.error('Update failed', errorMessage)
      return false
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleUpdatePreference = <K extends keyof SettingsPreferences>(
    key: K,
    value: SettingsPreferences[K],
  ) => {
    updatePreference(key, value)
  }

  const handleClearCache = () => {
    resetChatState()
    toast.info(
      'Local cache cleared',
      'Cached conversations and messages were removed.',
    )
  }

  const handleSignOut = () => {
    disconnectSocket()
    logout()
    resetChatState()
    resetContactsState()
    toast.info('Signed out', 'You have been signed out of ChatApp.')
    navigate('/login')
  }

  return (
    <div className="flex min-w-0 flex-1 overflow-x-hidden">
      <SettingsSidebar
        categories={filteredCategories}
        activeSection={activeSection}
        searchQuery={searchQuery}
        isMobileDetailOpen={isMobileDetailOpen}
        onSearchChange={setSearchQuery}
        onSelectSection={handleSelectSection}
      />

      <SettingsDetail
        sectionTitle={activeCategory.label}
        activeSection={activeSection}
        profile={profile}
        preferences={preferences}
        isMobileDetailOpen={isMobileDetailOpen}
        isSavingProfile={isSavingProfile}
        profileError={profileError}
        profileSuccess={profileSuccess}
        onClearProfileFeedback={() => {
          setProfileError(null)
          setProfileSuccess(null)
        }}
        onBack={() => setIsMobileDetailOpen(false)}
        onSaveProfile={handleSaveProfile}
        onUpdatePreference={handleUpdatePreference}
        onClearCache={handleClearCache}
        onSignOut={handleSignOut}
      />
    </div>
  )
}
