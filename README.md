# PaisaLens

**Local-First, Privacy-Preserving UPI & SMS Receipt Auto-Categorizer**

A Progressive Web Application (PWA) that automatically extracts and categorizes financial transactions from UPI and bank SMS messages using on-device AI, without sending private data to external servers.

## 🚀 Features

- **Local-First Processing**: All transaction analysis happens in your browser
- **Privacy-First**: No external APIs, no data transmission, no user accounts
- **AI-Powered Categorization**: On-device Small Language Models (SLMs) for intelligent categorization
- **UPI SMS Parsing**: Extracts transactions from UPI debit/credit notifications
- **Bank SMS Parsing**: Supports major Indian bank formats
- **Financial Dashboard**: Interactive charts and insights
- **Offline Capable**: Full functionality offline with service worker

## 📱 Install as PWA

1. Open in Chrome or Edge on Android/iOS
2. Tap the install button or browser menu → "Install"
3. Pin to home screen for app-like experience

## 🛠️ Development Setup

### Prerequisites

- Node.js 18.x or later
- Python 3.10+ (for Flask backend)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd paisa-lens

# Install frontend dependencies
npm install

# Install backend dependencies
pip install flask cors

# Run development servers
npm run dev      # Frontend (Vite dev server)
npm run dev:backend  # Optional: Flask backend
```

### Available Scripts

- `npm run dev` - Start Vite development server
- `npm run build` - Build production bundle
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format with Prettier
- `npm run test` - Run tests
- `pip install -r backend/requirements.txt` - Install Flask dependencies

## 📁 Project Structure

```
paisa-lens/
├── frontend/
│   ├── src/
│   │   ├── app/              # Main app components
│   │   ├── features/         # Feature modules (dashboard, transactions, etc.)
│   │   ├── core/             # Database, security, utilities
│   │   ├── services/         # API and AI services
│   │   └── assets/           # Images, icons
│   ├── public/               # Static assets
│   └── index.html
├── backend/
│   ├── app/                  # Flask application
│   ├── tests/
│   └── requirements.txt
├── docs/
└── tests/
```

## 🔐 Privacy & Security

- No data leaves your device
- IndexedDB stores all transaction data
- Optional encrypted local backup
- No third-party analytics or tracking

## 📄 Documentation

- [Privacy Policy](docs/PRIVACY.md)
- [AI Model Setup](docs/AI_MODELS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Contributing](CONTRIBUTING.md)

## 📜 License

MIT License - see [LICENSE](LICENSE) for details.