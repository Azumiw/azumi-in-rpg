export type AtributoKey =
  | 'forca'
  | 'fortitude'
  | 'inteligencia'
  | 'criacao'
  | 'destreza'
  | 'carisma'
  | 'sorte'
  | 'percepcao'
  | 'poder'
  | 'esquiva'

/** Bases que um componente de dano pode usar: atributos + derivados. */
export type BaseKey = AtributoKey | 'destrezaFinal' | 'mana' | 'fixo'

export interface Personagem {
  nome: string
  titulo: string
  avatar: string
  hp: { atual: number; max: number }
  mana: number
  xp: number
  multDestreza: number
  notaMultDestreza: string
  atributos: Record<AtributoKey, number>
}

export interface ItemInventario {
  item: string
  qtd: number | null
  obs: string
}

export interface LinkExterno {
  nome: string
  url: string
  obs: string
}

export interface Recursos {
  dinheiro: number
  artefato: string
  manaPactos: string
  links: LinkExterno[]
}

export interface Skill {
  id: string
  nome: string
  grau: string
  resumoCusto: string
  resumoEfeito: string
  /** id de um Ataque; se tiver, a rolagem aparece na skill */
  ataque: string
  descricao: string
  efeito: string
  custo: string
  limite: string
  notas: string[]
}

export interface Rascunho {
  nome: string
  texto: string
}

export interface Ataque {
  id: string
  nome: string
  /** grupos de componentes somados, em ordem */
  grupos: string[]
  comoMonta: string
}

export interface Componente {
  grupo: string
  nome: string
  base: BaseKey
  mult: number
  tipo: 'fixo' | 'dado'
  qtd: number
}

export interface Pericia {
  nome: string
  pontos: number
  dica: string
}

export interface GrupoPericia {
  atributo: AtributoKey
  itens: Pericia[]
}

export interface Ficha {
  version: number
  personagem: Personagem
  inventario: ItemInventario[]
  recursos: Recursos
  skills: Skill[]
  rascunhos: Rascunho[]
  ataques: Ataque[]
  componentes: Componente[]
  notaDano: string
  pericias: GrupoPericia[]
  velocidade: { valor: number; nota: string }
}
