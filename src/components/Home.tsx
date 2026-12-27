import { ArrowRight, Globe, Monitor, Puzzle } from 'lucide-react'
import { INSTALL_URL } from '../lib/extension'
import { linkClass, solidClass } from './ui'

type HomeProps = { url: string; error: string; onUrl: (url: string) => void; onSubmit: () => void }

export function Home({ url, error, onUrl, onSubmit }: HomeProps) {
  return (
    <div className="flex w-full max-w-[680px] flex-col items-center gap-8 max-md:gap-6">
      <div className="flex flex-col gap-3 text-center">
        <h1 className="text-[44px] max-md:text-[34px]">Convierte una web en Markdown</h1>
        <p className="text-muted-foreground max-md:text-[15px]">
          Sin menús ni anuncios: solo el contenido, listo para editar y descargar.
        </p>
      </div>
      <form
        noValidate
        className="w-full phone:hidden"
        onSubmit={(e) => {
          e.preventDefault()
          onSubmit()
        }}
      >
        <div className="flex h-15 items-center gap-2 rounded-[14px] border bg-card p-2 outline-primary focus-within:outline-2">
          <Globe className="ml-2.5 size-4.5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="url"
            value={url}
            maxLength={2048}
            autoFocus
            onChange={(e) => onUrl(e.target.value)}
            placeholder="https://tu-web.com"
            aria-label="Dirección de la web que quieres convertir"
            aria-describedby="url-error"
            aria-invalid={error !== ''}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" className={`${solidClass} h-full px-4.5`}>
            Convertir
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
        <p id="url-error" role="alert" className="mt-3 text-center text-[13px] text-bad empty:hidden">
          {error}
        </p>
      </form>
      <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground phone:hidden">
        <Puzzle className="size-4 shrink-0" aria-hidden />
        <span>
          ¿Ya estás en la página? Conviértela con un clic desde la{' '}
          <a
            href={INSTALL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} font-medium text-foreground`}
          >
            extensión de Chrome
          </a>
        </span>
      </p>
      <p className="hidden items-center gap-3 rounded-xl border bg-card p-4 text-[13px] text-muted-foreground phone:flex">
        <Monitor className="size-5 shrink-0" aria-hidden />
        Ábrela en un ordenador: necesita la extensión de Chrome, que no existe para móvil.
      </p>
    </div>
  )
}
