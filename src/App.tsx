import { Link, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import RoastPage from './pages/RoastPage'

export default function App() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20">
      <header className="flex items-center justify-between py-5">
        <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">
          roast<span className="text-ember">base</span> 🔥
        </Link>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/r/:id" element={<RoastPage />} />
      </Routes>
      <footer className="mt-16 text-center text-xs text-cream/40">Built with Supabase 💚 · roasts are AI opinions, served hot</footer>
    </div>
  )
}
