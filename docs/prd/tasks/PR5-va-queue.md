# PR5: VA Execution UX

## Metadata
- **Status:** `NOT_STARTED`
- **Branch:** `feat/voltcrm-va-queue`
- **Depends On:** PR1 (Data Model), PR2 (Visible Workflows), PR4 (AI Personalization) - ALL MUST BE MERGED
- **Blocks:** None
- **Estimated Scope:** ~18 frontend files

---

## Objective

Build the VA Today Queue page - a dedicated interface optimized for daily outreach execution:
- Task queue filtered by due date (today + overdue)
- Inline outcome logging
- Quick stage transitions
- Suppression warnings for DNC contacts
- **Playbook visibility** - VA can see automation context
- **Future tasks view** - VA can see what's scheduled next

---

## AGENT WORKFLOW

Execute these phases in order. Do not skip steps.

### Phase 0: Dependency Check

```bash
# Verify PR1 AND PR4 are merged into staging
git fetch origin
git log origin/staging --oneline | head -25

# Look for BOTH:
# - "feat(voltcrm): add data model"
# - "feat(voltcrm): add AI personalization"
# If either is missing, STOP
```

**Stop condition:** If PR1 or PR4 is not merged, do not proceed. Update status to `BLOCKED`.

### Phase 1: Preflight Check

```bash
# 1. Ensure clean working directory
git status

# 2. Create branch from latest staging
git checkout staging
git pull origin staging
git checkout -b feat/voltcrm-va-queue

# 3. Verify outcomeStatus field exists on Task
grep -r "outcomeStatus" packages/twenty-server/src/modules/task/
```

### Phase 2: Research Patterns

**CRITICAL: Read UI guidelines first:**
```
docs/prd/UI-DESIGN-GUIDELINES.md
```

Study existing task views:
```
# Task components (PRIMARY REFERENCE):
packages/twenty-front/src/modules/activities/tasks/components/TaskRow.tsx
packages/twenty-front/src/modules/activities/tasks/components/TaskList.tsx

# Record card patterns:
packages/twenty-front/src/modules/object-record/record-card/components/RecordCard.tsx

# Record list patterns:
packages/twenty-front/src/modules/object-record/record-table/

# Page patterns:
packages/twenty-front/src/pages/

# Navigation/routing:
packages/twenty-front/src/modules/navigation/

# UI Components to use:
packages/twenty-ui/src/input/button/components/Button/Button.tsx
packages/twenty-ui/src/components/tag/Tag.tsx
packages/twenty-front/src/modules/ui/input/components/Select.tsx
```

**Use Context7:**
```
/docs react routing
/docs recoil state management
```

### Phase 3: Implementation

#### Step 3.1: Create VA Queue Directory

```bash
mkdir -p packages/twenty-front/src/modules/voltcrm/va-queue/{components,hooks,states}
```

#### Step 3.2: Create VA Queue Hooks

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/useVAQueueTasks.ts`

Hook that fetches tasks where:
- `dueAt <= today` (today and overdue)
- `status != DONE`
- Sorted by: overdue first, then by due date

```typescript
export const useVAQueueTasks = () => {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  // Query tasks with dueAt <= today and status != DONE
  // Include related: contact, company, opportunity
  // Sort by dueAt ascending (oldest/overdue first)
};
```

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/useTaskOutcome.ts`

Hook to update task outcome:
```typescript
export const useTaskOutcome = () => {
  // Update task's outcomeStatus field
  // Optionally update task status to DONE
  // Return mutation function and loading state
};
```

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/useQuickStageMove.ts`

Hook to move opportunity stage inline:
```typescript
export const useQuickStageMove = () => {
  // Update opportunity stage
  // Handle loading state
  // Show success/error toast
};
```

#### Step 3.3: Create Recoil State

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/states/vaQueueState.ts`

```typescript
import { atom } from 'recoil';

export const vaQueueGroupByState = atom<'stage' | 'niche' | 'date'>({
  key: 'vaQueueGroupByState',
  default: 'date',
});

export const vaQueueShowCompletedState = atom<boolean>({
  key: 'vaQueueShowCompletedState',
  default: false,
});
```

#### Step 3.4: Create Task Card Component

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/VAQueueTaskCard.tsx`

Card showing:
- Task title and type indicator (email/call/letter)
- Due date with overdue styling (red if past due)
- Contact name and company
- Opportunity stage badge
- Niche tags
- Quick action buttons:
  - Open task detail
  - Generate Draft (if email/letter type)
  - Mark complete with outcome

#### Step 3.5: Create Outcome Selector

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/TaskOutcomeSelector.tsx`

