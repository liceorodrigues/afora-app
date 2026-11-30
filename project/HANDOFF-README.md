# Handoff: AFORA — Mobile App (Brasília experiences)

## Overview
AFORA is a mobile app for discovering and booking in-person experiences in Brasília (workshops, dinners, music, outdoor activities, meetups). Users can explore without an account, buy single tickets without subscribing, and optionally join the **AFORA CLUB** subscription (R$ 79,90/mês) for included experiences, a monthly gift, discounts and partner perks. A seasonal campaign, **ALÔ, AFORA?**, uses physical phone booths around the city that ring with weekend invites.

Language: Brazilian Portuguese (pt-BR). Currency: BRL (`R$ 85,00`).

## About the Design Files
The files in this bundle are **design references created in HTML** — a working prototype showing intended look and behavior, not production code. The task is to **recreate these designs in the target codebase's environment** (React Native, Flutter, SwiftUI, Kotlin, etc.) using its established patterns. If no codebase exists, React Native (Expo) or Flutter are good fits.

Open `AFORA App.dc.html` in a browser (keep `support.js` and `assets/` next to it). A side panel lists the 11 journeys and jumps directly to each.

All data (events, partners, prices, dates, addresses, codes) is fictional. Payments, login, geolocation, calendar and QR scanning are visual simulations.

## Fidelity
**High-fidelity.** Final colors, type, spacing, copy and interactions. Recreate pixel-accurately. Design frame: **390 × 844** (iPhone 14/15).

## Design Tokens

### Colors
| Token | Hex | Use |
|---|---|---|
| marsala (ink) | `#4d2535` | Primary text, primary buttons, dark surfaces |
| vinho (accent) | `#8c2f4f` | Accent text, links, ALÔ phone icon, badges |
| cream (bg) | `#eee0d1` | App background (non-subscriber) |
| cream-surface | `#f6ede3` | Cards |
| cream-input | `#f7efe5` | Inputs |
| green | `#c0d58f` | Highlights: active tab pill, "EM DESTAQUE" tag, success, subscriber accent |
| green-dark-ink | `#2d3a47` | Text on green; ALÔ campaign background (navy) |
| blue-grey | `#a9b7c6` | Info chips, map water |
| muted text | `#6b5660` | Secondary text (light theme) |
| tertiary text | `#7a666e` | Inactive tab labels |
| outer page bg | `#e4d3c0` | Browser background only |

Lines: `rgba(77,37,53,.12)` (hairline), `rgba(77,37,53,.28)` (outline buttons/chips).

### VIP theme (active when subscribed)
The whole app switches to a dark, "exclusive" theme:
| Token | Value |
|---|---|
| bg | `#1a1216` |
| surface | `#271a20` |
| input | `#2c1e25` |
| ink | `#eee0d1` |
| ink2 | `#bba9b0` |
| ink3 | `#9d8b92` |
| accent | `#c0d58f` (green replaces vinho) |
| primary button | bg `#c0d58f`, text `#1a1216` |
| lines | `rgba(238,224,209,.10)` / `.26` |
| tab bar | `rgba(26,18,22,.94)` + blur 14px |
| active tab pill | `rgba(192,213,143,.22)` |
| logo | light version (`logo-light.png`) |
| avatar ring | 2px `#c0d58f` |

Implement as a theme object switched by `isSubscribed`.

### Typography
- **Display / headings:** `TAN Aegean` (brand serif; license and install it). Fallback: `Gilda Display` (Google Fonts).
- **Body / UI:** `Glacial Indifference` (Regular 400, Bold 700). Files are in `assets/fonts/`.

| Role | Size / line-height | Weight |
|---|---|---|
| Screen title | 30px | 400 serif |
| Hero headline | 31px / 1.1 | 400 serif |
| Section title | 23px / 1.15 | 400 serif |
| Card title | 17–18px / 1.2 | 400 serif |
| Event detail title | 33px / 1.08 | 400 serif |
| Body | 14–15px / 1.5 | 400 sans |
| Meta | 12.5–13px | 400 sans |
| Kicker / overline | 10–11px, letter-spacing .12–.2em, UPPERCASE | 600–700 sans |
| Button | 13–15px | 600 sans |
| Tab label | 10.5px | 500 (active 700) |

### Radius
Pills/buttons `999px` · large cards and hero `26px` · cards `18–22px` · thumbnails `12–14px` · inputs `12px` · bottom sheets `28px 28px 0 0` · onboarding image `171px 171px 20px 20px` (arch).

### Spacing
Screen horizontal padding 20px (hero cards 16px). Section gap ~38–40px. Card gaps 10–14px. Primary button height 54px, secondary 44–50px, icon buttons 40–42px circles. Minimum touch target 44px.

### Shadows
Map cards `0 12px 30px -10px rgba(45,26,34,.45)`; toast `0 10px 30px -10px rgba(0,0,0,.4)`. Otherwise flat.

