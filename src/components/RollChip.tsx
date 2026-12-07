import { useFicha } from '../ctx'
import { rolagemAtaque, rolar } from '../calc'
import type { Ataque } from '../types'

export function RollChip({ ataque, titulo }: { ataque: Ataque; titulo?: string }) {
  const { ficha, registrarRolagem } = useFicha()
  const r = rolagemAtaque(ficha, ataque)
  const copiar = () => navigator.clipboard?.writeText(r.texto)
  return (
    <div className="roll-chip">
      <code className="roll-texto" title="Clique pra copiar" onClick={copiar}>
        {r.texto || '—'}
      </code>
      <button
        className="btn-rolar"
        title="Rolar"
        onClick={() => registrarRolagem({ ...rolar(r), titulo: titulo ?? ataque.nome, expr: r.texto, quando: Date.now() })}
      >
        🎲
      </button>
    </div>
  )
}
