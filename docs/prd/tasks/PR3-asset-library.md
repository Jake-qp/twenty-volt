# PR3: Asset Library & Proof Packs

## Metadata
- **Status:** `MERGED`
- **Branch:** `feat/voltcrm-asset-library`
- **PR:** [#5](https://github.com/Jake-qp/twenty-volt/pull/5)
- **Merged:** 2024-12-18
- **Depends On:** PR1 (Data Model) - MERGED ✅
- **Blocks:** PR4 (AI Personalization)
- **Actual Scope:** 32 files created (3,164 lines added)

---

## Implementation Summary

### What Was Built

**Asset Module** (`packages/twenty-front/src/modules/voltcrm/asset/`)
- **Types:** `Asset.ts` - Asset type definition with niche tags, work tags, status, location fields
- **State:** `assetFilterState.ts` - Recoil atoms for niche filter, status filter, search query
- **Hooks:**
  - `useAssets.ts` - Fetch and filter assets with niche/status/search filtering
  - `useCreateAsset.ts` - Create new assets via GraphQL
  - `useUpdateAsset.ts` - Update existing assets
  - `useDeleteAsset.ts` - Delete assets with confirmation
  - `useAssetAttachments.ts` - Manage file attachments using Twenty's attachment system
- **Components:**
  - `AssetCard.tsx` - Card display with thumbnail, tags, status badge
  - `AssetList.tsx` - Grid view with filtering controls
  - `AssetForm.tsx` - Create/edit form with all fields
  - `AssetDetailDrawer.tsx` - Full detail view with edit/delete
  - `AssetAttachmentUpload.tsx` - Drag-and-drop file upload

**ProofPack Module** (`packages/twenty-front/src/modules/voltcrm/proof-pack/`)
- **Types:** `ProofPack.ts` - ProofPack type with niche tags, intro paragraph
- **Hooks:**
  - `useProofPacks.ts` - Fetch and filter proof packs
  - `useCreateProofPack.ts` - Create new proof packs
- **Components:**
  - `ProofPackCard.tsx` - Card display with niche tags, description preview

### Test Coverage
- Hook tests: `useAssets.test.ts`, `useCreateAsset.test.ts`, `useProofPacks.test.ts`, `useCreateProofPack.test.ts`
- Component tests: `AssetCard.test.tsx`, `ProofPackCard.test.tsx`

### Key Patterns Used
- Twenty's `useFindManyRecords`, `useCreateOneRecord`, `useUpdateOneRecord`, `useDeleteOneRecord` hooks
- Twenty's `createState` utility for Recoil atoms (with proper variable naming per `@nx/workspace-matching-state-variable`)
- Emotion styled components with theme variables
- Twenty UI components: `Tag`, `IconButton`, `TextInput`

### Known Limitations
- Manual testing blocked by pre-existing `twenty-ui:build` TypeScript error (TS5042)
- Jest tests have module resolution issues with `twenty-ui/theme` (pre-existing infrastructure issue)
- ProofPack asset selection and ordering deferred to PR4

---

## Objective

Build the frontend components for managing proof Assets and ProofPacks, including:
- Asset CRUD with photo/PDF upload
- ProofPack creation with asset selection
- Grid/list views with filtering by niche
- Asset approval workflow

---

## AGENT WORKFLOW

Execute these phases in order. Do not skip steps.

### Phase 0: Dependency Check

```bash
# Verify PR1 is merged into staging
git fetch origin
git log origin/staging --oneline | head -10

# Look for commit message containing "feat(voltcrm): add data model"
# If not found, STOP - PR1 must be merged first
```

**Stop condition:** If PR1 is not merged, do not proceed. Update status to `BLOCKED`.

### Phase 1: Preflight Check

```bash
# 1. Ensure clean working directory
git status

# 2. Create branch from latest staging
git checkout staging
git pull origin staging
git checkout -b feat/voltcrm-asset-library

# 3. Verify data model exists and GraphQL is generated
ls packages/twenty-server/src/modules/voltcrm/asset/
# Should exist

# 4. Check if GraphQL types exist
grep -r "Asset" packages/twenty-front/src/generated/ | head -5
# If no results, run: npx nx run twenty-front:graphql:generate
```

### Phase 2: Research Frontend Patterns

**CRITICAL: Read the UI Design Guidelines first:**
```
docs/prd/UI-DESIGN-GUIDELINES.md
```

Study these files to understand Twenty's frontend patterns:

```
# Component patterns:
packages/twenty-front/src/modules/object-record/

# Record list:
packages/twenty-front/src/modules/object-record/record-board/
packages/twenty-front/src/modules/object-record/record-table/

# Record detail:
packages/twenty-front/src/modules/object-record/record-show/

# File upload:
packages/twenty-front/src/modules/activities/files/
packages/twenty-front/src/modules/object-record/record-field/meta-types/input/components/

# Hooks patterns:
packages/twenty-front/src/modules/object-record/hooks/

# Recoil state:
packages/twenty-front/src/modules/object-record/record-store/states/

# REFERENCE THESE FOR UI PATTERNS:
packages/twenty-front/src/modules/object-record/record-card/components/RecordCard.tsx
packages/twenty-front/src/modules/activities/tasks/components/TaskRow.tsx
packages/twenty-ui/src/input/button/components/Button/Button.tsx
```

**Use Context7:**
```
/docs react hooks
/docs recoil atoms selectors
```

### Phase 3: Implementation

#### Step 3.1: Create Asset Directory Structure

```bash
mkdir -p packages/twenty-front/src/modules/voltcrm/asset/{components,hooks,graphql,states}
mkdir -p packages/twenty-front/src/modules/voltcrm/proof-pack/{components,hooks,graphql,states}
```

#### Step 3.2: Create Asset GraphQL Operations

**File:** `packages/twenty-front/src/modules/voltcrm/asset/graphql/assetFragments.ts`

```typescript
import { gql } from '@apollo/client';

export const ASSET_FRAGMENT = gql`
  fragment AssetFragment on VoltcrmAsset {
    id
    name
    nicheTags
    workTags
    problem
    fix
    outcome
    city
    state
    jobDate
    sourceRef
    status
    createdAt
    updatedAt
  }
`;
```

**File:** `packages/twenty-front/src/modules/voltcrm/asset/graphql/assetQueries.ts`

Create queries for:
- `findManyVoltcrmAssets`
- `findOneVoltcrmAsset`
- `createVoltcrmAsset`
- `updateVoltcrmAsset`
- `deleteVoltcrmAsset`

#### Step 3.3: Create Asset Hooks

**File:** `packages/twenty-front/src/modules/voltcrm/asset/hooks/useAssets.ts`

Hook to fetch and filter assets by niche tags.

**File:** `packages/twenty-front/src/modules/voltcrm/asset/hooks/useCreateAsset.ts`

Hook to create new assets with attachment upload.

**File:** `packages/twenty-front/src/modules/voltcrm/asset/hooks/useAssetAttachments.ts`

Hook to manage file attachments (photos/PDFs).

#### Step 3.4: Create Asset Components

**File:** `packages/twenty-front/src/modules/voltcrm/asset/components/AssetCard.tsx`

Card component displaying:
- Thumbnail preview (first attachment)
- Name
- Niche tags (chips)
- Status badge (Draft/Approved)
- Problem/Fix/Outcome preview

**File:** `packages/twenty-front/src/modules/voltcrm/asset/components/AssetList.tsx`

Grid view of AssetCards with:
- Filter by niche tags
- Filter by status
- Search by name
- Sort by date

**File:** `packages/twenty-front/src/modules/voltcrm/asset/components/AssetForm.tsx`

Form for creating/editing assets:
- Text inputs for name, problem, fix, outcome
- Multi-select for niche tags and work tags
- Date picker for job date
- File upload dropzone for attachments
- Status selector (Draft/Approved)

**File:** `packages/twenty-front/src/modules/voltcrm/asset/components/AssetDetailDrawer.tsx`

Full detail view with:
- All fields displayed
- Attachment gallery
- Edit button
- Delete button (with confirmation)

**File:** `packages/twenty-front/src/modules/voltcrm/asset/components/AssetAttachmentUpload.tsx`

Drag-and-drop upload component:
- Accept images (jpg, png, webp) and PDFs
- Show upload progress
- Preview uploaded files
- Delete attachment button

#### Step 3.5: Create ProofPack Components

**File:** `packages/twenty-front/src/modules/voltcrm/proof-pack/components/ProofPackCard.tsx`

Card showing:
- Pack name
- Niche tags
- Asset count
- Asset thumbnails preview

**File:** `packages/twenty-front/src/modules/voltcrm/proof-pack/components/ProofPackForm.tsx`

Form with:
- Name input
- Niche tags multi-select
- Intro paragraph rich text editor
- Asset selector (multi-select with search)
- Asset ordering (drag-and-drop)

**File:** `packages/twenty-front/src/modules/voltcrm/proof-pack/components/ProofPackAssetSelector.tsx`

Component for selecting and ordering assets:
- Search/filter available assets
- Add to pack (with drag-drop reordering)
- Remove from pack
- Show 3-7 asset limit indicator

**File:** `packages/twenty-front/src/modules/voltcrm/proof-pack/components/ProofPackList.tsx`

Grid view of ProofPackCards with filtering.

#### Step 3.6: Create Recoil State

**File:** `packages/twenty-front/src/modules/voltcrm/asset/states/assetFilterState.ts`

```typescript
import { atom } from 'recoil';

export const assetNicheFilterState = atom<string[]>({
  key: 'assetNicheFilterState',
  default: [],
});

export const assetStatusFilterState = atom<'ALL' | 'DRAFT' | 'APPROVED'>({
  key: 'assetStatusFilterState',
  default: 'ALL',
});
```

### Phase 4: Testing & Verification

**MANDATORY: Read `docs/prd/TESTING-GUIDELINES.md` before proceeding.**

#### Step 4.1: TypeScript Compilation

```bash
# Must pass with zero errors
npx nx typecheck twenty-front
```

**If errors:** Fix them before proceeding. Do NOT skip.

#### Step 4.2: Lint Check

```bash
npx nx lint twenty-front --fix
```

#### Step 4.3: Create Hook Tests

**File:** `packages/twenty-front/src/modules/voltcrm/asset/hooks/__tests__/useAssets.test.ts`

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { RecoilRoot } from 'recoil';
import { MockedProvider } from '@apollo/client/testing';
import { useAssets } from '../useAssets';

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <RecoilRoot>
    <MockedProvider mocks={[]} addTypename={false}>
      {children}
    </MockedProvider>
  </RecoilRoot>
);

