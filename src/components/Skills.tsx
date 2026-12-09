import { useFicha } from '../ctx'
import type { Skill } from '../types'
import { motion } from 'motion/react'
import { NotebookPen, TriangleAlert } from 'lucide-react'
import { BotaoAdicionar, BotaoRemover, Texto } from './Campo'
import { entrar, Inclinar } from './fx/Efeitos'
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
      <motion.div className="grade-skills" variants={entrar.pai} initial="hidden" animate="show">
        {ficha.skills.map((s, i) => {
          const at = ficha.ataques.find((a) => a.id === s.ataque)
          const set = (mut: (sk: Skill) => void) => update((d) => mut(d.skills[i]))
          return (
            <Inclinar key={s.id} className="skill-wrap" forca={5} desligado={editando}>
            <motion.article variants={entrar.filho} className={`skill spot ${s.grau ? 'grau-' + s.grau : ''}`}>
              <header className="skill-topo">
                <h3 className="skill-nome">
                  {editando ? <Texto valor={s.nome} onChange={(v) => set((k) => void (k.nome = v))} /> : s.nome}
                </h3>
                {(s.grau || editando) && (
                  <span className="badge-grau">
                    T{editando ? <Texto valor={s.grau} placeholder="—" onChange={(v) => set((k) => void (k.grau = v))} /> : s.grau}
                  </span>
                )}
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
            </motion.article>
            </Inclinar>
          )
        })}
      </motion.div>
      <BotaoAdicionar onClick={() => update((d) => void d.skills.push(novaSkill()))}>skill</BotaoAdicionar>

      <section className="painel rascunhos spot">
        <h2 className="painel-titulo"><NotebookPen size={17} /> Rascunhos (ainda sem descrição)</h2>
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
