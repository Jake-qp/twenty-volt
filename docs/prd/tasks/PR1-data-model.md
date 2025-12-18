# PR1: Data Model Foundation

## Metadata
- **Status:** `MERGED`
- **Branch:** `feat/voltcrm-data-model`
- **PR:** #3 (merged to staging)
- **Merge Commit:** `e53fac9967e2c5455fd8c12640246b006b7bf2c6`
- **Depends On:** None
- **Blocks:** PR2, PR3, PR4, PR5, PR6
- **Estimated Scope:** ~15 files to create, ~3 files to modify

---

## IMPORTANT FOR FUTURE PRs

### Key Decisions Made

1. **MessageDraft relations to standard entities use TEXT fields (not relations)**
   - `taskId`, `contactId`, `companyId`, `opportunityId` are TEXT fields storing UUIDs
   - Full relations will be added in a future PR when we extend Task, Person, Company, Opportunity with inverse fields
   - This avoids needing `inverseSideFieldKey` on standard entities we don't control

2. **Relations between VoltCRM entities work normally**
   - Asset ↔ MessageDraft (ONE_TO_MANY / MANY_TO_ONE) - working
   - NicheTemplate ↔ MessageDraft (ONE_TO_MANY / MANY_TO_ONE) - working
   - Asset → Attachments (ONE_TO_MANY) - system relation for file uploads

3. **ProofPack ↔ Asset relation NOT implemented yet**
   - The MANY_TO_MANY relation needs a join table
   - Will be added in PR3 (Asset Library) or a dedicated follow-up

### Files Created
- `packages/twenty-server/src/modules/voltcrm/asset/standard-objects/asset.workspace-entity.ts`
- `packages/twenty-server/src/modules/voltcrm/proof-pack/standard-objects/proof-pack.workspace-entity.ts`
- `packages/twenty-server/src/modules/voltcrm/niche-template/standard-objects/niche-template.workspace-entity.ts`
- `packages/twenty-server/src/modules/voltcrm/message-draft/standard-objects/message-draft.workspace-entity.ts`
- `packages/twenty-server/src/modules/voltcrm/import-batch/standard-objects/import-batch.workspace-entity.ts`

### GraphQL Query Names
- `voltcrmAssets` / `createVoltcrmAsset`
- `voltcrmProofPacks` / `createVoltcrmProofPack`
- `voltcrmNicheTemplates` / `createVoltcrmNicheTemplate`
- `voltcrmMessageDrafts` / `createVoltcrmMessageDraft`
- `voltcrmImportBatches` / `createVoltcrmImportBatch`

---

## Objective

Create the 5 custom objects (Asset, ProofPack, NicheTemplate, MessageDraft, ImportBatch) and extend existing objects (Task, Person, Company, Opportunity) with VoltCRM-specific fields.

---

## AGENT WORKFLOW

Execute these phases in order. Do not skip steps.

### Phase 1: Preflight Check

```bash
# 1. Ensure clean working directory
git status

# 2. Fetch latest and create branch from staging
git fetch origin
git checkout staging
git pull origin staging
git checkout -b feat/voltcrm-data-model

# 3. Verify safe zones exist
ls -la packages/twenty-server/src/modules/voltcrm/
ls -la packages/twenty-front/src/modules/voltcrm/
```

**Stop conditions:**
- If working directory is not clean, stash or commit first
- If voltcrm directories don't exist, create them

### Phase 2: Research Existing Patterns

Before writing any code, study these files to understand Twenty's patterns:

```
# Entity pattern examples (READ THESE):
packages/twenty-server/src/modules/company/standard-objects/company.workspace-entity.ts
packages/twenty-server/src/modules/opportunity/standard-objects/opportunity.workspace-entity.ts
packages/twenty-server/src/modules/task/standard-objects/task.workspace-entity.ts

# Standard IDs location:
packages/twenty-shared/src/metadata/standard-object-ids.ts

# Field IDs location:
packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids.ts

# Object registration:
packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/standard-objects/index.ts

# Icons:
packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons.ts
```

