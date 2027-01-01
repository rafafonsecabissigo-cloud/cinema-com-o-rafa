# Cinema com o Rafa

Site de críticas e listas de cinema, feito em Next.js e publicado na Vercel
em https://www.cinemacomorafa.com.br (endereço antigo: https://cinema-com-o-rafa.vercel.app).
O domínio fica em `SITE_URL`, em `lib/site.js`. Cada alteração na branch `main` gera um
novo deploy automaticamente.

## Diário atualizado sozinho

Os filmes que você registra no diário do Letterboxd entram no site sem exportar nada.
A tarefa `.github/workflows/letterboxd.yml` roda duas vezes por dia (03h17 e 15h17 de
Brasília): lê o feed público do perfil (`usuario` em `letterboxd/config.json`),
acrescenta os filmes novos em `letterboxd/diary.csv`, atualiza as listas do diário
(como "Filmes Assistidos em 2027") e salva na `main`. A Vercel publica em seguida.

- Para atualizar na hora: no GitHub, aba **Actions** → **Atualizar com o Letterboxd** →
  **Run workflow**.
- Título em português e pôster vêm do TMDB quando o segredo `TMDB_API_KEY` está em
  **Settings → Secrets and variables → Actions**. Sem ele, usa o pôster do Letterboxd.
- O feed só tem o diário. Listas montadas à mão (rankings, "Filmes que Mudaram a
  Percepção da Vida") continuam vindo da exportação, como explicado abaixo.
- À mão, no computador: `npm run letterboxd` e depois `npm run listas`.
- Ano novo: acrescente em `letterboxd/config.json` uma lista com `"diario": 2028`,
  copiando a de 2027.

## Atualizar as listas com o Letterboxd

As listas do site saem dos arquivos que o Letterboxd exporta. Não precisa
editar nenhum JSON à mão.

1. No Letterboxd, exporte os dados: **Settings → Data → Export your data**
   (vem um `.zip`). Dá também para exportar uma lista só, na página dela.
2. Pegue do `.zip` os arquivos que mudaram e envie para a pasta
   [`letterboxd/`](letterboxd) do GitHub (**Add file → Upload files**),
   substituindo os antigos e mantendo os mesmos nomes:

   | Arquivo no repositório | O que alimenta no site |
   | --- | --- |
   | `letterboxd/diary.csv` | Filmes Assistidos em 2026 (datas, notas, revisões) |
   | `letterboxd/ratings.csv` | Notas do "2026 Rankeado" |
   | `letterboxd/lists/the-films-ive-watched-in-2026.csv` | Links dos filmes assistidos |
   | `letterboxd/lists/films-that-changed-the-way-i-see-life.csv` | Filmes que Mudaram a Percepção da Vida |
   | `letterboxd/lists/watch-in-27.csv` | Filmes que quero ver em 2027 |
   | `letterboxd/lists/2026-ranked-best-to-worst.csv` | 2026 Rankeado |

3. Pronto: no deploy, a Vercel roda `scripts/atualizar-listas.mjs`, que
   monta `data/lists.json` a partir desses arquivos.

> **Atenção:** o repositório é público. O `diary.csv` original do Letterboxd
> tem a coluna **Tags** (com nomes de amigos e anotações pessoais). O site não
> usa essa coluna. Se não quiser que ela fique visível no GitHub, apague-a
> antes de enviar o arquivo. A versão que está aqui já foi enviada sem ela.

### Pôsteres automáticos (TMDB)

Se a Vercel tiver a sua chave do TMDB, o script busca sozinho o pôster de
cada filme novo, pelo nome e ano do Letterboxd. Para ativar, uma vez só:

1. Em https://www.themoviedb.org/settings/api, copie a **API Key** (a curta).
2. Na Vercel: projeto → **Settings → Environment Variables** → adicione
   `TMDB_API_KEY` com essa chave e salve.

Sem a chave, os filmes novos aparecem com a inicial no lugar do pôster, e o
resto funciona normalmente. Os pôsteres que já estão no site continuam lá.

### Título em português (e pôster manual)

Filmes novos aparecem com o título do Letterboxd. Para trocar pelo título em
português, ou para escolher outro pôster, edite `letterboxd/titulos.json`:

```json
{
  "Rope": "Festim Diabólico",
  "Good Time": { "titulo": "Bom Comportamento", "poster": "https://image.tmdb.org/t/p/w342/....jpg" }
}
```

Use o nome exatamente como aparece no Letterboxd. Se dois filmes têm o
mesmo nome, ponha o ano: `"Whiplash (2013)"`. Os filmes que já estavam no
site mantêm o título e o pôster que já tinham.

### Nova lista

Exporte a lista, envie o CSV para `letterboxd/lists/` e acrescente uma
entrada em `letterboxd/config.json`:

```json
{ "slug": "nome-da-lista-no-site", "arquivo": "lists/arquivo.csv", "categoria": "Temporada 2027" }
```

A lista é criada com o nome e a descrição do Letterboxd. Depois dá para
ajustar título, citação e descrição em `data/lists.json`.

A capa de cada lista é uma cena do 1º filme dela, tirada do TMDB (na lista
do diário, do filme visto mais recentemente). Ela muda sozinha no próximo
build quando o 1º filme muda. Precisa da `TMDB_API_KEY`, como os pôsteres.
`"notas": true` mostra a sua nota em cada filme, e `"diario": 2027` monta a
lista a partir do diário daquele ano, agrupada por mês.

### Lista de estreias aguardadas

"Mais aguardados de 2027" não vem do Letterboxd: ela fica só em `data/lists.json`,
com `"layout": "estreias"`. Cada filme tem foto, data de estreia no Brasil, direção,
elenco e sinopse. Quando uma data for confirmada, preencha `releaseDate`
(`"2027-10-14"`) e mude o filme de lugar na lista.

## Críticas

Ficam em `data/reviews.json`. Cada crítica tem `slug`, `title`, `year`,
`director`, `watchedDate` (AAAA-MM-DD, define a ordem das "Últimas
Críticas"), `rating`, `posterImage`, `heroImage`, `summary`, `textPT` e
`textEN`. Sem `textEN`, a crítica aparece só em português, sem o seletor de
idioma.

## Formulário de contato

Sem configuração nenhuma, o botão "Enviar mensagem" abre o app de e-mail do
visitante com a mensagem pronta para cinemacomorafa@gmail.com. Para receber
as mensagens direto, sem o visitante sair do site, crie um formulário grátis
em https://formspree.io e, na Vercel, adicione a variável de ambiente
`NEXT_PUBLIC_FORMSPREE_ENDPOINT` com o endereço do formulário.

## Rodar no computador

```bash
npm install
npm run dev
```

`npm run listas` atualiza as listas sem precisar rodar o site.