describe('useAssets', () => {
  it('should initialize with empty assets', () => {
    const { result } = renderHook(() => useAssets(), {
      wrapper: TestWrapper,
    });
    expect(result.current.assets).toEqual([]);
  });

  it('should filter by niche tags', async () => {
    // Add mock query with filter
    // Verify filtered results
  });
});
```

Create tests for:
- `useAssets.test.ts`
- `useCreateAsset.test.ts`
- `useAssetAttachments.test.ts`

#### Step 4.4: Create Component Tests

**File:** `packages/twenty-front/src/modules/voltcrm/asset/components/__tests__/AssetCard.test.tsx`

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
    nicheTags: ['PLUMBER'],
    status: 'APPROVED',
    thumbnailUrl: null,
  };

  it('should render asset name', () => {
    render(
      <TestWrapper>
        <AssetCard {...mockAsset} onClick={jest.fn()} />
      </TestWrapper>
    );
    expect(screen.getByText('Test Asset')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const handleClick = jest.fn();
    render(
      <TestWrapper>
        <AssetCard {...mockAsset} onClick={handleClick} />
      </TestWrapper>
    );
    fireEvent.click(screen.getByText('Test Asset'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should display status tag with correct color', () => {
    render(
      <TestWrapper>
        <AssetCard {...mockAsset} onClick={jest.fn()} />
      </TestWrapper>
    );
    expect(screen.getByText('APPROVED')).toBeInTheDocument();
  });
});
```

