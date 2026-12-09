import { useFicha } from '../ctx'
import { motion } from 'motion/react'
import { Backpack, Coins, ExternalLink, Gem, Link2 } from 'lucide-react'
import { BotaoAdicionar, BotaoRemover, Num, Texto } from './Campo'
import { entrar } from './fx/Efeitos'

export function Inventario() {
  const { ficha, editando, update } = useFicha()
  const r = ficha.recursos

  return (
    <div className="duas-colunas">
      <section className="painel spot">
        <h2 className="painel-titulo"><Backpack size={17} /> Inventário</h2>
        <motion.ul className="inventario" variants={entrar.pai} initial="hidden" animate="show">
          {ficha.inventario.map((it, i) => (
            <motion.li key={i} variants={entrar.filho} className="inv-item">
              <span className="inv-bolinha" />
              <div className="inv-texto">
                <Texto
                  valor={it.item}
                  placeholder="Item"
                  onChange={(v) => update((d) => void (d.inventario[i].item = v))}
                  className="inv-nome"
                />
                <Texto
                  valor={it.obs}
                  placeholder="Observação"
                  onChange={(v) => update((d) => void (d.inventario[i].obs = v))}
                  className="inv-obs"
                />
              </div>
              {(editando || it.qtd !== null) && (
                <span className="inv-qtd">
                  {!editando && '×'}
                  <Num
                    valor={it.qtd}
                    permiteVazio
                    largura="4.5rem"
                    onChange={(v) => update((d) => void (d.inventario[i].qtd = v))}
                  />
                </span>
              )}
              <BotaoRemover onClick={() => update((d) => void d.inventario.splice(i, 1))} />
            </motion.li>
          ))}
        </motion.ul>
        <BotaoAdicionar onClick={() => update((d) => void d.inventario.push({ item: '', qtd: null, obs: '' }))}>
          item
        </BotaoAdicionar>
      </section>

      <section className="painel spot">
        <h2 className="painel-titulo"><Gem size={17} /> Recursos</h2>
        <dl className="recursos">
          <dt><Coins size={15} /> Dinheiro</dt>
          <dd>
            <Num valor={r.dinheiro} onChange={(v) => update((d) => void (d.recursos.dinheiro = v ?? 0))} />
          </dd>
          <dt>Artefato</dt>
          <dd>
            <Texto valor={r.artefato} vazio="—" onChange={(v) => update((d) => void (d.recursos.artefato = v))} />
          </dd>
          <dt>Mana / Pactos</dt>
          <dd>
            <Texto valor={r.manaPactos} vazio="—" onChange={(v) => update((d) => void (d.recursos.manaPactos = v))} />
          </dd>
        </dl>
        <h3 className="sub-titulo"><Link2 size={14} /> Links</h3>
        <ul className="links">
          {r.links.map((l, i) => (
            <li key={i}>
              {editando ? (
                <div className="link-edit">
                  <Texto valor={l.nome} placeholder="Nome" onChange={(v) => update((d) => void (d.recursos.links[i].nome = v))} />
                  <Texto valor={l.url} placeholder="https://…" onChange={(v) => update((d) => void (d.recursos.links[i].url = v))} />
                  <Texto valor={l.obs} placeholder="Observação" multi onChange={(v) => update((d) => void (d.recursos.links[i].obs = v))} />
                  <BotaoRemover onClick={() => update((d) => void d.recursos.links.splice(i, 1))} />
                </div>
              ) : (
                <>
                  <a href={l.url} target="_blank" rel="noreferrer" className="link-bonito">
                    {l.nome} <ExternalLink size={15} />
                  </a>
                  {l.obs && <p className="link-obs">{linkify(l.obs)}</p>}
                </>
              )}
            </li>
          ))}
        </ul>
        <BotaoAdicionar onClick={() => update((d) => void d.recursos.links.push({ nome: '', url: '', obs: '' }))}>
          link
        </BotaoAdicionar>
      </section>
    </div>
  )
}

function linkify(t: string) {
  return t.split(/(https?:\/\/\S+)/g).map((parte, i) =>
    /^https?:\/\//.test(parte) ? (
      <a key={i} href={parte} target="_blank" rel="noreferrer">
        {parte.length > 40 ? 'ver imagem ↗' : parte}
      </a>
    ) : (
      parte
    ),
  )
}
