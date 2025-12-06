# Contributing to StreamChain

First off, thank you for considering contributing to StreamChain! It's people like you that make StreamChain such a great tool for decentralized video streaming.

## Code of Conduct

By participating in this project, you are expected to uphold our Code of Conduct:

- **Be respectful** and considerate in your interactions
- **Be collaborative** and helpful to other contributors
- **Be open** to constructive criticism and feedback
- **Focus on what is best** for the community and platform

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the behavior
- **Expected behavior** vs actual behavior
- **Screenshots** if applicable
- **Environment details** (browser, OS, wallet, network)
- **Error messages** or console logs

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **List some examples** of how it would be used

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following our coding standards
3. **Test thoroughly** - ensure everything works
4. **Update documentation** if needed
5. **Write clear commit messages**
6. **Submit the pull request**

#### Pull Request Guidelines

- Follow the existing code style and conventions
- Write clear, concise commit messages
- Include tests for new features
- Update documentation for API changes
- Keep PRs focused on a single feature/fix
- Rebase on main before submitting

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/streamchain.git
cd streamchain

# Add upstream remote
git remote add upstream https://github.com/streamchain/streamchain.git

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

## Coding Standards

### TypeScript/JavaScript

- Use **TypeScript** for type safety
- Follow **ESLint** rules (run `npm run lint`)
- Use **meaningful variable names**
- Add **comments** for complex logic
- Keep functions **small and focused**
- Use **async/await** over promises

### React Components

- Use **functional components** with hooks
- Keep components **small and reusable**
- Use **proper prop types**
- Extract **custom hooks** for reusable logic
- Follow **component file structure**:

```tsx
// 1. Imports
import { useState } from 'react';

// 2. Types
interface Props {
  title: string;
}

// 3. Component
export default function MyComponent({ title }: Props) {
  // 4. Hooks
  const [state, setState] = useState();
  
  // 5. Handlers
  const handleClick = () => {};
  
  // 6. Effects
  useEffect(() => {}, []);
  
  // 7. Render
  return <div>{title}</div>;
}
```

### Smart Contracts

- Follow **Solidity best practices**
- Use **OpenZeppelin** contracts where possible
- Add **NatSpec comments**
- Write **comprehensive tests**
- Check for **security vulnerabilities**
- Use **gas-efficient** patterns

### Git Commit Messages

- Use present tense ("Add feature" not "Added feature")
- Use imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit first line to 72 characters
- Reference issues and pull requests

Examples:
```
feat: add video thumbnail generation
fix: resolve IPFS upload timeout issue
docs: update README with deployment steps
refactor: simplify video player component
test: add tests for moderation system
```

## Testing

### Frontend Tests

```bash
# Run tests
npm test

# Watch mode
npm test -- --watch

# Coverage
npm test -- --coverage
```

### Smart Contract Tests

```bash
# Run contract tests
npx hardhat test

# With coverage
npx hardhat coverage

# Gas report
REPORT_GAS=true npx hardhat test
```

## Project Structure

```
streamchain/
├── app/                 # Next.js pages
├── components/         # React components
├── contracts/          # Smart contracts
├── lib/               # Utility functions
├── hooks/             # Custom React hooks
├── types/             # TypeScript types
├── scripts/           # Deployment scripts
└── test/              # Test files
```

## Key Areas for Contribution

### High Priority

- 🎯 **Live streaming** implementation
- 🎯 **Mobile app** (React Native)
- 🎯 **Advanced search** with filters
- 🎯 **Comment system** with threading
- 🎯 **Creator analytics** dashboard

### Medium Priority

- 📊 **Enhanced moderation** tools
- 📊 **Playlist** functionality
- 📊 **Video recommendations**
- 📊 **Multi-language support**
- 📊 **Accessibility** improvements

### Community Features

- 💬 **Forums/Discussion boards**
- 💬 **Creator verification**
- 💬 **Badges and achievements**
- 💬 **Community events**
- 💬 **NFT integration**

## Documentation

- Update **README.md** for user-facing changes
- Update **SETUP.md** for installation changes
- Add **inline comments** for complex code
- Create **API documentation** for new features
- Update **type definitions**

## Release Process

1. Version bump in `package.json`
2. Update CHANGELOG.md
3. Create release branch
4. Test thoroughly
5. Merge to main
6. Tag release
7. Deploy to production

## Getting Help

- **Discord**: Join our community server
- **GitHub Discussions**: Ask questions
- **Twitter**: Follow @StreamChainHQ
- **Email**: dev@streamchain.io

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Eligible for contributor NFTs
- Invited to contributor calls

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to StreamChain! 🎉
