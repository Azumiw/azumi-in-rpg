import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Dices, Trash2, X } from 'lucide-react'
import type { Rolagem } from '../ctx'
import { rolarExpressao } from '../calc'

interface Props {
  historico: Rolagem[]
  onRolar: (r: Rolagem) => void
  onLimpar: () => void
  aberto: boolean
  setAberto: (v: boolean) => void
}

const RAPIDOS = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100']
const EASE = [0.19, 1, 0.22, 1] as const

/** Embaralha por um instante (~0,3s) antes de cair no resultado. */
function TotalRolando({ total, chave }: { total: number; chave: number }) {
  const [mostrado, setMostrado] = useState(total)
  const reduzir = useReducedMotion()
  useEffect(() => {
    if (reduzir || Date.now() - chave > 600) {
      setMostrado(total)
      return
    }
    const teto = Math.max(20, Math.abs(total) * 1.3)
    let n = 0
    const id = setInterval(() => {
      n++
      setMostrado(Math.floor(Math.random() * teto))
      if (n > 7) {
        clearInterval(id)
        setMostrado(total)
      }
    }, 40)
    return () => clearInterval(id)
  }, [chave, total, reduzir])
  return (
    <output className="dados-total" aria-live="polite">
      {mostrado.toLocaleString('pt-BR')}
    </output>
  )
}

export function Dados({ historico, onRolar, onLimpar, aberto, setAberto }: Props) {
  const [expr, setExpr] = useState('')
  const [erro, setErro] = useState(false)
  const ultima = historico[0]

  useEffect(() => {
    if (!aberto) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false)
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [aberto, setAberto])

  const rolar = (e: string) => {
    const r = rolarExpressao(e)
    if (!r) {
      setErro(true)
      return
    }
    setErro(false)
    onRolar({ ...r, titulo: e, expr: e, quando: Date.now() })
  }

  return (
    <div className="dados">
      <AnimatePresence>
        {aberto && (
          <motion.div
            id="painel-dados"
            className="dados-painel"
            role="dialog"
            aria-label="Rolador de dados"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6, transition: { duration: 0.16 } }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            {ultima ? (
              <div className="dados-ultima" key={ultima.quando}>
                <div className="dados-ultima-titulo">{ultima.titulo}</div>
                <TotalRolando total={ultima.total} chave={ultima.quando} />
                <div className="dados-partes">{ultima.partes}</div>
              </div>
            ) : (
              <div className="dados-vazio">
                <span className="dados-vazio-kanji" aria-hidden>
                  雷
                </span>
                <span>Role um dado aqui ou use o botão Rolar de uma skill.</span>
              </div>
            )}
            <div className="dados-corpo">
              <div className="dados-rapidos">
                {RAPIDOS.map((d) => (
                  <button key={d} className="chip" onClick={() => rolar(d)}>
                    {d}
                  </button>
                ))}
              </div>
              <form
                className="dados-form"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (expr.trim()) rolar(expr)
                }}
              >
                <input
                  className={`campo ${erro ? 'erro' : ''}`}
                  placeholder="ex: 2d20+5"
                  aria-label="Expressão de dados"
                  aria-invalid={erro}
                  value={expr}
                  onChange={(e) => {
                    setExpr(e.target.value)
                    setErro(false)
                  }}
                />
                <button className="btn primario">Rolar</button>
              </form>
              {historico.length > 1 && (
                <>
                  <ul className="dados-historico">
                    {historico.slice(1, 8).map((h) => (
                      <li key={h.quando}>
                        <span>{h.titulo}</span>
                        <strong>{h.total.toLocaleString('pt-BR')}</strong>
                      </li>
                    ))}
                  </ul>
                  <button className="btn-link" onClick={onLimpar}>
                    <Trash2 size={13} /> limpar histórico
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        className={`dados-fab ${aberto ? 'aberto' : ''}`}
        onClick={() => setAberto(!aberto)}
        aria-expanded={aberto}
        aria-controls="painel-dados"
        aria-label={aberto ? 'Fechar dados' : 'Abrir dados'}
        title="Rolador de dados"
      >
        {aberto ? <X size={22} strokeWidth={2.25} /> : <Dices size={24} strokeWidth={2} />}
      </button>
    </div>
  )
}
