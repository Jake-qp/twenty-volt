# PRD V1B Implementation Plan - Local B2B Outreach CRM

## Overview

Build a Referral Partner Outreach CRM on top of Twenty CRM fork, enabling:
- Import partner lists with deduplication and tagging
- Workflow-driven outreach cadences via pipeline stages
- Proof Asset Library for niche-specific social proof
- AI-assisted message personalization (OpenAI GPT)
- VA daily execution queue with outcome logging

## Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Pipeline Object | Existing Opportunity | Leverage existing relations, less work |
| Custom Objects Location | `packages/twenty-server/src/modules/voltcrm/` | Fork-safe zone per CLAUDE.md |
| Frontend Components | `packages/twenty-front/src/modules/voltcrm/` | Fork-safe zone per CLAUDE.md |
| AI Backend | Dedicated NestJS service | Security, audit logging, reusable |
| AI Provider | OpenAI GPT | User preference |
| File Storage | Twenty's existing attachment system | Production-ready, supports S3 |
| VA Queue | Custom VoltCRM page | Optimized for VA workflow |
| Stage Flow | Bi-directional | Allow re-engagement (Dormant → Outreach Active) |
| Niche Tags | Extensible MULTI_SELECT | Admins can add new niches |
| PR Strategy | Multiple PRs (6 total) | Easier review, test, rollback |

---

## Phase 1: Data Model Foundation

### 1.1 Create Standard Object IDs

**File:** `packages/twenty-shared/src/metadata/standard-object-ids.ts`

Add UUIDs for:
- `asset`
- `proofPack`
- `nicheTemplate`
- `messageDraft`
- `importBatch`

### 1.2 Create Field IDs

**File:** `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids.ts`

Add field ID constants for each new object's fields.

### 1.3 Create Asset Entity

**File:** `packages/twenty-server/src/modules/voltcrm/asset/standard-objects/asset.workspace-entity.ts`

```
Fields:
- id (UUID, auto)
- name (TEXT) - Asset title
- nicheTags (MULTI_SELECT) - Plumber, HVAC, GC, Remodeler, etc.
- workTags (MULTI_SELECT) - Panel upgrade, rewire, EV charger, etc.
- problem (TEXT) - What was the issue
- fix (TEXT) - What was done
- outcome (TEXT) - Results/metrics
- city (TEXT, nullable)
- state (TEXT, nullable)
- jobDate (DATE, nullable)
- sourceRef (TEXT, nullable) - ServiceTitan job ID or reference
- status (SELECT) - Draft, Approved
- createdBy (ACTOR)
- position (POSITION)

Relations:
- attachments (ONE_TO_MANY → Attachment) - Photos/PDFs
- proofPacks (MANY_TO_MANY → ProofPack)
- messageDrafts (ONE_TO_MANY → MessageDraft)
```

### 1.4 Create ProofPack Entity

**File:** `packages/twenty-server/src/modules/voltcrm/proof-pack/standard-objects/proof-pack.workspace-entity.ts`

```
Fields:
- id (UUID, auto)
- name (TEXT) - Pack name
- nicheTags (MULTI_SELECT) - Which niches this pack serves
- introParagraph (RICH_TEXT_V2) - Default intro for this pack
- position (POSITION)

Relations:
- assets (MANY_TO_MANY → Asset) - 3-7 assets per pack
```

### 1.5 Create NicheTemplate Entity

**File:** `packages/twenty-server/src/modules/voltcrm/niche-template/standard-objects/niche-template.workspace-entity.ts`

```
Fields:
- id (UUID, auto)
- name (TEXT) - Template name
- nicheTag (SELECT) - Plumber, HVAC, GC, Remodeler
- channel (SELECT) - Email, Letter
- subjectTemplate (TEXT, nullable) - For emails
- bodyTemplate (RICH_TEXT_V2) - With slots: {{OpeningLine}}, {{ProofBlock}}, {{CTA}}
- allowedCTAs (MULTI_SELECT) - List of approved CTAs
- position (POSITION)
```

### 1.6 Create MessageDraft Entity

**File:** `packages/twenty-server/src/modules/voltcrm/message-draft/standard-objects/message-draft.workspace-entity.ts`

```
Fields:
- id (UUID, auto)
- subject (TEXT, nullable)
- openingLine (TEXT)
- body (RICH_TEXT_V2)
- ctaUsed (TEXT)
- fieldsUsed (RAW_JSON) - Array of field names used for personalization
- generatedAt (DATE_TIME)
- createdBy (ACTOR)

Relations:
- task (MANY_TO_ONE → Task)
- contact (MANY_TO_ONE → Person)
- company (MANY_TO_ONE → Company)
- opportunity (MANY_TO_ONE → Opportunity)
- assetsUsed (MANY_TO_MANY → Asset)
- nicheTemplate (MANY_TO_ONE → NicheTemplate)
```

