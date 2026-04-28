import React, { useState } from 'react'

type DiagnosticoResponse = { diagnostico: string }

type ParsedDiagnostico = {
  causas: string[]
  pruebas: string[]
  conclusion: string
}

const parseDiagnostico = (text: string): ParsedDiagnostico => {
  const lines = text.split(/\r?\n/)
  let current: 'causas' | 'pruebas' | 'conclusion' | null = null
  const cause: string[] = []
  const pruebas: string[] = []
  const conclusion: string[] = []

  for (const raw of lines) {
    const line = raw.trim()
    if (/^1\)\s*Posibles causas/.test(line)) {
      current = 'causas'
      continue
    }
    if (/^2\)\s*Qué pruebas realizar/.test(line)) {
      current = 'pruebas'
      continue
    }
    if (/^5\)\s*Conclusión clara/.test(line) || /^Conclusión clara/.test(line) {
      current = 'conclusion'
      continue
    }
    if (!line) continue
    if (current === 'causas') cause.push(line.replace(/^\d+\)\s*/, ''))
    else if (current === 'pruebas') pruebas.push(line.replace(/^\d+\)\s*/, ''))
    else if (current === 'conclusion') conclusion.push(line.replace(/^\d+\)\s*/, ''))
  }

  return {
    causas: cause.length ? cause : [text.includes('Posibles') ? 'Posibles causas no parseadas' : 'No se detectaron causas'],
    pruebas: pruebas.length ? pruebas : [text.includes('Qué pruebas') ? 'Qué pruebas' : 'No se detectaron pruebas'],
    conclusion: conclusion.length ? conclusion.join(' ') : 'No se obtuvo conclusión clara en el diagnóstico',
  }
}

