import { Brain, Clover, Dumbbell, Eye, Feather, Hammer, Shield, Sparkles, Wind, Zap, type LucideProps } from 'lucide-react'
import type { AtributoKey } from '../types'

const MAPA: Record<AtributoKey, React.ComponentType<LucideProps>> = {
  forca: Dumbbell,
  fortitude: Shield,
  inteligencia: Brain,
  criacao: Hammer,
  destreza: Wind,
  carisma: Sparkles,
  sorte: Clover,
  percepcao: Eye,
  poder: Zap,
  esquiva: Feather,
}

export function IconeAtributo({ k, ...props }: { k: AtributoKey } & LucideProps) {
  const I = MAPA[k]
  return <I strokeWidth={2} {...props} />
}
