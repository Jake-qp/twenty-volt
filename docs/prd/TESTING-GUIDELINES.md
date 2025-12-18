# VoltCRM Testing Guidelines

> **For AI Agents:** Follow these testing patterns to ensure code actually works before committing.

## Golden Rule

**NEVER commit code without running tests.** Code that compiles is not the same as code that works.

---

## Testing Framework Overview

| Framework | Purpose | Package |
|-----------|---------|---------|
| **Jest** | Unit/Integration tests | All packages |
| **@testing-library/react** | Hook/Component tests | twenty-front |
| **@nestjs/testing** | Service/Resolver tests | twenty-server |
| **Playwright** | E2E browser tests | twenty-e2e-testing |

---

## Mandatory Test Verification Steps

### Before EVERY Commit

```bash
# 1. TypeScript compilation (catches type errors)
npx nx typecheck twenty-front
npx nx typecheck twenty-server

# 2. Lint (catches code quality issues)
npx nx lint twenty-front --fix
npx nx lint twenty-server --fix

# 3. Run existing tests (catches regressions)
npx nx test twenty-front --passWithNoTests
npx nx test twenty-server --passWithNoTests

# 4. Run YOUR new tests
npx nx test twenty-front --testPathPattern=voltcrm
npx nx test twenty-server --testPathPattern=voltcrm
```

### If Tests Fail

1. **Read the error message** - Don't just re-run hoping it works
2. **Fix the issue** - Usually a missing mock, import, or logic error
3. **Run tests again** - Verify the fix
4. **Only then commit**

---

## Test File Organization

### Frontend Tests

```
packages/twenty-front/src/modules/voltcrm/
├── asset/
│   ├── components/
│   │   └── __tests__/
│   │       └── AssetCard.test.tsx
│   └── hooks/
│       └── __tests__/
│           └── useAssets.test.ts
├── proof-pack/
│   └── components/
│       └── __tests__/
│           └── ProofPackCard.test.tsx
└── va-queue/
    └── hooks/
        └── __tests__/
            └── useVAQueueTasks.test.ts
```

### Backend Tests

```
packages/twenty-server/src/modules/voltcrm/
├── ai-personalization/
│   └── services/
│       └── __tests__/
│           └── ai-personalization.service.spec.ts
├── csv-import/
│   └── services/
│       └── __tests__/
│           ├── csv-parser.service.spec.ts
│           └── deduplication.service.spec.ts
└── asset/
    └── __tests__/
        └── asset.workspace-entity.spec.ts
```

---

## Frontend Test Patterns

### Hook Test Template

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { MockedProvider } from '@apollo/client/testing';

// Import your hook
import { useVAQueueTasks } from '../useVAQueueTasks';

// Create test wrapper with required providers
const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>
    <MockedProvider mocks={[]} addTypename={false}>
      {children}
    </MockedProvider>
  </RecoilRoot>
);

describe('useVAQueueTasks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with empty tasks', () => {
    const { result } = renderHook(() => useVAQueueTasks(), {
      wrapper: TestWrapper,
    });

    expect(result.current.tasks).toEqual([]);
    expect(result.current.loading).toBe(true);
  });

  it('should filter tasks due today', async () => {
    // Add Apollo mock for the query
    const mocks = [
      {
        request: {
          query: FIND_MANY_TASKS,
          variables: { /* your variables */ },
        },
        result: {
          data: {
            tasks: [/* mock task data */],
          },
        },
      },
    ];

    const { result } = renderHook(() => useVAQueueTasks(), {
      wrapper: ({ children }) => (
        <RecoilRoot>
          <MockedProvider mocks={mocks} addTypename={false}>
            {children}
          </MockedProvider>
        </RecoilRoot>
      ),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.tasks.length).toBeGreaterThan(0);
  });
});
```

### Component Test Template

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { THEME_LIGHT } from 'twenty-ui';

import { AssetCard } from '../AssetCard';

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider theme={THEME_LIGHT}>
    {children}
  </ThemeProvider>
);

describe('AssetCard', () => {
  const mockAsset = {
    id: 'test-id',
    name: 'Test Asset',
    nicheTags: ['Plumber'],
    status: 'APPROVED' as const,
  };

  it('should render asset name', () => {
    render(
      <TestWrapper>
        <AssetCard asset={mockAsset} onClick={jest.fn()} />
      </TestWrapper>
    );

    expect(screen.getByText('Test Asset')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const handleClick = jest.fn();

    render(
      <TestWrapper>
        <AssetCard asset={mockAsset} onClick={handleClick} />
      </TestWrapper>
    );

    fireEvent.click(screen.getByText('Test Asset'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should display niche tags', () => {
    render(
      <TestWrapper>
        <AssetCard asset={mockAsset} onClick={jest.fn()} />
      </TestWrapper>
    );

    expect(screen.getByText('Plumber')).toBeInTheDocument();
  });
});
```