const App: React.FC = () => {
  const [problema, setProblema] = useState<string>('')
  const [diagnosticoNombre, setDiagnosticoNombre] = useState<string>('')
  const [diagnostico, setDiagnostico] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [isDark, setIsDark] = useState<boolean>(false)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false)
  const [loginUser, setLoginUser] = useState<string>('')
  const [loginPass, setLoginPass] = useState<string>('')
  const [causas, setCausas] = useState<string[]>([])
  const [pruebas, setPruebas] = useState<string[]>([])
  const [conclusion, setConclusion] = useState<string>('')

  // Initialize theme from localStorage or system preference
  React.useEffect(() => {
    const stored = localStorage.getItem('theme')
    const prefersDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    if (stored === 'dark' || (stored === null && prefersDark)) {
      document.documentElement.classList.add('dark')
      setIsDark(true)
    } else {
      document.documentElement.classList.remove('dark')
      setIsDark(false)
    }
  }, [])

  function toggleTheme() {
    const currentlyDark = document.documentElement.classList.contains('dark')
    if (currentlyDark) {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
      setIsDark(false)
    } else {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
      setIsDark(true)
    }
  }

  async function handleDiagnosticar() {
    if (!problema.trim()) return
    setLoading(true)
    setDiagnostico('')
    setDiagnosticoNombre('Diagnóstico IA')
    setCausas([])
    setPruebas([])
    setConclusion('')
    try {
      const res = await fetch('/diagnostico', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problema }),
        credentials: 'include',
      })
      if (!res.ok) {
        throw new Error(`Error: ${res.status}`)
      }
      const data: DiagnosticoResponse = await res.json()
      setDiagnostico(data.diagnostico)
      const parsed = parseDiagnostico(data.diagnostico)
      setCausas(parsed.causas)
      setPruebas(parsed.pruebas)
      setConclusion(parsed.conclusion)
    } catch (e) {
      // Generic error handling; no access to response here
      setDiagnostico('Error al obtener diagnóstico. Asegúrate de que el backend esté corriendo en http://localhost:5000.')
      setCausas([])
      setPruebas([])
      setConclusion('')
    } finally {
      setLoading(false)
    }
  }

  async function login() {
    if (!loginUser || !loginPass) return
    try {
      const res = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUser, password: loginPass }),
      })
      if (!res.ok) throw new Error('Login failed')
      // Cookie-based auth; set UI authenticated flag
      setIsAuthenticated(true)
      setLoginUser('')
      setLoginPass('')
    } catch {
      alert('Login failed. Verifica credenciales o bootstrap admin.')
    }
  }

  function logout() {
    // Clear client-side auth flag; actual token is stored in cookie
    setIsAuthenticated(false)
  }

  // Guard: if token is present, ensure it is attached to fetch() calls
  // We re-use the auth header where we manually attach it in handleDiagnosticar

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <header className="bg-gradient-to-r from-sky-700 to-sky-900 shadow-md flex items-center justify-between px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-white/30" aria-label="logo" />
            <h1 className="text-xl md:text-2xl font-semibold">Asistente de Diagnóstico Automotriz</h1>
          </div>
            <div className="flex items-center gap-2">
              <button aria-label="Modo oscuro" onClick={toggleTheme} className="bg-white/20 border border-white/50 rounded-md p-2 text-sm hover:bg-white/30 dark:bg-slate-800/40 dark:border-slate-600">
                {isDark ? '🌙' : '☀️'}
              </button>
            <div className="flex items-center space-x-2 ml-2">
              {isAuthenticated ? (
                <span className="text-sm">Usuario autenticado</span>
              ) : (
                <div className="flex items-center gap-1">
                  <input placeholder="usuario" className="border rounded px-2 py-1 text-sm" value={loginUser} onChange={e=>setLoginUser(e.target.value)} />
                  <input placeholder="contraseña" type="password" className="border rounded px-2 py-1 text-sm" value={loginPass} onChange={e=>setLoginPass(e.target.value)} />
                  <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={login}>Login</button>
                </div>
              )}
              {isAuthenticated && (
                <button className="bg-red-500 text-white px-2 py-1 rounded" onClick={logout}>Logout</button>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-6 py-8">
        <section className="bg-white text-slate-900 dark:bg-slate-800/60 dark:text-slate-100 rounded-2xl shadow-xl p-6 md:p-8 mb-8 flex-1">
          <div className="grid md:grid-cols-2 gap-6 items-start">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Describe un problema del auto</label>
              <textarea
                className="w-full h-64 md:h-72 resize-y border border-slate-300 rounded-lg p-4 text-slate-800 dark:bg-slate-700 dark:text-slate-100 dark:border-slate-500"
                placeholder="Ej: El coche no enciende y hay olor a quemado..."
                value={problema}
                onChange={(e) => setProblema(e.target.value)}
              />
            </div>
            <div className="flex flex-col justify-between">
              <div className="h-full flex items-end">
                <button
                  onClick={handleDiagnosticar}
                  className={"w-full bg-gradient-to-r from-rose-500 via-rose-600 to-rose-700 text-white font-semibold py-4 px-6 rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"}
                  disabled={loading}
                >
                  {loading ? 'Diagnosticando…' : 'Diagnosticar'}
                </button>
              </div>
              <div className="mt-4 text-sm text-slate-500">Utiliza la IA para obtener un diagnóstico técnico, con enfoque en CKP/CMP y OSC</div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Posibles causas" content={causas} emptyLabel={diagnostico ? 'Sin causas detectadas' : 'Sin datos'} />
          <Card title="Pruebas a realizar" content={pruebas} emptyLabel={diagnostico ? 'Sin pruebas detectadas' : 'Sin datos'} />
          <Card title="Conclusión" content={[conclusion]} emptyLabel={diagnostico ? 'Sin conclusión' : 'Sin datos'} />
        </section>
      </main>
    </div>
  )
}

type CardProps = {
  title: string
  content: string[]
  emptyLabel?: string
}

const Card: React.FC<CardProps> = ({ title, content, emptyLabel }) => {
  const items = content.filter((c) => c && c.trim())
  return (
    <div className="bg-white/60 dark:bg-slate-800/60 border border-slate-700/50 dark:border-slate-600/50 rounded-xl p-4 md:p-5 shadow-sm">
      <h3 className="text-lg font-semibold mb-3">{title}</h3>
      {items.length > 0 ? (
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-900 dark:text-slate-100">
          {items.map((it, idx) => (
            <li key={idx} className="text-slate-900 dark:text-slate-100">{it}</li>
          ))}
        </ul>
      ) : (
        <div className="text-sm text-slate-400 dark:text-slate-300">{emptyLabel ?? 'Sin datos'}</div>
      )}
    </div>
  )
}

export default App
