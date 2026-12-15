# Surfloop

Marketplace de material de surf e desportos de prancha em segunda mão (Portugal).
Next.js 16 + Supabase (base de dados, contas, fotos, chat em tempo real) + Vercel. Mapa com OpenStreetMap/Leaflet. PWA.

## O que tem
- Explorar com categorias, pesquisa, distrito, marca (portuguesas à parte), estado, preço, ordenação "Baixaram mais primeiro"
- Filtros por categoria (medidas da prancha com sliders, tails com desenhos, material, fatos, quilhas, leashes, etc.)
- Mapa real com pins de preço e agrupamento
- Contas (email + palavra-passe; Google opcional)
- Publicar, editar, baixar preço, marcar como vendido e apagar anúncios, com até 8 fotos
- Chat comprador–vendedor em tempo real, favoritos, pesquisas guardadas
- Página de cada anúncio com pré-visualização para partilhar no WhatsApp/Instagram
- Instalável no telemóvel (PWA)

## Pôr a funcionar
1. Supabase: criar projeto, abrir SQL Editor e correr `supabase/schema.sql`.
2. Supabase > Authentication > Sign In / Providers > Email: desligar "Confirm email" (o email grátis do Supabase só envia para a equipa).
3. Vercel: importar este repositório e pôr as variáveis de `.env.example`.
4. Supabase > Authentication > URL Configuration: Site URL = endereço do site no Vercel.

## Desenvolvimento
```
npm install
cp .env.example .env.local   # e preencher
npm run dev
```
