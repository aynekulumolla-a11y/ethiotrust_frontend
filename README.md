# EthioTrust Frontend

The frontend application for **EthioTrust** — The Gold Standard for Transparent Giving & NGO Accountability in Ethiopia.

Built with **Next.js 16**, **TypeScript**, **Tailwind CSS v4**, and **React 19**.

## Features

- **Landing Page** — Hero, stats, features overview, how it works
- **Authentication** — Register, Login, OTP email verification, MFA (2FA), Password reset
- **Campaign Browse & Detail** — Search, filter by category, view progress, transparency timeline
- **Donation Flow** — Chapa payment integration with preset amounts, anonymous option
- **Dashboard** — Role-based (Donor, NGO Admin, Reviewer, Super Admin)
- **Campaign Management** — Create campaigns with evidence uploads, manage existing ones
- **Review Queue** — Claim, approve, and reject campaigns (Reviewer/Admin)
- **Staff Management** — Add/remove reviewers and accountants (NGO Admin)
- **Profile & Fayda ID** — Edit profile, verify via Ethiopia's National Digital ID
- **Security** — Change password, toggle MFA
- **Admin Panel** — NGO management, audit logs, risk alerts

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS v4
- **HTTP Client:** Axios with JWT interceptors (auto token refresh)
- **State:** React Context (Auth), React Query (@tanstack/react-query)
- **Icons:** Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ (22 recommended)
- npm 9+

### Install

```bash
npm install
```

### Environment Variables

Copy the example file and adjust if needed:

```bash
cp .env.example .env.local
```

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `https://ethiotrust-api.duckdns.org/api/v1` | Backend API base URL |

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
npm start
```

### Lint

```bash
npm run lint
```

## Backend API

The backend is deployed at: **https://ethiotrust-api.duckdns.org**

- Swagger Docs: https://ethiotrust-api.duckdns.org/docs/
- Redoc: https://ethiotrust-api.duckdns.org/redoc/

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── auth/               # Authentication pages
│   ├── campaigns/          # Campaign browse & detail
│   ├── dashboard/          # Protected dashboard
│   │   ├── admin/          # Super Admin pages
│   │   ├── campaigns/      # Campaign management
│   │   ├── profile/        # Profile & Fayda
│   │   ├── review/         # Review queue
│   │   ├── security/       # Security settings
│   │   └── staff/          # Staff management
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Landing page
│   └── providers.tsx       # Client-side providers
├── components/
│   ├── layout/             # Navbar, Footer, DashboardSidebar
│   └── ui/                 # Reusable UI (Button, Input, Card, Badge)
├── contexts/
│   └── AuthContext.tsx      # Auth state & JWT management
├── lib/
│   ├── api.ts              # Axios client & API methods
│   └── utils.ts            # Utility functions
└── types/
    └── index.ts            # TypeScript interfaces
```

## Roles & Access

| Role | Access |
|------|--------|
| **Donor** | Browse campaigns, donate, view dashboard, profile |
| **NGO Admin** | Create campaigns, manage staff, view donations |
| **Reviewer** | Claim & review campaigns in queue |
| **Super Admin** | Full access: NGOs, audit logs, risk alerts |

## License

Private — EthioTrust
