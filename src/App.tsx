import { Timer } from "./components/Timer"
import { AmbiencePlayer } from "./components/AmbiencePlayer"

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-semibold tracking-tight">FocusFlow</h1>
          <span className="text-xs text-muted-foreground">Pomodoro & Ambience</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row items-start justify-center gap-8 p-4 sm:p-8 max-w-4xl mx-auto w-full">
        <div className="w-full lg:w-auto flex-shrink-0">
          <Timer />
        </div>
        <div className="w-full lg:w-64 flex-shrink-0">
          <AmbiencePlayer />
        </div>
      </main>

      <footer className="border-t py-3">
        <p className="text-xs text-muted-foreground text-center">
          FocusFlow — stay in the flow
        </p>
      </footer>
    </div>
  )
}

export default App