### Recoil State Test Template

```typescript
import { renderHook, act } from '@testing-library/react';
import { RecoilRoot, useRecoilState } from 'recoil';

import { vaQueueGroupByState } from '../vaQueueState';

describe('vaQueueState', () => {
  it('should have default value of "date"', () => {
    const { result } = renderHook(
      () => useRecoilState(vaQueueGroupByState),
      { wrapper: RecoilRoot }
    );

    expect(result.current[0]).toBe('date');
  });

  it('should update when set', () => {
    const { result } = renderHook(
      () => useRecoilState(vaQueueGroupByState),
      { wrapper: RecoilRoot }
    );

    act(() => {
      result.current[1]('stage');
    });

    expect(result.current[0]).toBe('stage');
  });
});
```

---

## Backend Test Patterns

### Service Test Template

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { AIPersonalizationService } from '../ai-personalization.service';
import { OpenAIClientService } from '../openai-client.service';

describe('AIPersonalizationService', () => {
  let service: AIPersonalizationService;
  let openAIClient: jest.Mocked<OpenAIClientService>;

  beforeEach(async () => {
    const mockOpenAIClient = {
      generateCompletion: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AIPersonalizationService,
        {
          provide: OpenAIClientService,
          useValue: mockOpenAIClient,
        },
        // Mock any repositories
        {
          provide: getRepositoryToken(MessageDraft),
          useValue: {
            save: jest.fn(),
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AIPersonalizationService>(AIPersonalizationService);
    openAIClient = module.get(OpenAIClientService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateDraft', () => {
    it('should call OpenAI with correct prompt', async () => {
      openAIClient.generateCompletion.mockResolvedValue(JSON.stringify({
        subject: 'Test Subject',
        openingLine: 'Test opening',
        body: 'Test body',
        ctaUsed: 'Schedule a call',
        fieldsUsed: ['name', 'company'],
      }));

      const result = await service.generateDraft({
        taskId: 'task-1',
        contactId: 'contact-1',
        companyId: 'company-1',
        nicheTemplateId: 'template-1',
      });

      expect(openAIClient.generateCompletion).toHaveBeenCalled();
      expect(result.subject).toBe('Test Subject');
    });

    it('should throw error when OpenAI fails', async () => {
      openAIClient.generateCompletion.mockRejectedValue(
        new Error('API Error')
      );

      await expect(service.generateDraft({
        taskId: 'task-1',
        contactId: 'contact-1',
        companyId: 'company-1',
        nicheTemplateId: 'template-1',
      })).rejects.toThrow('API Error');
    });
  });
});
```

### Resolver Test Template

```typescript
import { Test, TestingModule } from '@nestjs/testing';

import { GenerateDraftResolver } from '../generate-draft.resolver';
import { AIPersonalizationService } from '../services/ai-personalization.service';

describe('GenerateDraftResolver', () => {
  let resolver: GenerateDraftResolver;
  let service: jest.Mocked<AIPersonalizationService>;

  beforeEach(async () => {
    const mockService = {
      generateDraft: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GenerateDraftResolver,
        {
          provide: AIPersonalizationService,
          useValue: mockService,
        },
      ],
    }).compile();

    resolver = module.get<GenerateDraftResolver>(GenerateDraftResolver);
    service = module.get(AIPersonalizationService);
  });

  it('should be defined', () => {
    expect(resolver).toBeDefined();
  });

  describe('generatePersonalizedDraft', () => {
    it('should call service with correct input', async () => {
      const input = {
        taskId: 'task-1',
        contactId: 'contact-1',
        companyId: 'company-1',
        nicheTemplateId: 'template-1',
      };

      const expected = {
        id: 'draft-1',
        subject: 'Test',
        openingLine: 'Test',
        body: 'Test',
        ctaUsed: 'Call',
        fieldsUsed: ['name'],
      };

      service.generateDraft.mockResolvedValue(expected);

      const result = await resolver.generatePersonalizedDraft(input);

      expect(service.generateDraft).toHaveBeenCalledWith(input);
      expect(result).toEqual(expected);
    });
  });
});
```

### Data Normalizer Test Template

```typescript
import { DataNormalizerService } from '../data-normalizer.service';

describe('DataNormalizerService', () => {
  let service: DataNormalizerService;

  beforeEach(() => {
    service = new DataNormalizerService();
  });

  describe('normalizeEmail', () => {
    it('should lowercase email', () => {
      expect(service.normalizeEmail('John@Example.COM')).toBe('john@example.com');
    });

    it('should trim whitespace', () => {
      expect(service.normalizeEmail('  john@example.com  ')).toBe('john@example.com');
    });

    it('should return null for invalid email', () => {
      expect(service.normalizeEmail('not-an-email')).toBeNull();
    });

    it('should return null for empty string', () => {
      expect(service.normalizeEmail('')).toBeNull();
    });
  });

  describe('normalizePhone', () => {
    it('should normalize US phone number', () => {
      expect(service.normalizePhone('(555) 123-4567')).toBe('+15551234567');
    });

    it('should handle phone with extension', () => {
      expect(service.normalizePhone('555-123-4567 ext 123')).toBe('+15551234567');
    });

    it('should return null for invalid phone', () => {
      expect(service.normalizePhone('123')).toBeNull();
    });
  });

  describe('normalizeAddress', () => {
    it('should parse full address', () => {
      const result = service.normalizeAddress('123 Main St, Austin, TX 78701');

      expect(result).toEqual({
        street: '123 Main St',
        city: 'Austin',
        state: 'TX',
        zip: '78701',
      });
    });

    it('should handle partial address', () => {
      const result = service.normalizeAddress('Austin, TX');

      expect(result?.city).toBe('Austin');
      expect(result?.state).toBe('TX');
    });
  });
});
```

---

## E2E Test Patterns (Playwright)

### Basic Page Test Template

```typescript
import { expect, test } from '@playwright/test';

test.describe('VA Queue Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/voltcrm/va-queue');
  });

  test('should display page title', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'VA Today Queue' }))
      .toBeVisible();
  });

  test('should show tasks due today', async ({ page }) => {
    // Wait for tasks to load
    await page.waitForSelector('[data-testid="task-card"]');

    const taskCards = page.locator('[data-testid="task-card"]');
    await expect(taskCards).toHaveCount(await taskCards.count());
  });

  test('should filter overdue tasks first', async ({ page }) => {
    const overdueSection = page.getByText('OVERDUE');
    await expect(overdueSection).toBeVisible();
  });
});
```

### User Action Test Template

```typescript
import { expect, test } from '@playwright/test';

