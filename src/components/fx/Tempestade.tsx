import { useEffect, useRef } from 'react'

/**
 * Fundo animado: faíscas subindo devagar e, de vez em quando, um raio caindo
 * com um clarão suave na tela. Pausa quando a aba está escondida e fica parado
 * pra quem pediu "reduzir movimento" no sistema.
 */
export function Tempestade() {
  const ref = useRef<HTMLCanvasElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(1.5, devicePixelRatio || 1)
    let w = 0
    let h = 0

    const redimensionar = () => {
      w = innerWidth
      h = innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    redimensionar()
    addEventListener('resize', redimensionar)

    type Faisca = { x: number; y: number; vy: number; vx: number; r: number; a: number; cor: string; fase: number }
    const cores = ['62,230,255', '255,216,74', '155,123,255']
    const novaFaisca = (emBaixo = false): Faisca => ({
      x: Math.random() * w,
      y: emBaixo ? h + 10 : Math.random() * h,
      vy: -(0.15 + Math.random() * 0.45),
      vx: (Math.random() - 0.5) * 0.15,
      r: 0.6 + Math.random() * 1.6,
      a: 0.15 + Math.random() * 0.55,
      cor: cores[Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2],
      fase: Math.random() * Math.PI * 2,
    })
    const qtd = Math.round(Math.min(90, (w * h) / 16000))
    const faiscas = Array.from({ length: qtd }, () => novaFaisca())

    type Ponto = [number, number]
    type Raio = { segs: Ponto[][]; vida: number; max: number }
    let raios: Raio[] = []

    const gerarRaio = (): Raio => {
      const x0 = w * (0.1 + Math.random() * 0.8)
      const x1 = x0 + (Math.random() - 0.5) * w * 0.3
      const y1 = h * (0.45 + Math.random() * 0.45)
      const segs: Ponto[][] = []
      const dividir = (a: Ponto, b: Ponto, desvio: number, nivel: number, ramo: Ponto[]) => {
        if (nivel === 0) {
          ramo.push(b)
          return
        }
        const meio: Ponto = [(a[0] + b[0]) / 2 + (Math.random() - 0.5) * desvio, (a[1] + b[1]) / 2]
        dividir(a, meio, desvio / 2, nivel - 1, ramo)
        if (nivel > 3 && Math.random() < 0.28) {
          const fim: Ponto = [meio[0] + (Math.random() - 0.5) * desvio * 2, meio[1] + desvio * (1 + Math.random())]
          const filho: Ponto[] = [meio]
          dividir(meio, fim, desvio / 2, nivel - 2, filho)
          segs.push(filho)
        }
        dividir(meio, b, desvio / 2, nivel - 1, ramo)
      }
      const principal: Ponto[] = [[x0, -10]]
      dividir([x0, -10], [x1, y1], 140, 7, principal)
      segs.unshift(principal)
      return { segs, vida: 0, max: 26 }
    }

    let proximoRaio = performance.now() + 2500 + Math.random() * 4000
    let raf = 0
    let ultimo = performance.now()

    const desenhar = (agora: number) => {
      const dt = Math.min(3, (agora - ultimo) / 16.7)
      ultimo = agora
      ctx.clearRect(0, 0, w, h)

      for (const f of faiscas) {
        f.y += f.vy * dt
        f.x += f.vx * dt + Math.sin(agora / 1400 + f.fase) * 0.12
        if (f.y < -10) Object.assign(f, novaFaisca(true))
        const brilho = f.a * (0.6 + 0.4 * Math.sin(agora / 500 + f.fase))
        ctx.beginPath()
        ctx.fillStyle = `rgba(${f.cor},${brilho})`
        ctx.shadowColor = `rgba(${f.cor},0.9)`
        ctx.shadowBlur = 8
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.shadowBlur = 0

      if (agora > proximoRaio) {
        raios.push(gerarRaio())
        proximoRaio = agora + 5000 + Math.random() * 7000
        const fl = flashRef.current
        if (fl) {
          fl.classList.remove('ativo')
          void fl.offsetWidth
          fl.classList.add('ativo')
        }
      }

      raios = raios.filter((r) => r.vida < r.max)
      for (const r of raios) {
        r.vida += dt
        const t = r.vida / r.max
        const alfa = t < 0.15 ? 1 : t < 0.25 ? 0.3 : t < 0.35 ? 0.9 : Math.max(0, 1 - t)
        r.segs.forEach((seg, i) => {
          ctx.beginPath()
          seg.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
          ctx.strokeStyle = `rgba(200,245,255,${alfa * (i ? 0.5 : 1)})`
          ctx.lineWidth = i ? 1 : 2.2
          ctx.shadowColor = 'rgba(62,230,255,1)'
          ctx.shadowBlur = 24
          ctx.stroke()
        })
        ctx.shadowBlur = 0
      }

      raf = requestAnimationFrame(desenhar)
    }

    const visibilidade = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduzir) {
        ultimo = performance.now()
        raf = requestAnimationFrame(desenhar)
      }
    }
    if (reduzir) desenhar(performance.now())
    else raf = requestAnimationFrame(desenhar)
    if (reduzir) cancelAnimationFrame(raf)
    document.addEventListener('visibilitychange', visibilidade)

    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', redimensionar)
      document.removeEventListener('visibilitychange', visibilidade)
    }
  }, [])

  return (
    <div className="fundo" aria-hidden>
      <div className="aurora a1" />
      <div className="aurora a2" />
      <div className="aurora a3" />
      <div className="grade-fundo" />
      <canvas ref={ref} className="tempestade" />
      <div ref={flashRef} className="clarao" />
      <div className="vinheta" />
    </div>
  )
}
