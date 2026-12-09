import { motion } from 'motion/react'
import { Coins, Droplet, Gauge, Heart, Sparkles, Zap } from 'lucide-react'
import { useFicha } from '../ctx'
import { hpMaxRegra } from '../calc'
import { Num, Texto } from './Campo'
import { Inclinar, TextoEletrico } from './fx/Efeitos'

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

  const stats = [
    { cls: 'mana', icone: <Droplet size={16} />, nome: 'Mana', valor: p.mana, set: (v: number) => update((d) => void (d.personagem.mana = v)) },
    { cls: 'xp', icone: <Sparkles size={16} />, nome: 'XP', valor: p.xp, set: (v: number) => update((d) => void (d.personagem.xp = v)) },
    { cls: 'velocidade', icone: <Gauge size={16} />, nome: 'Velocidade', valor: ficha.velocidade.valor, set: (v: number) => update((d) => void (d.velocidade.valor = v)), dica: ficha.velocidade.nota },
    { cls: 'dinheiro', icone: <Coins size={16} />, nome: 'Dinheiro', valor: ficha.recursos.dinheiro, set: (v: number) => update((d) => void (d.recursos.dinheiro = v)) },
  ]

  return (
    <motion.section
      className="hero spot"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="hero-raio-gigante" aria-hidden>
        <Zap strokeWidth={1} />
      </div>

      <Inclinar className="hero-avatar" forca={12}>
        <div className="hero-avatar-anel" aria-hidden />
        <div className="hero-avatar-orbita" aria-hidden>
          <span />
          <span />
        </div>
        <div className="hero-avatar-moldura">
          <img src={avatarSrc} alt={p.nome} />
          <div className="hero-avatar-brilho" />
        </div>
      </Inclinar>

      <div className="hero-info">
        <div className="hero-kicker">
          <span className="ponto-vivo" />
          <Texto valor={p.titulo} onChange={(v) => update((d) => void (d.personagem.titulo = v))} placeholder="Título" />
        </div>
        <h1 className="hero-nome">
          {editando ? (
            <Texto valor={p.nome} onChange={(v) => update((d) => void (d.personagem.nome = v))} />
          ) : (
            <TextoEletrico texto={p.nome} />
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
            <span className="rotulo">
              <Heart size={15} className="icone-hp" /> Vida
            </span>
            <span className="valor-hp">
              <Num valor={p.hp.atual} onChange={(v) => update((d) => void (d.personagem.hp.atual = v ?? 0))} largura="5rem" />
              <span className="sep">/</span>
              <Num valor={p.hp.max} onChange={(v) => update((d) => void (d.personagem.hp.max = v ?? 0))} largura="5rem" />
            </span>
          </div>
          <div className={`barra-trilho ${tom}`}>
            <motion.div
              className="barra-fantasma"
              animate={{ width: `${pct * 100}%` }}
              transition={{ delay: 0.45, duration: 0.8, ease: 'easeOut' }}
            />
            <motion.div
              className="barra-cheio"
              initial={{ width: 0 }}
              animate={{ width: `${pct * 100}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
            <div className="barra-segmentos" />
          </div>
          {editando && (
            <div className="hp-rapido">
              {[-10, -5, -1, +1, +5, +10].map((n) => (
                <motion.button
                  key={n}
                  whileTap={{ scale: 0.85 }}
                  className={`chip ${n < 0 ? 'neg' : 'pos'}`}
                  onClick={() => ajustarHp(n)}
                >
                  {n > 0 ? `+${n}` : n}
                </motion.button>
              ))}
              <motion.button whileTap={{ scale: 0.85 }} className="chip" onClick={() => ajustarHp(p.hp.max)}>
                cheio
              </motion.button>
            </div>
          )}
          <div className={`regra ${p.hp.max === regra ? 'ok' : 'aviso'}`}>
            {p.hp.max === regra
              ? '✓ HP máx confere com a regra do sistema (5 + Fortitude × 3 − 15)'
              : `Regra do sistema: HP máx = 5 + Fortitude × 3 − 15 = ${regra} · na ficha: ${p.hp.max}`}
          </div>
        </div>

        <div className="hero-stats">
          {stats.map((s, i) => (
            <motion.div
              key={s.cls}
              className={`stat-chip spot ${s.cls}`}
              title={s.dica}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="rotulo">
                {s.icone} {s.nome}
              </span>
              <Num valor={s.valor} onChange={(v) => s.set(v ?? 0)} largura="6rem" />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}
