# Contributing to PaisaLens

Thank you for your interest in contributing to PaisaLens! We welcome all contributions that help make this privacy-first financial app more useful.

## How to Contribute

### 1. Fork and Clone

```bash
git fork https://github.com/your-username/paisa-lens.git
git clone https://github.com/your-username/paisa-lens.git
cd paisa-lens
```

### 2. Create a Branch

```bash
git checkout -b feature/your-feature-name
```

### 3. Install Dependencies

```bash
npm install
cd backend && pip install -r requirements.txt
```

### 4. Make Your Changes

- Follow the existing code style
- Use TypeScript for type safety
- Write tests for new functionality
- Update documentation if needed

### 5. Submit a Pull Request

```bash
git add .
git commit -m "feat: your feature description"
git push origin feature/your-feature-name
```

Then open a PR on GitHub.

## Development Guidelines

### Code Style

- Use Prettier for formatting
- Follow ESLint rules
- Use meaningful variable names
- Add JSDoc comments for public functions

### Testing

- Write unit tests for parsing logic
- Add test cases for new SMS formats
- Ensure AI model outputs are properly validated

### Commit Messages

Use conventional commits:
- `feat:` for new features
- `fix:` for bug fixes
- `docs:` for documentation
- `refactor:` for code refactoring
- `test:` for test additions

## Questions?

Open an issue with the "question" label!