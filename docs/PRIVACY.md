# Privacy Policy

PaisaLens is designed with privacy as a fundamental principle. This document explains how we handle your data.

## Our Privacy Philosophy

**Your data belongs to you.** We never collect, store, or transmit your financial information.

## What We Collect

**Nothing. At all.**

PaisaLens operates entirely on your device. No data leaves your browser, phone, or computer:
- No user accounts
- No cloud storage
- No analytics
- No tracking
- No data sharing

## Data Storage

All data is stored locally using IndexedDB, a browser-provided database:

- **Transaction data**: Stored in your browser's IndexedDB
- **Merchant mappings**: Stored locally as you use the app
- **Settings**: Stored in localStorage (non-sensitive preferences only)
- **AI models**: Downloaded once and cached locally for offline use

## What's NOT Private

While transaction data is private, consider that:

1. **Device Storage**: Data is stored in your browser's database. Clearing browser data will delete transactions.

2. **File Uploads**: When you paste or upload SMS messages, they are processed in memory and stored locally. They are not sent to servers.

3. **Encrypted Backups**: If you use the backup feature, the encryption key is never stored or transmitted. Save your key securely.

## Browser Storage Security

Browser storage (IndexedDB, localStorage) provides:

- **Encryption**: Data may be encrypted by the browser in memory
- **Sandboxing**: Data isolated to the origin
- **NOT Hardware-backing**: No secure enclave or dedicated security chip

For maximum security:
- Use a password manager for backup keys
- Consider clearing browser data periodically
- Use browser extensions to enhance privacy

## AI Model Privacy

Our on-device AI models:

- Run entirely in your browser
- Never transmit transaction data
- Use quantized models for efficiency
- Cache locally after first download

## Third-Party Services

We do NOT use:
- Google Analytics
- Firebase
- Any tracking or analytics services
- Cloud APIs for processing
- Third-party advertising networks

## Data Export & Deletion

You control your data completely:

- **Export**: Download all your data as JSON
- **Delete**: Remove individual transactions or all data
- **Clear**: Browser "Clear site data" removes everything
- **Close Account**: Not applicable (no account exists)

## Changes to This Policy

This policy is intentionally minimal. If we ever change our privacy approach, we will:
1. Update this document
2. Notify users
3. Require explicit consent for any new data collection

## Questions?

If you have privacy questions, please open an issue on GitHub.