import { read, write } from './storage'

export type Mode = 'light' | 'dark'

export function storedMode(): Mode {
  const m = read('theme')
  if (m === 'light' || m === 'dark') return m
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyMode(mode: Mode) {
  document.documentElement.classList.toggle('dark', mode === 'dark')
  write('theme', mode)
}
