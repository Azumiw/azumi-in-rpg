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
      <code className="roll-texto" title="Clique pra copiar" onClick={copiar}>
        {copiado ? (
          <span className="copiado">
            <Check size={14} /> copiado
          </span>
        ) : (
          r.texto || '—'
        )}
      </code>
      <motion.button
        className="btn-rolar"
        title="Rolar"
        aria-label={`Rolar ${titulo ?? ataque.nome}`}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          dado.start({ rotate: [0, -25, 380, 360], transition: { duration: 0.6, ease: 'easeOut' } })
          registrarRolagem({ ...rolar(r), titulo: titulo ?? ataque.nome, expr: r.texto, quando: Date.now() })
        }}
      >
        <motion.span animate={dado} style={{ display: 'inline-flex' }}>
          <Dices size={17} />
        </motion.span>
      </motion.button>
    </div>
  )
}
