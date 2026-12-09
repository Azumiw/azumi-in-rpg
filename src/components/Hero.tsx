import { motion } from 'motion/react'
import { useFicha } from '../ctx'
import { hpMaxRegra } from '../calc'
import { Num, Texto } from './Campo'
import { EASE_OUT } from './fx/Efeitos'

export function Hero() {
  const { ficha, editando, update } = useFicha()
  const p = ficha.personagem
  const pct = p.hp.max > 0 ? Math.max(0, Math.min(1, p.hp.atual / p.hp.max)) : 0
  const regra = hpMaxRegra(ficha)
  const tom = pct > 0.6 ? 'alto' : pct > 0.3 ? 'medio' : 'baixo'
  const avatarSrc = /^https?:/.test(p.avatar) ? p.avatar : `${import.meta.env.BASE_URL}${p.avatar}`
  const linhas = p.nome.trim().split(/\s+/)

  const ajustarHp = (delta: number) =>
    update((d) => {
      d.personagem.hp.atual = Math.max(0, Math.min(d.personagem.hp.max, d.personagem.hp.atual + delta))
    })

  const stats = [
    { id: 'mana', nome: 'Mana', valor: p.mana, set: (v: number) => update((d) => void (d.personagem.mana = v)) },
    { id: 'xp', nome: 'XP', valor: p.xp, set: (v: number) => update((d) => void (d.personagem.xp = v)) },
    {
      id: 'velocidade',
      nome: 'Velocidade',
      valor: ficha.velocidade.valor,
      set: (v: number) => update((d) => void (d.velocidade.valor = v)),
      dica: ficha.velocidade.nota,
    },
    {
      id: 'dinheiro',
      nome: 'Dinheiro',
      valor: ficha.recursos.dinheiro,
      set: (v: number) => update((d) => void (d.recursos.dinheiro = v)),
    },
  ]

  const nome = (
    <span className="hero-nome-linhas">
      {linhas.map((l, i) => (
        <span key={i} className="hero-nome-linha">
          {l}
        </span>
      ))}
    </span>
  )

  return (
    <section className="hero" aria-label="Personagem">
      <div className="hero-kanji" aria-hidden>
        雷
      </div>

      <div className="hero-texto">
        <p className="hero-kicker">
          <Texto valor={p.titulo} onChange={(v) => update((d) => void (d.personagem.titulo = v))} placeholder="Título" />
        </p>
        {editando ? (
          <div className="hero-nome-edit">
            <Texto valor={p.nome} onChange={(v) => update((d) => void (d.personagem.nome = v))} />
            <label className="mini-label">
              Avatar (arquivo em public/ ou URL)
              <Texto valor={p.avatar} onChange={(v) => update((d) => void (d.personagem.avatar = v))} />
            </label>
          </div>
        ) : (
          <h1 className="hero-nome">
            {/* O nome cortado por um golpe de espada: a metade de baixo é uma cópia deslocada. */}
            <span className="fatia fatia-cima">{nome}</span>
            <span className="fatia fatia-baixo" aria-hidden>
              {nome}
            </span>
            <span className="corte-linha" aria-hidden />
          </h1>
        )}
      </div>

      <motion.figure
        className="hero-retrato"
        initial={{ clipPath: 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)' }}
        animate={{ clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' }}
        transition={{ duration: 1, ease: EASE_OUT, delay: 0.05 }}
      >
        <img src={avatarSrc} alt={`Retrato de ${p.nome}`} />
      </motion.figure>

      <div className="hero-vitais">
        <div className={`hp ${tom}`}>
          <div className="hp-topo">
            <span className="rotulo">Vida</span>
            <span className="hp-valor">
              <Num valor={p.hp.atual} onChange={(v) => update((d) => void (d.personagem.hp.atual = v ?? 0))} largura="5rem" />
              <span className="hp-sep">/</span>
              <Num valor={p.hp.max} onChange={(v) => update((d) => void (d.personagem.hp.max = v ?? 0))} largura="5rem" />
            </span>
          </div>
          <div
            className="hp-trilho"
            role="meter"
            aria-label="Vida"
            aria-valuemin={0}
            aria-valuemax={p.hp.max}
            aria-valuenow={p.hp.atual}
          >
            <div className="hp-cheio" style={{ transform: `scaleX(${pct})` }} />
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
          <p className={`regra ${p.hp.max === regra ? 'ok' : 'aviso'}`}>
            {p.hp.max === regra
              ? 'HP máx confere com a regra (5 + Fortitude × 3 − 15)'
              : `Pela regra (5 + Fortitude × 3 − 15) o HP máx seria ${regra}. Na ficha está ${p.hp.max}.`}
          </p>
        </div>

        <dl className="hero-stats">
          {stats.map((s) => (
            <div key={s.id} className={`stat ${s.id}`} title={s.dica}>
              <dt>{s.nome}</dt>
              <dd>
                <Num valor={s.valor} onChange={(v) => s.set(v ?? 0)} largura="6rem" />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
