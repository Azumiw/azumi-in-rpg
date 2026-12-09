import { useCallback, useEffect, useMemo, useState } from 'react'
import { Ctx, type FichaCtx, type Rolagem } from './ctx'
import type { Ficha } from './types'
import {
  carregarDoRepo,
  carregarPublico,
  detectarRepo,
  entrar,
  esquecerToken,
  salvarNoRepo,
  salvarRepo,
  salvarToken,
  tokenSalvo,
  type RepoInfo,
  type Usuario,
} from './github'
import { Hero } from './components/Hero'
import { Atributos } from './components/Atributos'
import { Inventario } from './components/Inventario'
import { Skills } from './components/Skills'
import { Dano } from './components/Dano'
import { Pericias } from './components/Pericias'
import { Dados } from './components/Dados'
import { Login } from './components/Login'
import { Tempestade } from './components/fx/Tempestade'
import { useHolofote } from './components/fx/Efeitos'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import {
  CircleCheck,
  Download,
  Eye,
  KeyRound,
  LogOut,
  Pencil,
  Save,
  ScrollText,
  Swords,
  Target,
  TriangleAlert,
  Undo2,
  Upload,
  Zap,
} from 'lucide-react'

const ABAS = [
  { id: 'ficha', nome: 'Ficha', Icone: ScrollText },
  { id: 'skills', nome: 'Skills', Icone: Zap },
  { id: 'dano', nome: 'Dano', Icone: Swords },
  { id: 'pericias', nome: 'Perícias', Icone: Target },
] as const
type AbaId = (typeof ABAS)[number]['id']

const abaDoHash = (): AbaId => {
  const h = location.hash.replace('#', '')
  return (ABAS.find((a) => a.id === h)?.id ?? 'ficha') as AbaId
}

interface Sessao {
  token: string
  repo: RepoInfo
  usuario: Usuario
}