## Navigation
Bottom tab bar (88px, 5 tabs): **Início · Explorar · Ingressos · Benefícios · Perfil**. The active tab shows a green pill (padding 4px 16px) behind its icon. Pushed screens (event, checkout, ticket, subscription, partner, map, ALÔ, auth, favorites, history, settings, help, edit profile) are full-screen stacks with a back button and hide the tab bar.

## Screens

1. **Splash:** marsala bg, Brasília cathedral photo fading in at the bottom (opacity 0 → .9, scale 1.08 → 1 over 4s). Logo plus "EXPERIÊNCIAS · PESSOAS · BRASÍLIA". Tagline "A vida acontece quando você sai do automático." Auto-advances after 3.4s; tap skips.
2. **Onboarding (3 steps):** arch-shaped photo, kicker (DESCOBRIR / CONECTAR / VIVER), serif title, body, dot indicator (active dot is 22px wide). The last step has "Criar conta", "Entrar" and "Explorar sem cadastro". "Pular" is always available.
3. **Início (Home):**
   - Header: logo, "Brasília ▾" (toast: Brasília only for now), search, avatar.
   - Date overline and greeting ("Boa tarde, Marina." / "O que vamos viver esta semana?").
   - Subscribers only: "MEMBRO AFORA CLUB" card.
   - Hero card, 420px tall: photo + gradient, green "EM DESTAQUE" tag, favorite heart, cream "Ver experiência" pill.
   - ALÔ, AFORA? banner (navy, vinho phone circle with ring animation).
   - "Experiências para descobrir" horizontal carousel (212px cards).
   - "Acontece em Brasília" date list.
   - "Para sair da rotina" mood grid (2 columns, 104px tall).
   - "Experiências perto de você" mini-map with distance list.
   - "Parceiros AFORA" row of 72px circles.
   - AFORA CLUB card (outline, star, price).
   - Closing tagline.
4. **Explorar:** search input (accent-insensitive search across title, partner, region, category, text), filter button with count badge, map button, category chips, active-filter chips, "Surpreenda-me" (random event), category grid, result list sorted by date, empty state. The filter bottom sheet groups Data, Região and Faixa de preço.
5. **Event detail:**
   - 380px photo with a rounded content sheet overlapping by 28px.
   - Categories, title, partner link, italic summary.
   - Date, place and capacity rows (with progress bar).
   - Subscriber perk box (green tint).
   - About, "O que está incluso" (green check list) and "Condições de participação".
   - Mini-map and partner card.
   - Sticky footer with price + CTA: "Garantir ingresso"; when sold out, "Avise-me se abrir vaga" (waitlist toggle).
6. **Checkout (4 steps + states):**
   - Steps: Quantidade (1–4, capped by availability; subscriber discount line) → Identificação (logged-in summary, or login/signup tabs) → Seus dados (full name, CPF mask `000.000.000-00`, phone mask `(61) 90000-0000`, a named field per extra ticket) → Pagamento (Pix or card; card mask, MM/AA, CVV, name; "Usar cartão de teste").
   - States: loading (1.9s), error (with "Tentar novamente" / "Trocar forma de pagamento"), success (1.5s), done.
   - **Done screen animation:** marsala bg; star pops in (scale .4 → 1.15 → 1, 0.7s); 14 brand stars burst radially from the top; 26 palette confetti pieces fall (2.4–4.1s, staggered); the ticket card rises (translateY 40 → 0, rotate −3° → 0, 0.8s, 0.35s delay); green stars keep twinkling.
7. **Ingressos:** Próximos / Realizados segmented control. Ticket cards have a photo header, status chip (Confirmado green / Aguardando pagamento / Realizado), perforated divider with notches, a QR thumbnail and an agenda button. Pending Pix tickets show a lock instead of a QR code.
8. **Ticket (digital):** marsala bg, cream ticket card, 176px QR in a white box, code, holder name, and a pager for multi-ticket orders. Used tickets get a rotated "UTILIZADO" stamp.
9. **Assinatura (AFORA CLUB):** dark marsala page, price card, perks list, "Como funciona" steps, periodicity and cancellation terms, "A assinatura é opcional" note, and a cancel confirmation (shown when subscribed).
10. **Subscribe flow:** confirm screen (plan card, payment method, terms checkbox required) → loading → success (dark).
11. **Benefícios:** subscribe banner (non-subscribers) or active notice; filter Todos / Para todos / Assinantes plus type chips. Each benefit card shows partner, audience chip, type chip, title, description, validity, collapsible conditions and a redeem button. Locked benefits use an outline "Exclusivo para assinantes · Conhecer" button. The redeem bottom sheet goes confirm → loading → generated code.
12. **Parceiro:** cover photo or monogram, type and region, description, map, benefits, events.
13. **Mapa:** stylized SVG map of Brasília (lake, roads, region labels), user dot, filter chips. Event pins are teardrops with a star, partner pins are dots, cabin pins are vinho phone booths. Selecting a pin shows a bottom card with an action. A legend shows when nothing is selected.
14. **ALÔ, AFORA?:**
    - Navy page with a booth photo hero and ringing phone icon.
    - "Descobrir os convites" reveals 3 invite cards.
    - Code entry: test code `ALO-0612`, with an error message for wrong codes.
    - Simulated QR scan overlay (animated scan line, 2.3s).
    - Unlocked invite card and link to the booth map.