Dropdown component with outcomes:
- Sent
- Left VM
- No Answer
- Interested
- Not Interested
- Wrong Contact
- Needs Research

On selection:
1. Update `outcomeStatus` field
2. Update task `status` to DONE
3. Show confirmation toast

#### Step 3.6: Create Quick Stage Move

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/QuickStageMove.tsx`

Dropdown to move opportunity stage:
- Shows current stage
- Dropdown with all stages
- On change: updates opportunity
- Shows loading state

#### Step 3.7: Create Suppression Warning

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/SuppressionWarning.tsx`

Banner component showing:
- Warning icon
- "This contact is marked Do Not Contact"
- Suppression reason (if provided)
- Suppression date
- Link to review contact

#### Step 3.8: Create Task List Component

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/VAQueueTaskList.tsx`

List/grid of VAQueueTaskCards:
- Group by selector (date/stage/niche)
- Show group headers
- Collapse/expand groups
- Empty state when no tasks

#### Step 3.9: Create Queue Stats

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/VAQueueStats.tsx`

Stats bar showing:
- Total tasks today
- Overdue count
- Completed today
- By type breakdown (emails/calls)

#### Step 3.10: Create Playbook Info Card (NEW - UX Audit Requirement)

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/PlaybookInfoCard.tsx`

Shows automation context for tasks created by playbooks:

```typescript
type PlaybookInfoCardProps = {
  taskId: string;
  workflowRunId?: string; // If task was created by workflow
};

export const PlaybookInfoCard = ({ taskId, workflowRunId }: PlaybookInfoCardProps) => {
  // Query workflow run to get:
  // - Workflow name (e.g., "Partner Outreach Playbook")
  // - Current step position (e.g., 2 of 4)
  // - Upcoming steps with due dates

  // Display:
  // ┌─────────────────────────────────────┐
  // │ 📋 Part of: Partner Outreach Playbook│
  // │ Step 2 of 4                          │
  // │ ─────────────────────────────────── │
  // │ Next: "Second Email" in 4 days       │
  // │ After: "Final Touch" in 11 days      │
  // └─────────────────────────────────────┘
};
```

**Display Elements:**
- Workflow name with icon
- Current step position ("Step 2 of 4")
- Divider
- Next scheduled task with relative time
- Subsequent tasks (collapsed by default)
- Link to workflow in Settings (admin only)

**When to Show:**
- Only for tasks created by workflow automation
- Hidden for manually created tasks

#### Step 3.11: Create Future Tasks List (NEW - UX Audit Requirement)

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/FutureTasksList.tsx`

Shows ALL scheduled tasks for the current contact/opportunity:

```typescript
type FutureTasksListProps = {
  opportunityId?: string;
  contactId?: string;
  currentTaskId: string; // Exclude current task from list
};

export const FutureTasksList = ({ opportunityId, contactId, currentTaskId }: FutureTasksListProps) => {
  // Query tasks where:
  // - opportunityId matches OR contactId matches
  // - dueAt > now
  // - id != currentTaskId
  // - status != DONE
  // Order by dueAt ascending

  // Display:
  // ┌─────────────────────────────────────┐
  // │ 📅 Scheduled Tasks (3)              │
  // │ ─────────────────────────────────── │
  // │ Dec 22 - Follow-up Call             │
  // │ Dec 28 - Second Email               │
  // │ Jan 4  - Final Touch                │
  // └─────────────────────────────────────┘
};
```

**Display Elements:**
- Header with count
- List of upcoming tasks with:
  - Due date (formatted)
  - Task title
  - Task type icon (email/call/letter)
- "No scheduled tasks" empty state
- Collapsible if more than 5 tasks

**Purpose:**
- VA knows what's coming next for this contact
- VA can avoid conflicting with scheduled automation
- VA can plan follow-up timing

#### Step 3.12: Create Future Tasks Hook

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/useFutureTasks.ts`

```typescript
export const useFutureTasks = (opportunityId?: string, contactId?: string) => {
  // Query tasks with dueAt > now
  // Filter by opportunityId or contactId
  // Return sorted by dueAt ascending

  return {
    futureTasks: Task[],
    loading: boolean,
    error: Error | null,
  };
};
```

#### Step 3.13: Create Main Page Component

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/VAQueuePage.tsx`

