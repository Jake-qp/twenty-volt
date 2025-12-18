# PR4: AI Personalization & Task Drawer

## Metadata
- **Status:** `NOT_STARTED`
- **Branch:** `feat/voltcrm-ai-personalization`
- **Depends On:** PR1 (Data Model), PR3 (Asset Library) - BOTH MUST BE MERGED
- **Blocks:** PR5 (VA Queue)
- **Estimated Scope:** ~15 backend files, ~10 frontend files

---

## Objective

Build the AI-powered draft generation system:
- Backend: OpenAI integration service with guardrails
- Frontend: "Generate Personalized Draft" button in task drawer
- Storage: MessageDraft records linked to tasks and assets used

---

## AGENT WORKFLOW

Execute these phases in order. Do not skip steps.

### Phase 0: Dependency Check

```bash
# Verify PR1 AND PR3 are merged into staging
git fetch origin
git log origin/staging --oneline | head -20

# Look for BOTH:
# - "feat(voltcrm): add data model"
# - "feat(voltcrm): add asset library"
# If either is missing, STOP
```

**Stop condition:** If PR1 or PR3 is not merged, do not proceed. Update status to `BLOCKED`.

### Phase 1: Preflight Check

```bash
# 1. Ensure clean working directory
git status

# 2. Create branch from latest staging
git checkout staging
git pull origin staging
git checkout -b feat/voltcrm-ai-personalization

# 3. Verify dependencies exist
ls packages/twenty-server/src/modules/voltcrm/asset/
ls packages/twenty-server/src/modules/voltcrm/niche-template/
ls packages/twenty-server/src/modules/voltcrm/message-draft/
```

### Phase 2: Research Patterns

**Backend patterns:**
```
# NestJS service patterns:
packages/twenty-server/src/engine/core-modules/

# GraphQL resolver patterns:
packages/twenty-server/src/modules/*/resolvers/

# Environment config:
packages/twenty-server/src/engine/core-modules/twenty-config/
```

**Frontend patterns:**
```
# CRITICAL: Read UI guidelines first
docs/prd/UI-DESIGN-GUIDELINES.md

# Task drawer/detail:
packages/twenty-front/src/modules/activities/tasks/
packages/twenty-front/src/modules/object-record/record-show/

# Custom actions:
packages/twenty-front/src/modules/action-menu/

# UI component references:
packages/twenty-ui/src/input/button/components/Button/Button.tsx
packages/twenty-front/src/modules/ui/modal/
```

**Use Context7:**
```
/docs nestjs services
/docs openai chat completions
```

### Phase 3: Backend Implementation

#### Step 3.1: Create AI Service Directory

```bash
mkdir -p packages/twenty-server/src/modules/voltcrm/ai-personalization/{services,resolvers,dtos,prompts}
```

#### Step 3.2: Create OpenAI Client Service

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/services/openai-client.service.ts`

```typescript
import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class OpenAIClientService {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async generateCompletion(prompt: string, systemPrompt: string): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    return response.choices[0]?.message?.content || '';
  }
}
```

#### Step 3.3: Create Personalization Prompt Template

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/prompts/personalization-prompt.template.ts`

```typescript
export const PERSONALIZATION_SYSTEM_PROMPT = `
You are a professional business development assistant helping craft personalized outreach messages to trade partners (plumbers, HVAC contractors, general contractors, remodelers).

CRITICAL RULES:
1. ONLY use information provided in the context - never invent facts
2. ONLY reference proof assets that are explicitly provided
3. NEVER claim to have seen their work, website, or social media unless that data is provided
4. Keep messages concise and professional
5. Focus on mutual benefit and relationship building
6. Use trade-specific language appropriate to their niche

OUTPUT FORMAT:
Return a JSON object with:
{
  "subject": "Email subject line (if applicable)",
  "openingLine": "Personalized opening sentence",
  "body": "Main message body",
  "ctaUsed": "The CTA phrase used",
  "fieldsUsed": ["list", "of", "contact", "fields", "referenced"]
}
`;

export const buildPersonalizationPrompt = (context: {
  contact: { name: string; email?: string; phone?: string };
  company: { name: string; nicheTags?: string[]; territory?: string };
  template: { bodyTemplate: string; allowedCTAs: string[] };
  assets: Array<{ name: string; problem: string; fix: string; outcome: string }>;
}): string => {
  return `
