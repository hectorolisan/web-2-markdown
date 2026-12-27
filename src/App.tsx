import { useCallback, useEffect, useRef, useState } from 'react'
import { Credit } from './components/Credit'
import { Header } from './components/Header'
import { Home } from './components/Home'
import { Install, Loading } from './components/Notice'
import { Actions, Result, UrlBar } from './components/Result'
import { convert, type Page } from './lib/convert'
import { ask, installed, parseUrl, type Source } from './lib/extension'

type Step = { name: 'idle' | 'install' } | { name: 'loading'; host: string }

const IDLE: Step = { name: 'idle' }

export default function App() {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [step, setStep] = useState<Step>(IDLE)
  const [page, setPage] = useState<Page | null>(null)
  // a cancelled request can still answer: only the last one counts
  const job = useRef(0)

  const open = useCallback(async (source: Source | Promise<Source>) => {
    const id = ++job.current
    try {
      const result = await convert(await source)
      if (id !== job.current) return
      setPage(result)
      setUrl(result.url)
      setError('')
      setStep(IDLE)
    } catch {
      if (id !== job.current) return
      setError('No se ha podido leer la página. Ábrela y pulsa el icono de la extensión.')
      setStep(IDLE)
    }
  }, [])

  useEffect(() => void ask('ready').then(open), [open])

  const submit = () => {
    const address = parseUrl(url)
    if (!address) return setError('Escribe una dirección web válida, como https://tu-web.com')
    setError('')
    if (!installed()) return setStep({ name: 'install' })
    setStep({ name: 'loading', host: address.hostname })
    void open(ask('convert', address.href))
  }
  const cancel = () => {
    job.current++
    setStep(IDLE)
  }

  const form = { url, error, onUrl: setUrl, onSubmit: submit }
  const result = step.name === 'idle' && page
  return (
    <div className="flex h-dvh flex-col">
      <Header actions={result && <Actions page={result} />}>{result && <UrlBar {...form} />}</Header>
      {result ? (
        <Result page={result} onEdit={(markdown) => setPage({ ...result, markdown })} />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto p-5">
          <div className="my-auto flex w-full justify-center">
            {step.name === 'loading' && <Loading host={step.host} onCancel={cancel} />}
            {step.name === 'install' && <Install onCancel={cancel} />}
            {step.name === 'idle' && <Home {...form} />}
          </div>
        </main>
      )}
      <footer className={`flex shrink-0 items-center justify-center px-4 ${result ? 'h-10 border-t' : 'h-12'}`}>
        <Credit />
      </footer>
    </div>
  )
}
