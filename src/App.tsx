import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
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
import { Raio } from './components/fx/Efeitos'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { CircleCheck, Download, Eye, KeyRound, LogOut, Pencil, Save, TriangleAlert, Undo2, Upload } from 'lucide-react'

const ABAS = [
  { id: 'ficha', nome: 'Ficha' },
  { id: 'skills', nome: 'Skills' },
  { id: 'dano', nome: 'Dano' },
  { id: 'pericias', nome: 'Perícias' },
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
  const [raio, setRaio] = useState(0)
  const ultimoRaio = useRef(0)
  const conteudoRef = useRef<HTMLElement>(null)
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

  // Troca de aba: a página nova entra cortada na diagonal (View Transitions, com fallback sem animação).
  useEffect(() => {
    const f = () => {
      const nova = abaDoHash()
      const trocar = () => {
        flushSync(() => setAba(nova))
        const el = conteudoRef.current
        if (el) {
          const topo = el.getBoundingClientRect().top + window.scrollY - 72
          if (window.scrollY > topo) window.scrollTo({ top: topo })
        }
      }
      const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (document.startViewTransition && !reduzir) document.startViewTransition(trocar)
      else trocar()
    }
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
    // um raio por rolagem, no máximo um a cada 450ms
    const agora = Date.now()
    if (agora - ultimoRaio.current > 450) {
      ultimoRaio.current = agora
      setRaio(agora)
    }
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
        <span className="kanji-carga" aria-hidden>雷</span>
        <p>{erroCarga}</p>
      </div>
    )
  if (!ficha || !ctx)
    return (
      <div className="tela-centro" aria-busy="true">
        <span className="kanji-carga pulsa" aria-hidden>雷</span>
        <span className="sr-only">Carregando a ficha…</span>
      </div>
    )

  const [primeiro, ...resto] = ficha.personagem.nome.split(' ')

  return (
    <Ctx.Provider value={ctx}>
      <MotionConfig reducedMotion="user">
        <div className={`app ${editando ? 'modo-edicao' : ''}`}>
          <a className="pular" href="#conteudo">
            Pular para o conteúdo
          </a>
          <header className="topo">
            <a className="topo-marca" href="#ficha" aria-label={`${ficha.personagem.nome}: início`}>
              <span className="topo-kanji" aria-hidden>
                雷
              </span>
              <span className="topo-nome">
                {primeiro}
                {resto.length > 0 && <span className="topo-nome-2"> {resto.join(' ')}</span>}
              </span>
            </a>
            <nav className="abas" aria-label="Seções da ficha">
              {ABAS.map((a, i) => (
                <a
                  key={a.id}
                  href={`#${a.id}`}
                  className={`aba ${aba === a.id ? 'ativa' : ''}`}
                  aria-current={aba === a.id ? 'page' : undefined}
                >
                  {aba === a.id && (
                    <motion.span
                      layoutId="aba-marca"
                      className="aba-marca"
                      transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }}
                    />
                  )}
                  <span className="aba-num">0{i + 1}</span>
                  <span className="aba-nome">{a.nome}</span>
                </a>
              ))}
            </nav>
            <div className="topo-acoes">
              {sessao ? (
                <>
                  <button className={`btn ${editando ? 'ativo' : ''}`} onClick={() => setEditando(!editando)}>
                    {editando ? <Eye size={16} /> : <Pencil size={16} />}
                    <span className="btn-txt">{editando ? 'Ver' : 'Editar'}</span>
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
                  <KeyRound size={15} /> <span className="btn-txt">Entrar</span>
                </button>
              )}
            </div>
          </header>

          <AnimatePresence>
            {editando && (
              <motion.div
                className="barra-edicao"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
                transition={{ duration: 0.24, ease: [0.19, 1, 0.22, 1] }}
              >
                <span className={`barra-edicao-txt ${sujo ? 'sujo' : ''}`} role="status">
                  {sujo ? <span className="ponto-sujo" /> : <CircleCheck size={16} />}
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
                  <button className="btn primario" onClick={salvar} disabled={!sujo || salvando}>
                    <Save size={16} /> {salvando ? 'Salvando…' : 'Salvar'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <main id="conteudo" tabIndex={-1}>
            <Hero />
            <section ref={conteudoRef} className="pagina" aria-label={ABAS.find((a) => a.id === aba)?.nome}>
              {aba === 'ficha' && (
                <>
                  <Atributos />
                  <Inventario />
                </>
              )}
              {aba === 'skills' && <Skills />}
              {aba === 'dano' && <Dano />}
              {aba === 'pericias' && <Pericias />}
            </section>
          </main>

          <footer className="rodape">
            <div className="rodape-linha">
              <span>
                {ficha.personagem.titulo || 'Ficha de personagem'} · {ficha.skills.length} skills · {ficha.ataques.length}{' '}
                rolagens prontas
              </span>
              {!editando && (
                <button className="btn-link" onClick={exportar}>
                  <Download size={14} /> baixar ficha (JSON)
                </button>
              )}
            </div>
            <div className="rodape-marca" aria-hidden>
              <span className="rodape-palavra">{primeiro}</span>
              <span className="rodape-kanji">雷</span>
            </div>
          </footer>

          <Dados
            historico={historico}
            onRolar={registrarRolagem}
            onLimpar={() => setHistorico((h) => h.slice(0, 1))}
            aberto={dadosAberto}
            setAberto={setDadosAberto}
          />
          <Raio disparo={raio} />

          <AnimatePresence>
            {mostrarLogin && <Login onEntrar={fazerLogin} onFechar={() => setMostrarLogin(false)} />}
          </AnimatePresence>
          <div className="toast-area" aria-live="polite">
            <AnimatePresence>
              {aviso && (
                <motion.div
                  key={aviso.texto}
                  className={`toast ${aviso.tipo}`}
                  initial={{ opacity: 0, y: '100%' }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                >
                  {aviso.tipo === 'ok' ? <CircleCheck size={18} /> : <TriangleAlert size={18} />}
                  {aviso.texto}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </MotionConfig>
    </Ctx.Provider>
  )
}
