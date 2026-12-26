# Trading Dashboard

Real-time monitoring dashboard for the Sector Rotation Trading Bot. Displays live trading data, performance metrics, and bot statistics.

---

## ⭐ Highlights

- Built and self-host the full pipeline: a Python sector rotation trading bot (Alpaca API) that produces the data, and this dashboard that visualizes it
- Set up a CI/CD pipeline with type checking, linting, security audits, automated releases, and a Pi deploy that rolls back when the health check fails
- Wrote component, hook, and utility tests with Vitest and React Testing Library

---

## 📸 Screenshots

![Dashboard overview 1](./docs/dashboard0.png)
![Dashboard overview 2](./docs/dashboard1.png)

---

## 🎯 Overview

This dashboard visualizes the output of a sector rotation trading bot that I designed, built, and run myself. It displays:

- Portfolio performance
- Trade history and analysis
- Position tracking
- Market regime information
- Daily exit checks, entry snapshots, and trailing-stop updates

## 🏗️ Architecture

### Folder Structure

```
src/
├── app/
│   ├── App.tsx          # Main app layout
│   └── index.css        # Global styles
├── features/            # Feature modules (self-contained)
│   └── [feature]/
│       ├── components/
│       │   ├── atoms/    # Smallest UI elements
│       │   ├── molecules/ # Composite components
│       │   └── organisms/ # Complete feature sections
│       ├── types/       # Feature-specific types (optional)
│       ├── utils/       # Feature-specific utilities (optional)
│       └── constants/   # Feature-specific constants (optional)
├── shared/
│   ├── api/             # Data fetching functions
│   ├── components/
│   │   └── atoms/       # Reusable atomic components
│   ├── hooks/           # Custom React hooks
│   └── types/           # Global type definitions
└── main.tsx             # Entry point
```

### Component Architecture

Components are organized by size/complexity, following Atomic Design principles:

- **Atoms**: Basic, reusable elements (buttons, cards, inputs)
- **Molecules**: Simple combinations of atoms
- **Organisms**: Complete feature sections using atoms/molecules

### Key Files

- `src/shared/api/` - All data fetching logic
- `src/shared/hooks/` - Reusable hooks (useFetch, useExpandable, etc.)
- `src/shared/types/` - Global TypeScript types
- `src/app/App.tsx` - Main layout and routing

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Lint
npm run lint
```

## 💻 Technologies

- **React 19** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Vite** - Build tool & dev server
- **Papa Parse** - CSV parsing (for parsing bot data)

## ⚙️ CI/CD

This project uses GitHub Actions. Builds run on GitHub-hosted runners. A version tag publishes `dist.tar.gz` and dispatches the deploy to the private Pi repo. The self-hosted runner lives only there.

**On every push and pull request to main/develop:**

- Type checking
- Linting
- Security audit (`npm audit`)

**On release tag (`v*`):**

- Builds the project
- Publishes `dist.tar.gz` on the GitHub release
- Dispatches the Luna deploy, which keeps the `data` directory
- The Pi deploy runs a health check and rolls back on failure

Releases are managed via [release-please](https://github.com/googleapis/release-please-action) and main is automatically synced to develop after every merge.

## 📊 Data Integration

The dashboard fetches data from an external data source (typically `/data/` directory served by a web server).

### Adding Data Sources

1. **Define a type** in `src/shared/types/`

```typescript
export type MyData {
    date: string;
    value: number;
}
```

2. **Create fetch function** in `src/shared/api/data.ts`

```typescript
export async function fetchMyData(): Promise<MyData[]> {
	const res = await fetch('/data/my-file.json');
	return res.json();
}
```

3. **Use in component** with the `useFetch` hook

```typescript
const { data, loading, error } = useFetch(fetchMyData);
```

## 🪝 Custom Hooks

### useFetch

Generic hook for data fetching with loading/error states:

```typescript
const { data, loading, error } = useFetch(fetchFunction);
```

### useExpandable

Manage expandable/collapsible sections:

```typescript
const { isExpanded, toggle } = useExpandable();
```

## 🎯 Best Practices

1. **Keep components small** - Each organism should focus on one feature
2. **Use TypeScript** - Define types for all data and props
3. **Reuse atoms** - Use existing atoms instead of creating new ones
4. **Centralize data fetching** - All fetch functions in `src/shared/api/`
5. **Responsive design** - Use Tailwind's responsive classes (md:, lg:, etc.)

## 📦 Building & Deployment

```bash
npm run build
# Output: dist/ directory
```

Serve the `dist/` folder with a web server. Ensure the `/data/` directory is accessible from the web server.

## 📚 Resources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/)
- [Atomic Design Methodology](https://atomicdesign.bradfrost.com/)

---

**Dashboard for [Sector Rotation Trading Bot](https://github.com/iLovePizzaDC/tradingbotv2)**

## License

Personal portfolio project. See [LICENSE](./LICENSE) for details.

© 2025 Nico Betz
