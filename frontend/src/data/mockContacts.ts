import type { ContactProfile, SharedMediaItem } from '@/types'

const MAYA_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrASPss_Z5jazenbEIy8wgfR-zdYPkgfaqM-5WMLvL0x2AfoLEj3MOhEYPyVKNbXRyekaciSZJuaVGpxw9LtvxtDPErLor2PKbiOLGG35XgWKI8c6NYTkKqsdrRLB0Be4tm0swbzOu8OsBEiqofrzC68Fc6_nUUaY8iWt0k0SubD0w0F73Z5RpChU6Uyah90B2DsvyLRpAMTA0jCUAZi6_7uITAWwJW5Q86_fj8N319GexPyg7oC'

const LIAM_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrDKH6d4yOI95tTFoKWuQXTkkqFv7RyjxsbO54kTE6QDHBLixPHzbCThMt4vBAJRVbTWy7pzLG4h_0T9J1T-WtEpNlN_obX-MDK6vfeW2qV-GvuVmW4ozdSaLmj-D3d8ZZSx6iobpdxzCI2MG1FHhxFxDgLXzbHAvV62SDX65wpgfo2fMqJbdCNgLUavAneC6FCatTTFcllJn2uPtOIKQcchaWpKnbOz0JKdtq0xyB5sLS38NtHQ'

const ELENA_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrCktfs3aPeo1GPbtoHeMZWp1ojKf1WFAcy0qXBa3yzefxXmM4sOPJF4uwYoB4aM4EkPs5AmnFsWdY-HQ_LFGYpGt2gl7cMvauvmcCdwbYvGlmsVDRnxjvWVS0H60M-0XshvdaHunue06xp6oZh18bYKSu7GSPmvJp0YivLtwWVbHpxzZu0_USBkV46DF39W8kHXNI8UdF1Wy6xLKJuilwWioe3A7ZB4Pom-MNkAc6IevO4gN2Y0Jw'

const MARCUS_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrBebW0kRzfr14qUxPwGo9BJWs29OoYT4DmtcV6lsN2_i3S1GyaERYuMEEYOULMmCLTIXDKBZxtcKMB_css7vHPqP1HGRZGVvAgYkRWV3lvV8MK7wJZbRb0Gga77v8LyLm2CLgLLwLQyBReqqZ3e2EZwsvvvLGbpfZ-upKMxiw_UCQ-k9JXni1Qk4-oaQampHHt6pOcsK1UfDwT8l8UowIGgBLbXsQswIxG0krNtbMLfkcQEnlT4M_5o'

const SOFIA_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrDw9X4Rg_XjVtzq1o0XUO0v5Nh3AVSyKrEUgBhGMQvfnMkWc2smMDbzwXXiC2EhNd0IXUsP9zCDOmt-5PprLGTHrGyHpmOIY7KPJEZdzEj8AMNtPqd7ckvMKNYVxu0BoIVx8mzACQHFsarnqc2YF_CJyD0AXA4g81GBajKtC1jqEhtdWvW_W9lEHcny8SFbk4soHq5DltJ9VC90-YTqNxKrc0POxBFprO1YQJ3-jbSOFUFzKEOY'

const STUDIO_DESK_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBvK5CMZaQL6KOkTJqHnSdes6rlh4W75fIwY7WNlh3iF6sNioJKe7FawWO0DTFmGL1F_CP2SNrtct0t8vltYUlmdpkxW_HMU-Ozl9Z6CORrlklnqU5GMmGihW35PxgvBccDl3Eq3eo0PqK18SdAWOpfpEZjq_rJzggV1yLQOWV5c-XwwLPOXXbu4FJI6kZRq9inlbFUaN8a9P7s8vXLk6iTLJiCwsxSTH-Vvc-yc2IxOa9pC2briv4G0hERrg'

const DEFAULT_SHARED_MEDIA: SharedMediaItem[] = [
  {
    id: 'media-1',
    type: 'image',
    title: 'Studio desk setup',
    url: STUDIO_DESK_IMAGE,
  },
  {
    id: 'media-2',
    type: 'file',
    title: 'UI_Spec_v4.fig',
    subtitle: '14.2 MB',
  },
  {
    id: 'media-3',
    type: 'link',
    title: 'Design Tokens',
    subtitle: 'Today',
  },
]

export const MOCK_CONTACTS: ContactProfile[] = [
  {
    id: 'elena',
    chatId: 'elena',
    name: 'Elena Rostova',
    role: 'Engineering Manager',
    team: 'Core Infra',
    email: 'elena.rostova@chatapp.design',
    phone: '+1 (646) 712-9031',
    location: 'New York, NY · EST',
    avatar: ELENA_AVATAR,
    online: false,
    sharedMedia: DEFAULT_SHARED_MEDIA,
    isPinned: false,
    isMuted: false,
    isBlocked: false,
  },
  {
    id: 'liam',
    chatId: 'liam',
    name: 'Liam Vance',
    role: 'Backend Architect',
    team: 'Platform',
    email: 'liam.vance@chatapp.design',
    phone: '+1 (206) 443-1982',
    location: 'Seattle, WA · PST',
    avatar: LIAM_AVATAR,
    online: true,
    sharedMedia: DEFAULT_SHARED_MEDIA,
    isPinned: false,
    isMuted: false,
    isBlocked: false,
  },
  {
    id: 'marcus',
    chatId: 'marcus',
    name: 'Marcus Chen',
    role: 'Brand Photographer',
    team: 'Creative',
    email: 'marcus.chen@chatapp.design',
    phone: '+1 (310) 504-7712',
    location: 'Los Angeles, CA · PST',
    avatar: MARCUS_AVATAR,
    online: true,
    sharedMedia: DEFAULT_SHARED_MEDIA,
    isPinned: false,
    isMuted: false,
    isBlocked: false,
  },
  {
    id: 'maya',
    chatId: 'maya',
    name: 'Maya Lin',
    role: 'Product Design Lead',
    team: 'Studio Core',
    email: 'maya.lin@chatapp.design',
    phone: '+1 (415) 891-2044',
    location: 'San Francisco, CA · PST',
    avatar: MAYA_AVATAR,
    online: true,
    sharedMedia: DEFAULT_SHARED_MEDIA,
    isPinned: true,
    isMuted: false,
    isBlocked: false,
  },
  {
    id: 'noah',
    chatId: 'noah',
    name: 'Noah Patel',
    role: 'iOS Staff Engineer',
    team: 'Mobile',
    email: 'noah.patel@chatapp.design',
    phone: '+1 (512) 388-6410',
    location: 'Austin, TX · CST',
    online: false,
    sharedMedia: DEFAULT_SHARED_MEDIA,
    isPinned: false,
    isMuted: false,
    isBlocked: false,
  },
  {
    id: 'sofia',
    chatId: 'sofia',
    name: 'Sofia Alvarez',
    role: 'Product Marketing',
    team: 'Growth',
    email: 'sofia.alvarez@chatapp.design',
    phone: '+1 (305) 920-4155',
    location: 'Miami, FL · EST',
    avatar: SOFIA_AVATAR,
    online: false,
    sharedMedia: DEFAULT_SHARED_MEDIA,
    isPinned: false,
    isMuted: false,
    isBlocked: false,
  },
]
