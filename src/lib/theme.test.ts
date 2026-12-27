import { beforeEach, expect, it, vi } from 'vitest'
import { applyMode, storedMode } from './theme'

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
})

it('follows the system until a mode is chosen', () => {
  expect(storedMode()).toBe('dark')
  applyMode('light')
  expect(storedMode()).toBe('light')
  expect(document.documentElement.classList.contains('dark')).toBe(false)
})

it('ignores unknown stored values', () => {
  localStorage.setItem('theme', 'x')
  expect(storedMode()).toBe('dark')
})
