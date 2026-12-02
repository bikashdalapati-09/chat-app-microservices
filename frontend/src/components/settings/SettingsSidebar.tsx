import {
  Bell,
  HardDrive,
  Palette,
  PanelLeft,
  ShieldCheck,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react'
import { Button, SearchBar } from '@/components/common'
import { useAppLayout } from '@/hooks'
import type { SettingsCategory, SettingsSectionId } from '@/types'

interface SettingsSidebarProps {
  categories: SettingsCategory[]
  activeSection: SettingsSectionId
  searchQuery: string
  isMobileDetailOpen: boolean
  onSearchChange: (value: string) => void
  onSelectSection: (sectionId: SettingsSectionId) => void
}

const SECTION_META: Record<
  SettingsSectionId,
  { icon: LucideIcon; badgeClass: string }
> = {
  general: {
    icon: SlidersHorizontal,
    badgeClass: 'bg-light-primary-container text-light-on-primary-container',
  },
  notifications: {
    icon: Bell,
    badgeClass:
      'bg-light-secondary-container text-light-on-secondary-container',
  },
  privacy: {
    icon: ShieldCheck,
    badgeClass: 'bg-light-surface-container-highest text-light-on-surface',
  },
  appearance: {
    icon: Palette,
    badgeClass: 'bg-light-surface-container-highest text-light-on-surface',
  },
  storage: {
    icon: HardDrive,
    badgeClass: 'bg-light-surface-container-highest text-light-on-surface',
  },
}

/**
 * Searchable settings categories sidebar matching Stitch Settings layout.
 */
export function SettingsSidebar({
  categories,
  activeSection,
  searchQuery,
  isMobileDetailOpen,
  onSearchChange,
  onSelectSection,
}: SettingsSidebarProps) {
  const { toggleTabletRail } = useAppLayout()
  const visibilityClass = isMobileDetailOpen ? 'hidden md:flex' : 'flex'

  return (
    <aside
      id="settings-sidebar"
      aria-label="Settings categories"
      className={`${visibilityClass} w-full shrink-0 flex-col border-r border-light-outline-variant/60 bg-light-surface md:h-screen md:w-[320px] lg:w-[340px]`}
    >
      {/* Sticky Sidebar Header */}
      <header className="sticky top-0 z-20 flex flex-col gap-gutter-md bg-light-surface/90 px-gutter-lg pt-gutter-lg pb-gutter-md backdrop-blur-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <Button
              variant="icon"
              size="sm"
              icon={PanelLeft}
              onClick={toggleTabletRail}
              aria-label="Toggle navigation rail"
              className="hidden md:inline-flex lg:hidden"
            />
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
              Settings
            </h1>
          </div>
        </div>

        <SearchBar
          id="settings-search"
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search settings"
          ariaLabel="Search settings"
        />
      </header>

      {/* Settings Category List */}
      <div
        id="settings-list"
        role="listbox"
        aria-label="Settings sections"
        className="macos-scroll flex flex-1 flex-col gap-gutter-xs overflow-y-auto px-gutter-sm pb-6 md:pb-gutter-lg"
      >
        {categories.length > 0 ? (
          categories.map((category) => {
            const isSelected = category.id === activeSection
            const { icon: Icon, badgeClass } = SECTION_META[category.id]

            return (
              <button
                key={category.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectSection(category.id)}
                className={`flex w-full items-center gap-gutter-md rounded-md px-gutter-md py-gutter-md text-left transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isSelected
                    ? 'bg-light-surface-container-high'
                    : 'hover:bg-light-surface-container-low'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${badgeClass}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate font-title text-title-md text-light-on-surface">
                  {category.label}
                </span>
              </button>
            )
          })
        ) : (
          <p className="px-gutter-md py-section text-center font-body text-body-sm text-light-on-surface-variant">
            No settings match &ldquo;{searchQuery}&rdquo;.
          </p>
        )}
      </div>
    </aside>
  )
}