CONTACT INFORMATION:
- Name: ${context.contact.name}
- Company: ${context.company.name}
- Niche: ${context.company.nicheTags?.join(', ') || 'Unknown'}
- Territory: ${context.company.territory || 'Unknown'}

TEMPLATE TO USE:
${context.template.bodyTemplate}

ALLOWED CTAs (choose one):
${context.template.allowedCTAs.join(', ')}

PROOF ASSETS TO REFERENCE:
${context.assets.map((a, i) => `
Asset ${i + 1}: ${a.name}
- Problem: ${a.problem}
- Solution: ${a.fix}
- Result: ${a.outcome}
`).join('\n')}

Generate a personalized message following the template structure.
`;
};
```

#### Step 3.4: Create AI Personalization Service

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/services/ai-personalization.service.ts`

Service that:
1. Fetches Contact, Company, Opportunity data
2. Fetches NicheTemplate
3. Fetches selected Assets
4. Builds prompt with guardrails
5. Calls OpenAI
6. Parses response
7. Creates MessageDraft record
8. Returns draft

#### Step 3.5: Create DTOs

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/dtos/generate-draft.input.ts`

```typescript
import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class GenerateDraftInput {
  @Field(() => ID)
  taskId: string;

  @Field(() => ID)
  contactId: string;

  @Field(() => ID)
  companyId: string;

  @Field(() => ID, { nullable: true })
  opportunityId?: string;

  @Field(() => ID)
  nicheTemplateId: string;

  @Field(() => [ID], { nullable: true })
  assetIds?: string[];

  @Field(() => ID, { nullable: true })
  proofPackId?: string;
}
```

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/dtos/generate-draft.output.ts`

```typescript
import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class GenerateDraftOutput {
  @Field(() => ID)
  id: string;

  @Field({ nullable: true })
  subject?: string;

  @Field()
  openingLine: string;

  @Field()
  body: string;

  @Field()
  ctaUsed: string;

  @Field(() => [String])
  fieldsUsed: string[];
}
```

#### Step 3.6: Create GraphQL Resolver

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/resolvers/generate-draft.resolver.ts`

```typescript
import { Resolver, Mutation, Args } from '@nestjs/graphql';
import { AIPersonalizationService } from '../services/ai-personalization.service';
import { GenerateDraftInput } from '../dtos/generate-draft.input';
import { GenerateDraftOutput } from '../dtos/generate-draft.output';

@Resolver()
export class GenerateDraftResolver {
  constructor(
    private readonly aiPersonalizationService: AIPersonalizationService,
  ) {}

  @Mutation(() => GenerateDraftOutput)
  async generatePersonalizedDraft(
    @Args('input') input: GenerateDraftInput,
  ): Promise<GenerateDraftOutput> {
    return this.aiPersonalizationService.generateDraft(input);
  }
}
```

#### Step 3.7: Create Module

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/ai-personalization.module.ts`

Register services, resolvers, and configure OpenAI dependency.

#### Step 3.8: Add Environment Variables

Document required env vars:
```env
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4-turbo-preview
```

### Phase 4: Frontend Implementation

#### Step 4.1: Create Task Extension Directory

```bash
mkdir -p packages/twenty-front/src/modules/voltcrm/tasks/{components,hooks,graphql}
```

#### Step 4.2: Create GraphQL Mutation

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/graphql/generateDraftMutation.ts`

```typescript
import { gql } from '@apollo/client';

export const GENERATE_PERSONALIZED_DRAFT = gql`
  mutation GeneratePersonalizedDraft($input: GenerateDraftInput!) {
    generatePersonalizedDraft(input: $input) {
      id
      subject
      openingLine
      body
      ctaUsed
      fieldsUsed
    }
  }
`;
```

#### Step 4.3: Create Generate Draft Hook

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/hooks/useGeneratePersonalizedDraft.ts`

Hook that:
- Calls the mutation
- Handles loading state
- Handles errors
- Returns generated draft

#### Step 4.4: Create Generate Draft Button

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/components/GenerateDraftButton.tsx`

**IMPORTANT: Use Twenty's existing Button component:**

```typescript
import { Button } from '@/ui/input/button/components/Button';
import { IconSparkles } from 'twenty-ui';

export const GenerateDraftButton = ({ onClick, isLoading }: Props) => {
  return (
    <Button
      title="Generate Draft"
      variant="secondary"
      accent="blue"
      size="small"
      Icon={IconSparkles}
      onClick={onClick}
      isLoading={isLoading}
    />
  );
};
```

