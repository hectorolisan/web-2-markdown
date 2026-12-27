import { Credit } from './components/Credit'
import { Header } from './components/Header'

export default function App() {
  return (
    <div className="flex h-dvh flex-col">
      <Header />
      <main className="flex min-h-0 flex-1 flex-col items-center justify-center p-5">
        <h1 className="text-center text-[44px] max-md:text-[34px]">Convierte una web en Markdown</h1>
      </main>
      <footer className="flex h-12 shrink-0 items-center justify-center px-4">
        <Credit />
      </footer>
    </div>
  )
}
