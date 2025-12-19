# PR7: First-Run Experience & Sample Data

## Metadata
- **Status:** `COMPLETE`
- **Branch:** `feat/voltcrm-first-run-experience`
- **Depends On:** PR1 (Data Model), PR2 (Workflows), PR3 (Asset Library) - ALL MERGED
- **Blocks:** None (but should be completed before production launch)
- **Estimated Scope:** ~25-30 files

---

## Objective

Create a complete first-run experience that enables users to understand VoltCRM within 10 minutes. When an admin or VA logs in, they see a working system with sample data and can immediately start customizing for their business.

**Target Industries:** Home services and local contracting (Plumbers, Electricians, HVAC, General Contractors, Roofers)

---

## The Problem

Currently when users log in:
- They see standard Twenty CRM with no VoltCRM guidance
- They can't find Asset Library (no navigation)
- They can't access VA Queue (no routing)
- Workflows exist but are unexplained
- No sample data to learn from
- **Time to first value: 45-90 minutes** (unacceptable)

## The Vision

**"All I gotta do is tweak a few things and I'm off to the races."**

User logs in → sees working system → understands the pattern → customizes for their business.

**Target time to first value: Under 10 minutes**

---

## AGENT WORKFLOW

Execute these phases in order. Do not skip steps.

### Phase 0: Verify Dependencies

```bash
# Verify PR1, PR2, PR3 are merged
git fetch origin
git log origin/staging --oneline | grep -E "(data model|pipeline|asset)" | head -5
```

### Phase 1: Fix Workflow Task Content

**File:** `packages/twenty-server/src/modules/voltcrm/playbook/standard-objects-prefill-data/prefill-voltcrm-workflows.ts`

Update task creation to include rich, actionable content:

```typescript
// Current (bad):
title: "Initial Email - {{trigger.properties.after.name}}"

// New (good):
title: "[Day 0] Send Intro Email - {{trigger.properties.after.name}}"
body: `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ACTION: Send personalized intro email

WHAT TO INCLUDE:
• Introduce yourself and your company
• Mention their industry
• Reference their location
• Include 1-2 relevant proof points