test.describe('Task Outcome Logging', () => {
  test('should complete task with outcome', async ({ page }) => {
    await page.goto('/voltcrm/va-queue');

    // Find first task card
    const taskCard = page.locator('[data-testid="task-card"]').first();

    // Click outcome dropdown
    await taskCard.getByRole('combobox', { name: 'Outcome' }).click();

    // Select "Sent" outcome
    await page.getByRole('option', { name: 'Sent' }).click();

    // Wait for GraphQL mutation
    const [response] = await Promise.all([
      page.waitForResponse((res) => {
        if (!res.url().endsWith('/graphql')) return false;
        const body = res.request().postDataJSON();
        return body.operationName === 'UpdateTask';
      }),
      // Confirm the selection
      page.getByRole('button', { name: 'Confirm' }).click(),
    ]);

    // Verify success
    const data = await response.json();
    expect(data.data.updateTask.outcomeStatus).toBe('SENT');

    // Verify task is removed from queue (or marked complete)
    await expect(taskCard).not.toBeVisible();
  });
});
```

### Draft Generation E2E Test

```typescript
import { expect, test } from '@playwright/test';

test.describe('AI Draft Generation', () => {
  test('should generate personalized draft', async ({ page }) => {
    // Navigate to a task
    await page.goto('/objects/task/task-123');

    // Click generate button
    await page.getByRole('button', { name: 'Generate Draft' }).click();

    // Wait for modal
    await expect(page.getByRole('dialog')).toBeVisible();

    // Select template
    await page.getByRole('combobox', { name: 'Template' }).click();
    await page.getByRole('option', { name: 'Plumber Email' }).click();

    // Click generate
    const [response] = await Promise.all([
      page.waitForResponse((res) => {
        if (!res.url().endsWith('/graphql')) return false;
        const body = res.request().postDataJSON();
        return body.operationName === 'GeneratePersonalizedDraft';
      }),
      page.getByRole('button', { name: 'Generate' }).click(),
    ]);

    // Verify response
    const data = await response.json();
    expect(data.data.generatePersonalizedDraft.id).toBeDefined();

    // Verify draft preview shown
    await expect(page.getByTestId('draft-preview')).toBeVisible();

    // Verify copy button works
    await page.getByRole('button', { name: 'Copy All' }).click();

    // Check clipboard (requires clipboard permission)
    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toContain(data.data.generatePersonalizedDraft.body);
  });
});
```

---

## What to Test Per PR

### PR1: Data Model
```bash
# Verify entity compiles
npx nx typecheck twenty-server

