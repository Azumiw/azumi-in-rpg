import { useFicha } from '../ctx'
import type { Skill } from '../types'
import { TriangleAlert } from 'lucide-react'
import { BotaoAdicionar, BotaoRemover, Texto } from './Campo'
import { RollChip } from './RollChip'

const novaSkill = (): Skill => ({
  id: `skill-${Date.now()}`,
  nome: 'Nova skill',
  grau: '',
  resumoCusto: '',
  resumoEfeito: '',
  ataque: '',
  descricao: '',
  efeito: '',
  custo: '',
  limite: '',
  notas: [],
})

export function Skills() {
  const { ficha, update, editando } = useFicha()

  return (
    <>
      <section className="bloco" aria-labelledby="t-skills">
      <header className="bloco-topo">
        <h2 id="t-skills" className="bloco-titulo">
          Skills
        </h2>
        <p className="bloco-nota">
          {ficha.skills.length} técnicas · o número grande é o tier · toque no dado pra rolar o dano
        </p>
      </header>
      <div className="grade-skills">
        {ficha.skills.map((s, i) => {
          const at = ficha.ataques.find((a) => a.id === s.ataque)
          const set = (mut: (sk: Skill) => void) => update((d) => mut(d.skills[i]))
          return (
            <article key={s.id} className="skill">
              <div className="skill-lado" aria-hidden={!editando}>
                <span className="skill-idx">Nº {String(i + 1).padStart(2, '0')}</span>
                {(s.grau || editando) && (
                  <span className="skill-tier">
                    <span className="skill-tier-t">T</span>
                    {editando ? <Texto valor={s.grau} placeholder="—" onChange={(v) => set((k) => void (k.grau = v))} /> : s.grau}
                  </span>
                )}
              </div>
              <div className="skill-corpo">
              <header className="skill-topo">
                <h3 className="skill-nome">
                  {editando ? <Texto valor={s.nome} onChange={(v) => set((k) => void (k.nome = v))} /> : s.nome}
                  {!editando && s.grau && <span className="sr-only"> (tier {s.grau})</span>}
                </h3>
                <BotaoRemover titulo="Remover skill" onClick={() => update((d) => void d.skills.splice(i, 1))} />
              </header>

              <p className="skill-desc">
                <Texto valor={s.descricao} multi placeholder="Descrição" onChange={(v) => set((k) => void (k.descricao = v))} />
              </p>

              {at && <RollChip ataque={at} titulo={s.nome} />}
              {!at && s.resumoEfeito && !editando && <div className="efeito-resumo">{s.resumoEfeito}</div>}

              <dl className="skill-campos">
                {(['efeito', 'custo', 'limite'] as const).map((campo) =>
                  s[campo] || editando ? (
                    <div key={campo} className={`skill-campo ${campo}`}>
                      <dt>{campo === 'efeito' ? 'Efeito' : campo === 'custo' ? 'Custo' : 'Limite'}</dt>
                      <dd>
                        <Texto valor={s[campo]} multi onChange={(v) => set((k) => void (k[campo] = v))} />
                      </dd>
                    </div>
                  ) : null,
                )}
                {!s.custo && !s.limite && s.resumoCusto && s.resumoCusto !== '—' && !editando && (
                  <div className="skill-campo custo">
                    <dt>Resumo</dt>
                    <dd>{s.resumoCusto}</dd>
                  </div>
                )}
              </dl>

              {editando && (
                <div className="skill-edit-extra">
                  <label>
                    Resumo de custo/limite
                    <Texto valor={s.resumoCusto} onChange={(v) => set((k) => void (k.resumoCusto = v))} />
                  </label>
                  <label>
                    Resumo de efeito (quando não tem rolagem)
                    <Texto valor={s.resumoEfeito} onChange={(v) => set((k) => void (k.resumoEfeito = v))} />
                  </label>
                  <label>
                    Rolagem de dano
                    <select value={s.ataque} onChange={(e) => set((k) => void (k.ataque = e.target.value))} className="campo">
                      <option value="">(nenhuma)</option>
                      {ficha.ataques.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nome}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {(s.notas.length > 0 || editando) && (
                <div className="notas">
                  {s.notas.map((n, j) => (
                    <div key={j} className="nota">
                      <span><TriangleAlert size={14} /> Conferir:</span>{' '}
                      <Texto valor={n} multi onChange={(v) => set((k) => void (k.notas[j] = v))} />
                      <BotaoRemover onClick={() => set((k) => void k.notas.splice(j, 1))} />
                    </div>
                  ))}
                  <BotaoAdicionar onClick={() => set((k) => void k.notas.push(''))}>nota</BotaoAdicionar>
                </div>
              )}
              </div>
            </article>
          )
        })}
      </div>
      <BotaoAdicionar onClick={() => update((d) => void d.skills.push(novaSkill()))}>skill</BotaoAdicionar>
      </section>

      <section className="bloco rascunhos" aria-labelledby="t-rascunhos">
        <header className="bloco-topo">
          <h2 id="t-rascunhos" className="bloco-titulo bloco-titulo-menor">
            Rascunhos
          </h2>
          <p className="bloco-nota">Ideias de skill que ainda não têm descrição.</p>
        </header>
        <ul>
          {ficha.rascunhos.map((r, i) => (
            <li key={i}>
              <strong>
                {editando ? <Texto valor={r.nome} onChange={(v) => update((d) => void (d.rascunhos[i].nome = v))} /> : r.nome}
              </strong>
              <Texto valor={r.texto} onChange={(v) => update((d) => void (d.rascunhos[i].texto = v))} />
              <BotaoRemover onClick={() => update((d) => void d.rascunhos.splice(i, 1))} />
            </li>
          ))}
        </ul>
        <BotaoAdicionar onClick={() => update((d) => void d.rascunhos.push({ nome: '', texto: '' }))}>
          rascunho
        </BotaoAdicionar>
      </section>
    </>
  )
}
