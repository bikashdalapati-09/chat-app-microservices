interface ToggleSwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  ariaLabel: string
}

/**
 * Accessible toggle switch matching Stitch settings and contact preferences.
 */
export function ToggleSwitch({
  checked,
  onChange,
  ariaLabel,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
        checked
          ? 'bg-light-primary-container'
          : 'bg-light-surface-container-highest'
      }`}
    >
      <span
        className={`mt-0.5 ml-0.5 inline-block h-5 w-5 transform rounded-full bg-light-surface-container-lowest shadow-sm transition-transform duration-state-change ease-state-change ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  )
}