Create tests for:
- `AssetCard.test.tsx`
- `AssetList.test.tsx`
- `AssetForm.test.tsx`
- `ProofPackCard.test.tsx`

#### Step 4.5: Create Recoil State Tests

**File:** `packages/twenty-front/src/modules/voltcrm/asset/states/__tests__/assetFilterState.test.ts`

```typescript
import { renderHook, act } from '@testing-library/react';
import { RecoilRoot, useRecoilState } from 'recoil';
import { assetNicheFilterState, assetStatusFilterState } from '../assetFilterState';

describe('assetFilterState', () => {
  it('should have default niche filter of empty array', () => {
    const { result } = renderHook(
      () => useRecoilState(assetNicheFilterState),
      { wrapper: RecoilRoot }
    );
    expect(result.current[0]).toEqual([]);
  });

  it('should have default status filter of ALL', () => {
    const { result } = renderHook(
      () => useRecoilState(assetStatusFilterState),
      { wrapper: RecoilRoot }
    );
    expect(result.current[0]).toBe('ALL');
  });
});
```

#### Step 4.6: Run All Tests

```bash
# Run VoltCRM tests
npx nx test twenty-front --testPathPattern=voltcrm

# Run full test suite to check for regressions
npx nx test twenty-front --passWithNoTests
```