NEXT STEPS:
→ Check relevant Proof Pack for assets
→ Or use "Generate AI Draft" button
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
```

**Task content for each step:**

| Step | Title Format | Body Content |
|------|-------------|--------------|
| Day 0 | [Day 0] Send Intro Email | Introduce yourself, mention industry, reference location |
| Day 3 | [Day 3] Follow-up Call | Check if they received email, ask about current situation |
| Day 7 | [Day 7] Send Follow-up Email | Reference call attempt, offer specific meeting time |
| Day 14 | [Day 14] Final Outreach | Last touch, provide value, offer to reconnect later |

### Phase 2: Create Sample Data Seeds

Create seed files for realistic home services sample data:

#### 2.1 Niche Templates

**File:** `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-templates.ts`

Create 3 templates:

**Plumber Template:**
```typescript
{
  name: "Plumber Outreach Template",
  niche: "Plumber",
  subjectLine: "Quick question about {{company}} plumbing projects",
  openingLineOptions: [
    "I noticed {{company}} handles residential plumbing in {{location}}...",
    "Your team's work on drain repair caught my attention..."
  ],
  ctaOptions: [
    "Would a 15-minute call this week work to explore this?",
    "Can I send over a quick case study from a similar plumbing company?"
  ],
  personalizationFields: ["yearsInBusiness", "serviceArea", "specialties"]
}
```

**HVAC Template:**
```typescript
{
  name: "HVAC Outreach Template",
  niche: "HVAC",
  subjectLine: "Helping HVAC companies like {{company}} grow",
  openingLineOptions: [
    "I saw {{company}} specializes in {{specialty}} in the {{location}} area...",
    "Your 5-star reviews for AC installation are impressive..."
  ],
  ctaOptions: [
    "Open to a quick call to see if we're a fit?",
    "Want me to share how we helped a similar HVAC company?"
  ],
  personalizationFields: ["certifications", "serviceArea", "teamSize"]
}
```

**General Contractor Template:**
```typescript
{
  name: "General Contractor Template",
  niche: "General Contractor",
  subjectLine: "Partnership opportunity for {{company}}",
  openingLineOptions: [
    "Your recent project at {{recentProject}} looks fantastic...",
    "I've been following {{company}}'s growth in {{location}}..."
  ],
  ctaOptions: [
    "Would you be open to a brief conversation?",
    "Can I share a case study from a GC we helped scale?"
  ],
  personalizationFields: ["projectTypes", "serviceArea", "teamSize"]
}
```

#### 2.2 Sample Assets

**File:** `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-assets.ts`

Create 12-15 assets (4-5 per niche):

**Plumber Assets:**
- "Before/After: Kitchen Drain Repair" (type: PHOTO)
- "5-Star Review: Emergency Pipe Fix" (type: REVIEW)
- "Case Study: Metro Plumbing 3x Growth" (type: CASE_STUDY)
- "Testimonial: Fast Response Time" (type: TESTIMONIAL)

**HVAC Assets:**
- "Before/After: AC Unit Installation" (type: PHOTO)
- "5-Star Review: Summer AC Repair" (type: REVIEW)
- "Case Study: Cool Air Systems ROI" (type: CASE_STUDY)
- "Testimonial: Professional Service" (type: TESTIMONIAL)

**General Contractor Assets:**
- "Before/After: Kitchen Remodel" (type: PHOTO)
- "5-Star Review: Home Addition" (type: REVIEW)
- "Case Study: Quality Builders Growth" (type: CASE_STUDY)
- "Testimonial: On-Time Completion" (type: TESTIMONIAL)

#### 2.3 Proof Packs

**File:** `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-proof-packs.ts`

Create 3 proof packs (one per niche):

```typescript
{
  name: "Plumber Success Stories",
  niche: "Plumber",
  description: "Best proof points for plumbing company outreach",
  assets: [/* link to plumber assets */]
}
```

#### 2.4 Sample Companies & Opportunity

**File:** `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-sample-data.ts`

Create 5 sample companies:

| Company | Niche | Location | Status |
|---------|-------|----------|--------|
| ABC Plumbing | Plumber | Phoenix, AZ | Sample |
| Metro HVAC Services | HVAC | Dallas, TX | Sample |
| Quality Builders LLC | General Contractor | Denver, CO | Sample |
| Fast Drain Solutions | Plumber | Austin, TX | Sample |
| Cool Air Systems | HVAC | Miami, FL | Sample |

Create 1 sample opportunity in OUTREACH_ACTIVE:
- Company: ABC Plumbing
- Name: "ABC Plumbing - Partnership Opportunity"
- Stage: OUTREACH_ACTIVE
- This triggers the workflow and creates sample tasks

### Phase 3: Add Navigation

Study Twenty's sidebar implementation and add VoltCRM section:

```
Sidebar:
├── [Standard Twenty items]
├── ─────────────────────
├── VoltCRM
│   ├── Dashboard
│   ├── Assets
│   ├── Proof Packs
│   └── VA Queue
```

**Files to explore:**
```bash
# Find sidebar implementation
find packages/twenty-front -name "*sidebar*" -o -name "*navigation*" | head -20
```

### Phase 4: Create VoltCRM Dashboard

**Location:** `packages/twenty-front/src/modules/voltcrm/dashboard/`

Create dashboard with:
- Welcome message for first-time users
- Today's tasks count
- Pipeline snapshot (opportunities by stage)
- Quick action buttons
- Setup checklist

### Phase 5: Wire Up Routing

Connect all pages to navigation:
- `/voltcrm` → Dashboard
- `/voltcrm/assets` → Asset Library
- `/voltcrm/proof-packs` → Proof Packs
- `/voltcrm/va-queue` → VA Queue

### Phase 6: Add Empty State Guidance

For each list view, add helpful empty states:

```tsx
// AssetList empty state
<EmptyState
  icon={<IconPhoto />}
  title="No assets yet"
  description="Assets are photos, reviews, and case studies that personalize your outreach."
  action={<Button>Create Your First Asset</Button>}