15. **Perfil:** avatar (76px; `avatar-perfil.jpg` is the default photo for new accounts), name, email, "Editar perfil", subscription status card, menu (ingressos, assinatura, benefícios, favoritos, histórico, configurações, ajuda) and "Sair da conta".
16. **Secondary screens:** Auth (login/signup tabs, validation, 1.1s loading), Favoritos, Histórico (timeline), Configurações (toggles), Ajuda (FAQ accordion), Editar perfil (name, email, neighborhood chips, interest chips).

## Background animations
- **Non-subscriber (light theme):** a subtle brand shimmer, rendered behind the main tab content.
  - Three soft blurred radial glows (2 green, 1 vinho, alpha .1–.34) float slowly (16–22s loops).
  - A cream highlight band (soft-light blend) sweeps across every 9s.
  - Ten 4-point brand stars (7–18px, vinho/green) twinkle (fade + scale + 45° rotate over 5–7s) and drift ±14px.
- **Subscriber (VIP dark):** shimmering background, also behind content.
  - Base: dark gradient `#1e141a → #140e11` with a vinho radial glow at the top-left and a green glow at the bottom-right.
  - Two light bands (cream and green) sweep diagonally every 7s.
  - 12 twinkling sparkle dots and a slowly moving glow.
- Respect `prefers-reduced-motion`: disable these.

The brand star path (24×24 viewBox): `M12 2.5c.5 5 4.5 9 9.5 9.5-5 .5-9 4.5-9.5 9.5-.5-5-4.5-9-9.5-9.5 5-.5 9-4.5 9.5-9.5z`

## Interactions & Behavior
- **Favorites:** heart toggles (vinho when active) and shows a toast.
- **Toasts:** navy, bottom-centered, 2.8s.
- **Screen transitions:** content fades and slides in (`opacity 0 → 1`, `translateY 10px → 0`, .35s ease).
- **Validation (inline, vinho error text under the field):**
  - Name: ≥3 characters
  - Email: regex
  - Password: ≥6 characters
  - Full name: first and last name
  - CPF: 11 digits
  - Phone: ≥10 digits
  - Card: 16 digits
  - Expiry: MM 01–12
  - CVV: 3 digits
  - Terms must be accepted to subscribe
- **Pricing:** subscriber discount is applied automatically (15% on the Oficina de Cerâmica).
- **Buying requires an account but never a subscription.**

## State Management
- `user` (null or a profile with name, email, neighborhood, interests)
- `isSubscribed` (drives the theme)
- `tickets[]` (id, eventId, qty, codes[], names[], status: `confirmado` | `pendente` | `utilizado`)
- `favorites[]`
- `redeemed{benefitId: code}`
- `waitlist{}`
- `agenda{}`
- Explore filters: `q`, `cat`, `date`, `region`, `price`
- `checkout` draft (step, fields, errors, status)
- Map: category and selected pin
- ALÔ: revealed invites, code, scanning

Real implementation needs the following APIs: events, partners, benefits, auth, payments (Pix and card), subscriptions (recurring billing), ticket QR generation and validation, and geolocation.

## Assets (`assets/`)
- **Logos:**
  - `logo-marsala.png`, `logo-vinho.png` (light theme)
  - `logo-light.png` (dark surfaces)
  - monograms `mono-*.png`
- **Fonts:** `fonts/GlacialIndifference-*.woff2`. TAN Aegean must be sourced and licensed separately.
- **Photos:**
  - catedral, vinho, sunset, jantar, ceramica, vinhos, roda, show, skyline, cabine, piquenique
  - avatar-perfil (default profile photo)
- **Photo quality:** several photos were cropped from a low-resolution moodboard and should be replaced with final photography. These are `jantar`, `vinhos` and `show`.
- **Icons:** inline 24px line icons, 1.6px stroke, round caps. Use an equivalent icon set (e.g., Phosphor or Lucide, regular weight).
- **QR codes:** decorative and generated in the prototype. Use a real QR library.

## Files
- `AFORA App.dc.html`: the full prototype (template + logic class with all data, theme tokens and animations)
- `support.js`: runtime needed to open the prototype in a browser
- `assets/`: images, logos, fonts
