# Contributing to Coaching Platform

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them learn
- Focus on constructive feedback
- Respect different viewpoints and experiences

## Getting Started

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub
   git clone https://github.com/YOUR_USERNAME/coaching-web-app.git
   cd coaching-web-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up your development environment**
   - Copy `.env.example` to `.env`
   - Fill in your local database credentials
   - Set up a test Stripe account

4. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

## Development Workflow

### Running Locally

```bash
# Start development server
npm run dev

# Run Prisma Studio (database GUI)
npm run db:studio

# Generate Prisma Client
npm run db:generate

# Create database migration
npm run db:migrate
```

### Code Style

We use ESLint and TypeScript for code quality:

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint -- --fix
```

**Code Style Guidelines:**
- Use TypeScript for all new files
- Follow existing code formatting
- Use meaningful variable names
- Add comments for complex logic
- Keep functions small and focused

### Commit Messages

Follow conventional commits:

```
feat: add user profile photo upload
fix: resolve authentication redirect loop
docs: update API documentation
style: format code with prettier
refactor: simplify client dashboard logic
test: add unit tests for auth utils
chore: update dependencies
```

## Types of Contributions

### Bug Reports

When reporting bugs, include:
- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- Environment details (OS, browser, Node version)

**Template:**
```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable.

**Environment:**
- OS: [e.g., macOS 13]
- Browser: [e.g., Chrome 120]
- Node: [e.g., 18.17.0]
```

### Feature Requests

When suggesting features:
- Explain the use case
- Describe the desired behavior
- Consider implementation complexity
- Note any alternatives considered

### Pull Requests

1. **Before starting work:**
   - Check existing issues and PRs
   - Comment on the issue you want to work on
   - Get feedback on your approach

2. **Making changes:**
   - Write clean, readable code
   - Add tests for new features
   - Update documentation
   - Follow existing patterns

3. **Before submitting:**
   - Test your changes locally
   - Run `npm run lint`
   - Update README if needed
   - Write clear commit messages

4. **Submitting PR:**
   - Fill out the PR template
   - Link related issues
   - Request review from maintainers
   - Be responsive to feedback

**PR Template:**
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tested locally
- [ ] Added tests
- [ ] All tests pass

## Screenshots (if applicable)

## Related Issues
Closes #123
```

## Project Structure

Understanding the codebase:

```
app/
├── api/                 # API route handlers
│   ├── auth/           # Authentication endpoints
│   ├── plans/          # Plan management
│   ├── messages/       # Messaging
│   └── ...
├── dashboard/          # Dashboard pages
│   ├── coach/         # Coach-specific pages
│   └── client/        # Client-specific pages
└── ...

components/
├── ui/                # Reusable UI components
├── layouts/           # Layout components
├── coach/            # Coach-specific components
└── client/           # Client-specific components

lib/
├── prisma.ts         # Prisma client
├── auth.ts           # Auth configuration
├── utils.ts          # Utility functions
└── validations/      # Zod schemas

prisma/
└── schema.prisma     # Database schema

types/
└── index.ts          # TypeScript types
```

## Adding New Features

### Adding a New API Route

1. Create route file in `app/api/`
2. Add authentication check
3. Validate input with Zod
4. Implement business logic
5. Return standardized response
6. Add error handling

Example:
```typescript
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  // Define schema
})

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const data = schema.parse(body)

    // Business logic here

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

### Adding a Database Model

1. Update `prisma/schema.prisma`
2. Create migration: `npm run db:migrate`
3. Update TypeScript types in `types/index.ts`
4. Create API routes for CRUD operations
5. Add UI components

### Adding a UI Component

1. Create component in appropriate directory
2. Use TypeScript for props
3. Follow existing styling patterns
4. Make it reusable
5. Add to Storybook if applicable

## Testing

### Manual Testing

Before submitting:
1. Test as both coach and client
2. Try error cases
3. Test on mobile view
4. Check console for errors

### Automated Tests (Future)

We plan to add:
- Unit tests with Jest
- Integration tests
- E2E tests with Playwright

## Documentation

Update documentation when:
- Adding new features
- Changing API endpoints
- Modifying database schema
- Updating dependencies

Files to update:
- `README.md` - Main documentation
- `DEPLOYMENT.md` - Deployment guide
- API documentation comments
- Component JSDoc comments

## Questions?

- Open a discussion on GitHub
- Comment on related issues
- Reach out to maintainers

## Recognition

Contributors will be:
- Listed in README
- Mentioned in release notes
- Credited in documentation

Thank you for contributing! 🙏