export default function App() {
  const [ficha, setFicha] = useState<Ficha | null>(null)
  const [original, setOriginal] = useState<string>('')
  const [sha, setSha] = useState('')
  const [erroCarga, setErroCarga] = useState('')
  const [sessao, setSessao] = useState<Sessao | null>(null)
  const [editando, setEditando] = useState(false)
  const [mostrarLogin, setMostrarLogin] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null)
  const [aba, setAba] = useState<AbaId>(abaDoHash)
  const [historico, setHistorico] = useState<Rolagem[]>([])
  const [dadosAberto, setDadosAberto] = useState(false)

  useHolofote()
  const sujo = ficha !== null && JSON.stringify(ficha) !== original

  const aplicar = (f: Ficha, novoSha = '') => {
    setFicha(f)
    setOriginal(JSON.stringify(f))
    setSha(novoSha)
  }

  // Carga inicial: se já tem token salvo, tenta entrar direto.
  useEffect(() => {
    ;(async () => {
      const token = tokenSalvo()
      const repo = detectarRepo()
      if (token && repo) {
        try {
          const usuario = await entrar(token, repo)
          const { ficha: f, sha: s } = await carregarDoRepo(token, repo)
          setSessao({ token, repo, usuario })
          aplicar(f, s)
          return
        } catch {
          /* cai pra versão pública */
        }
      }
      try {
        aplicar(await carregarPublico())
      } catch (e) {
        setErroCarga(e instanceof Error ? e.message : String(e))
      }
    })()
  }, [])

  useEffect(() => {
    const f = () => setAba(abaDoHash())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])

  useEffect(() => {
    if (!sujo) return
    const f = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', f)
    return () => window.removeEventListener('beforeunload', f)
  }, [sujo])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4500)
    return () => clearTimeout(t)
  }, [aviso])

  useEffect(() => {
    if (ficha) document.title = `${ficha.personagem.nome} · Ficha`
  }, [ficha?.personagem.nome])

  const update = useCallback((mut: (d: Ficha) => void) => {
    setFicha((f) => {
      if (!f) return f
      const d = structuredClone(f)
      mut(d)
      return d
    })
  }, [])

  const registrarRolagem = useCallback((r: Rolagem) => {
    setHistorico((h) => [r, ...h].slice(0, 30))
    setDadosAberto(true)
  }, [])

  const ctx = useMemo<FichaCtx | null>(
    () => (ficha ? { ficha, editando, update, registrarRolagem } : null),
    [ficha, editando, update, registrarRolagem],
  )

  const fazerLogin = async (token: string, repo: RepoInfo) => {
    const usuario = await entrar(token, repo)
    const { ficha: f, sha: s } = await carregarDoRepo(token, repo)
    salvarToken(token)
    salvarRepo(repo)
    setSessao({ token, repo, usuario })
    aplicar(f, s)
    setMostrarLogin(false)
    setEditando(true)
    setAviso({ tipo: 'ok', texto: `Bem-vindo, ${usuario.login}! Modo edição ligado.` })
  }

  const sair = () => {
    if (sujo && !confirm('Você tem mudanças não salvas. Sair mesmo assim?')) return
    esquecerToken()
    setSessao(null)
    setEditando(false)
    carregarPublico().then((f) => aplicar(f))
  }

  const salvar = async () => {
    if (!sessao || !ficha) return
    setSalvando(true)
    try {
      const novoSha = await salvarNoRepo(sessao.token, sessao.repo, ficha, sha, `Atualiza ficha de ${ficha.personagem.nome} pelo site`)
      setSha(novoSha)
      setOriginal(JSON.stringify(ficha))
      setAviso({ tipo: 'ok', texto: 'Salvo! O site público atualiza em 1 ou 2 minutos.' })
    } catch (e) {
      setAviso({ tipo: 'erro', texto: e instanceof Error ? e.message : String(e) })
    } finally {
      setSalvando(false)
    }
  }

  const descartar = () => {
    if (!confirm('Descartar todas as mudanças não salvas?')) return
    setFicha(JSON.parse(original) as Ficha)
  }

  const exportar = () => {
    if (!ficha) return
    const blob = new Blob([JSON.stringify(ficha, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `ficha-${ficha.personagem.nome.toLowerCase().replace(/\s+/g, '-')}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importar = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    input.onchange = async () => {
      const arq = input.files?.[0]
      if (!arq) return
      try {
        const f = JSON.parse(await arq.text()) as Ficha
        if (!f.personagem || !f.skills) throw new Error('Esse arquivo não parece uma ficha.')
        setFicha(f)
        setAviso({ tipo: 'ok', texto: 'Ficha importada. Confira e clique em Salvar.' })
      } catch (e) {
        setAviso({ tipo: 'erro', texto: e instanceof Error ? e.message : String(e) })
      }
    }
    input.click()
  }

  if (erroCarga)
    return (
      <div className="tela-centro">
        <p>😵 {erroCarga}</p>
      </div>
    )
  if (!ficha || !ctx)
    return (
      <div className="tela-centro">
        <Tempestade />
        <div className="carregando">
          <Zap size={56} />
        </div>
      </div>
    )

  return (
    <Ctx.Provider value={ctx}>
      <MotionConfig reducedMotion="user">
      <div className={`app ${editando ? 'modo-edicao' : ''}`}>
        <Tempestade />
        <header className="topo">
          <a className="topo-marca" href="#ficha">
            <span className="marca-icone">
              <Zap size={18} strokeWidth={2.5} />
            </span>
            <span className="marca-texto">{ficha.personagem.nome.split(' ')[0]}</span>
          </a>
          <nav className="abas">
            {ABAS.map((a) => (
              <a key={a.id} href={`#${a.id}`} className={`aba ${aba === a.id ? 'ativa' : ''}`}>
                {aba === a.id && (
                  <motion.span
                    layoutId="aba-pilula"
                    className="aba-pilula"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <a.Icone size={16} className="aba-icone" />
                <span className="aba-nome">{a.nome}</span>
              </a>
            ))}
          </nav>
          <div className="topo-acoes">
            {sessao ? (
              <>
                <button className={`btn ${editando ? 'ativo' : ''}`} onClick={() => setEditando(!editando)}>
                  {editando ? <Eye size={16} /> : <Pencil size={16} />} {editando ? 'Ver' : 'Editar'}
                </button>
                <div className="usuario" title={`${sessao.usuario.login} · ${sessao.repo.dono}/${sessao.repo.repo}`}>
                  {sessao.usuario.avatar && <img src={sessao.usuario.avatar} alt="" />}
                  <button className="btn-icone" onClick={sair} title="Sair" aria-label="Sair">
                    <LogOut size={15} />
                  </button>
                </div>
              </>
            ) : (
              <button className="btn btn-entrar" onClick={() => setMostrarLogin(true)}>
                <KeyRound size={16} /> Entrar
              </button>
            )}
          </div>
        </header>

        <AnimatePresence>
        {editando && (
          <motion.div
            className="barra-edicao"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <span className={`barra-edicao-txt ${sujo ? 'sujo' : ''}`}>
              {sujo ? <span className="ponto-vivo amarelo" /> : <CircleCheck size={16} />}
              {sujo ? 'Mudanças não salvas' : 'Tudo salvo'}
            </span>
            <div className="barra-edicao-acoes">
              <button className="btn-link" onClick={exportar}>
                <Download size={14} /> exportar
              </button>
              <button className="btn-link" onClick={importar}>
                <Upload size={14} /> importar
              </button>
              <button className="btn" onClick={descartar} disabled={!sujo}>
                <Undo2 size={16} /> Descartar
              </button>
              <button className={`btn primario ${sujo ? 'pulsando' : ''}`} onClick={salvar} disabled={!sujo || salvando}>
                <Save size={16} /> {salvando ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>

        <main className="conteudo">
          <Hero />
          <AnimatePresence mode="wait">
            <motion.div
              key={aba}
              className="pagina"
              initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              {aba === 'ficha' && (
                <>
                  <Atributos />
                  <Inventario />
                </>
              )}
              {aba === 'skills' && <Skills />}
              {aba === 'dano' && <Dano />}
              {aba === 'pericias' && <Pericias />}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="rodape">
          {!editando && (
            <button className="btn-link" onClick={exportar}>
              <Download size={14} /> baixar ficha (JSON)
            </button>
          )}
        </footer>

        <Dados
          historico={historico}
          onRolar={registrarRolagem}
          onLimpar={() => setHistorico((h) => h.slice(0, 1))}
          aberto={dadosAberto}
          setAberto={setDadosAberto}
        />

        <AnimatePresence>
          {mostrarLogin && <Login onEntrar={fazerLogin} onFechar={() => setMostrarLogin(false)} />}
        </AnimatePresence>
        <AnimatePresence>
          {aviso && (
            <motion.div
              key={aviso.texto}
              className={`toast ${aviso.tipo}`}
              initial={{ opacity: 0, y: 30, scale: 0.9, x: '-50%' }}
              animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
              exit={{ opacity: 0, y: 20, scale: 0.95, x: '-50%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            >
              {aviso.tipo === 'ok' ? <CircleCheck size={18} /> : <TriangleAlert size={18} />}
              {aviso.texto}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </MotionConfig>
    </Ctx.Provider>
  )
}
