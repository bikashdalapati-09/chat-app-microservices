export type SettingsSectionId =
  | 'general'
  | 'notifications'
  | 'privacy'
  | 'appearance'
  | 'storage'

export type TextSizeOption = 'Compact' | 'Default' | 'Large'

export interface SettingsCategory {
  id: SettingsSectionId
  label: string
}

export interface UserProfileSummary {
  name: string
  email: string
  deviceStatus?: string
  avatar?: string
}

export interface SettingsPreferences {
  sendReadReceipts: boolean
  typingIndicators: boolean
  playSoundEffects: boolean
  textSize: TextSizeOption
  autoDownloadPhotos: boolean
}
