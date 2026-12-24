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
yarn test       # roda os testes e falha se a cobertura ficar abaixo de 99%
yarn coverage   # o mesmo, e gera o relatório detalhado em coverage/index.html
yarn test:watch # roda os testes a cada alteração, sem medir a cobertura
yarn lint       # roda o ESLint (com Prettier)
yarn typecheck  # checa os tipos com o TypeScript
```

## Regras de negócio

Tela inicial (`src/pages/Dashboard`):

- A busca é feita pelo nome completo do repositório, no formato `autor/nome`
  (por exemplo `facebook/react`). O app consulta `repos/autor/nome` na API do
  GitHub.
- Se o campo estiver vazio, o app não consulta a API e mostra a mensagem
  "Digite o autor/nome do repositório".
- Se a consulta falhar (repositório não existe, sem internet, limite da API), o
  app mostra "erro na busca por esse repositório". A lista não muda e o texto
  digitado continua no campo.
- Se a consulta der certo, o repositório entra no fim da lista, o campo é
  limpo e a mensagem de erro some.
- Um repositório que já está na lista não é adicionado de novo.
- A lista fica salva no navegador (`localStorage`, chave
  `@GithubExplorer:repositories`) e é carregada quando o app abre. Sem nada
  salvo, a lista começa vazia.
- Cada item mostra a foto do dono, o nome completo e a descrição, e leva para
  a página do repositório (`/repository/autor/nome`).

Página do repositório (`src/pages/Repository`):

- O repositório é definido pelo endereço: `/repository/autor/nome`
  (`src/routes`). A página funciona mesmo que o repositório não esteja na
  lista salva.
- Ao abrir, o app consulta os dados do repositório (`repos/autor/nome`) e as
  issues (`repos/autor/nome/issues`).
- Os dados aparecem quando a consulta termina: foto do dono, nome completo,
  descrição e os números de stars, forks e issues abertas. Enquanto isso só
  aparece o cabeçalho.
- Cada issue mostra o título e o usuário que abriu, e leva para a issue no
  GitHub.
- O link "Voltar" leva para a tela inicial.

Geral:

- Todas as consultas vão para `https://api.github.com`, sem autenticação
  (`src/services/api.ts`).

## Observações

- A API do GitHub é usada sem autenticação, então existe um limite de
  requisições por hora.
- O `tsc` é o do TypeScript 7 (pacote `@typescript/native`). O pacote
  `typescript` aponta para o `@typescript/typescript6` porque o
  `typescript-eslint` ainda precisa da API JavaScript do TypeScript 6.
