import { useFicha } from '../ctx'
import { fmtNum } from '../calc'
import { NumeroAnimado } from './fx/Efeitos'
import { Plus, X } from 'lucide-react'

interface NumProps {
  valor: number | null
  onChange: (v: number | null) => void
  passo?: number
  className?: string
  vazio?: string
  permiteVazio?: boolean
  largura?: string
}

export function Num({ valor, onChange, passo = 1, className = '', vazio = '—', permiteVazio, largura }: NumProps) {
  const { editando } = useFicha()
  if (!editando) {
    if (valor !== null && Number.isInteger(valor)) return <NumeroAnimado valor={valor} className={className} />
    return <span className={`num ${className}`}>{valor === null ? vazio : fmtNum(valor)}</span>
  }
  return (
    <input
      className={`campo campo-num ${className}`}
      type="number"
      step={passo}
      style={largura ? { width: largura } : undefined}
      value={valor ?? ''}
      placeholder={permiteVazio ? '—' : '0'}
      onChange={(e) => {
        const t = e.target.value
        if (t === '') onChange(permiteVazio ? null : 0)
        else onChange(Number(t))
      }}
    />
  )
}

interface TextoProps {
  valor: string
  onChange: (v: string) => void
  multi?: boolean
  placeholder?: string
  className?: string
  vazio?: string
}

export function Texto({ valor, onChange, multi, placeholder, className = '', vazio = '' }: TextoProps) {
  const { editando } = useFicha()
  if (!editando) {
    if (!valor) return vazio ? <span className={`vazio ${className}`}>{vazio}</span> : null
    return <span className={`texto ${className}`}>{valor}</span>
  }
  if (multi)
    return (
      <textarea
        className={`campo campo-texto ${className}`}
        value={valor}
        placeholder={placeholder}
        rows={Math.max(2, Math.ceil(valor.length / 60))}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  return (
    <input
      className={`campo campo-texto ${className}`}
      value={valor}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export function BotaoRemover({ onClick, titulo = 'Remover' }: { onClick: () => void; titulo?: string }) {
  const { editando } = useFicha()
  if (!editando) return null
  return (
    <button className="btn-icone perigo" title={titulo} aria-label={titulo} onClick={onClick}>
      <X size={14} strokeWidth={2.5} />
    </button>
  )
}

export function BotaoAdicionar({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  const { editando } = useFicha()
  if (!editando) return null
  return (
    <button className="btn-add" onClick={onClick}>
      <Plus size={15} strokeWidth={2.5} /> {children}
    </button>
  )
}
