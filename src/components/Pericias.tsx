import { useFicha } from '../ctx'
import { ATRIBUTOS, fmtNum, statusDistribuicao } from '../calc'
import { BotaoAdicionar, BotaoRemover, Num, Texto } from './Campo'
import { NumeroAnimado } from './fx/Efeitos'

export function Pericias() {
  const { ficha, editando, update } = useFicha()

  return (
    <section className="bloco" aria-labelledby="t-pericias">
      <header className="bloco-topo">
        <h2 id="t-pericias" className="bloco-titulo">
          Perícias
        </h2>
        <p className="bloco-nota">
          O total de cada grupo vem do atributo. Passe o mouse (ou toque) no <span className="dica-icone">?</span> pra
          ver o que cada perícia significa.
        </p>
      </header>
      <div className="grade-pericias">
        {ficha.pericias.map((g, gi) => {
          const total = ficha.personagem.atributos[g.atributo]
          const dist = g.itens.reduce((s, p) => s + (p.pontos || 0), 0)
          const st = statusDistribuicao(total, dist)
          const meta = ATRIBUTOS.find((a) => a.key === g.atributo)
          return (
            <section key={g.atributo} className={`pericia-grupo ${st.tipo}`} aria-label={meta?.nome}>
              <header className="pericia-topo">
                <h3 className="pericia-titulo">{meta?.nome}</h3>
                <span className="pericia-total calc"><NumeroAnimado valor={total} /></span>
              </header>
              <div className={`status ${st.tipo}`}>
                <span>
                  Distribuído <strong>{fmtNum(dist)}</strong>
                </span>
                <span>{st.texto}</span>
              </div>
              <div className="progresso" aria-hidden>
                <div style={{ transform: `scaleX(${total > 0 ? Math.min(1, dist / total) : 0})` }} />
              </div>
              <ul className="pericia-lista">
                {g.itens.map((p, i) => (
                  <li key={i}>
                    <span className="pericia-nome">
                      {editando ? (
                        <Texto valor={p.nome} onChange={(v) => update((d) => void (d.pericias[gi].itens[i].nome = v))} />
                      ) : (
                        p.nome
                      )}
                      {p.dica && !editando && (
                        <span className="dica" tabIndex={0}>
                          <span className="dica-icone">?</span>
                          <span className="dica-balao">{p.dica}</span>
                        </span>
                      )}
                    </span>
                    <span className="pericia-pontos">
                      <Num
                        valor={p.pontos}
                        largura="4.5rem"
                        onChange={(v) => update((d) => void (d.pericias[gi].itens[i].pontos = v ?? 0))}
                      />
                    </span>
                    {editando && (
                      <>
                        <Texto
                          valor={p.dica}
                          placeholder="Dica (o que significa)"
                          className="pericia-dica-edit"
                          onChange={(v) => update((d) => void (d.pericias[gi].itens[i].dica = v))}
                        />
                        <BotaoRemover onClick={() => update((d) => void d.pericias[gi].itens.splice(i, 1))} />
                      </>
                    )}
                  </li>
                ))}
              </ul>
              <BotaoAdicionar
                onClick={() => update((d) => void d.pericias[gi].itens.push({ nome: '', pontos: 0, dica: '' }))}
              >
                perícia
              </BotaoAdicionar>
            </section>
          )
        })}
      </div>
    </section>
  )
}