Main page layout:
```
+------------------------------------------+
|  VA Today Queue                  [Stats] |
+------------------------------------------+
|  Group by: [Date ▼]  [Hide Completed ▢]  |
+------------------------------------------+
|  OVERDUE (3)                             |
|  +------------------------------------+  |
|  | [Task Card]                        |  |
|  +------------------------------------+  |
|  | [Task Card]                        |  |
|  +------------------------------------+  |
|                                          |
|  TODAY (5)                               |
|  +------------------------------------+  |
|  | [Task Card]                        |  |
|  +------------------------------------+  |
+------------------------------------------+
```

#### Step 3.11: Add Route

**File:** Need to add route to the app's routing configuration.

Add route: `/voltcrm/va-queue` → VAQueuePage

Check how other pages are routed in:
```
packages/twenty-front/src/App.tsx
packages/twenty-front/src/pages/
```

#### Step 3.12: Add Navigation Link

Add "VA Queue" link to navigation sidebar (if applicable).

### Phase 4: Contact Suppression Check

#### Step 4.1: Create Suppression Hook

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/useContactSuppression.ts`

```typescript
export const useContactSuppression = (contactId: string) => {
  // Fetch contact's suppression fields:
  // - doNotContact
  // - doNotEmail
  // - doNotMail
  // - suppressionReason
  // - suppressionDate

  return {
    isSuppressed: boolean,
    suppressionType: 'contact' | 'email' | 'mail' | null,
    reason: string | null,
    date: Date | null,
  };
};
```

#### Step 4.2: Integrate Suppression Warning

In VAQueueTaskCard:
- Check contact suppression status
- If suppressed, show SuppressionWarning banner
- Disable "Generate Draft" button for suppressed contacts
- Show warning icon on card

### Phase 5: Testing & Verification

**MANDATORY: Read `docs/prd/TESTING-GUIDELINES.md` before proceeding.**

#### Step 5.1: TypeScript Compilation

```bash
# Must pass with zero errors
npx nx typecheck twenty-front
```

**If errors:** Fix them before proceeding. Do NOT skip.

#### Step 5.2: Lint Check

```bash
npx nx lint twenty-front --fix
```

#### Step 5.3: Create Hook Tests

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/__tests__/useVAQueueTasks.test.ts`

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { MockedProvider } from '@apollo/client/testing';
import { useVAQueueTasks } from '../useVAQueueTasks';

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>
    <MockedProvider mocks={[]} addTypename={false}>
      {children}
    </MockedProvider>
  </RecoilRoot>
);

describe('useVAQueueTasks', () => {
  it('should initialize with empty tasks', () => {
    const { result } = renderHook(() => useVAQueueTasks(), {
      wrapper: TestWrapper,
    });
    expect(result.current.tasks).toEqual([]);
  });

  it('should sort overdue tasks first', async () => {
    // Add mock with overdue and today tasks
    // Verify overdue appear before today
  });

  it('should filter out completed tasks', async () => {
    // Verify status != DONE filter works
  });
});
```

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/__tests__/useTaskOutcome.test.ts`

```typescript
import { renderHook, act } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { useTaskOutcome } from '../useTaskOutcome';

describe('useTaskOutcome', () => {
  it('should update outcome status', async () => {
    const mocks = [/* mutation mock */];

    const { result } = renderHook(() => useTaskOutcome(), {
      wrapper: ({ children }) => (
        <MockedProvider mocks={mocks}>{children}</MockedProvider>
      ),
    });

    await act(async () => {
      await result.current.setOutcome('task-1', 'SENT');
    });

    expect(result.current.loading).toBe(false);
  });
});
```

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/hooks/__tests__/useContactSuppression.test.ts`

```typescript
import { renderHook } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { useContactSuppression } from '../useContactSuppression';

describe('useContactSuppression', () => {
  it('should return not suppressed for normal contact', async () => {
    const mocks = [/* contact query mock */];

    const { result } = renderHook(() => useContactSuppression('contact-1'), {
      wrapper: ({ children }) => (
        <MockedProvider mocks={mocks}>{children}</MockedProvider>
      ),
    });

    expect(result.current.isSuppressed).toBe(false);
  });

  it('should return suppressed for DNC contact', async () => {
    const mocks = [
      {
        request: { /* query */ },
        result: {
          data: {
            person: {
              id: 'contact-1',
              doNotContact: true,
              suppressionReason: 'Requested removal',
            },
          },
        },
      },
    ];

    const { result } = renderHook(() => useContactSuppression('contact-1'), {
      wrapper: ({ children }) => (
        <MockedProvider mocks={mocks}>{children}</MockedProvider>
      ),
    });

    await waitFor(() => {
      expect(result.current.isSuppressed).toBe(true);
      expect(result.current.reason).toBe('Requested removal');
    });
  });
});
```

#### Step 5.4: Create Component Tests

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/__tests__/VAQueueTaskCard.test.tsx`

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { THEME_LIGHT } from 'twenty-ui';
import { VAQueueTaskCard } from '../VAQueueTaskCard';

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider theme={THEME_LIGHT}>
    {children}
  </ThemeProvider>
);

