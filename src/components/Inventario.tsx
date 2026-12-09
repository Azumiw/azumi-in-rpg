import { useFicha } from '../ctx'
import { ArrowUpRight } from 'lucide-react'
import { BotaoAdicionar, BotaoRemover, Num, Texto } from './Campo'

export function Inventario() {
  const { ficha, editando, update } = useFicha()
  const r = ficha.recursos

  return (
    <div className="duas-colunas">
      <section className="bloco" aria-labelledby="t-inventario">
        <header className="bloco-topo">
          <h2 id="t-inventario" className="bloco-titulo bloco-titulo-menor">
            Inventário
          </h2>
          <p className="bloco-nota">{ficha.inventario.length} itens</p>
        </header>
        <ul className="inventario">
          {ficha.inventario.map((it, i) => (
            <li key={i} className="inv-item">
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
            </li>
          ))}
        </ul>
        <BotaoAdicionar onClick={() => update((d) => void d.inventario.push({ item: '', qtd: null, obs: '' }))}>
          item
        </BotaoAdicionar>
      </section>

      <section className="bloco" aria-labelledby="t-recursos">
        <header className="bloco-topo">
          <h2 id="t-recursos" className="bloco-titulo bloco-titulo-menor">
            Recursos
          </h2>
        </header>
        <dl className="recursos">
          <dt>Dinheiro</dt>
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
        <h3 className="sub-titulo">Links</h3>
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
                    <span>{l.nome}</span> <ArrowUpRight size={18} />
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
