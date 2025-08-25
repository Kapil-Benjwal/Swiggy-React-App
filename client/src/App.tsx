import { useSelector, useDispatch } from 'react-redux'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import { login, logout } from './features/auth/authSlice'
import { fetchMachines, createMachine } from './features/machines/machinesSlice'
import { fetchLogs, createLog } from './features/logs/logsSlice'
import type { RootState } from './store'

function App() {
  const dispatch = useDispatch()
  const auth = useSelector((s: RootState) => s.auth)

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-semibold">eLog Pharma</Link>
          <nav className="flex gap-4">
            <Link to="/machines" className="hover:underline">Machines</Link>
            <Link to="/logs" className="hover:underline">Cleaning Logs</Link>
          </nav>
          <div className="flex items-center gap-3">
            {auth.user ? (
              <>
                <span className="text-sm">{auth.user.fullName} ({auth.user.role})</span>
                <button className="px-3 py-1 rounded bg-gray-100" onClick={() => dispatch(logout())}>Logout</button>
              </>
            ) : (
              <button
                className="px-3 py-1 rounded bg-blue-600 text-white"
                onClick={() => dispatch(login({ email: 'admin@example.com', password: 'admin123' }) as any)}
              >Login</button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/machines" element={<RequireAuth><Machines /></RequireAuth>} />
          <Route path="/logs" element={<RequireAuth><Logs /></RequireAuth>} />
        </Routes>
      </main>
    </div>
  )
}

function Home() {
  return <div className="p-6 rounded bg-white shadow">Welcome to eLog Pharma</div>
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = useSelector((s: RootState) => s.auth.token)
  if (!token) return <Navigate to="/" replace />
  return <>{children}</>
}

function Machines() {
  const dispatch = useDispatch()
  const machines = useSelector((s: RootState) => s.machines)
  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h2 className="text-xl font-semibold">Machines</h2>
        <div className="flex gap-2">
          <button className="px-3 py-1 rounded bg-gray-200" onClick={() => dispatch(fetchMachines() as any)}>Refresh</button>
          <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={() => dispatch(createMachine({ name: 'Mixer X', code: 'M-'+Math.floor(Math.random()*1000), location: 'Room Z' }) as any)}>Quick Add</button>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {machines.items.map((m) => (
          <div key={m.id} className="p-4 bg-white rounded shadow">
            <div className="font-medium">{m.name}</div>
            <div className="text-sm text-gray-600">{m.code} · {m.location}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Logs() {
  const dispatch = useDispatch()
  const logs = useSelector((s: RootState) => s.logs)
  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h2 className="text-xl font-semibold">Cleaning Logs</h2>
        <div className="flex gap-2">
          <button className="px-3 py-1 rounded bg-gray-200" onClick={() => dispatch(fetchLogs() as any)}>Refresh</button>
          <button className="px-3 py-1 rounded bg-blue-600 text-white" onClick={() => dispatch(createLog({ machineId: (logs.items[0]?.machineId)||'00000000-0000-0000-0000-000000000000', startedAt: new Date().toISOString() }) as any)}>Quick Log</button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {logs.items.map((l) => (
          <div key={l.id} className="p-4 bg-white rounded shadow">
            <div className="font-medium">Status: {l.status}</div>
            <div className="text-sm text-gray-600">Started: {new Date(l.startedAt).toLocaleString()}</div>
            {l.finishedAt && <div className="text-sm text-gray-600">Finished: {new Date(l.finishedAt).toLocaleString()}</div>}
            {l.notes && <div className="text-sm">Notes: {l.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