describe('VAQueueTaskCard', () => {
  const mockTask = {
    id: 'task-1',
    title: 'Initial Email - ABC Plumbing',
    dueAt: new Date().toISOString(),
    status: 'TODO',
    contact: { id: 'c1', name: { firstName: 'John', lastName: 'Smith' } },
    company: { id: 'comp1', name: 'ABC Plumbing' },
  };

  it('should render task title', () => {
    render(
      <TestWrapper>
        <VAQueueTaskCard task={mockTask} onOutcomeChange={jest.fn()} />
      </TestWrapper>
    );
    expect(screen.getByText('Initial Email - ABC Plumbing')).toBeInTheDocument();
  });

  it('should show overdue styling for past due tasks', () => {
    const overdueTask = {
      ...mockTask,
      dueAt: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    };

    render(
      <TestWrapper>
        <VAQueueTaskCard task={overdueTask} onOutcomeChange={jest.fn()} />
      </TestWrapper>
    );

    // Check for overdue styling (red text/border)
    const card = screen.getByTestId('task-card');
    expect(card).toHaveStyle({ borderLeft: expect.stringContaining('red') });
  });

  it('should call onOutcomeChange when outcome selected', () => {
    const handleOutcomeChange = jest.fn();

    render(
      <TestWrapper>
        <VAQueueTaskCard task={mockTask} onOutcomeChange={handleOutcomeChange} />
      </TestWrapper>
    );

    // Open outcome selector
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByText('Sent'));

    expect(handleOutcomeChange).toHaveBeenCalledWith('task-1', 'SENT');
  });
});
```

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/components/__tests__/SuppressionWarning.test.tsx`

```typescript
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { THEME_LIGHT } from 'twenty-ui';
import { SuppressionWarning } from '../SuppressionWarning';

describe('SuppressionWarning', () => {
  it('should display warning message', () => {
    render(
      <ThemeProvider theme={THEME_LIGHT}>
        <SuppressionWarning
          reason="Requested removal"
          date={new Date('2024-01-15')}
        />
      </ThemeProvider>
    );

    expect(screen.getByText(/Do Not Contact/)).toBeInTheDocument();
    expect(screen.getByText(/Requested removal/)).toBeInTheDocument();
  });

  it('should display suppression date', () => {
    render(
      <ThemeProvider theme={THEME_LIGHT}>
        <SuppressionWarning
          reason="Requested removal"
          date={new Date('2024-01-15')}
        />
      </ThemeProvider>
    );

    expect(screen.getByText(/January 15, 2024/)).toBeInTheDocument();
  });
});
```

#### Step 5.5: Create State Tests

**File:** `packages/twenty-front/src/modules/voltcrm/va-queue/states/__tests__/vaQueueState.test.ts`

```typescript
import { renderHook, act } from '@testing-library/react';
import { RecoilRoot, useRecoilState } from 'recoil';
import { vaQueueGroupByState, vaQueueShowCompletedState } from '../vaQueueState';

describe('vaQueueState', () => {
  it('should default to grouping by date', () => {
    const { result } = renderHook(
      () => useRecoilState(vaQueueGroupByState),
      { wrapper: RecoilRoot }
    );
    expect(result.current[0]).toBe('date');
  });

  it('should update group by state', () => {
    const { result } = renderHook(
      () => useRecoilState(vaQueueGroupByState),
      { wrapper: RecoilRoot }
    );

    act(() => {
      result.current[1]('stage');
    });

    expect(result.current[0]).toBe('stage');
  });

  it('should default to hiding completed', () => {
    const { result } = renderHook(
      () => useRecoilState(vaQueueShowCompletedState),
      { wrapper: RecoilRoot }
    );
    expect(result.current[0]).toBe(false);
  });
});
```

#### Step 5.6: Run All Tests

