import type { Ficha } from './types'

/**
 * Onde a ficha fica guardada no GitHub.
 * Se o site estiver em https://<dono>.github.io/<repo>/ isso é detectado sozinho.
 * Se usar domínio próprio, preencha DONO e REPO aqui.
 */
const DONO = ''
const REPO = ''
const BRANCH = 'main'
export const CAMINHO_DADOS = 'public/data/ficha.json'

export interface RepoInfo {
  dono: string
  repo: string
  branch: string
}

const LS_TOKEN = 'rpg.github.token'
const LS_REPO = 'rpg.github.repo'

export function detectarRepo(): RepoInfo | null {
  const salvo = localStorage.getItem(LS_REPO)
  if (salvo) {
    try {
      return JSON.parse(salvo) as RepoInfo
    } catch {
      /* ignora */
    }
  }
  if (DONO && REPO) return { dono: DONO, repo: REPO, branch: BRANCH }
  const m = location.hostname.match(/^([^.]+)\.github\.io$/i)
  if (m) {
    const seg = location.pathname.split('/').filter(Boolean)[0]
    return { dono: m[1], repo: seg ?? `${m[1]}.github.io`, branch: BRANCH }
  }
  return null
}

export function salvarRepo(r: RepoInfo) {
  localStorage.setItem(LS_REPO, JSON.stringify(r))
}

export const tokenSalvo = () => localStorage.getItem(LS_TOKEN)
export const salvarToken = (t: string) => localStorage.setItem(LS_TOKEN, t)
export const esquecerToken = () => localStorage.removeItem(LS_TOKEN)

/** Versão pública, servida junto com o site (só leitura). */
export async function carregarPublico(): Promise<Ficha> {
  const r = await fetch(`${import.meta.env.BASE_URL}data/ficha.json?t=${Date.now()}`, {
    cache: 'no-store',
  })
  if (!r.ok) throw new Error(`Não consegui carregar a ficha (${r.status})`)
  return (await r.json()) as Ficha
}

function headers(token: string) {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
  }
}

const toB64 = (s: string) => {
  const bytes = new TextEncoder().encode(s)
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin)
}
const fromB64 = (b: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, '')), (c) => c.charCodeAt(0)))

export interface Usuario {
  login: string
  avatar: string
}

/** Confere o token: precisa conseguir escrever no repositório. */
export async function entrar(token: string, repo: RepoInfo): Promise<Usuario> {
  const u = await fetch('https://api.github.com/user', { headers: headers(token) })
  if (u.status === 401) throw new Error('Token inválido ou expirado.')
  const r = await fetch(`https://api.github.com/repos/${repo.dono}/${repo.repo}`, {
    headers: headers(token),
  })
  if (r.status === 404)
    throw new Error(`Esse token não enxerga o repositório ${repo.dono}/${repo.repo}.`)
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status}.`)
  const info = (await r.json()) as { permissions?: { push?: boolean } }
  if (info.permissions && !info.permissions.push)
    throw new Error('Esse token só pode ler. Dê permissão "Contents: Read and write".')
  const user = u.ok ? ((await u.json()) as { login: string; avatar_url: string }) : null
  return { login: user?.login ?? 'token', avatar: user?.avatar_url ?? '' }
}

/** Versão mais nova direto do repositório (com o sha pra poder salvar). */
export async function carregarDoRepo(
  token: string,
  repo: RepoInfo,
): Promise<{ ficha: Ficha; sha: string }> {
  const r = await fetch(
    `https://api.github.com/repos/${repo.dono}/${repo.repo}/contents/${CAMINHO_DADOS}?ref=${repo.branch}&t=${Date.now()}`,
    { headers: headers(token), cache: 'no-store' },
  )
  if (!r.ok) throw new Error(`Não consegui ler a ficha do repositório (${r.status}).`)
  const j = (await r.json()) as { content: string; sha: string }
  return { ficha: JSON.parse(fromB64(j.content)) as Ficha, sha: j.sha }
}

export async function salvarNoRepo(
  token: string,
  repo: RepoInfo,
  ficha: Ficha,
  sha: string,
  mensagem: string,
): Promise<string> {
  const r = await fetch(
    `https://api.github.com/repos/${repo.dono}/${repo.repo}/contents/${CAMINHO_DADOS}`,
    {
      method: 'PUT',
      headers: { ...headers(token), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: mensagem,
        content: toB64(JSON.stringify(ficha, null, 2) + '\n'),
        sha,
        branch: repo.branch,
      }),
    },
  )
  if (r.status === 409)
    throw new Error('A ficha mudou no GitHub enquanto você editava. Recarregue e tente de novo.')
  if (!r.ok) throw new Error(`GitHub recusou salvar (${r.status}).`)
  const j = (await r.json()) as { content: { sha: string } }
  return j.content.sha
}
