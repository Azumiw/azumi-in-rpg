import { useFicha } from '../ctx'
import { ATRIBUTOS, destrezaFinal } from '../calc'
import { Num } from './Campo'
import { NumeroAnimado, Radar } from './fx/Efeitos'

export function Atributos() {
  const { ficha, update } = useFicha()
  const p = ficha.personagem
  const df = destrezaFinal(ficha)
  const maior = Math.max(...ATRIBUTOS.map((a) => p.atributos[a.key]), 1)

  return (
    <section className="bloco atributos" aria-labelledby="t-atributos">
      <header className="bloco-topo">
        <h2 id="t-atributos" className="bloco-titulo">
          Atributos
        </h2>
        <p className="bloco-nota">
          Números em <span className="tag-calc">ouro</span> são calculados sozinhos.
        </p>
      </header>

      <div className="atributos-corpo">
        <ol className="lista-atributos">
          {ATRIBUTOS.map((a, i) => {
            const v = p.atributos[a.key]
            return (
              <li key={a.key} className="atributo">
                <span className="atributo-idx">{String(i + 1).padStart(2, '0')}</span>
                <span className="atributo-nome">{a.nome}</span>
                <span className="atributo-barra" aria-hidden>
                  <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, v / maior))})` }} />
                </span>
                <span className="atributo-valor">
                  <Num valor={v} onChange={(n) => update((d) => void (d.personagem.atributos[a.key] = n ?? 0))} />
                </span>
              </li>
            )
          })}
        </ol>

        <div className="atributos-lado">
          <Radar itens={ATRIBUTOS.map((a) => ({ nome: a.nome, valor: p.atributos[a.key] }))} max={maior} />
          <div className="destreza-final" title={p.notaMultDestreza}>
            <span className="rotulo">Destreza final</span>
            <span className="destreza-final-valor calc">
              <NumeroAnimado valor={df} />
            </span>
            <span className="destreza-final-conta">
              Destreza {p.atributos.destreza} ×{' '}
              <Num
                valor={p.multDestreza}
                passo={0.01}
                largura="4.5rem"
                onChange={(n) => update((d) => void (d.personagem.multDestreza = n ?? 1))}
              />
            </span>
            <p className="destreza-final-nota">É essa Destreza que as contas de dano usam.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
