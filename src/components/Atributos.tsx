import { useFicha } from '../ctx'
import { ATRIBUTOS, destrezaFinal, fmtNum } from '../calc'
import { Num } from './Campo'

export function Atributos() {
  const { ficha, update } = useFicha()
  const p = ficha.personagem
  const maior = Math.max(...ATRIBUTOS.map((a) => p.atributos[a.key]), 1)

  return (
    <section className="painel">
      <h2 className="painel-titulo">Atributos</h2>
      <div className="grade-atributos">
        {ATRIBUTOS.map((a) => {
          const v = p.atributos[a.key]
          return (
            <div key={a.key} className="atributo">
              <div className="atributo-topo">
                <span className="atributo-icone">{a.icone}</span>
                <span className="atributo-nome">{a.nome}</span>
              </div>
              <div className="atributo-valor">
                <Num valor={v} onChange={(n) => update((d) => void (d.personagem.atributos[a.key] = n ?? 0))} />
              </div>
              <div className="atributo-barra">
                <div style={{ width: `${Math.min(100, (v / maior) * 100)}%` }} />
              </div>
            </div>
          )
        })}
        <div className="atributo calculado" title={p.notaMultDestreza}>
          <div className="atributo-topo">
            <span className="atributo-icone">🌩️</span>
            <span className="atributo-nome">Destreza final</span>
          </div>
          <div className="atributo-valor">{fmtNum(destrezaFinal(ficha))}</div>
          <div className="atributo-sub">
            Destreza ×{' '}
            <Num
              valor={p.multDestreza}
              passo={0.01}
              largura="4.5rem"
              onChange={(n) => update((d) => void (d.personagem.multDestreza = n ?? 1))}
            />
          </div>
        </div>
      </div>
      <p className="legenda">
        <span className="tag editavel">ciano</span> você edita · <span className="tag calc">amarelo</span> é calculado
        sozinho
      </p>
    </section>
  )
}