/>
```

### Phase 7: Hook Up All Seeds

**File:** `packages/twenty-server/src/engine/workspace-manager/standard-objects-prefill-data/standard-objects-prefill-data.ts`

Add calls to all VoltCRM seed functions:

```typescript
import { prefillVoltcrmWorkflows } from '...';
import { prefillVoltcrmTemplates } from '...';
import { prefillVoltcrmAssets } from '...';
import { prefillVoltcrmProofPacks } from '...';
import { prefillVoltcrmSampleData } from '...';

// In standardObjectsPrefillData:
await prefillVoltcrmWorkflows(entityManager, schemaName);
await prefillVoltcrmTemplates(entityManager, schemaName);
await prefillVoltcrmAssets(entityManager, schemaName);
await prefillVoltcrmProofPacks(entityManager, schemaName);
await prefillVoltcrmSampleData(entityManager, schemaName);
```

---

## Files to Create

### Backend (Seeds)
```
packages/twenty-server/src/modules/voltcrm/seeds/
├── prefill-voltcrm-templates.ts
├── prefill-voltcrm-assets.ts
├── prefill-voltcrm-proof-packs.ts
└── prefill-voltcrm-sample-data.ts
```

### Frontend (Dashboard & Pages)
```
packages/twenty-front/src/modules/voltcrm/
├── dashboard/
│   ├── components/
│   │   ├── VoltCRMDashboard.tsx
│   │   ├── QuickStats.tsx
│   │   ├── SetupChecklist.tsx
│   │   └── TodaysTasks.tsx
│   └── hooks/
│       └── useVoltCRMStats.ts
├── pages/
│   ├── VoltCRMDashboardPage.tsx
│   ├── AssetsPage.tsx
│   ├── ProofPacksPage.tsx
│   └── VAQueuePage.tsx
└── navigation/
    └── VoltCRMSidebarItems.tsx
```

## Files to Modify

```
# Workflow task content
packages/twenty-server/src/modules/voltcrm/playbook/standard-objects-prefill-data/prefill-voltcrm-workflows.ts

# Production prefill
packages/twenty-server/src/engine/workspace-manager/standard-objects-prefill-data/standard-objects-prefill-data.ts

# Sidebar navigation (TBD - find exact file)
packages/twenty-front/src/modules/ui/layout/...

# App routing (TBD - find exact file)
packages/twenty-front/src/...
```

---

## Acceptance Criteria

### Navigation & Routing
- [ ] VoltCRM section visible in sidebar
- [ ] Dashboard, Assets, Proof Packs, VA Queue links work
- [ ] URLs are clean (`/voltcrm`, `/voltcrm/assets`, etc.)

### Sample Data
- [ ] 3 niche templates seeded (Plumber, HVAC, GC)
- [ ] 12-15 sample assets seeded
- [ ] 3 proof packs seeded
- [ ] 5 sample companies seeded
- [ ] 1 sample opportunity in OUTREACH_ACTIVE
- [ ] 4 sample tasks created by workflow

### Workflow Tasks
- [ ] Task titles include day number: "[Day 0]", "[Day 3]", etc.
- [ ] Task bodies include clear action instructions
- [ ] Task bodies reference proof packs and AI drafts

### Dashboard
- [ ] Shows today's task count
- [ ] Shows pipeline snapshot
- [ ] Shows quick action buttons
- [ ] Shows setup checklist for new users

### Empty States
- [ ] Asset list shows helpful guidance when empty
- [ ] Proof pack list shows helpful guidance when empty
- [ ] VA Queue shows explanation when empty

### Overall Experience
- [ ] User can go from login to understanding in < 10 minutes
- [ ] User sees working system with sample data
- [ ] User understands the pattern and can customize

---

## Testing

```bash
# Reset database to test fresh experience
npx nx run twenty-server:database:reset:no-seed

