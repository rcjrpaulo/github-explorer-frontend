# GitHub Explorer

Projeto de estudo feito em 2020 durante o bootcamp da Rocketseat: uma aplicação
React para explorar repositórios do GitHub.

- Busca um repositório pelo nome (`autor/nome`) na API pública do GitHub.
- Guarda a lista de repositórios pesquisados no `localStorage`.
- Mostra a página de detalhes do repositório (stars, forks, issues abertas) com
  a lista de issues.

O código foi atualizado em dezembro de 2026 para as versões atuais das
ferramentas (o projeto original usava Create React App 3, React 16 e
TypeScript 3.7). As telas e funcionalidades continuam as mesmas.

## Stack

- [Vite](https://vite.dev/) 8
- [React](https://react.dev/) 19 + [TypeScript](https://www.typescriptlang.org/) 7
- [React Router](https://reactrouter.com/) 8
- [styled-components](https://styled-components.com/) 6 e
  [polished](https://polished.js.org/) 4
- [axios](https://axios-http.com/) 1
- [ESLint](https://eslint.org/) 10 (flat config) + [Prettier](https://prettier.io/) 3
- [Vitest](https://vitest.dev/) 5 + Testing Library

## Como rodar

Requisitos: Node.js 24 (ou 22.22+) e Yarn 1.22.

```bash
yarn install
yarn dev
```

A aplicação abre em http://localhost:5173.

## Outros comandos

```bash
yarn build      # checa os tipos e gera a versão de produção em dist/
yarn preview    # serve a versão de produção gerada em dist/
yarn test       # roda os testes
yarn lint       # roda o ESLint (com Prettier)
yarn typecheck  # checa os tipos com o TypeScript
```

## Observações

- A API do GitHub é usada sem autenticação, então existe um limite de
  requisições por hora.
- O `tsc` é o do TypeScript 7 (pacote `@typescript/native`). O pacote
  `typescript` aponta para o `@typescript/typescript6` porque o
  `typescript-eslint` ainda precisa da API JavaScript do TypeScript 6.
