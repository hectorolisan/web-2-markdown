const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

const buttonBase = `inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border bg-card text-sm font-medium whitespace-nowrap transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50 ${focus}`

export const buttonClass = `${buttonBase} px-3`

export const iconButtonClass = `${buttonBase} w-9`

export const solidClass = `inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-foreground px-3.5 text-sm font-semibold whitespace-nowrap text-background transition-opacity hover:opacity-85 disabled:pointer-events-none disabled:opacity-45 ${focus}`

export const linkClass = `rounded underline underline-offset-2 ${focus}`