# Start servers
yarn start

# Create new workspace at localhost:3001
# Verify:
# 1. VoltCRM section in sidebar
# 2. Sample data visible
# 3. Workflows show in Settings > Workflows
# 4. Sample tasks visible in task list
# 5. Dashboard shows stats
```

---

## Success Metrics

| Metric | Before | After |
|--------|--------|-------|
| Time to first value | 45-90 min | < 10 min |
| Features discoverable | 2/5 | 5/5 |
| Setup steps required | 8+ manual | 0 |
| Can user "tweak and go"? | No | Yes |

---

## Notes for AI Agents

1. **Safe Zones:** All VoltCRM frontend and seed files are in safe zones
2. **Caution Zone:** `standard-objects-prefill-data.ts` is in CAUTION zone - minimal changes only
3. **Navigation:** Study Twenty's existing sidebar pattern before implementing
4. **Testing:** Always reset database after changes to test fresh experience
5. **Sample Data:** Make it realistic for home services - use real-sounding company names and locations

---

## Implementation Summary

**Completed:** 2024-12-19

### Files Created

**Backend Seeds:**
- `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-templates.ts` - 3 niche templates (Plumber, HVAC, GC)
- `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-assets.ts` - 12 realistic sample assets
- `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-proof-packs.ts` - 3 proof packs with intro paragraphs
- `packages/twenty-server/src/modules/voltcrm/seeds/prefill-voltcrm-sample-data.ts` - 5 sample companies + 1 opportunity
- `packages/twenty-server/src/modules/voltcrm/seeds/index.ts` - Re-exports

**Frontend Components:**
- `packages/twenty-front/src/modules/voltcrm/dashboard/components/VoltCRMDashboard.tsx` - Welcome dashboard with checklist
- `packages/twenty-front/src/modules/voltcrm/navigation/VoltCRMNavigationSection.tsx` - Sidebar navigation
- `packages/twenty-front/src/pages/voltcrm/VoltCRMDashboardPage.tsx` - Dashboard page wrapper
- `packages/twenty-front/src/pages/voltcrm/VAQueuePage.tsx` - VA Queue explanation page

### Files Modified

- `packages/twenty-server/src/modules/voltcrm/playbook/standard-objects-prefill-data/prefill-voltcrm-workflows.ts` - Rich task content with [Day X] format
- `packages/twenty-server/src/engine/workspace-manager/standard-objects-prefill-data/standard-objects-prefill-data.ts` - Hook up VoltCRM seeds
- `packages/twenty-front/src/modules/app/hooks/useCreateAppRouter.tsx` - Add VoltCRM routes
- `packages/twenty-front/src/modules/navigation/components/MainNavigationDrawerScrollableItems.tsx` - Add VoltCRM nav section

### Key Technical Decisions

1. **Icons:** Used `IconHome` for Dashboard (not IconDashboard), `IconCheckbox` for checklist (not IconChecklist)
2. **Navigation:** Assets and Proof Packs link to standard object routes (`/objects/voltcrmAssets`)
3. **Seeds:** Use `orIgnore()` to prevent duplicate insertion errors
4. **UUIDs:** Pre-generated stable UUIDs for cross-referencing between seeds

### Testing Notes

To test the first-run experience:
1. Reset database: `npx nx run twenty-server:database:reset:no-seed`
2. Start servers: `yarn start`
3. Create new workspace at localhost:3001
4. Verify VoltCRM section in sidebar
5. Check sample data in Companies, Assets, Proof Packs