Button component that:
- Shows "Generate Draft" with sparkle icon
- Opens modal on click
- Shows loading state during generation

#### Step 4.5: Create Generate Draft Modal

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/components/GenerateDraftModal.tsx`

Modal with:
- NicheTemplate selector (auto-default by contact's niche)
- ProofPack/Asset selector (suggest by niche)
- "Generate" button
- Loading indicator during API call

#### Step 4.6: Create Draft Preview Component

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/components/DraftPreview.tsx`

Preview showing:
- Subject line (with copy button)
- Opening line (with copy button)
- Full body (with copy button)
- "Copy All" button
- "Regenerate" button
- List of assets used

#### Step 4.7: Create Task Draft Section

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/components/TaskDraftSection.tsx`

Section component to add to task detail view:
- Shows existing drafts for this task
- "Generate New Draft" button
- Draft history list

### Phase 5: Integration

#### Step 5.1: Extend Task Actions

Find where to add the "Generate Draft" action to the task detail view.

Look at:
```
packages/twenty-front/src/modules/action-menu/actions/record-actions/
```

Add VoltCRM-specific action for tasks.

### Phase 6: Testing & Verification

**MANDATORY: Read `docs/prd/TESTING-GUIDELINES.md` before proceeding.**

#### Step 6.1: TypeScript Compilation

```bash
# Both packages must pass
npx nx typecheck twenty-server
npx nx typecheck twenty-front
```

**If errors:** Fix them before proceeding. Do NOT skip.

#### Step 6.2: Lint Check

```bash
npx nx lint twenty-server --fix
npx nx lint twenty-front --fix
```

#### Step 6.3: Create Backend Service Tests

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/services/__tests__/openai-client.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { OpenAIClientService } from '../openai-client.service';

describe('OpenAIClientService', () => {
  let service: OpenAIClientService;

  beforeEach(async () => {
    // Mock environment variable
    process.env.OPENAI_API_KEY = 'test-key';

    const module: TestingModule = await Test.createTestingModule({
      providers: [OpenAIClientService],
    }).compile();

    service = module.get<OpenAIClientService>(OpenAIClientService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateCompletion', () => {
    it('should throw error if API key not configured', async () => {
      delete process.env.OPENAI_API_KEY;
      // Test error handling
    });
  });
});
```

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/services/__tests__/ai-personalization.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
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
        { provide: OpenAIClientService, useValue: mockOpenAIClient },
      ],
    }).compile();

    service = module.get<AIPersonalizationService>(AIPersonalizationService);
    openAIClient = module.get(OpenAIClientService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateDraft', () => {
    it('should return structured draft output', async () => {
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

      expect(result.subject).toBe('Test Subject');
      expect(result.fieldsUsed).toContain('name');
    });

    it('should handle OpenAI API errors gracefully', async () => {
      openAIClient.generateCompletion.mockRejectedValue(new Error('Rate limit'));

      await expect(service.generateDraft({
        taskId: 'task-1',
        contactId: 'contact-1',
        companyId: 'company-1',
        nicheTemplateId: 'template-1',
      })).rejects.toThrow();
    });

    it('should handle malformed API response', async () => {
      openAIClient.generateCompletion.mockResolvedValue('not json');

      await expect(service.generateDraft({
        taskId: 'task-1',
        contactId: 'contact-1',
        companyId: 'company-1',
        nicheTemplateId: 'template-1',
      })).rejects.toThrow();
    });
  });
});
```

#### Step 6.4: Create Backend Resolver Tests

**File:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/resolvers/__tests__/generate-draft.resolver.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { GenerateDraftResolver } from '../generate-draft.resolver';
import { AIPersonalizationService } from '../../services/ai-personalization.service';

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
        { provide: AIPersonalizationService, useValue: mockService },
      ],
    }).compile();

    resolver = module.get<GenerateDraftResolver>(GenerateDraftResolver);
    service = module.get(AIPersonalizationService);
  });

  it('should call service with correct input', async () => {
    const input = {
      taskId: 'task-1',
      contactId: 'contact-1',
      companyId: 'company-1',
      nicheTemplateId: 'template-1',
    };

    service.generateDraft.mockResolvedValue({
      id: 'draft-1',
      subject: 'Test',
      openingLine: 'Opening',
      body: 'Body',
      ctaUsed: 'Call',
      fieldsUsed: ['name'],
    });

    const result = await resolver.generatePersonalizedDraft(input);

    expect(service.generateDraft).toHaveBeenCalledWith(input);
    expect(result.id).toBe('draft-1');
  });
});
```

