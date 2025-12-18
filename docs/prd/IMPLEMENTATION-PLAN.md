# PRD V1B Implementation Plan - Local B2B Outreach CRM

> **For AI Agents:** This is the master technical reference. For task execution, use the files in `tasks/` directory.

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

## New Custom Objects (5 Total)

### 1. Asset
Proof content from past jobs (problem/fix/outcome + attachments)

**Fields:**
- `name` (TEXT) - Asset title
- `nicheTags` (MULTI_SELECT) - Plumber, HVAC, GC, Remodeler, etc.
- `workTags` (MULTI_SELECT) - Panel upgrade, rewire, EV charger, etc.
- `problem` (TEXT) - What was the issue
- `fix` (TEXT) - What was done
- `outcome` (TEXT) - Results/metrics
- `city` (TEXT, nullable)
- `state` (TEXT, nullable)
- `jobDate` (DATE, nullable)
- `sourceRef` (TEXT, nullable) - ServiceTitan job ID
- `status` (SELECT) - Draft, Approved
- `createdBy` (ACTOR)
- `position` (POSITION)

**Relations:**
- `attachments` (ONE_TO_MANY → Attachment)
- `proofPacks` (MANY_TO_MANY → ProofPack)
- `messageDrafts` (ONE_TO_MANY → MessageDraft)

### 2. ProofPack
Curated sets of 3-7 assets per niche

**Fields:**
- `name` (TEXT)
- `nicheTags` (MULTI_SELECT)
- `introParagraph` (RICH_TEXT_V2)
- `position` (POSITION)

**Relations:**
- `assets` (MANY_TO_MANY → Asset)

### 3. NicheTemplate
Trade-specific message templates

**Fields:**
- `name` (TEXT)
- `nicheTag` (SELECT) - Plumber, HVAC, GC, Remodeler
- `channel` (SELECT) - Email, Letter
- `subjectTemplate` (TEXT, nullable)
- `bodyTemplate` (RICH_TEXT_V2) - With slots: {{OpeningLine}}, {{ProofBlock}}, {{CTA}}
- `allowedCTAs` (MULTI_SELECT)
- `position` (POSITION)

### 4. MessageDraft
AI-generated drafts linked to tasks

**Fields:**
- `subject` (TEXT, nullable)
- `openingLine` (TEXT)
- `body` (RICH_TEXT_V2)
- `ctaUsed` (TEXT)
- `fieldsUsed` (RAW_JSON)
- `generatedAt` (DATE_TIME)
- `createdBy` (ACTOR)

**Relations:**
- `task` (MANY_TO_ONE → Task)
- `contact` (MANY_TO_ONE → Person)
- `company` (MANY_TO_ONE → Company)
- `opportunity` (MANY_TO_ONE → Opportunity)
- `assetsUsed` (MANY_TO_MANY → Asset)
- `nicheTemplate` (MANY_TO_ONE → NicheTemplate)

### 5. ImportBatch
Tracking for CSV imports

**Fields:**
- `name` (TEXT)
- `sourceFile` (TEXT)
- `rowCount` (NUMBER)
- `duplicatesFound` (NUMBER)
- `importedAt` (DATE_TIME)
- `mappingProfile` (RAW_JSON)
- `createdBy` (ACTOR)

---

## Existing Object Extensions

### Task Extensions
- `nicheTemplate` (MANY_TO_ONE → NicheTemplate)
- `proofPack` (MANY_TO_ONE → ProofPack)
- `selectedAssets` (MANY_TO_MANY → Asset)
- `outcomeStatus` (SELECT) - Sent, Left VM, No Answer, Interested, Not Interested, Wrong Contact, Needs Research

### Person (Contact) Extensions
- `doNotContact` (BOOLEAN)
- `doNotEmail` (BOOLEAN)
- `doNotMail` (BOOLEAN)
- `suppressionReason` (TEXT, nullable)
- `suppressionDate` (DATE, nullable)

### Company Extensions
- `nicheTags` (MULTI_SELECT)
- `territory` (TEXT)
- `sourceList` (TEXT)
- `importBatch` (MANY_TO_ONE → ImportBatch)

### Opportunity Extensions
Custom stages: Imported, Outreach Active, Engaged, Warm, Meeting, Active Partner, Dormant, Do Not Contact

---

## File Structure

```
packages/twenty-server/src/modules/voltcrm/
├── voltcrm.module.ts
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
│   │   ├── ai-personalization.service.ts
│   │   └── openai-client.service.ts
│   ├── resolvers/
│   │   └── generate-draft.resolver.ts
│   └── dtos/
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
│   └── hooks/
├── va-queue/
│   ├── components/
│   └── hooks/
└── csv-import/
    ├── components/
    └── hooks/
```

---

## Environment Variables

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4-turbo-preview
VOLTCRM_AI_RATE_LIMIT_PER_MINUTE=60
```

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
