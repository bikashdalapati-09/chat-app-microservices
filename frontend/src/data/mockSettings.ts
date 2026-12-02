import type {
  SettingsCategory,
  SettingsPreferences,
  TextSizeOption,
  UserProfileSummary,
} from '@/types'

const ALEX_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrAlhBDoluyy5xqVYnmY54vhjRVOZSdNxF8NtjqRthInJeFSxiydByjIgoXzkOd7Ig7z-rFDlndluBl228P_PXKplfJUAns-HCkRYgHoZnn_SKthcC9gOPrNpd3dfCKcX2YSKbhy80WMfRoAVLabAAeFBcTWuSH4DBTW3EaMIKtuSUcS3FnXbdNWiQMtbaRbS4zFFhaVknjdUro-VpAp9RsZCPgk4wdfu8_vfEj0qzg-b6AE2sG7'

export const SETTINGS_CATEGORIES: SettingsCategory[] = [
  { id: 'general', label: 'General' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'privacy', label: 'Privacy & Security' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'storage', label: 'Storage & Media' },
]

export const TEXT_SIZE_OPTIONS: TextSizeOption[] = [
  'Compact',
  'Default',
  'Large',
]

export const DEFAULT_USER_PROFILE: UserProfileSummary = {
  name: 'Alex Mercer',
  email: 'alex.mercer@chatapp.design',
  deviceStatus: 'Active on MacBook Pro',
  avatar: ALEX_AVATAR,
}

export const DEFAULT_SETTINGS_PREFERENCES: SettingsPreferences = {
  sendReadReceipts: true,
  typingIndicators: true,
  playSoundEffects: false,
  textSize: 'Default',
  autoDownloadPhotos: true,
}
