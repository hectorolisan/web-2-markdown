import { ArrowRight, Check, Copy, Download, Globe } from 'lucide-react'
import { type ReactNode, useDeferredValue, useEffect, useMemo, useState } from 'react'
import type { Page } from '../lib/convert'
import { countWords, download, fileName, toHtml } from '../lib/markdown'
import { buttonClass, iconButtonClass, solidClass } from './ui'

export function UrlBar({ url, error, onUrl, onSubmit }: UrlBarProps) {
  return (
    <form
      noValidate
      className="flex max-w-141 items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <div className="relative flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg bg-muted px-3 outline-primary focus-within:outline-2">
        <Globe className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          type="url"
          value={url}
          maxLength={2048}
          onChange={(e) => onUrl(e.target.value)}
          placeholder="https://tu-web.com"
          aria-label="Dirección de la web que quieres convertir"
          aria-describedby="url-error"
          aria-invalid={error !== ''}
          className="w-full min-w-0 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
        />
        <p
          id="url-error"
          role="alert"
          className="absolute top-full left-0 z-10 mt-2 rounded-lg border bg-card px-3 py-2 text-xs text-bad shadow-lg empty:hidden"
        >
          {error}
        </p>
      </div>
      <button type="submit" className={iconButtonClass} aria-label="Convertir">
        <ArrowRight className="size-4" aria-hidden />
      </button>
    </form>
  )
}
type UrlBarProps = { url: string; error: string; onUrl: (url: string) => void; onSubmit: () => void }

export function Actions({ page }: { page: Page }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  const Icon = copied ? Check : Copy
  return (
    <>
      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          navigator.clipboard.writeText(page.markdown).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        <Icon className="size-4" aria-hidden />
        <span aria-live="polite" className="max-lg:sr-only">
          {copied ? 'Copiado' : 'Copiar'}
        </span>
      </button>
      <button
        type="button"
        className={solidClass}
        onClick={() => download(page.markdown, fileName(page.title, page.url))}
      >
        <Download className="size-4" aria-hidden />
        <span className="max-lg:sr-only">Descargar .md</span>
      </button>
    </>
  )
}

function Panel({ title, detail, className = '', children }: PanelProps) {
  return (
    <section aria-label={title} className={`flex min-h-0 min-w-0 flex-1 flex-col ${className}`}>
      <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b px-6">
        <h2 className="text-[15px]">{title}</h2>
        <p className="truncate text-xs text-muted-foreground">{detail}</p>
      </div>
      {children}
    </section>
  )
}
type PanelProps = { title: string; detail: string; className?: string; children: ReactNode }

export function Result({ page, onEdit }: { page: Page; onEdit: (markdown: string) => void }) {
  // typing stays fluid on long pages: the preview follows when it can
  const text = useDeferredValue(page.markdown)
  const html = useMemo(() => ({ __html: toHtml(text) }), [text])
  const words = useMemo(() => countWords(text), [text])
  return (
    <main className="flex min-h-0 flex-1 max-md:flex-col">
      <h1 className="sr-only">{page.title || page.url}</h1>
      <Panel
        title="Markdown"
        detail={`${words.toLocaleString('es')} ${words === 1 ? 'palabra' : 'palabras'}`}
        className="bg-card max-md:border-b md:border-r"
      >
        <textarea
          value={page.markdown}
          onChange={(e) => onEdit(e.target.value)}
          spellCheck={false}
          aria-label="Markdown"
          className="min-h-0 flex-1 resize-none bg-transparent p-6 font-mono text-[13px] leading-[1.7] outline-primary focus-visible:outline-2 focus-visible:-outline-offset-2"
        />
      </Panel>
      <Panel title="Vista previa" detail={new URL(page.url).hostname}>
        {/* focusable so the keyboard can scroll it */}
        <div
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto p-6 outline-primary focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <article key={page.url} className="preview" dangerouslySetInnerHTML={html} />
        </div>
      </Panel>
    </main>
  )
}
