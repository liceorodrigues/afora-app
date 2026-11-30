# AFORA · app mobile

Implementação do design **AFORA App** (Claude Design, `project/AFORA App.dc.html`) como um
**aplicativo web instalável (PWA)** para celular — Android e iPhone.

- Tela cheia no celular, respeitando notch / barra de status / barra de gestos (safe areas).
- Instalável na tela inicial, com ícone e splash AFORA; abre como app (sem barra do navegador).
- Funciona **offline** depois do primeiro acesso (service worker com todas as imagens e fontes).
- Botão/gesto **voltar** do Android fecha a tela atual (evento, compra, mapa, folhas…), como num app nativo.
- Conta, ingressos, favoritos, benefícios resgatados e assinatura ficam **salvos no aparelho**.
- “Adicionar à agenda” gera um arquivo de calendário (.ics) que abre na agenda do celular.
- “Compartilhar” usa a folha de compartilhamento nativa; “Copiar código” copia de verdade.

## Rodar

```bash
cd app
npm install
npm run dev        # abre em http://localhost:5173 e na rede local (use o IP no celular, mesma Wi-Fi)
npm run build      # gera app/dist (estático)
npm run preview    # serve o build
```

## Publicar e instalar no celular

`app/dist` é um site estático: pode ser hospedado em qualquer lugar (GitHub Pages, Netlify, Vercel,
servidor próprio), inclusive em subpasta. Precisa de **HTTPS** para instalar e funcionar offline.

**No ar:** https://liceorodrigues.github.io/afora-app/ (QR code em `afora-qr.png`, na raiz do repositório).

O workflow `.github/workflows/deploy-pages.yml` publica no GitHub Pages a cada push na `main`
(ative em *Settings › Pages › Source: GitHub Actions*).

Instalar:
- **Android (Chrome):** abrir o link › menu ⋮ › *Instalar app* / *Adicionar à tela inicial*.
- **iPhone (Safari):** abrir o link › *Compartilhar* › *Adicionar à Tela de Início*.

## Estrutura

| Arquivo | O que é |
| --- | --- |
| `src/Screens.jsx` | **Gerado** a partir do design (`npm run convert`). Todas as telas, estilos 1:1 com o protótipo. |
| `scripts/convert-template.mjs` | Conversor design → JSX (remove a moldura do celular e adapta às safe areas). |
| `src/App.jsx` | Estado e navegação (lógica do protótipo + persistência, voltar, agenda, compartilhar). |
| `src/data.js` | Experiências, parceiros, benefícios, cabines, FAQ. |
| `src/platform.js` | Integrações do aparelho: armazenamento, data, calendário, área de transferência, compartilhar. |
| `public/assets` | Fotos, logos e fontes da identidade AFORA. |
| `scripts/make-icons.mjs` | Gera os ícones do app a partir do monograma (`npm run icons`). |

Se o design mudar em `project/AFORA App.dc.html`, rode `npm run convert` para regenerar as telas.

## O que ainda é simulado

Não há servidor ainda, então estas partes continuam demonstrativas (como no protótipo):
**login/cadastro** (local ao aparelho; o e-mail `marina.alves@email.com` abre a conta demo com ingressos de exemplo),
**pagamentos** Pix/cartão (nenhum valor é cobrado), **localização** e **mapa** (ilustrativos), e os
**eventos, parceiros e preços** (fictícios). Para produção é preciso um backend (contas, catálogo,
emissão/validação de ingressos) e um gateway de pagamento (ex.: Mercado Pago, Pagar.me, Stripe).
