import { useState } from 'react'
import { motion, useAnimationControls } from 'motion/react'
import { Check, Dices } from 'lucide-react'
import { useFicha } from '../ctx'
import { rolagemAtaque, rolar } from '../calc'
import type { Ataque } from '../types'

export function RollChip({ ataque, titulo }: { ataque: Ataque; titulo?: string }) {
  const { ficha, registrarRolagem } = useFicha()
  const r = rolagemAtaque(ficha, ataque)
  const [copiado, setCopiado] = useState(false)
  const dado = useAnimationControls()

  const copiar = () => {
    navigator.clipboard?.writeText(r.texto)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 1200)
  }

  return (
    <div className="roll-chip">
      <button type="button" className="roll-texto" title="Copiar a rolagem" onClick={copiar}>
        {copiado ? (
          <span className="copiado">
            <Check size={14} /> copiado
          </span>
        ) : (
          r.texto || '—'
        )}
      </button>
      <button
        type="button"
        className="btn-rolar"
        title="Rolar"
        aria-label={`Rolar ${titulo ?? ataque.nome}`}
        onClick={() => {
          dado.start({ rotate: [0, -30, 200, 180], transition: { duration: 0.45, ease: [0.19, 1, 0.22, 1] } })
          registrarRolagem({ ...rolar(r), titulo: titulo ?? ataque.nome, expr: r.texto, quando: Date.now() })
        }}
      >
        <motion.span animate={dado} style={{ display: 'inline-flex' }}>
          <Dices size={18} />
        </motion.span>
        <span className="btn-rolar-txt">Rolar</span>
      </button>
    </div>
  )
}
