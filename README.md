# ⚡ Ficha de RPG — Kaminari Azumi

Site da ficha do personagem, feito em **TypeScript + React + Vite**.
Qualquer pessoa pode **ver** a ficha. Quem **entra** com um token do GitHub pode **editar e salvar**.

## Como funciona

- A ficha inteira fica em [`public/data/ficha.json`](public/data/ficha.json) (veio da planilha `azumi.xlsx`).
- As contas (Destreza final, rolagens de dano, totais das perícias, regra do HP) são calculadas pelo site, igual à planilha.
- Ao clicar em **Salvar**, o site faz um commit nesse JSON pelo próprio GitHub. O GitHub Actions publica de novo e em 1–2 minutos todo mundo vê a versão nova.
- Como cada salvamento é um commit, dá pra ver o histórico e desfazer qualquer mudança pelo GitHub.

## Publicar (uma vez só)

1. Crie um repositório **público** no GitHub (este é o `azumi-in-rpg`) e suba estes arquivos na branch `main`.
2. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Espere o Actions terminar (aba **Actions**). O site fica em `https://azumiw.github.io/azumi-in-rpg/`.

## Entrar pra editar

1. Crie um token em <https://github.com/settings/personal-access-tokens/new>:
   - **Repository access:** Only select repositories → o repositório do site
   - **Permissions → Repository permissions → Contents:** Read and write
2. No site, clique em **🔑 Entrar** e cole o token. Ele fica salvo só no seu navegador (clique em **sair** pra apagar).

O token só consegue mexer nesse repositório. Não compartilhe ele.

## Rodar no computador

```bash
npm install
npm run dev
```

## Extras

- 🎲 Rolador de dados (canto inferior direito) e botão de rolar em cada skill/ataque.
- Exportar/importar a ficha em JSON (backup).
- Usando domínio próprio? Preencha `DONO` e `REPO` em `src/github.ts`.
