import { useEffect, useRef, useState, type ReactNode } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

/** Número que "rola" até o valor novo quando muda. */
export function NumeroAnimado({ valor, className }: { valor: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const anterior = useRef(0)
  const reduzir = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fmt = (n: number) => Math.round(n).toLocaleString('pt-BR')
    if (reduzir) {
      el.textContent = fmt(valor)
      anterior.current = valor
      return
    }
    const ctrl = animate(anterior.current, valor, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = fmt(v)),
    })
    anterior.current = valor
    return () => ctrl.stop()
  }, [valor, reduzir])
  return <span ref={ref} className={`num ${className ?? ''}`} />
}

/** Cartão que inclina em 3D seguindo o mouse. */
export function Inclinar({
  children,
  className,
  forca = 8,
  desligado,
}: {
  children: ReactNode
  className?: string
  forca?: number
  desligado?: boolean
}) {
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const sx = useSpring(x, { stiffness: 200, damping: 20 })
  const sy = useSpring(y, { stiffness: 200, damping: 20 })
  const rotY = useTransform(sx, [0, 1], [-forca, forca])
  const rotX = useTransform(sy, [0, 1], [forca, -forca])
  const reduzir = useReducedMotion()
  const ativo = !reduzir && !desligado
  return (
    <motion.div
      className={className}
      style={ativo ? { rotateX: rotX, rotateY: rotY, transformPerspective: 900 } : undefined}
      onPointerMove={(e) => {
        if (!ativo || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left) / r.width)
        y.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => {
        x.set(0.5)
        y.set(0.5)
      }}
    >
      {children}
    </motion.div>
  )
}

/** Medidor circular animado. */
export function Anel({ fracao, tamanho = 64, espessura = 6, cor = 'var(--ciano)', children }: {
  fracao: number
  tamanho?: number
  espessura?: number
  cor?: string
  children?: ReactNode
}) {
  const r = (tamanho - espessura) / 2
  const c = 2 * Math.PI * r
  const f = Math.max(0, Math.min(1, fracao))
  return (
    <div className="anel" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} viewBox={`0 0 ${tamanho} ${tamanho}`}>
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} className="anel-trilho" strokeWidth={espessura} />
        <motion.circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={r}
          fill="none"
          stroke={cor}
          strokeWidth={espessura}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - f) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: `drop-shadow(0 0 4px ${cor})`, rotate: -90, transformOrigin: '50% 50%' }}
        />
      </svg>
      <div className="anel-centro">{children}</div>
    </div>
  )
}

/** Texto que aparece letra por letra com um "glitch" elétrico. */
export function TextoEletrico({ texto }: { texto: string }) {
  const [mostrado, setMostrado] = useState(texto)
  const reduzir = useReducedMotion()
  useEffect(() => {
    if (reduzir) {
      setMostrado(texto)
      return
    }
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ⚡#%&'
    let quadro = 0
    const total = 22
    const id = setInterval(() => {
      quadro++
      const revelado = Math.floor((quadro / total) * texto.length)
      setMostrado(
        texto
          .split('')
          .map((ch, i) => (i < revelado || ch === ' ' ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join(''),
      )
      if (quadro >= total) {
        clearInterval(id)
        setMostrado(texto)
      }
    }, 38)
    return () => clearInterval(id)
  }, [texto, reduzir])
  return <span data-texto={texto} className="texto-eletrico">{mostrado}</span>
}

/** Liga o efeito de "holofote" que segue o mouse em todo elemento .spot */
export function useHolofote() {
  useEffect(() => {
    const mover = (e: PointerEvent) => {
      const alvo = (e.target as HTMLElement | null)?.closest?.('.spot') as HTMLElement | null
      if (!alvo) return
      const r = alvo.getBoundingClientRect()
      alvo.style.setProperty('--mx', `${e.clientX - r.left}px`)
      alvo.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    addEventListener('pointermove', mover, { passive: true })
    return () => removeEventListener('pointermove', mover)
  }, [])
}

export const entrar = {
  pai: { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } } },
  filho: {
    hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
    show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
  },
}
