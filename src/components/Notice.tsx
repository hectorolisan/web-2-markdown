import { LoaderCircle, Lock, Puzzle } from 'lucide-react'
import type { ReactNode } from 'react'
import { INSTALL_URL } from '../lib/extension'
import { buttonClass, solidClass } from './ui'

function Card({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl">{title}</h1>
      <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
      {children}
    </div>
  )
}

const cardClass = 'flex w-full max-w-120 flex-col gap-5 rounded-[14px] border bg-card p-7'

export function Loading({ host, onCancel }: { host: string; onCancel: () => void }) {
  return (
    <section className={cardClass} role="status">
      <div className="flex h-13 items-center gap-2.5 rounded-[10px] bg-muted px-3">
        <p className="flex h-7.5 min-w-0 flex-1 items-center gap-2 rounded-full bg-card px-3 text-xs text-muted-foreground">
          <Lock className="size-3 shrink-0" aria-hidden />
          <span className="truncate">{host}</span>
        </p>
        <LoaderCircle className="size-4.5 animate-spin text-primary" aria-hidden />
      </div>
      <Card
        title="Leyendo la página…"
        text="La extensión la abre en segundo plano, extrae el contenido y cierra la pestaña. Suele tardar unos segundos."
      >
        <button type="button" onClick={onCancel} className={`${buttonClass} mt-3 self-start`}>
          Cancelar
        </button>
      </Card>
    </section>
  )
}

const STEPS = [
  'Descarga la extensión desde GitHub y descomprímela',
  'Abre chrome://extensions y activa Developer mode',
  'Pulsa Load unpacked y elige la carpeta descomprimida',
  'Recarga esta página',
]

export function Install({ onCancel }: { onCancel: () => void }) {
  return (
    <section className={cardClass}>
      <Card
        title="Instala la extensión para continuar"
        text="El navegador no deja que una web lea otra. La extensión lee solo las páginas que tú conviertes, y su contenido no sale de tu equipo."
      >
        <ol className="my-3 flex flex-col gap-2.5 text-[13px]">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
              >
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <div className="flex gap-2">
          <a href={INSTALL_URL} target="_blank" rel="noopener noreferrer" className={solidClass}>
            <Puzzle className="size-4" aria-hidden />
            Ver instrucciones
          </a>
          <button type="button" onClick={onCancel} className={buttonClass}>
            Cancelar
          </button>
        </div>
      </Card>
    </section>
  )
}