**Use Context7 for documentation:**
```
/docs nestjs modules
/docs typeorm entities
```

### Phase 3: Implementation

#### Step 3.1: Add Standard Object IDs

**File:** `packages/twenty-shared/src/metadata/standard-object-ids.ts`

Add to the `STANDARD_OBJECT_IDS` object:
```typescript
// VoltCRM Objects
voltcrmAsset: '20202020-v001-v001-v001-000000000001',
voltcrmProofPack: '20202020-v001-v001-v001-000000000002',
voltcrmNicheTemplate: '20202020-v001-v001-v001-000000000003',
voltcrmMessageDraft: '20202020-v001-v001-v001-000000000004',
voltcrmImportBatch: '20202020-v001-v001-v001-000000000005',
```

#### Step 3.2: Add Field IDs

**File:** `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids.ts`

Add field ID constants for each object. Follow the existing pattern (e.g., `COMPANY_STANDARD_FIELD_IDS`).

```typescript
export const VOLTCRM_ASSET_STANDARD_FIELD_IDS = {
  name: '20202020-v001-a001-0001-000000000001',
  nicheTags: '20202020-v001-a001-0001-000000000002',
  workTags: '20202020-v001-a001-0001-000000000003',
  problem: '20202020-v001-a001-0001-000000000004',
  fix: '20202020-v001-a001-0001-000000000005',
  outcome: '20202020-v001-a001-0001-000000000006',
  city: '20202020-v001-a001-0001-000000000007',
  state: '20202020-v001-a001-0001-000000000008',
  jobDate: '20202020-v001-a001-0001-000000000009',
  sourceRef: '20202020-v001-a001-0001-000000000010',
  status: '20202020-v001-a001-0001-000000000011',
};

// Add similar for: VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS,
// VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS,
// VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS,
// VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS
```

#### Step 3.3: Add Icons

**File:** `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons.ts`

```typescript
// VoltCRM Objects
voltcrmAsset: 'IconPhoto',
voltcrmProofPack: 'IconFolder',
voltcrmNicheTemplate: 'IconTemplate',
voltcrmMessageDraft: 'IconMail',
voltcrmImportBatch: 'IconUpload',
```

#### Step 3.4: Create Asset Entity

**File:** `packages/twenty-server/src/modules/voltcrm/asset/standard-objects/asset.workspace-entity.ts`

Create directory structure first:
```bash
mkdir -p packages/twenty-server/src/modules/voltcrm/asset/standard-objects
```

Entity fields (see IMPLEMENTATION-PLAN.md for full spec):
- name (TEXT)
- nicheTags (MULTI_SELECT) - Options: PLUMBER, HVAC, GC, REMODELER, PROPERTY_MANAGER, OTHER
- workTags (MULTI_SELECT) - Options: PANEL_UPGRADE, REWIRE, EV_CHARGER, LIGHTING, SERVICE_CALL, OTHER
- problem (TEXT)
- fix (TEXT)
- outcome (TEXT)
- city (TEXT, nullable)
- state (TEXT, nullable)
- jobDate (DATE, nullable)
- sourceRef (TEXT, nullable)
- status (SELECT) - Options: DRAFT, APPROVED

#### Step 3.5: Create ProofPack Entity

**File:** `packages/twenty-server/src/modules/voltcrm/proof-pack/standard-objects/proof-pack.workspace-entity.ts`

Fields:
- name (TEXT)
- nicheTags (MULTI_SELECT)
- introParagraph (RICH_TEXT_V2)

Relations:
- assets (MANY_TO_MANY → Asset)

#### Step 3.6: Create NicheTemplate Entity

**File:** `packages/twenty-server/src/modules/voltcrm/niche-template/standard-objects/niche-template.workspace-entity.ts`

Fields:
- name (TEXT)
- nicheTag (SELECT) - PLUMBER, HVAC, GC, REMODELER
- channel (SELECT) - EMAIL, LETTER
- subjectTemplate (TEXT, nullable)
- bodyTemplate (RICH_TEXT_V2)
- allowedCTAs (MULTI_SELECT) - QUICK_CALL, SEND_EXAMPLES, COFFEE_MEETING, REFER_CLIENT

