import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getRoast, type Roast } from '../lib/supabase'
import { RoastResult } from '../components/RoastResult'

export default function RoastPage() {
  const { id } = useParams()
  const [r, setR] = useState<Roast | null | undefined>(undefined)
  useEffect(() => {
    if (id) getRoast(id).then(setR)
  }, [id])
  if (r === undefined) return <div className="py-32 text-center text-6xl animate-wobble">🍳</div>
  const ko = navigator.language.startsWith('ko')
  if (!r)
    return (
      <div className="py-24 text-center space-y-4">
        <div className="text-6xl">🫥</div>
        <p className="font-display text-2xl font-bold">{ko ? '이 로스트는 이미 식었어요.' : 'This roast went cold.'}</p>
        <Link to="/" className="btn-chunky inline-block rounded-full bg-ember px-6 py-3 font-display font-extrabold text-char">{ko ? '페이지 털러 가기 🔥' : 'Roast a page 🔥'}</Link>
      </div>
    )
  return <RoastResult r={r} />
}