### 1.7 Create ImportBatch Entity

**File:** `packages/twenty-server/src/modules/voltcrm/import-batch/standard-objects/import-batch.workspace-entity.ts`

```
Fields:
- id (UUID, auto)
- name (TEXT) - Batch identifier
- sourceFile (TEXT) - Original filename
- rowCount (NUMBER) - Total rows imported
- duplicatesFound (NUMBER)
- importedAt (DATE_TIME)
- mappingProfile (RAW_JSON) - Saved column mappings
- createdBy (ACTOR)
```

### 1.8 Extend Existing Objects

**Task Extensions:**
- Add relation: `nicheTemplate` (MANY_TO_ONE → NicheTemplate)
- Add relation: `proofPack` (MANY_TO_ONE → ProofPack)
- Add relation: `selectedAssets` (MANY_TO_MANY → Asset)
- Add field: `outcomeStatus` (SELECT) - Sent, Left VM, No Answer, Interested, Not Interested, Wrong Contact, Needs Research

**Person (Contact) Extensions:**
- Add field: `doNotContact` (BOOLEAN)
- Add field: `doNotEmail` (BOOLEAN)
- Add field: `doNotMail` (BOOLEAN)
- Add field: `suppressionReason` (TEXT, nullable)
- Add field: `suppressionDate` (DATE, nullable)

**Company Extensions:**
- Add field: `nicheTags` (MULTI_SELECT) - Plumber, HVAC, GC, Remodeler
- Add field: `territory` (TEXT) - City/zip/county
- Add field: `sourceList` (TEXT)
- Add relation: `importBatch` (MANY_TO_ONE → ImportBatch)

**Opportunity Extensions:**
- Add custom stages: Imported, Outreach Active, Engaged, Warm, Meeting, Active Partner, Dormant, Do Not Contact

### 1.9 Register All Objects

**File:** `packages/twenty-server/src/engine/workspace-manager/workspace-sync-metadata/standard-objects/index.ts`

Import and add all 5 new entities to `standardObjectMetadataDefinitions` array.

### 1.10 Run Metadata Sync

```bash
npx nx run twenty-server:command workspace:sync-metadata -f
```

---

## Phase 2: Partner Pipeline & Playbook Workflows

### 2.1 Configure Opportunity Stages

Update Opportunity entity's stage SELECT options:
- Imported (gray)
- Outreach Active (blue)
- Engaged (purple)
- Warm (orange)
- Meeting (yellow)
- Active Partner (green)
- Dormant (gray)
- Do Not Contact (red)

### 2.2 Create Playbook Workflow Template

**Trigger:** DATABASE_EVENT on `opportunity.updated` where `stage` field changed to "Outreach Active"

**Cadence Steps:**
1. Create Task: "Initial Email" (due: trigger date)
2. Delay: 3 days
3. Create Task: "Follow-up Call" (due: trigger date + 3 days)
4. Delay: 4 days
5. Create Task: "Second Email" (due: trigger date + 7 days)
6. Delay: 7 days
7. Create Task: "Final Touch" (due: trigger date + 14 days)

Each task linked to:
- The triggering Opportunity
- The Opportunity's Company
- The Opportunity's Point of Contact

### 2.3 Create "Warm Lead" Notification Workflow

**Trigger:** DATABASE_EVENT on `opportunity.updated` where `stage` changed to "Warm"

**Action:** Send notification to workspace owner/assigned user

---

## Phase 3: Asset Library & Proof Packs

### 3.1 Asset CRUD Frontend Components

**Location:** `packages/twenty-front/src/modules/voltcrm/asset/`

Components:
- `AssetCard.tsx` - Display card with photo preview
- `AssetForm.tsx` - Create/edit form with attachment upload
- `AssetList.tsx` - Grid/list view with filters
- `AssetDetailDrawer.tsx` - Full detail view

Hooks:
- `useCreateAsset.ts`
- `useUpdateAsset.ts`
- `useAssetList.ts`
- `useAssetAttachments.ts`

### 3.2 ProofPack Management Components

**Location:** `packages/twenty-front/src/modules/voltcrm/proof-pack/`

Components:
- `ProofPackCard.tsx`
- `ProofPackForm.tsx` - With asset multi-select
- `ProofPackList.tsx`
- `ProofPackAssetSelector.tsx` - Drag-and-drop asset ordering

### 3.3 Asset Attachment Upload

Leverage Twenty's existing attachment system:
- Use `uploadFile` mutation with `fileFolder: 'asset'`
- Create Attachment records linked to Asset
- Display with signed URLs

---

## Phase 4: AI Personalization Service

### 4.1 Create AI Service Module

**Location:** `packages/twenty-server/src/modules/voltcrm/ai-personalization/`

