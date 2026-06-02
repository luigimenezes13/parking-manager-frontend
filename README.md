# Parking Manager — Frontend

Dashboard web (mobile-first) do sistema de LPR/estacionamento do TCC. Mostra o
estado das vagas em tempo real, stream ao vivo da câmera, e o feed de
atividades — tudo consumindo a API do `parking` (backend).

## Stack

- **React 19 + TypeScript** com **Vite**
- **TanStack React Query** — data fetching, cache e refetch periódico
- **React Router** — navegação entre telas
- **Tailwind CSS v4** (`@tailwindcss/vite`) + **Radix UI** — UI acessível
- **hls.js** — player do stream HLS da câmera
- **motion**, **lucide-react**, **recharts**, **sonner** — animação, ícones, gráficos e toasts

## Arquitetura

Organização por camadas, isolando o domínio dos detalhes de I/O:

```
src/
  domain/      # tipos/modelos de negócio (ParkingLotMap, Camera, ActivityEvent, ...)
  infra/
    http/      # api-client (fetch tipado: apiGet/apiPost/...)
    gateways/  # adapters HTTP que traduzem a API -> modelo de domínio
    di/        # GatewaysProvider (injeção dos gateways via contexto)
  features/    # telas por funcionalidade
    home/      # dashboard (ocupação + resumo do dia)
    map/       # mapa de vagas
    cameras/   # status das câmeras + stream HLS ao vivo
    activity/  # feed de atividades (SSE)
  app/         # navegação/layout
  ui/          # componentes base (button, card, badge, ...)
  lib/         # utilitários (datas, etc.)
```

Os **gateways** são a fronteira com o backend: cada um implementa uma interface
de domínio e converte o contrato HTTP no modelo que a UI consome (ex.:
`HttpParkingLotGateway` mapeia `occupancy {free,occupied,reserved,total}` da API
para `{availableSpots,occupiedSpots,reservedSpots,totalSpots}` do domínio). Toda
a aplicação usa dados reais da API — não há dados mockados.

## Pré-requisitos

- Node 20+
- [pnpm](https://pnpm.io/)
- Backend `parking` rodando (por padrão em `http://localhost:3000`)

## Configuração

```bash
cp .env.example .env
```

| Variável | Descrição | Default |
|---|---|---|
| `VITE_API_BASE_URL` | URL base da API do `parking` | `http://localhost:3000` |
| `VITE_DEFAULT_PARKING_LOT_ID` | UUID do estacionamento exibido | `11111111-1111-4111-8111-111111111111` |

## Rodar

```bash
pnpm install
pnpm dev          # http://localhost:5173
```

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento (Vite, HMR) |
| `pnpm build` | Type-check (`tsc -b`) + build de produção |
| `pnpm preview` | Servir o build de produção localmente |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint (sem warnings permitidos) |

## Funcionalidades

- **Home** — ocupação atual (vagas livres/ocupadas/taxa) e resumo do dia (entradas, saídas, ocupações, liberações).
- **Mapa de vagas** — grade das vagas por andar com status e sessão ativa.
- **Câmeras** — lista com status (online/offline via heartbeat) e player HLS ao vivo da câmera.
- **Atividade** — feed de eventos em tempo real (SSE) com filtros.

## Integração

Consome a API do backend `parking`. Endpoints principais:

- `GET /parking-lots/:id/map` — mapa + ocupação
- `GET /parking-lots/:id/activity-summary?date=` — resumo do dia
- `GET /parking-lots/:id/activity-events` + `/activity-stream` (SSE) — atividades
- `GET /parking-lots/:id/cameras`, `GET /cameras/:id` — câmeras

Visão geral da arquitetura do sistema: ver `docs/arquitetura-local-runbook.md` na raiz do projeto.
