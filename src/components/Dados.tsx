import { useState } from 'react'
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
    <div className={`dados ${aberto ? 'aberto' : ''}`}>
      {aberto && (
        <div className="dados-painel" role="dialog" aria-label="Rolador de dados">
          {ultima ? (
            <div className="dados-ultima" key={ultima.quando}>
              <div className="dados-ultima-titulo">{ultima.titulo}</div>
              <div className="dados-total">{ultima.total.toLocaleString('pt-BR')}</div>
              <div className="dados-partes">{ultima.partes}</div>
            </div>
          ) : (
            <div className="dados-vazio">Role um dado ou clique em 🎲 numa skill.</div>
          )}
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
                limpar histórico
              </button>
            </>
          )}
        </div>
      )}
      <button className="dados-fab" onClick={() => setAberto(!aberto)} aria-label="Dados" title="Rolador de dados">
        {aberto ? '✕' : '🎲'}
      </button>
    </div>
  )
}
