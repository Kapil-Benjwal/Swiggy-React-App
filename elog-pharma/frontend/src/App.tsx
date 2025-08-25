import { useAppDispatch, useAppSelector } from './hooks'
import { login, logout } from './features/authSlice'
import { fetchMachines } from './features/machinesSlice'
import { fetchCleanings } from './features/cleaningsSlice'

function App() {
  const dispatch = useAppDispatch();
  const { user, loading, error } = useAppSelector(s => s.auth);
  const machines = useAppSelector(s => s.machines.items);
  const cleanings = useAppSelector(s => s.cleanings.items);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-semibold mb-4">E-Log Pharma - Machine Cleaning</h1>
        {!user ? (
          <div className="grid gap-2 max-w-sm">
            <input id="email" placeholder="email" className="border rounded p-2" defaultValue="admin@example.com" />
            <input id="password" placeholder="password" type="password" className="border rounded p-2" defaultValue="admin123" />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded"
              onClick={() => {
                const email = (document.getElementById('email') as HTMLInputElement).value
                const password = (document.getElementById('password') as HTMLInputElement).value
                dispatch(login({ email, password }))
              }}
            >Login</button>
            {loading && <div>Signing in...</div>}
            {error && <div className="text-red-600">{error}</div>}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{user.fullName}</div>
                <div className="text-sm text-gray-600">{user.email} • {user.role}</div>
              </div>
              <button className="text-sm text-red-600" onClick={() => dispatch(logout())}>Logout</button>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-2 rounded bg-gray-800 text-white" onClick={() => dispatch(fetchMachines())}>Load Machines</button>
              <button className="px-3 py-2 rounded bg-gray-800 text-white" onClick={() => dispatch(fetchCleanings())}>Load Cleanings</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="font-semibold mb-2">Machines</h2>
                <ul className="space-y-1">
                  {machines.map(m => (
                    <li key={m.id} className="border rounded p-2">
                      <div className="font-medium">{m.code} • {m.name}</div>
                      <div className="text-sm text-gray-600">{m.location}</div>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="font-semibold mb-2">Cleanings</h2>
                <ul className="space-y-1">
                  {cleanings.map(c => (
                    <li key={c.id} className="border rounded p-2">
                      <div className="font-medium">{c.status} • {new Date(c.startedAt).toLocaleString()} - {new Date(c.completedAt).toLocaleString()}</div>
                      <div className="text-sm text-gray-600">Method: {c.cleaningMethod}</div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
