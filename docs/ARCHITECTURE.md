# PaisaLens Architecture

## Overview

PaisaLens is a Progressive Web Application (PWA) designed for local-first, privacy-preserving financial transaction categorization. The architecture prioritizes:

1. **Privacy by Design** - No data leaves the device
2. **Offline-First** - Fully functional without network
3. **Extensibility** - Modular design for future Android integration
4. **Performance** - Efficient local processing with AI acceleration

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Browser / PWA Runtime                       │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────────┐ │
│  │   React     │  │  Components  │  │   Redux Toolkit       │ │
│  │   UI Layer  │  │   (SPA)      │  │   (State Management)    │ │
│  └─────────────┘  └──────────────┘  └───────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────────┐ │
│  │   Dexie.js  │  │   WebWorker  │  │    Service Worker     │ │
│  │ IndexedDB   │  │  Background  │  │       Caching         │ │
│  │ Transaction │  │   Tasks      │  │   Offline Support     │ │
│  │    Store    │  │   (AI, etc)  │  │                       │ │
│  └─────────────┘  └──────────────┘  └───────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────────┐ │
│  │            Transformers.js / ONNX Runtime Web           │ │
│  │         On-Device SLM Inference (WebGPU/WASM)         │ │
│  └───────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐ │
│  │   Cache      │  │  Storage     │  │  Network (Optional)  │ │
│  │  (App Shell) │  │ (Transactions│  │                    │ │
│  │              │  │   Data)      │  │                    │ │
│  └──────────────┘  └──────────────┘  └──────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

## Module Breakdown

### 1. Frontend Layers

#### Presentation Layer (`src/app/`)
- **Router**: React Router v6 for SPA navigation
- **Providers**: Theme, Auth, Database providers
- **Layouts**: Sidebar (desktop), Bottom Nav (mobile)

#### Feature Modules (`src/features/`)
- `dashboard/` - Financial overview and summary
- `transactions/` - CRUD operations, search, filters
- `categorization/` - Manual/auto categorization UI
- `analytics/` - Charts, reports, insights
- `sms-import/` - SMS parsing and import workflow
- `privacy/` - Data management, export, delete
- `settings/` - User preferences, theme, AI settings

#### Core Layer (`src/core/`)
- `database/` - Dexie.js schema, migrations, queries
- `security/` - Encryption utilities, security helpers
- `storage/` - LocalStorage wrappers for preferences
- `utils/` - General utilities, formatters, validators
- `types/` - TypeScript interfaces, types
- `hooks/` - Custom React hooks (useTransactions, useDatabase)
- `config/` - Environment config, feature flags

#### Services Layer (`src/services/`)
- `ai/` - AI orchestration
  - `inference/` - Model loading, execution
  - `models/` - Preloaded model configs
  - `categorization/` - Transaction categorization service
  - `prompts/` - Prompt templates for categorization
  - `validation/` - JSON schema validation
  - `parsers/sms/upi/merchant/` - SMS text parsing
- `database/` - Database service layer
- `storage/` - IndexedDB abstraction

### 2. Data Flow

```
SMS Input → Parser → Transaction → Rule Engine → AI → Category → Storage
                    ↑              ↑              ↑
                    │              │              │
              Date/Time/Amount   Deterministic   Confidence
              Extraction         Rules          Scoring
```

### 3. AI Categorization Pipeline

```
                    ┌──────────────────────────────────┐
                    │     User-Defined Merchant Map    │
                    │   (Highest Priority: Override)   │
                    └─────────────┬────────────────────┘
                                  │ Match Found
                                  ▼
                    ┌──────────────────────────────────┐
                    │  Previously Corrected Maps       │
                    │   (Medium Priority: Learned)     │
                    └─────────────┬────────────────────┘
                                  │ No Match
                                  ▼
                    ┌──────────────────────────────────┐
                    │   Deterministic Rules Engine       │
                    │  (Food: "ZOMATO", "DOMINOS"... ) │
                    └─────────────┬────────────────────┘
                                  │ Low Confidence
                                  ▼
                    ┌──────────────────────────────────┐
                    │   On-Device SLM Inference        │
                    │   (Transformers.js, WebGPU)      │
                    └─────────────┬────────────────────┘
                                  │ AI Output
                                  ▼
                    ┌──────────────────────────────────┐
                    │  Confidence Threshold & Validate  │
                    │  JSON schema validation          │
                    └─────────────┬────────────────────┘
                                  │
                                  ▼
                    ┌──────────────────────────────────┐
                    │          Transaction             │
                    │    Category = AI Result          │
                    └──────────────────────────────────┘
```

## Database Schema (IndexedDB)