# Run metadata sync
npx nx run twenty-server:command workspace:sync-metadata -f

# Test GraphQL generation
npx nx run twenty-front:graphql:generate

# Manual: Query new objects via GraphQL playground
```

### PR2: Pipeline Workflows
```bash
# Test workflow triggers
npx nx test twenty-server --testPathPattern=workflow

# Manual: Move opportunity to "Outreach Active", verify tasks created
```

### PR3: Asset Library
```bash
# Test hooks
npx nx test twenty-front --testPathPattern=voltcrm/asset

# Test components
npx nx test twenty-front --testPathPattern=AssetCard

# Manual: Create asset with attachment, verify upload
```

### PR4: AI Personalization
```bash
# Test backend services
npx nx test twenty-server --testPathPattern=ai-personalization

# Test frontend hooks
npx nx test twenty-front --testPathPattern=GenerateDraft

# E2E: Full draft generation flow
npx playwright test --grep "draft generation"
```

### PR5: VA Queue
```bash
# Test hooks
npx nx test twenty-front --testPathPattern=va-queue

# Test components
npx nx test twenty-front --testPathPattern=VAQueue

# E2E: VA workflow
npx playwright test --grep "VA Queue"
```

### PR6: CSV Import
```bash
# Test parsers and normalizers
npx nx test twenty-server --testPathPattern=csv-import

# Test deduplication
npx nx test twenty-server --testPathPattern=deduplication

# Manual: Import sample CSV, verify data
```

---

## Test Data & Mocks

### Create Mock Data Files

**Location:** `packages/twenty-front/src/testing/mock-data/voltcrm/`

```typescript
// assets.ts
export const mockAssets = [
  {
    id: 'asset-1',
    name: 'Water Heater Replacement',
    nicheTags: ['Plumber'],
    workTags: ['Water Heater'],
    problem: 'Old water heater leaking',
    fix: 'Installed new 50-gallon unit',
    outcome: 'Customer happy, no more leaks',
    status: 'APPROVED',
  },
  // ... more mock assets
];

// tasks.ts
export const mockVAQueueTasks = [
  {
    id: 'task-1',
    title: 'Initial Email - ABC Plumbing',
    dueAt: new Date().toISOString(),
    status: 'TODO',
    outcomeStatus: null,
    contact: {
      id: 'contact-1',
      name: { firstName: 'John', lastName: 'Smith' },
    },
    company: {
      id: 'company-1',
      name: 'ABC Plumbing',
    },
  },
  // ... more mock tasks
];
```

---

## Common Test Failures & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Cannot find module` | Missing mock/import | Add mock file or fix import path |
| `act() warning` | Async state update | Wrap in `waitFor()` or `act()` |
| `No QueryClient` | Missing provider | Add `MockedProvider` wrapper |
| `Recoil not initialized` | Missing RecoilRoot | Add `RecoilRoot` wrapper |
| `Theme undefined` | Missing ThemeProvider | Add `ThemeProvider` with THEME_LIGHT |
| `Timeout` | Async operation slow | Increase timeout or check mock |
| `Element not found` | Wrong selector | Use `data-testid` or role queries |

---

## Test Coverage Expectations

### Minimum Coverage for VoltCRM

| Category | Minimum | Target |
|----------|---------|--------|
| Hooks | 80% | 90% |
| Services | 80% | 90% |
| Utilities | 90% | 100% |
| Components | 50% | 70% |
| Resolvers | 70% | 85% |

### Coverage Commands

```bash
# Frontend coverage
npx nx test twenty-front --coverage --coverageDirectory=./coverage

# Backend coverage
npx nx test twenty-server --coverage --coverageDirectory=./coverage

# View report
open coverage/lcov-report/index.html
```

---

## DO NOT

1. **DO NOT** commit without running tests
2. **DO NOT** skip tests with `.skip()` and forget to enable
3. **DO NOT** use `any` type in test files
4. **DO NOT** test implementation details (test behavior)
5. **DO NOT** write tests that depend on each other
6. **DO NOT** mock everything (test integration points)
7. **DO NOT** ignore flaky tests (fix the root cause)

---

## Quick Reference

```bash
# Full test suite (run before PR)
npx nx affected:test && npx nx typecheck twenty-front && npx nx typecheck twenty-server

# Single test file
npx nx test twenty-front --testPathPattern=AssetCard.test

# Watch mode for development
npx nx test twenty-front --watch --testPathPattern=voltcrm

# E2E with UI
npx playwright test --ui

# Debug E2E
npx playwright test --debug
```