```bash
# Run VA Queue tests
npx nx test twenty-front --testPathPattern=va-queue

# Run full test suite for regressions
npx nx test twenty-front --passWithNoTests
```

**Expected:** All tests pass.

#### Step 5.7: Manual Testing Checklist

Start the dev server:
```bash
yarn start
```

| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| Page Loads | Navigate to /voltcrm/va-queue | Page loads without errors |
| Overdue Section | Check for tasks from yesterday | "OVERDUE" section visible with red styling |
| Today Section | Check for tasks due today | "TODAY" section visible |
| Task Sorting | Compare task order | Overdue tasks appear before today |
| Complete Task | 1. Select outcome dropdown 2. Choose "Sent" | Task marked complete, may hide from view |
| Group by Stage | Change group selector to "Stage" | Tasks grouped by opportunity stage |
| Group by Niche | Change group selector to "Niche" | Tasks grouped by niche tag |
| Quick Stage Move | Click stage dropdown, select new stage | Opportunity stage updates |
| DNC Warning | Find task for suppressed contact | Warning banner appears |
| DNC Generate Disabled | Click Generate Draft on suppressed | Button disabled or shows warning |
| Stats Bar | Check top stats | Shows correct counts for today/overdue/completed |
| Empty State | Remove all tasks | Empty state message shown |

#### Step 5.8: E2E Test (Optional but Recommended)

**File:** `packages/twenty-e2e-testing/tests/voltcrm/va-queue.spec.ts`

```typescript
import { expect, test } from '@playwright/test';

test.describe('VA Queue', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/voltcrm/va-queue');
  });

  test('should display queue page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'VA Today Queue' }))
      .toBeVisible();
  });

  test('should complete task with outcome', async ({ page }) => {
    // Find task card
    const taskCard = page.locator('[data-testid="task-card"]').first();

    // Select outcome
    await taskCard.getByRole('combobox').click();
    await page.getByRole('option', { name: 'Sent' }).click();

    // Wait for mutation
    await page.waitForResponse((res) =>
      res.url().includes('/graphql') && res.ok()
    );

    // Verify task is completed
    await expect(taskCard).not.toBeVisible({ timeout: 5000 });
  });
});
```

#### Step 5.9: Performance Check

```bash
# Page should load in under 3 seconds
# Outcome update should complete in under 1 second
# Check Network tab for slow requests
```

#### Step 5.10: Browser Console Check

Open browser DevTools and verify:
- No console errors
- No infinite re-renders
- GraphQL requests succeed

### Phase 6: Review

```
/review
```

Check for:
- [ ] Page accessible at /voltcrm/va-queue
- [ ] Tasks filtered correctly (today + overdue)
- [ ] Outcome logging works
- [ ] Stage move works
- [ ] Suppression warning displays
- [ ] No `any` types
- [ ] Named exports only
- [ ] Recoil for state

### Phase 7: Commit & Push

```bash
git add .
git commit -m "feat(voltcrm): add VA execution queue page

- Create dedicated VA Today Queue at /voltcrm/va-queue
- Show tasks due today and overdue
- Add inline outcome logging with task completion
- Add quick opportunity stage transitions
- Show suppression warnings for DNC contacts
- Add grouping by date/stage/niche
- Display queue statistics

Part of PRD V1B - Local B2B Outreach CRM"

git push -u origin feat/voltcrm-va-queue
```

### Phase 8: Update Status

1. Update this file's Status to `REVIEW`
2. Update `docs/prd/README.md` status table
3. Commit status updates

---

## Files to Create

| File | Purpose |
|------|---------|
| `va-queue/hooks/useVAQueueTasks.ts` | Fetch filtered tasks |
| `va-queue/hooks/useTaskOutcome.ts` | Update task outcome |
| `va-queue/hooks/useQuickStageMove.ts` | Move opportunity stage |
| `va-queue/hooks/useContactSuppression.ts` | Check suppression status |
| `va-queue/hooks/useFutureTasks.ts` | Fetch scheduled future tasks |
| `va-queue/states/vaQueueState.ts` | Recoil state |
| `va-queue/components/VAQueuePage.tsx` | Main page |
| `va-queue/components/VAQueueTaskList.tsx` | Task list container |
| `va-queue/components/VAQueueTaskCard.tsx` | Individual task card |
| `va-queue/components/TaskOutcomeSelector.tsx` | Outcome dropdown |
| `va-queue/components/QuickStageMove.tsx` | Stage selector |
| `va-queue/components/SuppressionWarning.tsx` | DNC warning banner |
| `va-queue/components/VAQueueStats.tsx` | Stats display |
| `va-queue/components/PlaybookInfoCard.tsx` | Playbook automation context |
| `va-queue/components/FutureTasksList.tsx` | Scheduled tasks list |

