import { motion } from 'motion/react'
import { useFicha } from '../ctx'
import { ATRIBUTOS, destrezaFinal } from '../calc'
import { Num } from './Campo'
import { Anel, entrar, NumeroAnimado } from './fx/Efeitos'
import { IconeAtributo } from './icones'
import { Activity, CloudLightning } from 'lucide-react'

export function Atributos() {
  const { ficha, update } = useFicha()
  const p = ficha.personagem
  const maior = Math.max(...ATRIBUTOS.map((a) => p.atributos[a.key]), 1)

  return (
    <section className="painel spot">
      <h2 className="painel-titulo">
        <Activity size={17} /> Atributos
      </h2>
      <motion.div className="grade-atributos" variants={entrar.pai} initial="hidden" animate="show">
        {ATRIBUTOS.map((a) => {
          const v = p.atributos[a.key]
          return (
            <motion.div key={a.key} variants={entrar.filho} className={`atributo spot attr-${a.key}`}>
              <Anel fracao={v / maior} tamanho={54} espessura={4} cor={`var(--cor-${a.key})`}>
                <IconeAtributo k={a.key} size={20} />
              </Anel>
              <div className="atributo-corpo">
                <span className="atributo-nome">{a.nome}</span>
                <span className="atributo-valor">
                  <Num valor={v} onChange={(n) => update((d) => void (d.personagem.atributos[a.key] = n ?? 0))} />
                </span>
              </div>
            </motion.div>
          )
        })}
        <motion.div variants={entrar.filho} className="atributo calculado spot" title={p.notaMultDestreza}>
          <div className="atributo-icone-calc">
            <CloudLightning size={26} />
          </div>
          <div className="atributo-corpo">
            <span className="atributo-nome">Destreza final</span>
            <span className="atributo-valor">
              <NumeroAnimado valor={destrezaFinal(ficha)} />
            </span>
            <span className="atributo-sub">
              Destreza ×{' '}
              <Num
                valor={p.multDestreza}
                passo={0.01}
                largura="4.5rem"
                onChange={(n) => update((d) => void (d.personagem.multDestreza = n ?? 1))}
              />
            </span>
          </div>
        </motion.div>
      </motion.div>
      <p className="legenda">
        <span className="tag editavel">ciano</span> você edita · <span className="tag calc">amarelo</span> é calculado
        sozinho
      </p>
    </section>
  )
}
