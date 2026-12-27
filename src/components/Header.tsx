import { Hash, Moon, Sun } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { applyMode, storedMode } from '../lib/theme'
import { iconButtonClass } from './ui'

function ThemeButton() {
  const [mode, setMode] = useState(storedMode)
  const next = mode === 'dark' ? 'light' : 'dark'
  const Icon = mode === 'dark' ? Sun : Moon
  return (
    <button
      type="button"
      className={iconButtonClass}
      aria-label={mode === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
      onClick={() => {
        applyMode(next)
        setMode(next)
      }}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  )
}

export function Header({ children, actions }: { children?: ReactNode; actions?: ReactNode }) {
  return (
    <header
      className={`flex h-16 shrink-0 items-center gap-6 px-5 max-md:gap-3 max-md:px-4 ${children ? 'border-b' : ''}`}
    >
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-foreground text-background">
          <Hash className="size-4" aria-hidden />
        </span>
        <p aria-label="Web 2 Markdown" className={`leading-none ${children ? 'max-md:hidden' : ''}`}>
          <span className="block font-heading font-extrabold tracking-[-0.01em]">Web 2</span>
          <span className="mt-1 block text-[10px] font-semibold tracking-[3px] text-muted-foreground">MARKDOWN</span>
        </p>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex items-center gap-2">
        <ThemeButton />
        {actions}
      </div>
    </header>
  )
}
