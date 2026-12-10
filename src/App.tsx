import { Link, NavLink, Route, Routes } from 'react-router-dom'
import Wall from './pages/Wall'
import { LangToggle } from './components/LangToggle'
import { useLang } from './lib/lang'
import Home from './pages/Home'
import RoastPage from './pages/RoastPage'

export default function App() {
  const [lang] = useLang()
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20">
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">
          roast<span className="text-ember">base</span> 🔥
        </Link>
        <nav className="flex items-center gap-3">
          <NavLink
            to="/wall"
            className={({ isActive }) =>
              `rounded-full px-3 py-1 font-display font-bold text-sm transition ${isActive ? 'bg-meat text-char' : 'text-cream/80 hover:text-cream'}`
            }
          >
            🪦 {lang === 'ko' ? '불명예의 전당' : 'Wall of Shame'}
          </NavLink>
          <LangToggle />
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/r/:id" element={<RoastPage />} />
        <Route path="/wall" element={<Wall />} />
      </Routes>
      <footer className="mt-16 text-center text-xs text-cream/40">{lang === 'ko' ? 'Supabase로 만듦 💚 · 로스트는 AI의 의견일 뿐, 뜨겁게 서빙됩니다' : 'Built with Supabase 💚 · roasts are AI opinions, served hot'}</footer>
    </div>
  )
}
