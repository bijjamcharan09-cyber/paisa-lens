# PaisaLens Frontend

A Progressive Web Application for local-first, privacy-preserving financial transaction categorization.

## Development Setup

### Prerequisites

- Node.js 18.x or later
- npm or yarn

### Installation

```bash
cd frontend
npm install
```

### Development

```bash
npm run dev
```

The app will be available at http://localhost:5173

### Building

```bash
npm run build
npm run preview
```

### Testing

```bash
npm run test
npm run test:ui  # For interactive test runner
```

### Linting

```bash
npm run lint
npm run format
```

## PWA Features

- Installable on mobile and desktop
- Offline functionality via service worker
- Local storage of all financial data
- No external API dependencies for core features

## Project Structure

```
src/
├── app/           # Main app components
├── components/    # Reusable UI components
├── core/          # Database, utilities, types
├── features/      # Feature modules
├── services/      # API and AI services
├── styles/        # Global styles
├── hooks/         # Custom React hooks
├── index.css      # Tailwind CSS imports
└── main.tsx       # Entry point
```