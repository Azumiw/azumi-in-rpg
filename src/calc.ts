import type { AtributoKey, Ataque, BaseKey, Componente, Ficha } from './types'

export const ATRIBUTOS: { key: AtributoKey; nome: string; icone: string }[] = [
  { key: 'forca', nome: 'Força', icone: '💪' },
  { key: 'fortitude', nome: 'Fortitude', icone: '🛡️' },
  { key: 'inteligencia', nome: 'Inteligência', icone: '🧠' },
  { key: 'criacao', nome: 'Criação', icone: '🛠️' },
  { key: 'destreza', nome: 'Destreza', icone: '🌀' },
  { key: 'carisma', nome: 'Carisma', icone: '✨' },
  { key: 'sorte', nome: 'Sorte', icone: '🍀' },
  { key: 'percepcao', nome: 'Percepção', icone: '👁️' },
  { key: 'poder', nome: 'Poder', icone: '⚡' },
  { key: 'esquiva', nome: 'Esquiva', icone: '💨' },
]

export const BASES: { key: BaseKey; nome: string }[] = [
  ...ATRIBUTOS.map(({ key, nome }) => ({ key: key as BaseKey, nome })),
  { key: 'destrezaFinal', nome: 'Destreza final' },
  { key: 'mana', nome: 'Mana' },
  { key: 'fixo', nome: 'Valor fixo' },
]

export const nomeAtributo = (k: AtributoKey) => ATRIBUTOS.find((a) => a.key === k)?.nome ?? k
export const nomeBase = (k: BaseKey) => BASES.find((b) => b.key === k)?.nome ?? k

/** ROUND do Excel: metade se afasta do zero. */
export const round = (n: number) => Math.sign(n) * Math.round(Math.abs(n))

export const destrezaFinal = (f: Ficha) =>
  round(f.personagem.atributos.destreza * f.personagem.multDestreza)

export const hpMaxRegra = (f: Ficha) => 5 + f.personagem.atributos.fortitude * 3 - 15

export function valorBase(f: Ficha, base: BaseKey): number {
  if (base === 'destrezaFinal') return destrezaFinal(f)
  if (base === 'mana') return f.personagem.mana
  if (base === 'fixo') return 1
  return f.personagem.atributos[base] ?? 0
}

export const valorComponente = (f: Ficha, c: Componente) => round(valorBase(f, c.base) * c.mult)

export function rolagemComponente(f: Ficha, c: Componente): string {
  const v = valorComponente(f, c)
  if (c.tipo === 'dado') return `${c.qtd > 1 ? c.qtd : ''}d${v}`
  return String(v)
}

export const componentesDoAtaque = (f: Ficha, a: Ataque) =>
  a.grupos.flatMap((g) => f.componentes.filter((c) => c.grupo === g))

export interface RolagemCalc {
  texto: string
  fixo: number
  dados: { qtd: number; lados: number }[]
}

export function rolagemAtaque(f: Ficha, a: Ataque): RolagemCalc {
  const comps = componentesDoAtaque(f, a)
  return {
    texto: comps.map((c) => rolagemComponente(f, c)).join('+'),
    fixo: comps.filter((c) => c.tipo === 'fixo').reduce((s, c) => s + valorComponente(f, c), 0),
    dados: comps
      .filter((c) => c.tipo === 'dado')
      .map((c) => ({ qtd: Math.max(1, c.qtd), lados: valorComponente(f, c) })),
  }
}

export interface ResultadoRolagem {
  total: number
  partes: string
}

export function rolar(r: RolagemCalc): ResultadoRolagem {
  const partes: string[] = []
  let total = r.fixo
  for (const d of r.dados) {
    for (let i = 0; i < d.qtd; i++) {
      const v = d.lados > 0 ? 1 + Math.floor(Math.random() * d.lados) : 0
      total += v
      partes.push(`d${d.lados}→${v}`)
    }
  }
  if (r.fixo) partes.push(`fixo ${r.fixo}`)
  return { total, partes: partes.join(' · ') }
}

/** Rola uma expressão livre tipo "2d20+5". */
export function rolarExpressao(expr: string): ResultadoRolagem | null {
  const limpa = expr.replace(/\s+/g, '').toLowerCase()
  if (!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(limpa)) return null
  const termos = limpa.match(/[+-]?(\d*d\d+|\d+)/g) ?? []
  let total = 0
  const partes: string[] = []
  for (const t of termos) {
    const sinal = t.startsWith('-') ? -1 : 1
    const corpo = t.replace(/^[+-]/, '')
    if (corpo.includes('d')) {
      const [q, l] = corpo.split('d')
      const qtd = Math.min(100, q ? Number(q) : 1)
      const lados = Number(l)
      for (let i = 0; i < qtd; i++) {
        const v = lados > 0 ? 1 + Math.floor(Math.random() * lados) : 0
        total += sinal * v
        partes.push(`${sinal < 0 ? '−' : ''}d${lados}→${v}`)
      }
    } else {
      total += sinal * Number(corpo)
      partes.push(`${sinal < 0 ? '−' : ''}${corpo}`)
    }
  }
  return { total, partes: partes.join(' · ') }
}

export function statusDistribuicao(total: number, distribuido: number) {
  if (distribuido === total) return { tipo: 'ok' as const, texto: '✓ confere' }
  if (distribuido > total) return { tipo: 'mais' as const, texto: `⚠ ${distribuido - total} a mais` }
  return { tipo: 'livre' as const, texto: `○ ${total - distribuido} livre(s)` }
}

export const fmtNum = (n: number) => n.toLocaleString('pt-BR')
