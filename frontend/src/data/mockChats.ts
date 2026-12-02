import type { Chat, Message } from '@/types'

export const CURRENT_USER_ID = 'user-alex'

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

export const MOCK_CHATS: Chat[] = [
  {
    _id: 'maya',
    users: [CURRENT_USER_ID, 'user-maya'],
    participant: {
      _id: 'user-maya',
      name: 'Maya Lin',
      avatar: MAYA_AVATAR,
      online: true,
      statusText: 'Active now',
    },
    latestMessage: {
      text: "Looks super clean! Let's ship this layout.",
      sender: 'user-maya',
    },
    lastMessageTime: '10:18 AM',
    createdAt: '2026-12-01T16:12:00.000Z',
    updatedAt: '2026-12-02T10:18:00.000Z',
  },
  {
    _id: 'liam',
    users: [CURRENT_USER_ID, 'user-liam'],
    participant: {
      _id: 'user-liam',
      name: 'Liam Vance',
      avatar: LIAM_AVATAR,
      online: true,
      statusText: 'Active now',
    },
    latestMessage: {
      text: 'Did you get a chance to review the API spec?',
      sender: 'user-liam',
    },
    lastMessageTime: '9:42 AM',
    unreadCount: 2,
    createdAt: '2026-12-02T09:15:00.000Z',
    updatedAt: '2026-12-02T09:42:00.000Z',
  },
  {
    _id: 'elena',
    users: [CURRENT_USER_ID, 'user-elena'],
    participant: {
      _id: 'user-elena',
      name: 'Elena Rostova',
      avatar: ELENA_AVATAR,
      online: false,
      statusText: 'Last seen recently',
    },
    latestMessage: {
      text: 'Coffee at Blue Bottle before the 11am sync?',
      sender: 'user-elena',
    },
    lastMessageTime: '8:15 AM',
    createdAt: '2026-12-02T08:00:00.000Z',
    updatedAt: '2026-12-02T08:15:00.000Z',
  },
  {
    _id: 'marcus',
    users: [CURRENT_USER_ID, 'user-marcus'],
    participant: {
      _id: 'user-marcus',
      name: 'Marcus Chen',
      avatar: MARCUS_AVATAR,
      online: true,
      statusText: 'Active now',
    },
    latestMessage: {
      text: 'Shared the studio lighting test photos',
      sender: 'user-marcus',
    },
    lastMessageTime: 'Yesterday',
    hasUnreadDot: true,
    createdAt: '2026-12-01T14:00:00.000Z',
    updatedAt: '2026-12-01T18:20:00.000Z',
  },
  {
    _id: 'sofia',
    users: [CURRENT_USER_ID, 'user-sofia'],
    participant: {
      _id: 'user-sofia',
      name: 'Sofia Alvarez',
      avatar: SOFIA_AVATAR,
      online: false,
      statusText: 'Last seen recently',
    },
    latestMessage: {
      text: "Thanks! I'll update the release notes tonight.",
      sender: 'user-sofia',
    },
    lastMessageTime: 'Yesterday',
    createdAt: '2026-12-01T11:30:00.000Z',
    updatedAt: '2026-12-01T15:45:00.000Z',
  },
  {
    _id: 'noah',
    users: [CURRENT_USER_ID, 'user-noah'],
    participant: {
      _id: 'user-noah',
      name: 'Noah Patel',
      online: false,
      statusText: 'Last seen recently',
    },
    latestMessage: {
      text: 'Flight lands at 4:30 PM, see you at the office.',
      sender: 'user-noah',
    },
    lastMessageTime: 'Mon',
    createdAt: '2026-11-30T10:00:00.000Z',
    updatedAt: '2026-11-30T12:15:00.000Z',
  },
]