### `transactions` Store
```typescript
interface Transaction {
  id: string;              // UUID v4
  amount: number;          // In paise (integer) for precision
  currency: string;        // "INR"
  type: 'debit' | 'credit';
  date: string;            // ISO 8601 date
  time: string;            // HH:MM:SS
  merchant: string;
  category: string;        // From categories array
  subcategory?: string;
  referenceId: string;     // UPI transaction ID or bank reference
  bank: string;            // UPI, SBI, HDFC, etc.
  status: 'success' | 'failed' | 'pending';
  isVerified: boolean;     // User confirmed
  createdAt: string;       // Timestamp
  updatedAt: string;       // Timestamp
}
```

### `merchants` Store
```typescript
interface Merchant {
  name: string;
  normalizedName: string;  // Lowercase, no special chars
  category: string;
  transactionTypes: ('debit' | 'credit')[];
  lastUsed: string;          // ISO timestamp
  userCorrected: boolean;    // Learned from user
}
```

### `ai_models` Store
```typescript
interface ModelInfo {
  id: string;
  name: string;
  version: string;
  path: string;              // Local storage path
  size: number;              // MB
  quantized: boolean;
  lastUsed: string;
  lastInferenceTime: number; // ms
}
```

### `settings` Store
```typescript
interface Settings {
  theme: 'light' | 'dark';
  language: string;
  currency: string;
  aiEnabled: boolean;
  webgpuEnabled: boolean;
  lastBackup: string;
  autoCategorize: boolean;
  notifications: boolean;
}
```

## Caching Strategy (Service Worker)

| Resource Type | Strategy | Max Age |
|--------------|----------|---------|
| HTML (App Shell) | Network First | 5 min |
| JS/CSS (App Shell) | Cache First | 1 year |
| Assets (Icons, etc) | Cache First | 1 year |
| API Calls | Network First | 5 min |
| IndexedDB Data | N/A (not cached) | N/A |

## SMS Parsing Patterns

### UPI Formats (Examples)
```
UPI Debit: "ABC paid Rs. 500.00 to XYZ on [date]. Ref: 12345"
UPI Credit: "[name] credited Rs. 1000.00 to your account. Ref: 67890"
```

### Bank Formats (Examples)
```
Bank Debit: "A/c XXXX debited Rs. 500.00 for Amazon.in. Balance: Rs. 10000"
Bank Credit: "Deposited Rs. 5000.00 by NEFT. Ref: NEFT123456"
```

## PWA Features

### Installability
- Web App Manifest with 192x192 and 512x512 icons
- Apple touch icons for iOS
- Install prompt with custom styling
- Splash screen with brand colors

### Offline Support
- Application shell cached and served offline
- Fallback to cached data when offline
- "Offline mode" indicator in UI
- Background sync for future features

### Performance
- Code splitting by route
- Lazy loading components
- Preload key resources
- Compression (Brotli/Gzip)

## Security Model

### Threat Model
1. **Local Storage**: Browser storage is secure but not hardware-backed
2. **Memory**: Transaction data in memory can be inspected by browser extensions
3. **Network**: No sensitive data transmitted (by design)

### Security Measures
- All data stored in IndexedDB (not localStorage)
- Optional AES-256 encryption for backups
- Content Security Policy headers
- No external scripts or tracking

## Future Extensibility

### Android Integration Points

```typescript
// SMS Import Interface (abstract)
interface SmsImporter {
  import(): Promise<Transaction[]>;
}

// Browser implementation
class BrowserSmsImporter implements SmsImporter {
  async import(): Promise<Transaction[]> { /* ... */ }
}

// Future Android implementation
class AndroidSmsImporter implements SmsImporter {
  async import(): Promise<Transaction[]> { /* ... */ }
}
```

### AI Inference Interface (replaceable)

```typescript
// Abstract inference interface
interface ClassificationModel {
  load(): Promise<void>;
  categorize(transaction: Transaction): Promise<CategoryResult>;
  isAvailable(): boolean;
}
```

## Dependencies

### Production Dependencies
| Package | Purpose |
|---------|---------|
| react, react-dom | UI framework |
| vite | Build tool |
| tailwindcss | CSS framework |
| recharts | Charts |
| dexie | IndexedDB wrapper |
| @reduxjs/toolkit, react-redux | State management |
| react-router-dom | Routing |
| typescript | Type safety |

### Optional/Platform
| Package | Purpose |
|---------|---------|
| @xenova/transformers | On-device ML inference |
| onnxruntime-web | Alternative ML runtime |
| webgpu-utils | WebGPU acceleration |

## Build & Deploy

### Build Commands
```bash
# Development
npm run dev

# Production build
npm run build

# PWA preview
npm run preview

# Linting
npm run lint
npm run format
```

### Deployment Targets
- GitHub Pages
- Vercel
- Netlify
- Firebase Hosting