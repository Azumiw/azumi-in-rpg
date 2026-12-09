import { useEffect, useMemo, useRef } from 'react'
import { animate, useReducedMotion } from 'motion/react'

/** Curvas do site (os mesmos valores do index.css). */
export const EASE_OUT = [0.19, 1, 0.22, 1] as const
export const EASE_MICRO = [0.23, 1, 0.32, 1] as const

/** Número que "rola" até o valor novo quando muda. A primeira pintura já mostra o valor final. */
export function NumeroAnimado({ valor, className }: { valor: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const anterior = useRef<number | null>(null)
  const reduzir = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fmt = (n: number) => Math.round(n).toLocaleString('pt-BR')
    const de = anterior.current
    anterior.current = valor
    if (reduzir || de === null || de === valor) {
      el.textContent = fmt(valor)
      return
    }
    const ctrl = animate(de, valor, {
      duration: 0.6,
      ease: EASE_OUT,
      onUpdate: (v) => (el.textContent = fmt(v)),
    })
    return () => ctrl.stop()
  }, [valor, reduzir])
  return (
    <span ref={ref} className={`num ${className ?? ''}`}>
      {Math.round(valor).toLocaleString('pt-BR')}
    </span>
  )
}

/** Gera um raio irregular de cima a baixo, em pixels da tela (w × h). */
function caminhoRaio(semente: number, w: number, h: number) {
  let s = semente % 233280
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  let x = 30 + rnd() * 40
  let y = -2
  const pts: [number, number][] = [[x, y]]
  while (y < 102) {
    y += 5 + rnd() * 9
    x += (rnd() - 0.5) * 14
    pts.push([x, y])
  }
  const P = (px: number, py: number) => `${((px / 100) * w).toFixed(1)} ${((py / 100) * h).toFixed(1)}`
  const tronco = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${P(px, py)}`).join(' ')
  const meio = pts[Math.floor(pts.length / 2.4)]
  let gx = meio[0]
  let gy = meio[1]
  const dir = rnd() > 0.5 ? 1 : -1
  let galho = `M${P(gx, gy)}`
  for (let i = 0; i < 4; i++) {
    gx += dir * (3 + rnd() * 6)
    gy += 4 + rnd() * 6
    galho += ` L${P(gx, gy)}`
  }
  return { tronco, galho }
}

/**
 * A assinatura do site: um raio corta a tela quando alguém rola os dados.
 * Um único clarão por rolagem e nada disso com movimento reduzido.
 */
export function Raio({ disparo }: { disparo: number }) {
  const reduzir = useReducedMotion()
  const svg = useRef<SVGSVGElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const tam = useMemo(
    () => (typeof window === 'undefined' ? { w: 1000, h: 800 } : { w: window.innerWidth, h: window.innerHeight }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disparo],
  )
  const { tronco, galho } = useMemo(() => caminhoRaio(disparo || 1, tam.w, tam.h), [disparo, tam])

  useEffect(() => {
    if (!disparo || reduzir) return
    const el = svg.current
    const fl = flash.current
    if (!el || !fl) return
    const anims: Animation[] = []
    el.querySelectorAll('path').forEach((p, i) => {
      anims.push(
        p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
          duration: i < 2 ? 110 : 90,
          delay: i < 2 ? 0 : 60,
          easing: 'cubic-bezier(0.19, 1, 0.22, 1)',
          fill: 'both',
        }),
      )
    })
    anims.push(
      el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
        duration: 560,
        easing: 'ease-out',
        fill: 'both',
      }),
    )
    anims.push(
      fl.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], {
        duration: 420,
        easing: 'ease-out',
        fill: 'both',
      }),
    )
    return () => anims.forEach((a) => a.cancel())
  }, [disparo, reduzir])

  if (!disparo || reduzir) return null
  return (
    <div className="raio" aria-hidden>
      <div ref={flash} className="raio-flash" />
      <svg ref={svg} viewBox={`0 0 ${tam.w} ${tam.h}`}>
        <path d={tronco} pathLength={1} className="raio-brilho" />
        <path d={tronco} pathLength={1} className="raio-nucleo" />
        <path d={galho} pathLength={1} className="raio-galho" />
      </svg>
    </div>
  )
}

/** Gráfico radar dos atributos. Com Destreza e Poder altos, o desenho vira um raio. */
export function Radar({ itens, max }: { itens: { nome: string; valor: number }[]; max: number }) {
  const n = itens.length
  const C = 170
  const R = 112
  const ponto = (i: number, f: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2
    return [C + Math.cos(a) * R * f, C + Math.sin(a) * R * f] as const
  }
  const fr = (v: number) => Math.max(0.03, Math.min(1, v / max))
  const forma = itens.map((it, i) => ponto(i, fr(it.valor)).join(',')).join(' ')
  return (
    <svg className="radar" viewBox="0 0 340 340" role="img" aria-label="Gráfico dos atributos">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon key={f} className="radar-anel" points={itens.map((_, i) => ponto(i, f).join(',')).join(' ')} />
      ))}
      {itens.map((_, i) => {
        const [x, y] = ponto(i, 1)
        return <line key={i} className="radar-eixo" x1={C} y1={C} x2={x} y2={y} />
      })}
      <g className="radar-dados">
        <polygon className="radar-forma" points={forma} />
        {itens.map((it, i) => {
          const [x, y] = ponto(i, fr(it.valor))
          return <circle key={i} className="radar-ponto" cx={x} cy={y} r={2.8} />
        })}
      </g>
      {itens.map((it, i) => {
        const [x, y] = ponto(i, 1.14)
        const anchor = Math.abs(x - C) < 10 ? 'middle' : x > C ? 'start' : 'end'
        return (
          <text key={i} x={x} y={y} textAnchor={anchor} dominantBaseline="middle" className="radar-rotulo">
            {it.nome}
          </text>
        )
      })}
    </svg>
  )
}