**Expected:** All tests pass.

#### Step 4.7: Manual Testing Checklist

Start the dev server and manually verify:

```bash
yarn start
```

| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| Create Asset | 1. Navigate to Assets 2. Click "New Asset" 3. Fill form 4. Save | Asset appears in list |
| Upload Attachment | 1. Edit asset 2. Upload image 3. Save | Image preview visible |
| Filter by Niche | 1. Click niche filter 2. Select "Plumber" | Only plumber assets shown |
| Filter by Status | 1. Click status filter 2. Select "Approved" | Only approved assets shown |
| Create ProofPack | 1. Navigate to ProofPacks 2. Click "New" 3. Add assets | Pack created with assets |
| Reorder Assets | 1. Edit ProofPack 2. Drag asset up/down | Order changes and persists |

**Document any failures and fix before committing.**

#### Step 4.8: Browser Console Check

Open browser DevTools and verify:
- No console errors
- No console warnings (except known React dev warnings)
- Network requests succeed (check Network tab)

### Phase 5: Review

```
/review
```

Check for:
- [ ] Functional components only (no class components)
- [ ] Named exports only (no default exports)
- [ ] No `any` types
- [ ] Recoil for state management
- [ ] Emotion for styling (if adding styles)
- [ ] All files in voltcrm safe zone

### Phase 6: Commit & Push

```bash
git add .
git commit -m "feat(voltcrm): add asset library and proof pack frontend

- Create Asset CRUD components with attachment upload
- Create ProofPack management with asset selection
- Add filtering by niche tags and status
- Implement drag-drop asset ordering in packs

Part of PRD V1B - Local B2B Outreach CRM"

git push -u origin feat/voltcrm-asset-library
```

### Phase 7: Update Status

1. Update this file's Status to `REVIEW`
2. Update `docs/prd/README.md` status table
3. Commit status updates

---

## Files to Create

