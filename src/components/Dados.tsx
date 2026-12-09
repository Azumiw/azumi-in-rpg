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

/** Mostra números aleatórios por um instante antes de cair no resultado. */
function TotalRolando({ total, chave }: { total: number; chave: number }) {
  const [mostrado, setMostrado] = useState(total)
  const [rolando, setRolando] = useState(false)
  const reduzir = useReducedMotion()
  useEffect(() => {
    if (reduzir || Date.now() - chave > 600) {
      setMostrado(total)
      return
    }
    setRolando(true)
    const teto = Math.max(20, Math.abs(total) * 1.3)
    let n = 0
    const id = setInterval(() => {
      n++
      setMostrado(Math.floor(Math.random() * teto))
      if (n > 12) {
        clearInterval(id)
        setMostrado(total)
        setRolando(false)
      }
    }, 45)
    return () => clearInterval(id)
  }, [chave, total, reduzir])
  return (
    <motion.div
      key={chave}
      className={`dados-total ${rolando ? 'rolando' : 'parou'}`}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
    >
      {mostrado.toLocaleString('pt-BR')}
    </motion.div>
  )
}

export function Dados({ historico, onRolar, onLimpar, aberto, setAberto }: Props) {
  const [expr, setExpr] = useState('')
  const [erro, setErro] = useState(false)
  const ultima = historico[0]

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
            className="dados-painel"
            role="dialog"
            aria-label="Rolador de dados"
            initial={{ opacity: 0, y: 20, scale: 0.92, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 16, scale: 0.94, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            style={{ transformOrigin: 'bottom right' }}
          >
            {ultima ? (
              <div className="dados-ultima">
                <div className="dados-ultima-titulo">{ultima.titulo}</div>
                <TotalRolando total={ultima.total} chave={ultima.quando} />
                <div className="dados-partes">{ultima.partes}</div>
              </div>
            ) : (
              <div className="dados-vazio">
                <Dices size={28} />
                <span>Role um dado ou clique no dado de uma skill.</span>
              </div>
            )}
            <div className="dados-rapidos">
              {RAPIDOS.map((d) => (
                <motion.button key={d} whileTap={{ scale: 0.85, rotate: -8 }} className="chip" onClick={() => rolar(d)}>
                  {d}
                </motion.button>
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
                  <AnimatePresence initial={false}>
                    {historico.slice(1, 8).map((h) => (
                      <motion.li
                        key={h.quando}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <span>{h.titulo}</span>
                        <strong>{h.total.toLocaleString('pt-BR')}</strong>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <button className="btn-link" onClick={onLimpar}>
                  <Trash2 size={13} /> limpar histórico
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        className="dados-fab"
        onClick={() => setAberto(!aberto)}
        aria-label="Dados"
        title="Rolador de dados"
        whileHover={{ scale: 1.08, rotate: -8 }}
        whileTap={{ scale: 0.9 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={aberto ? 'x' : 'd'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{ display: 'inline-flex' }}
          >
            {aberto ? <X size={24} strokeWidth={2.5} /> : <Dices size={26} strokeWidth={2} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  )
}
