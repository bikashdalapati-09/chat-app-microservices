import { useOutletContext } from 'react-router-dom'

export interface AppLayoutContext {
  isTabletRailOpen: boolean
  toggleTabletRail: () => void
  setHideMobileNav: (hidden: boolean) => void
}

/**
 * Hook for routed screens inside AppLayout to toggle the tablet rail or hide the mobile tab bar.
 */
export function useAppLayout() {
  return useOutletContext<AppLayoutContext>()
}