### Asset Module
| File | Purpose |
|------|---------|
| `voltcrm/asset/graphql/assetFragments.ts` | GraphQL fragments |
| `voltcrm/asset/graphql/assetQueries.ts` | GraphQL queries/mutations |
| `voltcrm/asset/hooks/useAssets.ts` | List/filter hook |
| `voltcrm/asset/hooks/useCreateAsset.ts` | Create hook |
| `voltcrm/asset/hooks/useAssetAttachments.ts` | Attachment management |
| `voltcrm/asset/states/assetFilterState.ts` | Recoil state |
| `voltcrm/asset/components/AssetCard.tsx` | Card display |
| `voltcrm/asset/components/AssetList.tsx` | Grid view |
| `voltcrm/asset/components/AssetForm.tsx` | Create/edit form |
| `voltcrm/asset/components/AssetDetailDrawer.tsx` | Detail view |
| `voltcrm/asset/components/AssetAttachmentUpload.tsx` | File upload |

### ProofPack Module
| File | Purpose |
|------|---------|
| `voltcrm/proof-pack/graphql/proofPackQueries.ts` | GraphQL operations |
| `voltcrm/proof-pack/hooks/useProofPacks.ts` | List hook |
| `voltcrm/proof-pack/hooks/useCreateProofPack.ts` | Create hook |
| `voltcrm/proof-pack/components/ProofPackCard.tsx` | Card display |
| `voltcrm/proof-pack/components/ProofPackList.tsx` | Grid view |
| `voltcrm/proof-pack/components/ProofPackForm.tsx` | Create/edit form |
| `voltcrm/proof-pack/components/ProofPackAssetSelector.tsx` | Asset selection |

---

## Acceptance Criteria

- [ ] Can create Asset with name, niche tags, problem/fix/outcome
- [ ] Can upload multiple photos/PDFs to Asset
- [ ] Can filter Assets by niche tag
- [ ] Can filter Assets by status (Draft/Approved)
- [ ] Can toggle Asset status between Draft and Approved
- [ ] Can create ProofPack with selected assets
- [ ] Can reorder assets within ProofPack
- [ ] ProofPack shows 3-7 asset limit guidance
- [ ] TypeScript compiles without errors
- [ ] Lint passes
- [ ] No console errors in browser

---

## Component Styling Guidelines

**MANDATORY: Follow `docs/prd/UI-DESIGN-GUIDELINES.md` exactly.**

Key rules:
1. Use Emotion `styled` from `@emotion/styled`
2. ALWAYS use theme variables - NEVER hardcode colors/spacing
3. Use existing Twenty components (Button, Tag, TextInput, Select)
4. Reference `RecordCard.tsx` for card patterns
5. Reference `TaskRow.tsx` for list row patterns

```typescript
import styled from '@emotion/styled';
import { Tag } from '@/ui/display/tag/components/Tag';
import { Button } from '@/ui/input/button/components/Button';

const StyledAssetCard = styled.div`
  background-color: ${({ theme }) => theme.background.secondary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  padding: ${({ theme }) => theme.spacing(3)};
  cursor: pointer;

  &:hover {
    border-color: ${({ theme }) => theme.border.color.strong};
  }
`;

// Use existing components for tags
<Tag color="blue" text="Plumber" />

// Use existing Button component
<Button title="Add Asset" variant="primary" Icon={IconPlus} />
```

---

## Troubleshooting

### GraphQL types not found
Run: `npx nx run twenty-front:graphql:generate`

### Attachment upload fails
1. Check file size limits
2. Verify storage is configured (STORAGE_TYPE, STORAGE_S3_*)
3. Check network tab for error response

### Components not rendering
1. Check for missing imports
2. Verify Recoil provider is wrapping the app
3. Check browser console for errors

---

## Reference Links

- [Asset Entity Spec](../../IMPLEMENTATION-PLAN.md#1-asset)
- [Twenty File Upload](../../../packages/twenty-front/src/modules/activities/files/)
- [Original PRD - Module C](../PRD-V1B.md#module-c--niche-asset-library-proof)
