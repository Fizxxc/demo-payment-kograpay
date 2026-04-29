# Contributing to KOGRAPAY

Terima kasih sudah tertarik untuk berkontribusi pada KOGRAPAY! 🎉

Panduan ini menjelaskan cara berkontribusi yang efektif dan mengikuti best practices.

---

## Sebelum Anda Mulai

1. **Baca dokumentasi**:
   - [README.md](./README.md) - Overview project
   - [LICENSE.md](./LICENSE.md) - License terms
   - [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) - Community standards
   - [SECURITY.md](./SECURITY.md) - Security reporting

2. **Setup development environment**:
   ```bash
   git clone <repo-url>
   cd KOGRAPAY-DEMO
   cp .env.example .env.local
   npm install
   npm run dev
   ```

3. **Pastikan kode Anda mengikuti project standards** sebelum submit PR

---

## Jenis Kontribusi

### 🐛 Bug Reports
Jika menemukan bug:
1. Check dulu jika bug sudah dilaporkan di Issues
2. Create issue baru dengan:
   - Clear title
   - Detailed description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshot/video jika applicable
   - Environment info (OS, browser, Node version)

### ✨ Feature Requests
Jika ada ide fitur baru:
1. Check dulu jika sudah ada discussion tentang fitur tersebut
2. Create issue dengan label `enhancement`
3. Jelaskan:
   - What problem ini solve
   - How it should work
   - Alternative solutions (jika ada)
   - Use cases

### 📚 Documentation
Improvements ke dokumentasi sangat diterima:
- Typo fixes
- Clarifications
- Examples improvements
- Translation (Bahasa Inggris & Indonesia)

### 💻 Code Contributions
Untuk bug fixes atau features baru

---

## Development Process

### Step 1: Fork & Branch

```bash
# Fork repository di GitHub
# Clone fork Anda
git clone https://github.com/Fizxxc/demo-payment-kograpay.git
cd demo-payment-kograpay

# Add upstream remote
git remote add upstream https://github.com/Fizxxc/demo-payment-kograpay.git

# Create feature branch
git checkout -b feature/your-feature-name
# atau untuk bug fix:
git checkout -b fix/bug-description
```

**Branch naming conventions:**
- `feature/description` - New feature
- `fix/bug-name` - Bug fix
- `docs/what` - Documentation only
- `refactor/what` - Code refactor (no functionality change)
- `test/what` - Tests addition

### Step 2: Make Changes

- Write clean, readable code
- Follow existing code style
- Add comments untuk complex logic
- Keep commits atomic (satu change per commit)
- Write clear commit messages:
  ```
  type: short description
  
  Longer explanation if needed.
  Fix #123 (jika ada related issue)
  ```

Commit message types:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `style:` - Formatting, missing semicolons, etc
- `refactor:` - Code refactor
- `perf:` - Performance improvement
- `test:` - Test additions/updates

### Step 3: Test Your Changes

```bash
# Run type checking
npm run typecheck

# Run linter
npm run lint

# Format code
npm run format

# Manual testing di browser
npm run dev
```

### Step 4: Keep Your Branch Updated

```bash
# Fetch upstream
git fetch upstream

# Rebase on main
git rebase upstream/main

# Force push jika perlu
git push origin your-branch-name --force
```

### Step 5: Submit Pull Request

1. Push branch ke fork Anda
2. Open PR ke `main` branch
3. Fill PR template dengan:
   - What does this PR do?
   - Why these changes?
   - Related issues (#123)
   - Testing performed
   - Screenshots (if UI changes)

### Step 6: Code Review

- Address review comments
- Keep PR focused (satu feature/fix per PR)
- Respect maintainers' decisions
- Be professional dan constructive

---

## Code Style Guide

### TypeScript
```typescript
// Use const by default, let only if needed
const myVariable = "value";

// Use meaningful names
const isUserLoggedIn = true;
const calculateTotal = (items: Item[]) => {};

// Type explicitly
interface User {
  id: string;
  email: string;
  role: "admin" | "user";
}

// Use modern patterns
const [state, setState] = useState<State>({});
```

### React Components
```typescript
// Use functional components
const MyComponent: React.FC<Props> = ({ prop1, prop2 }) => {
  return <div>{prop1}</div>;
};

// Or with proper typing
interface MyComponentProps {
  title: string;
  onClose: () => void;
}

const MyComponent: React.FC<MyComponentProps> = ({ title, onClose }) => {
  return (
    <div>
      <h2>{title}</h2>
      <button onClick={onClose}>Close</button>
    </div>
  );
};
```

### Formatting
- Use Prettier (auto-format)
- 2 spaces for indentation
- Max 100 characters per line (use eslint)
- Semicolons required
- Single quotes untuk strings (unless HTML/JSON)

---

## Testing

Tambahkan tests untuk:
- ✅ Bug fixes (test yang sebelumnya failed, sekarang pass)
- ✅ New features (happy path + edge cases)
- ❌ Don't need tests untuk: documentation-only changes

---

## Documentation

Update docs jika:
- Anda add atau change API
- Anda add atau change feature behavior
- Anda add atau change configuration

---

## Common Issues

### "My PR is behind main"
```bash
git fetch upstream
git rebase upstream/main
git push origin your-branch-name --force
```

### "Linter is failing"
```bash
npm run lint -- --fix
npm run format
```

### "Type checking fails"
```bash
npm run typecheck
# Fix type errors di code Anda
```

---

## Recognition

Semua contributors akan di-credit di:
- [CONTRIBUTORS.md](./CONTRIBUTORS.md) - Setelah PR merged
- Commit history
- Release notes (untuk significant contributions)

---

## Questions?

- 📖 Check [README.md](./README.md) first
- 💬 Open discussion issue
- 📧 Email: fizzx404@gmail.com
- 💬 Telegram: @FizzxDevvl

---

**Happy coding! 🚀**

*Ingat: Dengan contribute, Anda agree dengan [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) dan [LICENSE.md](./LICENSE.md)*