export const MOCK_MESSAGES: Message[] = [
  // Maya Lin thread (matches Stitch chatapp_messages)
  {
    _id: 'maya-1',
    chatId: 'maya',
    sender: 'user-maya',
    text: 'Hey! Just wrapped up the morning studio setup—the natural light on the desk is unreal today.',
    messageType: 'text',
    seen: true,
    seenAt: '2026-12-01T16:13:00.000Z',
    createdAt: '2026-12-01T16:12:00.000Z',
    updatedAt: '2026-12-01T16:12:00.000Z',
    dateGroup: 'Yesterday, 4:12 PM',
    displayTime: '4:12 PM',
  },
  {
    _id: 'maya-2',
    chatId: 'maya',
    sender: CURRENT_USER_ID,
    text: 'Nice! Did the new monitor arm arrive in time?',
    messageType: 'text',
    seen: false,
    seenAt: null,
    createdAt: '2026-12-01T16:15:00.000Z',
    updatedAt: '2026-12-01T16:15:00.000Z',
    displayTime: '4:15 PM',
  },
  {
    _id: 'maya-3',
    chatId: 'maya',
    sender: 'user-maya',
    text: 'All set up! Ready to walk through the messaging UI specs whenever you are.',
    image: {
      url: STUDIO_DESK_IMAGE,
      publicId: 'studio-desk-setup',
    },
    messageType: 'image',
    seen: true,
    seenAt: '2026-12-02T10:05:00.000Z',
    createdAt: '2026-12-02T10:04:00.000Z',
    updatedAt: '2026-12-02T10:04:00.000Z',
    dateGroup: 'Today, 10:04 AM',
    displayTime: '10:04 AM',
  },
  {
    _id: 'maya-4',
    chatId: 'maya',
    sender: CURRENT_USER_ID,
    text: 'That desk looks serene. I just pushed the updated conversation sidebar spacing and subtle glass header.',
    messageType: 'text',
    seen: false,
    seenAt: null,
    createdAt: '2026-12-02T10:12:00.000Z',
    updatedAt: '2026-12-02T10:12:00.000Z',
    displayTime: '10:12 AM',
  },
  {
    _id: 'maya-5',
    chatId: 'maya',
    sender: 'user-maya',
    text: "Looks super clean! Let's ship this layout.",
    messageType: 'text',
    seen: true,
    seenAt: '2026-12-02T10:16:30.000Z',
    createdAt: '2026-12-02T10:16:00.000Z',
    updatedAt: '2026-12-02T10:16:00.000Z',
    displayTime: '10:16 AM',
  },
  {
    _id: 'maya-6',
    chatId: 'maya',
    sender: CURRENT_USER_ID,
    text: 'On it—tagging the release candidate now.',
    messageType: 'text',
    seen: true,
    seenAt: '2026-12-02T10:18:00.000Z',
    createdAt: '2026-12-02T10:17:00.000Z',
    updatedAt: '2026-12-02T10:18:00.000Z',
    displayTime: '10:18 AM',
    readLabel: 'Read 10:18 AM',
  },

  // Liam Vance thread
  {
    _id: 'liam-1',
    chatId: 'liam',
    sender: 'user-liam',
    text: 'Hey Alex, I updated the Chat Service route contracts for image attachments.',
    messageType: 'text',
    seen: false,
    seenAt: null,
    createdAt: '2026-12-02T09:38:00.000Z',
    updatedAt: '2026-12-02T09:38:00.000Z',
    dateGroup: 'Today, 9:38 AM',
    displayTime: '9:38 AM',
  },
  {
    _id: 'liam-2',
    chatId: 'liam',
    sender: 'user-liam',
    text: 'Did you get a chance to review the API spec?',
    messageType: 'text',
    seen: false,
    seenAt: null,
    createdAt: '2026-12-02T09:42:00.000Z',
    updatedAt: '2026-12-02T09:42:00.000Z',
    displayTime: '9:42 AM',
  },

  // Elena Rostova thread
  {
    _id: 'elena-1',
    chatId: 'elena',
    sender: CURRENT_USER_ID,
    text: 'Sure! Are we meeting near the main studio?',
    messageType: 'text',
    seen: true,
    seenAt: '2026-12-02T08:12:00.000Z',
    createdAt: '2026-12-02T08:10:00.000Z',
    updatedAt: '2026-12-02T08:10:00.000Z',
    dateGroup: 'Today, 8:10 AM',
    displayTime: '8:10 AM',
    readLabel: 'Read 8:12 AM',
  },
  {
    _id: 'elena-2',
    chatId: 'elena',
    sender: 'user-elena',
    text: 'Coffee at Blue Bottle before the 11am sync?',
    messageType: 'text',
    seen: true,
    seenAt: '2026-12-02T08:16:00.000Z',
    createdAt: '2026-12-02T08:15:00.000Z',
    updatedAt: '2026-12-02T08:15:00.000Z',
    displayTime: '8:15 AM',
  },

  // Marcus Chen thread
  {
    _id: 'marcus-1',
    chatId: 'marcus',
    sender: 'user-marcus',
    text: 'Shared the studio lighting test photos',
    messageType: 'text',
    seen: false,
    seenAt: null,
    createdAt: '2026-12-01T18:20:00.000Z',
    updatedAt: '2026-12-01T18:20:00.000Z',
    dateGroup: 'Yesterday, 6:20 PM',
    displayTime: '6:20 PM',
  },

  // Sofia Alvarez thread
  {
    _id: 'sofia-1',
    chatId: 'sofia',
    sender: CURRENT_USER_ID,
    text: 'Just sent over the final Phase 2 release checklist.',
    messageType: 'text',
    seen: true,
    seenAt: '2026-12-01T15:40:00.000Z',
    createdAt: '2026-12-01T15:35:00.000Z',
    updatedAt: '2026-12-01T15:35:00.000Z',
    dateGroup: 'Yesterday, 3:35 PM',
    displayTime: '3:35 PM',
    readLabel: 'Read 3:40 PM',
  },
  {
    _id: 'sofia-2',
    chatId: 'sofia',
    sender: 'user-sofia',
    text: "Thanks! I'll update the release notes tonight.",
    messageType: 'text',
    seen: true,
    seenAt: '2026-12-01T15:46:00.000Z',
    createdAt: '2026-12-01T15:45:00.000Z',
    updatedAt: '2026-12-01T15:45:00.000Z',
    displayTime: '3:45 PM',
  },

  // Noah Patel thread
  {
    _id: 'noah-1',
    chatId: 'noah',
    sender: 'user-noah',
    text: 'Flight lands at 4:30 PM, see you at the office.',
    messageType: 'text',
    seen: true,
    seenAt: '2026-11-30T12:20:00.000Z',
    createdAt: '2026-11-30T12:15:00.000Z',
    updatedAt: '2026-11-30T12:15:00.000Z',
    dateGroup: 'Mon, 12:15 PM',
    displayTime: '12:15 PM',
  },
]
