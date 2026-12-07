import { useState } from 'react'
import { detectarRepo, type RepoInfo } from '../github'

interface Props {
  onEntrar: (token: string, repo: RepoInfo) => Promise<void>
  onFechar: () => void
}

export function Login({ onEntrar, onFechar }: Props) {
  const detectado = detectarRepo()
  const [token, setToken] = useState('')
  const [repoTxt, setRepoTxt] = useState(detectado ? `${detectado.dono}/${detectado.repo}` : '')
  const [branch, setBranch] = useState(detectado?.branch ?? 'main')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    const [dono, repo] = repoTxt.trim().split('/')
    if (!dono || !repo) {
      setErro('Escreva o repositório como dono/nome.')
      return
    }
    setCarregando(true)
    setErro('')
    try {
      await onEntrar(token.trim(), { dono, repo, branch: branch.trim() || 'main' })
    } catch (err) {
      setErro(err instanceof Error ? err.message : String(err))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="modal-fundo" onClick={onFechar}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={enviar}>
        <h2>⚡ Entrar pra editar</h2>
        <p className="legenda">
          O site guarda a ficha no seu repositório do GitHub. Pra editar, cole um <strong>token</strong> com permissão
          de escrita nesse repositório. Ele fica salvo só neste navegador.
        </p>
        <label>
          Token do GitHub
          <input
            className="campo"
            type="password"
            autoComplete="current-password"
            placeholder="github_pat_…"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
          />
        </label>
        <div className="linha-2">
          <label>
            Repositório
            <input className="campo" placeholder="usuario/repo" value={repoTxt} onChange={(e) => setRepoTxt(e.target.value)} required />
          </label>
          <label>
            Branch
            <input className="campo" value={branch} onChange={(e) => setBranch(e.target.value)} />
          </label>
        </div>
        <details className="ajuda">
          <summary>Como criar o token?</summary>
          <ol>
            <li>
              Abra{' '}
              <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
                github.com/settings/personal-access-tokens/new
              </a>
            </li>
            <li>Em "Repository access", escolha "Only select repositories" e marque o repositório do site.</li>
            <li>Em "Permissions → Repository permissions", ponha "Contents" em "Read and write".</li>
            <li>Gere, copie e cole aqui.</li>
          </ol>
        </details>
        {erro && <div className="erro-msg">{erro}</div>}
        <div className="modal-acoes">
          <button type="button" className="btn" onClick={onFechar}>
            Cancelar
          </button>
          <button className="btn primario" disabled={carregando}>
            {carregando ? 'Conferindo…' : 'Entrar'}
          </button>
        </div>
      </form>
    </div>
  )
}