---

## Acceptance Criteria

### Core Queue Functionality
- [ ] VA Queue page accessible at `/voltcrm/va-queue`
- [ ] Shows only tasks due today and overdue
- [ ] Overdue tasks highlighted and sorted first
- [ ] Can complete task with outcome in one click
- [ ] Outcome updates both outcomeStatus and status fields
- [ ] Can move opportunity stage inline
- [ ] Suppressed contacts show warning banner
- [ ] Generate Draft button disabled for suppressed contacts
- [ ] Can group tasks by date/stage/niche
- [ ] Stats bar shows accurate counts

### Playbook Visibility (NEW - UX Audit Requirement)
- [ ] PlaybookInfoCard shows for workflow-generated tasks
- [ ] Shows workflow name (e.g., "Partner Outreach Playbook")
- [ ] Shows step position (e.g., "Step 2 of 4")
- [ ] Shows next scheduled task with relative time
- [ ] Hidden for manually created tasks

### Future Tasks Visibility (NEW - UX Audit Requirement)
- [ ] FutureTasksList shows ALL scheduled tasks for contact/opportunity
- [ ] Tasks sorted by due date ascending
- [ ] Shows task title, type icon, and due date
- [ ] Empty state when no future tasks
- [ ] Collapsible when more than 5 tasks

### Quality
- [ ] Page is optimized for VA daily workflow
- [ ] TypeScript compiles without errors
- [ ] Lint passes
- [ ] Unit tests for hooks and components

---

## Task Outcome Values

| Value | Description | Typical Next Action |
|-------|-------------|-------------------|
| `SENT` | Message sent successfully | Wait for response |
| `LEFT_VM` | Left voicemail | Follow up in 2-3 days |
| `NO_ANSWER` | Called but no answer | Try again later |
| `INTERESTED` | Contact showed interest | Move to Engaged/Warm |
| `NOT_INTERESTED` | Contact declined | Move to Dormant |
| `WRONG_CONTACT` | Wrong person/number | Update contact info |
| `NEEDS_RESEARCH` | Need more info | Create research task |

---

## UX Guidelines

**MANDATORY: Follow `docs/prd/UI-DESIGN-GUIDELINES.md` for all styling.**

### Visual Hierarchy
1. Overdue tasks: Use `theme.font.color.danger` for date, subtle red border
2. Due today: Normal styling with `theme.border.color.medium`
3. Completed: Use `opacity: 0.5` pattern

### Styling Pattern for Overdue

```typescript
const StyledDueDate = styled.div<{ isPast: boolean }>`
  color: ${({ theme, isPast }) =>
    isPast ? theme.font.color.danger : theme.font.color.secondary};
`;

const StyledTaskCard = styled.div<{ isOverdue: boolean }>`
  border-left: ${({ theme, isOverdue }) =>
    isOverdue ? `3px solid ${theme.color.red}` : 'none'};
`;
```

### Use Existing Components

```typescript
// For outcome selector - use Twenty's Select
import { Select } from '@/ui/input/components/Select';

// For stage badges - use Twenty's Tag
import { Tag } from '@/ui/display/tag/components/Tag';

// For action buttons - use Twenty's Button
import { Button } from '@/ui/input/button/components/Button';
```

### Speed Optimization
- Minimize clicks to complete a task
- Outcome selector should be always visible (not in dropdown menu)
- Keyboard shortcuts for common actions (optional enhancement)

### Information Density
- Show enough context to act without opening task detail
- Contact name, company, niche at a glance
- Current opportunity stage visible

---

## Troubleshooting

### Page not loading
1. Check route is registered
2. Check for console errors
3. Verify GraphQL queries work

### Tasks not filtering correctly
1. Check dueAt comparison logic
2. Verify timezone handling
3. Check status filter

### Outcome not saving
1. Check outcomeStatus field exists
2. Verify mutation is correct
3. Check for GraphQL errors

---

## Reference Links

- [Task Extensions](../../IMPLEMENTATION-PLAN.md#task-extensions)
- [Person Extensions](../../IMPLEMENTATION-PLAN.md#person-contact-extensions)
- [Original PRD - Module F](../PRD-V1B.md#module-f--va-execution-ux)
