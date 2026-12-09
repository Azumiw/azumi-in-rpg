import { useFicha } from '../ctx'
import { ATRIBUTOS, fmtNum, statusDistribuicao } from '../calc'
import { motion } from 'motion/react'
import { BotaoAdicionar, BotaoRemover, Num, Texto } from './Campo'
import { entrar, NumeroAnimado } from './fx/Efeitos'
import { IconeAtributo } from './icones'

export function Pericias() {
  const { ficha, editando, update } = useFicha()

  return (
    <>
      <p className="legenda legenda-topo">
        Os totais vêm dos atributos · distribua os pontos · passe o mouse (ou toque) nas perícias com{' '}
        <span className="dica-icone">?</span> pra ver o que cada uma significa
      </p>
      <motion.div className="grade-pericias" variants={entrar.pai} initial="hidden" animate="show">
        {ficha.pericias.map((g, gi) => {
          const total = ficha.personagem.atributos[g.atributo]
          const dist = g.itens.reduce((s, p) => s + (p.pontos || 0), 0)
          const st = statusDistribuicao(total, dist)
          const meta = ATRIBUTOS.find((a) => a.key === g.atributo)
          return (
            <motion.section key={g.atributo} variants={entrar.filho} className={`painel pericia-grupo spot attr-${g.atributo}`}>
              <header className="pericia-topo">
                <h2 className="painel-titulo">
                  <IconeAtributo k={g.atributo} size={18} className="icone-attr" /> {meta?.nome}
                </h2>
                <span className="pericia-total calc"><NumeroAnimado valor={total} /></span>
              </header>
              <div className={`status ${st.tipo}`}>
                <span>
                  Distribuído <strong>{fmtNum(dist)}</strong>
                </span>
                <span>{st.texto}</span>
              </div>
              <div className="progresso">
                <motion.div
                  className={st.tipo}
                  initial={{ width: 0 }}
                  animate={{ width: `${total > 0 ? Math.min(100, (dist / total) * 100) : 0}%` }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                />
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
            </motion.section>
          )
        })}
      </motion.div>
    </>
  )
}
