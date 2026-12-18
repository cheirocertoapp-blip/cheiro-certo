# Cheiro Certo — MVP inicial

Aplicação web instalável (PWA em preparação) para pesquisar perfumes, definir um preço-alvo e abrir o anúncio original.

## O que já está neste primeiro pacote
- Interface responsiva com identidade visual preta, dourada e verde.
- Pesquisa inicial conectada ao endpoint de busca do Mercado Livre.
- Resultados com preço e link direto para o anúncio.
- Cadastro local de preço desejado (neste protótipo fica salvo no navegador).
- Estrutura inicial de tabelas Supabase para alertas e histórico.
- Endpoint Netlify para manter chamadas de API fora do navegador.

## O que ainda NÃO está ativo
- Monitoramento em segundo plano e notificações push.
- Persistência de alertas por conta de usuário no Supabase.
- Integrações Amazon e Época Cosméticos.
- Verificação automática de autenticidade/originalidade.
Esses recursos dependem de acesso autorizado às fontes, configuração de contas e implementação da rotina agendada.

## Rodar no Windows
1. Instale Node.js LTS.
2. Extraia o ZIP.
3. Abra a pasta `cheiro-certo` no VS Code.
4. No terminal, execute:
   ```bash
   npm install
   npm run dev
   ```
5. Para testar a função Netlify localmente, instale a CLI e use:
   ```bash
   npm install -g netlify-cli
   netlify dev
   ```
   A pesquisa `/api/mercadolivre-search` é servida pela função Netlify.

## Publicar no Netlify
1. Envie os arquivos deste projeto para um repositório NOVO no GitHub.
2. No Netlify, importe esse repositório.
3. Build command: `npm run build`; publish directory: `dist`.
4. Configure variáveis de ambiente somente quando necessário. Nunca publique tokens privados no frontend.

## Supabase
Crie um projeto Supabase separado para o Cheiro Certo. Revise `supabase/schema.sql` e execute no SQL Editor desse projeto novo. Não reutilize nem sobrescreva o banco do Desejo Secreto.

## Fontes
- Mercado Livre: primeira integração de pesquisa. A disponibilidade e os limites da API podem mudar; se a consulta exigir autenticação, configure um token válido em `MERCADOLIVRE_ACCESS_TOKEN` no Netlify.
- Amazon: integrar depois por programa/API oficial elegível (por exemplo, Product Advertising API, conforme aprovação e requisitos).
- Época Cosméticos: integrar depois que houver feed, API ou autorização de acesso apropriada.

## Importante
A pesquisa inicial não garante que o perfume seja original. O app mostra informações disponibilizadas pelo anúncio; o usuário deve conferir vendedor, reputação, nota fiscal, procedência, política de devolução e preço final com frete.
