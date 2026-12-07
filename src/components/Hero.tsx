import { useFicha } from '../ctx'
import { hpMaxRegra } from '../calc'
import { Num, Texto } from './Campo'

export function Hero() {
  const { ficha, editando, update } = useFicha()
  const p = ficha.personagem
  const pct = p.hp.max > 0 ? Math.max(0, Math.min(1, p.hp.atual / p.hp.max)) : 0
  const regra = hpMaxRegra(ficha)
  const tom = pct > 0.6 ? 'alto' : pct > 0.3 ? 'medio' : 'baixo'
  const avatarSrc = /^https?:/.test(p.avatar) ? p.avatar : `${import.meta.env.BASE_URL}${p.avatar}`

  const ajustarHp = (delta: number) =>
    update((d) => {
      d.personagem.hp.atual = Math.max(0, Math.min(d.personagem.hp.max, d.personagem.hp.atual + delta))
    })

  return (
    <section className="hero">
      <div className="hero-avatar">
        <img src={avatarSrc} alt={p.nome} />
        <div className="hero-avatar-glow" />
      </div>
      <div className="hero-info">
        <div className="hero-kicker">
          <Texto valor={p.titulo} onChange={(v) => update((d) => void (d.personagem.titulo = v))} placeholder="Título" />
        </div>
        <h1 className="hero-nome">
          <span className="raio">⚡</span>
          {editando ? (
            <Texto valor={p.nome} onChange={(v) => update((d) => void (d.personagem.nome = v))} />
          ) : (
            p.nome
          )}
        </h1>
        {editando && (
          <label className="mini-label">
            Avatar (arquivo em public/ ou URL)
            <Texto valor={p.avatar} onChange={(v) => update((d) => void (d.personagem.avatar = v))} />
          </label>
        )}

        <div className="barra-hp">
          <div className="barra-hp-topo">
            <span className="rotulo">HP</span>
            <span className="valor-hp">
              <Num valor={p.hp.atual} onChange={(v) => update((d) => void (d.personagem.hp.atual = v ?? 0))} largura="5rem" />
              <span className="sep">/</span>
              <Num valor={p.hp.max} onChange={(v) => update((d) => void (d.personagem.hp.max = v ?? 0))} largura="5rem" />
            </span>
          </div>
          <div className={`barra-trilho ${tom}`}>
            <div className="barra-cheio" style={{ width: `${pct * 100}%` }} />
          </div>
          {editando && (
            <div className="hp-rapido">
              {[-10, -5, -1, +1, +5, +10].map((n) => (
                <button key={n} className={`chip ${n < 0 ? 'neg' : 'pos'}`} onClick={() => ajustarHp(n)}>
                  {n > 0 ? `+${n}` : n}
                </button>
              ))}
              <button className="chip" onClick={() => ajustarHp(p.hp.max)}>
                cheio
              </button>
            </div>
          )}
          <div className={`regra ${p.hp.max === regra ? 'ok' : 'aviso'}`}>
            {p.hp.max === regra
              ? '✓ HP máx confere com a regra do sistema (5 + Fortitude × 3 − 15)'
              : `Regra do sistema: HP máx = 5 + Fortitude × 3 − 15 = ${regra} · na ficha: ${p.hp.max}`}
          </div>
        </div>

        <div className="hero-stats">
          <div className="stat-chip mana">
            <span className="rotulo">Mana</span>
            <Num valor={p.mana} onChange={(v) => update((d) => void (d.personagem.mana = v ?? 0))} largura="5rem" />
          </div>
          <div className="stat-chip xp">
            <span className="rotulo">XP</span>
            <Num valor={p.xp} onChange={(v) => update((d) => void (d.personagem.xp = v ?? 0))} largura="5rem" />
          </div>
          <div className="stat-chip velocidade" title={ficha.velocidade.nota}>
            <span className="rotulo">Velocidade</span>
            <Num
              valor={ficha.velocidade.valor}
              onChange={(v) => update((d) => void (d.velocidade.valor = v ?? 0))}
              largura="5rem"
            />
          </div>
          <div className="stat-chip dinheiro">
            <span className="rotulo">💲 Dinheiro</span>
            <Num
              valor={ficha.recursos.dinheiro}
              onChange={(v) => update((d) => void (d.recursos.dinheiro = v ?? 0))}
              largura="7rem"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