#### Step 6.5: Create Frontend Hook Tests

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/hooks/__tests__/useGeneratePersonalizedDraft.test.ts`

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { RecoilRoot } from 'recoil';
import { useGeneratePersonalizedDraft } from '../useGeneratePersonalizedDraft';
import { GENERATE_PERSONALIZED_DRAFT } from '../../graphql/generateDraftMutation';

const mocks = [
  {
    request: {
      query: GENERATE_PERSONALIZED_DRAFT,
      variables: {
        input: {
          taskId: 'task-1',
          contactId: 'contact-1',
          companyId: 'company-1',
          nicheTemplateId: 'template-1',
        },
      },
    },
    result: {
      data: {
        generatePersonalizedDraft: {
          id: 'draft-1',
          subject: 'Test Subject',
          openingLine: 'Test opening',
          body: 'Test body',
          ctaUsed: 'Call me',
          fieldsUsed: ['name', 'company'],
        },
      },
    },
  },
];

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>
    <MockedProvider mocks={mocks} addTypename={false}>
      {children}
    </MockedProvider>
  </RecoilRoot>
);

describe('useGeneratePersonalizedDraft', () => {
  it('should generate draft successfully', async () => {
    const { result } = renderHook(() => useGeneratePersonalizedDraft(), {
      wrapper: TestWrapper,
    });

    expect(result.current.loading).toBe(false);

    // Trigger mutation
    await result.current.generateDraft({
      taskId: 'task-1',
      contactId: 'contact-1',
      companyId: 'company-1',
      nicheTemplateId: 'template-1',
    });

    await waitFor(() => {
      expect(result.current.draft).toBeDefined();
    });

    expect(result.current.draft?.subject).toBe('Test Subject');
  });
});
```

#### Step 6.6: Create Frontend Component Tests

**File:** `packages/twenty-front/src/modules/voltcrm/tasks/components/__tests__/GenerateDraftButton.test.tsx`

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { THEME_LIGHT } from 'twenty-ui';
import { GenerateDraftButton } from '../GenerateDraftButton';