#### Step 3.7: Create MessageDraft Entity

**File:** `packages/twenty-server/src/modules/voltcrm/message-draft/standard-objects/message-draft.workspace-entity.ts`

Fields:
- subject (TEXT, nullable)
- openingLine (TEXT)
- body (RICH_TEXT_V2)
- ctaUsed (TEXT)
- fieldsUsed (RAW_JSON)
- generatedAt (DATE_TIME)

Relations:
- task (MANY_TO_ONE → Task)
- contact (MANY_TO_ONE → Person)
- company (MANY_TO_ONE → Company)
- opportunity (MANY_TO_ONE → Opportunity)
- assetsUsed (MANY_TO_MANY → Asset)
- nicheTemplate (MANY_TO_ONE → NicheTemplate)

#### Step 3.8: Create ImportBatch Entity

**File:** `packages/twenty-server/src/modules/voltcrm/import-batch/standard-objects/import-batch.workspace-entity.ts`

Fields:
- name (TEXT)
- sourceFile (TEXT)
- rowCount (NUMBER)
- duplicatesFound (NUMBER)
- importedAt (DATE_TIME)
- mappingProfile (RAW_JSON)

#### Step 3.9: Register All Objects

**File:** `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/standard-objects/index.ts`

Add imports and register in `standardObjectMetadataDefinitions` array:
```typescript
import { VoltcrmAssetWorkspaceEntity } from 'src/modules/voltcrm/asset/standard-objects/asset.workspace-entity';
// ... other imports

export const standardObjectMetadataDefinitions = [
  // ... existing entries
  VoltcrmAssetWorkspaceEntity,
  VoltcrmProofPackWorkspaceEntity,
  VoltcrmNicheTemplateWorkspaceEntity,
  VoltcrmMessageDraftWorkspaceEntity,
  VoltcrmImportBatchWorkspaceEntity,
];
```

### Phase 4: Testing & Verification

**MANDATORY: Read `docs/prd/TESTING-GUIDELINES.md` before proceeding.**

#### Step 4.1: TypeScript Compilation

```bash
# Must pass with zero errors
npx nx typecheck twenty-server
```

**If errors:** Fix them before proceeding. Do NOT skip.

#### Step 4.2: Lint Check

```bash
npx nx lint twenty-server --fix
```

**If errors after fix:** Manual fixes needed. Check for unused imports, missing types.

#### Step 4.3: Create Entity Unit Tests

**File:** `packages/twenty-server/src/modules/voltcrm/asset/__tests__/asset.workspace-entity.spec.ts`

```typescript
import { VoltcrmAssetWorkspaceEntity } from '../standard-objects/asset.workspace-entity';

describe('VoltcrmAssetWorkspaceEntity', () => {
  it('should be defined', () => {
    expect(VoltcrmAssetWorkspaceEntity).toBeDefined();
  });

  it('should have correct metadata', () => {
    // Verify decorators are applied correctly
    const metadata = Reflect.getMetadata('workspace:entity', VoltcrmAssetWorkspaceEntity);
    expect(metadata).toBeDefined();
    expect(metadata.nameSingular).toBe('voltcrmAsset');
  });
});
```

Create similar tests for all 5 entities.

#### Step 4.4: Run Entity Tests

```bash
npx nx test twenty-server --testPathPattern=voltcrm
```

**Expected:** All tests pass.

#### Step 4.5: Metadata Sync Test

```bash
# Start database if not running
# Then run metadata sync
npx nx run twenty-server:command workspace:sync-metadata -f
```

**Expected:** Sync completes without errors. Watch for:
- Duplicate ID errors
- Missing relation errors
- Invalid field type errors

#### Step 4.6: GraphQL Verification

```bash
# Generate frontend types
npx nx run twenty-front:graphql:generate
```

