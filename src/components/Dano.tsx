import { useFicha } from '../ctx'
import { BASES, fmtNum, nomeBase, rolagemAtaque, rolagemComponente, valorBase, valorComponente } from '../calc'
import type { BaseKey } from '../types'
import { BotaoAdicionar, BotaoRemover, Num, Texto } from './Campo'
import { RollChip } from './RollChip'
import { NumeroAnimado } from './fx/Efeitos'

export function Dano() {
  const { ficha, editando, update } = useFicha()
  const grupos = [...new Set(ficha.componentes.map((c) => c.grupo))]

  return (
    <>
      <section className="bloco" aria-labelledby="t-rolagens">
        <header className="bloco-topo">
          <h2 id="t-rolagens" className="bloco-titulo">
            Dano
          </h2>
          <p className="bloco-nota">Rolagens prontas, montadas a partir dos componentes. Clique no texto pra copiar.</p>
        </header>
        <div className="tabela-wrap">
          <table className="tabela">
            <thead>
              <tr>
                <th>Ataque</th>
                <th>Rolagem</th>
                <th className="dir">Fixo total</th>
                <th>Como é montado</th>
                {editando && <th>Grupos somados</th>}
                {editando && <th />}
              </tr>
            </thead>
            <tbody>
              {ficha.ataques.map((a, i) => (
                <tr key={a.id}>
                  <td className="forte">
                    {editando ? <Texto valor={a.nome} onChange={(v) => update((d) => void (d.ataques[i].nome = v))} /> : a.nome}
                  </td>
                  <td>
                    <RollChip ataque={a} />
                  </td>
                  <td className="dir calc"><NumeroAnimado valor={rolagemAtaque(ficha, a).fixo} /></td>
                  <td className="suave">
                    <Texto valor={a.comoMonta} onChange={(v) => update((d) => void (d.ataques[i].comoMonta = v))} />
                  </td>
                  {editando && (
                    <td>
                      <div className="grupos-check">
                        {grupos.map((g) => (
                          <label key={g} className={a.grupos.includes(g) ? 'on' : ''}>
                            <input
                              type="checkbox"
                              checked={a.grupos.includes(g)}
                              onChange={(e) =>
                                update((d) => {
                                  const at = d.ataques[i]
                                  at.grupos = e.target.checked
                                    ? grupos.filter((x) => x === g || at.grupos.includes(x))
                                    : at.grupos.filter((x) => x !== g)
                                })
                              }
                            />
                            {g}
                          </label>
                        ))}
                      </div>
                    </td>
                  )}
                  {editando && (
                    <td>
                      <BotaoRemover onClick={() => update((d) => void d.ataques.splice(i, 1))} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <BotaoAdicionar
          onClick={() =>
            update((d) => void d.ataques.push({ id: `ataque-${Date.now()}`, nome: 'Novo ataque', grupos: [], comoMonta: '' }))
          }
        >
          ataque
        </BotaoAdicionar>
      </section>

      <div className="duas-colunas larga-estreita">
        <section className="bloco" aria-labelledby="t-componentes">
          <header className="bloco-topo">
            <h2 id="t-componentes" className="bloco-titulo bloco-titulo-menor">
              Componentes
            </h2>
            <p className="bloco-nota">Cada linha é uma parte da rolagem. Valor = base × multiplicador (arredondado).</p>
          </header>
          <div className="tabela-wrap">
            <table className="tabela compacta">
              <thead>
                <tr>
                  <th>Grupo</th>
                  <th>Componente</th>
                  <th>Base</th>
                  <th className="dir">Mult.</th>
                  <th>Tipo</th>
                  <th className="dir">Qtd</th>
                  <th className="dir">Valor</th>
                  <th>Na rolagem</th>
                  {editando && <th />}
                </tr>
              </thead>
              <tbody>
                {ficha.componentes.map((c, i) => {
                  const novoGrupo = i === 0 || ficha.componentes[i - 1].grupo !== c.grupo
                  return (
                    <tr key={i} className={novoGrupo ? 'inicio-grupo' : ''}>
                      <td className="grupo">
                        {editando ? (
                          <Texto valor={c.grupo} onChange={(v) => update((d) => void (d.componentes[i].grupo = v))} />
                        ) : novoGrupo ? (
                          c.grupo
                        ) : (
                          ''
                        )}
                      </td>
                      <td>
                        <Texto valor={c.nome} onChange={(v) => update((d) => void (d.componentes[i].nome = v))} />
                      </td>
                      <td>
                        {editando ? (
                          <select
                            className="campo"
                            value={c.base}
                            onChange={(e) => update((d) => void (d.componentes[i].base = e.target.value as BaseKey))}
                          >
                            {BASES.map((b) => (
                              <option key={b.key} value={b.key}>
                                {b.nome}
                              </option>
                            ))}
                          </select>
                        ) : (
                          nomeBase(c.base)
                        )}
                      </td>
                      <td className="dir">
                        {editando ? (
                          <Num valor={c.mult} passo={0.01} largura="4.5rem" onChange={(v) => update((d) => void (d.componentes[i].mult = v ?? 0))} />
                        ) : c.mult >= 1 && c.base !== 'fixo' ? (
                          `×${fmtNum(c.mult)}`
                        ) : c.base === 'fixo' ? (
                          fmtNum(c.mult)
                        ) : (
                          `${fmtNum(Math.round(c.mult * 100))}%`
                        )}
                      </td>
                      <td>
                        {editando ? (
                          <select
                            className="campo"
                            value={c.tipo}
                            onChange={(e) => update((d) => void (d.componentes[i].tipo = e.target.value as 'fixo' | 'dado'))}
                          >
                            <option value="fixo">Fixo</option>
                            <option value="dado">Dado</option>
                          </select>
                        ) : (
                          <span className={`pill ${c.tipo}`}>{c.tipo === 'dado' ? 'Dado' : 'Fixo'}</span>
                        )}
                      </td>
                      <td className="dir">
                        {c.tipo === 'dado' ? (
                          <Num valor={c.qtd} largura="3.5rem" onChange={(v) => update((d) => void (d.componentes[i].qtd = v ?? 1))} />
                        ) : (
                          ''
                        )}
                      </td>
                      <td className="dir calc">{fmtNum(valorComponente(ficha, c))}</td>
                      <td>
                        <code className="mini-code">{rolagemComponente(ficha, c)}</code>
                      </td>
                      {editando && (
                        <td>
                          <BotaoRemover onClick={() => update((d) => void d.componentes.splice(i, 1))} />
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <BotaoAdicionar
            onClick={() =>
              update((d) =>
                void d.componentes.push({
                  grupo: d.componentes.at(-1)?.grupo ?? 'Novo grupo',
                  nome: '',
                  base: 'poder',
                  mult: 1,
                  tipo: 'fixo',
                  qtd: 1,
                }),
              )
            }
          >
            componente
          </BotaoAdicionar>
          {ficha.notaDano && <p className="legenda nota-rodape">{ficha.notaDano}</p>}
        </section>

        <section className="bloco" aria-labelledby="t-ref">
          <header className="bloco-topo">
            <h2 id="t-ref" className="bloco-titulo bloco-titulo-menor">
              Referência
            </h2>
          </header>
          <ul className="ref-lista">
            {BASES.map((b) => (
              <li key={b.key}>
                <span>{b.nome}</span>
                <span className="calc">{fmtNum(valorBase(ficha, b.key))}</span>
              </li>
            ))}
          </ul>
          <p className="legenda">Os valores vêm da ficha. "Valor fixo" vale 1: use com um multiplicador pra números soltos.</p>
        </section>
      </div>
    </>
  )
}
