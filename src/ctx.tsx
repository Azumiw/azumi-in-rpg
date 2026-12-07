import { createContext, useContext } from 'react'
import type { Ficha } from './types'
import type { ResultadoRolagem } from './calc'

export interface Rolagem extends ResultadoRolagem {
  titulo: string
  expr: string
  quando: number
}

export interface FichaCtx {
  ficha: Ficha
  editando: boolean
  update: (mut: (d: Ficha) => void) => void
  registrarRolagem: (r: Rolagem) => void
}

export const Ctx = createContext<FichaCtx | null>(null)

export function useFicha() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useFicha fora do provider')
  return c
}