**Expected:** No errors. New types should appear in:
`packages/twenty-front/src/generated/graphql.tsx`

#### Step 4.7: Manual GraphQL Test

After server is running, test via GraphQL Playground:

```graphql
# Test Asset query
query {
  voltcrmAssets {
    edges {
      node {
        id
        name
        nicheTags
        status
      }
    }
  }
}

# Test Asset creation
mutation {
  createVoltcrmAsset(data: {
    name: "Test Asset"
    nicheTags: [PLUMBER]
    problem: "Test problem"
    fix: "Test fix"
    outcome: "Test outcome"
    status: DRAFT
  }) {
    id
    name
  }
}
```

**Expected:** Queries work, mutations create records.

#### Step 4.8: Full Test Suite

```bash
# Run all tests to ensure no regressions
npx nx test twenty-server --passWithNoTests
```

**Expected:** All existing tests still pass.

### Phase 5: Review

Run the review command:
```
/review
```

Check for:
- [ ] No `any` types used
- [ ] Named exports only (no default exports)
- [ ] All fields have proper decorators
- [ ] Relations properly defined with join columns
- [ ] No files modified outside safe zones (except standard-object-ids.ts, standard-field-ids.ts, index.ts)

### Phase 6: Commit & Push

```bash
# Stage all changes
git add .

# Create commit
git commit -m "feat(voltcrm): add data model foundation

- Add 5 custom objects: Asset, ProofPack, NicheTemplate, MessageDraft, ImportBatch
- Add standard object IDs and field IDs
- Register objects in metadata system

Part of PRD V1B - Local B2B Outreach CRM"

# Push branch
git push -u origin feat/voltcrm-data-model
```

### Phase 7: Update Status

1. Update this file's Status to `IN_PROGRESS` → `REVIEW`
2. Update `docs/prd/README.md` status table
3. Commit status updates

---

## Files to Create

| File | Purpose |
|------|---------|
| `packages/twenty-server/src/modules/voltcrm/asset/standard-objects/asset.workspace-entity.ts` | Asset entity |
| `packages/twenty-server/src/modules/voltcrm/proof-pack/standard-objects/proof-pack.workspace-entity.ts` | ProofPack entity |
| `packages/twenty-server/src/modules/voltcrm/niche-template/standard-objects/niche-template.workspace-entity.ts` | NicheTemplate entity |
| `packages/twenty-server/src/modules/voltcrm/message-draft/standard-objects/message-draft.workspace-entity.ts` | MessageDraft entity |
| `packages/twenty-server/src/modules/voltcrm/import-batch/standard-objects/import-batch.workspace-entity.ts` | ImportBatch entity |

## Files to Modify

| File | Changes |
|------|---------|
| `packages/twenty-shared/src/metadata/standard-object-ids.ts` | Add 5 new object IDs |
| `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids.ts` | Add field IDs for all objects |
| `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons.ts` | Add icons |
| `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/standard-objects/index.ts` | Register entities |

---

## Acceptance Criteria

- [x] All 5 entities created with proper decorators
- [x] Standard object IDs added
- [x] Field IDs added for all fields
- [x] Icons configured
- [x] Objects registered in metadata system
- [x] TypeScript compiles without errors
- [x] Lint passes
- [ ] Metadata sync runs successfully (requires database - verified build compiles)
- [ ] GraphQL queries available for new objects (requires runtime - verified build compiles)

---

## Troubleshooting

### "Cannot find module" errors
Ensure import paths use `src/modules/voltcrm/...` format (not relative paths).

### Metadata sync fails
1. Ensure database is running
2. Check for duplicate IDs
3. Verify all relations reference existing entities

### GraphQL types not generated
Run: `npx nx run twenty-front:graphql:generate`

---

## Reference Links

- [Twenty Entity Patterns](../../IMPLEMENTATION-PLAN.md#new-custom-objects-5-total)
- [Safe Zone Map](../../../CLAUDE.md#safe-zone-map-fork-vs-upstream)
- [Original PRD](../PRD-V1B.md)
