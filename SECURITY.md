# Security Policy

## Security Model

PaisaLens is designed with security and privacy as primary concerns:

1. **Local-First**: All processing happens in your browser
2. **No Data Transmission**: Transaction data never leaves your device
3. **No External APIs**: AI processing is entirely on-device
4. **User-Controlled**: You own your data, always

## Reporting Security Issues

**DO NOT** report security issues through GitHub issues or public channels.

If you discover a security vulnerability:
- Email security@paisa-lens.dev (if available) or
- Contact the maintainers privately

Please include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact

## Known Security Considerations

### Browser Storage Security

- **IndexedDB** is used for transaction storage
- Browser storage is encrypted but NOT hardware-backed
- Clearing browser data will delete all transactions (unless backed up)

### Data Export/Import

- Exported data is plain text JSON
- Use encrypted backups for sensitive data
- Never share exported files without encryption

### AI Model Security

- Models run entirely client-side
- No model parameters are transmitted
- All inference happens in browser sandbox

## Security Best Practices for Users

1. **Use HTTPS**: Always access via secure connection
2. **Regular Backups**: Use the encrypted backup feature
3. **Browser Updates**: Keep your browser updated
4. **Device Security**: Use strong authentication on your device

## Third-Party Dependencies

All dependencies are regularly audited:
- Check `package-lock.json` for exact versions
- Use `npm audit` to check for vulnerabilities
- Dependencies are kept minimal for security

## Code Review Process

- All PRs require review before merging
- Security-sensitive changes get extra scrutiny
- Automated security scanning in CI