describe('GenerateDraftButton', () => {
  it('should render button with correct text', () => {
    render(
      <ThemeProvider theme={THEME_LIGHT}>
        <GenerateDraftButton onClick={jest.fn()} isLoading={false} />
      </ThemeProvider>
    );
    expect(screen.getByText('Generate Draft')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const handleClick = jest.fn();
    render(
      <ThemeProvider theme={THEME_LIGHT}>
        <GenerateDraftButton onClick={handleClick} isLoading={false} />
      </ThemeProvider>
    );
    fireEvent.click(screen.getByText('Generate Draft'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when loading', () => {
    render(
      <ThemeProvider theme={THEME_LIGHT}>
        <GenerateDraftButton onClick={jest.fn()} isLoading={true} />
      </ThemeProvider>
    );
    // Button should show loading state
    expect(screen.getByRole('button')).toBeDisabled();
  });
});
```

#### Step 6.7: Run All Tests

```bash
# Run backend tests
npx nx test twenty-server --testPathPattern=ai-personalization

# Run frontend tests
npx nx test twenty-front --testPathPattern=voltcrm/tasks

# Run full test suites for regressions
npx nx test twenty-server --passWithNoTests
npx nx test twenty-front --passWithNoTests
```

**Expected:** All tests pass.

#### Step 6.8: Manual Testing Checklist

Start the dev server:
```bash
yarn start
```

| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| Generate Button Visible | 1. Navigate to Task detail 2. Task linked to Contact | "Generate Draft" button visible |
| Modal Opens | 1. Click "Generate Draft" | Modal opens with template selector |
| Template Selection | 1. Click template dropdown 2. Select template | Template selected, shown in dropdown |
| Asset Selection | 1. Click asset selector 2. Select assets | Assets appear in selected list |
| Draft Generation | 1. Click "Generate" button 2. Wait for response | Loading indicator → Draft preview |
| Copy Subject | 1. Click "Copy Subject" button | Subject copied to clipboard |
| Copy Body | 1. Click "Copy Body" button | Body copied to clipboard |
| Copy All | 1. Click "Copy All" button | Full draft copied to clipboard |
| MessageDraft Created | 1. Check database or API | MessageDraft record exists |
| Error Handling | 1. Remove OPENAI_API_KEY 2. Try to generate | Error message shown gracefully |

#### Step 6.9: Performance Check

```bash
# Draft generation should complete in under 10 seconds
# Time the operation in browser DevTools
```

**If slow:** Check OpenAI API response time, network latency.

#### Step 6.10: Browser Console Check

Open browser DevTools and verify:
- No console errors during generation
- Network request to GraphQL succeeds
- No unhandled promise rejections

### Phase 7: Review

```
/review
```

Check for:
- [ ] OpenAI API key not hardcoded (uses env var)
- [ ] Guardrails in place (no invented claims)
- [ ] Error handling for API failures
- [ ] Loading states properly shown
- [ ] MessageDraft properly linked to task and assets
- [ ] No `any` types
- [ ] Named exports only

### Phase 8: Commit & Push

```bash
git add .
git commit -m "feat(voltcrm): add AI personalization and task drawer extension

Backend:
- Add OpenAI client service with rate limiting
- Create AI personalization service with guardrails
- Add generatePersonalizedDraft GraphQL mutation
- Store drafts as MessageDraft records

Frontend:
- Add Generate Draft button to task view
- Create template/asset selection modal
- Add draft preview with copy buttons
- Show draft history in task detail

Part of PRD V1B - Local B2B Outreach CRM"

git push -u origin feat/voltcrm-ai-personalization
```

### Phase 9: Update Status

1. Update this file's Status to `REVIEW`
2. Update `docs/prd/README.md` status table
3. Commit status updates

---

## Files to Create

### Backend
| File | Purpose |
|------|---------|
| `ai-personalization/ai-personalization.module.ts` | NestJS module |
| `ai-personalization/services/openai-client.service.ts` | OpenAI API wrapper |
| `ai-personalization/services/ai-personalization.service.ts` | Main service |
| `ai-personalization/resolvers/generate-draft.resolver.ts` | GraphQL resolver |
| `ai-personalization/dtos/generate-draft.input.ts` | Input DTO |
| `ai-personalization/dtos/generate-draft.output.ts` | Output DTO |
| `ai-personalization/prompts/personalization-prompt.template.ts` | Prompt templates |

### Frontend
| File | Purpose |
|------|---------|
| `tasks/graphql/generateDraftMutation.ts` | GraphQL mutation |
| `tasks/hooks/useGeneratePersonalizedDraft.ts` | Generate hook |
| `tasks/components/GenerateDraftButton.tsx` | Trigger button |
| `tasks/components/GenerateDraftModal.tsx` | Selection modal |
| `tasks/components/DraftPreview.tsx` | Draft display |
| `tasks/components/TaskDraftSection.tsx` | Task detail section |

---

## Acceptance Criteria

- [ ] OpenAI integration works with API key from env
- [ ] Can generate draft from task detail view
- [ ] Can select NicheTemplate (defaults based on contact niche)
- [ ] Can select Assets or ProofPack
- [ ] Generated draft follows template structure
- [ ] Draft only references provided CRM data (no hallucinations)
- [ ] MessageDraft record created and linked properly
- [ ] Copy buttons work (subject, opening, body, all)
- [ ] Generation takes < 10 seconds
- [ ] Error handling for API failures
- [ ] TypeScript compiles without errors
- [ ] Lint passes

---

## AI Guardrails

The system MUST enforce:

1. **No Invented Claims**: AI cannot claim to have seen their website, social media, or work unless that data is explicitly provided.

2. **Only Reference Provided Data**: AI can only reference:
   - Contact fields present in CRM
   - Company fields present in CRM
   - Asset content explicitly provided
   - Template boilerplate

3. **Allowed CTAs Only**: AI must choose from the NicheTemplate's `allowedCTAs` list.

4. **Field Tracking**: The response must include `fieldsUsed` array listing which contact/company fields were referenced.

---

## Troubleshooting

### OpenAI API errors
1. Check OPENAI_API_KEY is set
2. Check rate limits
3. Check model name is valid

### Draft not saved
1. Check MessageDraft entity is properly migrated
2. Check all required relations exist (task, contact, etc.)

### Task drawer not showing button
1. Verify action is registered
2. Check for console errors
3. Verify task has linked contact

---

## Reference Links

- [MessageDraft Entity](../../IMPLEMENTATION-PLAN.md#4-messagedraft)
- [OpenAI API Docs](https://platform.openai.com/docs/api-reference)
- [Original PRD - Module E](../PRD-V1B.md#module-e--ai-personalization-single-record-va-in-the-loop)
