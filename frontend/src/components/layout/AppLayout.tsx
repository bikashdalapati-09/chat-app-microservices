import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import type { AppLayoutContext } from '@/hooks'
import { MobileBottomNav } from './MobileBottomNav'
import { NavRail } from './NavRail'

/**
 * Shared responsive shell matching Stitch: left navigation rail on desktop/tablet and bottom tab bar on mobile.
 */
export function AppLayout() {
  const [isTabletRailOpen, setIsTabletRailOpen] = useState(false)
  const [hideMobileNav, setHideMobileNav] = useState(false)

  const contextValue: AppLayoutContext = {
    isTabletRailOpen,
    toggleTabletRail: () => setIsTabletRailOpen((prev) => !prev),
    setHideMobileNav,
  }

  return (
    <div
      id="app-shell"
      className="flex min-h-screen w-full overflow-x-hidden bg-light-surface"
    >
      <NavRail isTabletOpen={isTabletRailOpen} />

      <div
        className={`flex min-w-0 flex-1 ${
          hideMobileNav ? '' : 'pb-16 md:pb-0'
        }`}
      >
        <Outlet context={contextValue} />
      </div>

      {!hideMobileNav && <MobileBottomNav />}
    </div>
  )
}