```
ai-personalization/
├── ai-personalization.module.ts
├── services/
│   ├── ai-personalization.service.ts
│   └── openai-client.service.ts
├── resolvers/
│   └── generate-draft.resolver.ts
├── dtos/
│   ├── generate-draft.input.ts
│   └── generate-draft.output.ts
└── prompts/
    └── personalization-prompt.template.ts
```

### 4.2 OpenAI Integration

**Service:** `OpenAIClientService`
- Configure via environment variable: `OPENAI_API_KEY`
- Rate limiting and retry logic
- Token usage logging for cost tracking

### 4.3 Draft Generation Logic

**Service:** `AIPersonalizationService.generateDraft()`

Input:
- contactId
- companyId
- opportunityId
- nicheTemplateId
- proofPackId (or assetIds)

Process:
1. Fetch Contact + Company + Opportunity data
2. Fetch NicheTemplate
3. Fetch ProofPack/Assets
4. Build prompt with guardrails:
   - Only reference CRM fields that exist
   - Only use Asset content provided
   - No invented claims
5. Call OpenAI GPT-4
6. Parse response into structured output
7. Create MessageDraft record
8. Return draft to frontend

### 4.4 GraphQL Mutation

```graphql
mutation GeneratePersonalizedDraft($input: GenerateDraftInput!) {
  generatePersonalizedDraft(input: $input) {
    id
    subject
    openingLine
    body
    ctaUsed
    fieldsUsed
    assetsUsed {
      id
      name
    }
  }
}
```

### 4.5 Task Drawer Extension

**Location:** `packages/twenty-front/src/modules/voltcrm/tasks/`

Components:
- `GenerateDraftButton.tsx` - The magic button
- `GenerateDraftModal.tsx` - Template/asset selection
- `DraftPreview.tsx` - Display generated draft with copy buttons
- `TaskDraftSection.tsx` - Section in task detail view

Integration:
- Add custom action to task record actions
- Add draft section to task layout via RecordDetailSectionContainer pattern

---

## Phase 5: VA Execution UX

### 5.1 VA Today Queue Page

**Location:** `packages/twenty-front/src/modules/voltcrm/va-queue/`

Components:
- `VAQueuePage.tsx` - Main page component
- `VAQueueTaskCard.tsx` - Task card with quick actions
- `TaskOutcomeSelector.tsx` - Outcome dropdown
- `QuickStageMove.tsx` - Move deal stage inline

Features:
- Filter: Due today + overdue
- Sort: By due date, then priority
- Group by: Opportunity stage or niche
- Inline outcome logging
- One-click stage transitions
- Suppression warnings for DNC contacts

### 5.2 Outcome Logging

On task completion:
1. Select outcome from dropdown
2. Auto-update task status to DONE
3. Log outcome in task's `outcomeStatus` field
4. Optionally trigger stage change based on outcome

### 5.3 Suppression Warning

When opening task for suppressed contact:
- Show prominent warning banner
- Disable "Generate Draft" button
- Provide link to review suppression reason

---

## Phase 6: CSV Import (Module A)

### 6.1 Import Service

**Location:** `packages/twenty-server/src/modules/voltcrm/csv-import/`

```
csv-import/
├── csv-import.module.ts
├── services/
│   ├── csv-parser.service.ts
│   ├── column-mapper.service.ts
│   ├── data-normalizer.service.ts
│   ├── deduplication.service.ts
│   └── import-executor.service.ts
├── resolvers/
│   └── csv-import.resolver.ts
└── dtos/
    ├── import-preview.dto.ts
    └── import-result.dto.ts
```

### 6.2 Import Flow

1. Upload CSV file
2. Parse and preview first 10 rows
3. Map columns to fields (save mapping profile)
4. Normalize: email/phone/address parsing
5. Dedupe: Check domain, email, phone, company name
6. Preview duplicates for user review
7. Execute import:
   - Create Companies
   - Create Contacts (linked to Company)
   - Apply niche/territory/source tags
   - Create ImportBatch record
8. Return summary report

### 6.3 Import Frontend

**Location:** `packages/twenty-front/src/modules/voltcrm/csv-import/`

Components:
- `ImportWizard.tsx` - Multi-step wizard
- `ColumnMapper.tsx` - Drag-drop column mapping
- `DuplicateReview.tsx` - Review/resolve duplicates
- `ImportSummary.tsx` - Final results

---

## File Structure Summary

```
packages/twenty-server/src/modules/voltcrm/
├── voltcrm.module.ts                    # Main module
├── asset/
│   ├── asset.module.ts
│   └── standard-objects/
│       └── asset.workspace-entity.ts
├── proof-pack/
│   ├── proof-pack.module.ts
│   └── standard-objects/
│       └── proof-pack.workspace-entity.ts
├── niche-template/
│   ├── niche-template.module.ts
│   └── standard-objects/
│       └── niche-template.workspace-entity.ts
├── message-draft/
│   ├── message-draft.module.ts
│   └── standard-objects/
│       └── message-draft.workspace-entity.ts
├── import-batch/
│   ├── import-batch.module.ts
│   └── standard-objects/
│       └── import-batch.workspace-entity.ts
├── ai-personalization/
│   ├── ai-personalization.module.ts
│   ├── services/
│   └── resolvers/
└── csv-import/
    ├── csv-import.module.ts
    ├── services/
    └── resolvers/

packages/twenty-front/src/modules/voltcrm/
├── asset/
│   ├── components/
│   ├── hooks/
│   └── graphql/
├── proof-pack/
│   ├── components/
│   ├── hooks/
│   └── graphql/
├── niche-template/
│   ├── components/
│   ├── hooks/
│   └── graphql/
├── tasks/
│   ├── components/
│   │   ├── GenerateDraftButton.tsx
│   │   ├── GenerateDraftModal.tsx
│   │   ├── DraftPreview.tsx
│   │   └── TaskDraftSection.tsx
│   └── hooks/
├── va-queue/
│   ├── components/
│   │   ├── VAQueuePage.tsx
│   │   ├── VAQueueTaskCard.tsx
│   │   └── TaskOutcomeSelector.tsx
│   └── hooks/
└── csv-import/
    ├── components/
    └── hooks/
```

---

## Implementation Order (Multiple PRs)

### PR 1: Data Model Foundation
**Branch:** `feat/voltcrm-data-model`

1. Create all 5 custom object entities (Asset, ProofPack, NicheTemplate, MessageDraft, ImportBatch)
2. Add standard object IDs and field IDs
3. Extend existing objects (Task, Person, Company, Opportunity)
4. Register in metadata system
5. Run metadata sync
6. Verify GraphQL APIs auto-generated

**Merge criteria:** All objects created, GraphQL queries work

### PR 2: Pipeline & Playbook Workflows
**Branch:** `feat/voltcrm-pipeline-workflows`

1. Configure Opportunity custom stages (extensible SELECT)
2. Allow bi-directional stage movement
3. Create playbook workflow template (stage → task cadence)
4. Create warm notification workflow
5. Test task creation on stage change

**Merge criteria:** Moving to "Outreach Active" creates scheduled tasks

### PR 3: Asset Library & Proof Packs
**Branch:** `feat/voltcrm-asset-library`

1. Asset CRUD frontend components
2. Attachment upload integration (photos/PDFs)
3. ProofPack management with asset selection
4. Extensible niche tags (MULTI_SELECT with admin-addable options)
5. Asset approval toggle

**Merge criteria:** Can create assets with attachments, organize into packs

### PR 4: AI Personalization & Task Drawer
**Branch:** `feat/voltcrm-ai-personalization`

1. OpenAI service integration (dedicated NestJS service)
2. Draft generation resolver with guardrails
3. Task drawer "Generate Draft" button
4. Template/asset selection modal
5. Draft preview and copy UX

**Merge criteria:** Can generate personalized draft from task drawer in < 60 seconds

### PR 5: VA Execution UX
**Branch:** `feat/voltcrm-va-queue`

1. VA Today Queue page (custom VoltCRM page)
2. Outcome logging (SELECT field with standard outcomes)
3. Quick stage transitions
4. Suppression warnings for DNC contacts

**Merge criteria:** VA can work entire day from queue without leaving CRM

### PR 6: CSV Import Module
**Branch:** `feat/voltcrm-csv-import`

1. CSV import wizard
2. Column mapping and saved profiles
3. Data normalization (email/phone/address)
4. Deduplication with review
5. Niche/territory/source tagging

**Merge criteria:** Can import 100+ contacts with deduplication

---

## Environment Variables Required

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4-turbo-preview

# Optional: Rate limiting
VOLTCRM_AI_RATE_LIMIT_PER_MINUTE=60
```

---

## Testing Strategy

### Unit Tests
- Entity field definitions
- Data normalization functions
- Deduplication logic
- AI prompt generation

### Integration Tests
- Workflow trigger → task creation
- Draft generation → MessageDraft storage
- CSV import → Company/Contact creation

### E2E Tests
- Full import workflow
- Playbook enrollment
- VA daily queue workflow
- Draft generation and copy

---

## Success Criteria (from PRD)

- [ ] Import 3+ niche lists with clean Companies/Contacts
- [ ] Create 3+ NicheTemplates (Plumber/HVAC/GC)
- [ ] Create 30+ Assets with attachments
- [ ] Create 1+ Proof Pack per niche
- [ ] Enroll 100 contacts into playbooks
- [ ] VA completes daily outreach from CRM task queue
- [ ] VA generates MessageDraft in one click from task drawer
- [ ] Draft copy/paste under 60 seconds end-to-end
