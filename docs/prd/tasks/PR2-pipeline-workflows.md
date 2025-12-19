# PR2: Pipeline & Playbook Workflows

## Metadata
- **Status:** `COMPLETE`
- **Branch:** `staging` (refactor merged)
- **Original Branch:** `feat/voltcrm-pipeline-workflows` (merged, then refactored)
- **Depends On:** PR1 (Data Model) - MERGED
- **Blocks:** PR4, PR5
- **Completed:** December 2024

---

## ✅ REFACTOR COMPLETE (December 2024)

**Original Problem:** The implementation used hidden event listeners (`OpportunityStageChangeListener`) that were NOT visible to users in Settings → Workflows.

**Solution Implemented:** Converted hidden playbooks to real `Workflow` + `WorkflowVersion` + `WorkflowAutomatedTrigger` records that:
- ✅ Appear in Settings → Workflows
- ✅ Can be enabled/disabled by users
- ✅ Can be edited without developer help
- ✅ Show execution history

---

## Implementation Summary

### Files Created

| File | Purpose |
|------|---------|
| `packages/twenty-server/src/modules/voltcrm/playbook/standard-objects-prefill-data/prefill-voltcrm-workflows.ts` | Core workflow seeder - creates both workflows in database |

### Files Modified

| File | Changes |
|------|---------|
| `packages/twenty-server/src/engine/workspace-manager/dev-seeder/data/services/dev-seeder-data.service.ts` | Import and call `prefillVoltcrmWorkflows()` after standard workflows |
| `packages/twenty-server/src/modules/voltcrm/playbook/playbook.module.ts` | Removed `OpportunityStageChangeListener` from providers |

### Files Removed/Disabled

| File | Status |
|------|--------|
| `packages/twenty-server/src/modules/voltcrm/playbook/listeners/opportunity-stage-change.listener.ts` | Removed from module (no longer registered) |

### Workflow Architecture

Both workflows use Twenty's native workflow engine:

```
[DATABASE_EVENT Trigger: opportunity.updated, fields: ['stage']]
     ↓
[FILTER Step: Check stage value matches target]
     ↓ (if match)
[CREATE_RECORD Step(s): Create task(s)]
```

### Key Technical Details

**Variable Resolution Path:**
- ❌ `{{trigger.object.X}}` - DOES NOT WORK
- ✅ `{{trigger.properties.after.X}}` - CORRECT PATH

The workflow trigger result structure contains `properties.after` (new values) and `properties.before` (old values), not `object`.

**FILTER Step Structure:**
```json
{
  "type": "FILTER",
  "settings": {
    "input": {
      "stepFilterGroups": [{ "id": "...", "logicalOperator": "AND" }],
      "stepFilters": [{
        "type": "SELECT",
        "stepOutputKey": "{{trigger.properties.after.stage}}",
        "operand": "IS",
        "value": "OUTREACH_ACTIVE",
        "stepFilterGroupId": "..."
      }]
    }
  }
}
```

**Three Tables Populated:**
1. `workflow` - Main workflow record (name, status, position)
2. `workflowVersion` - Version with trigger JSON and steps JSON
3. `workflowAutomatedTrigger` - Links trigger settings to workflow

### Workflows Created

**1. Partner Outreach Playbook**
- Trigger: Opportunity stage changes to OUTREACH_ACTIVE
- Actions: Creates 4 tasks
  - Day 0: "Initial Email - {opportunity name}"
  - Day 3: "Follow-up Call - {opportunity name}"
  - Day 7: "Second Email - {opportunity name}"
  - Day 14: "Final Touch - {opportunity name}"

**2. Hot Lead Alert**
- Trigger: Opportunity stage changes to WARM
- Actions: Creates 1 high-priority task
  - "HOT LEAD: {opportunity name} - Schedule Meeting"

### Testing Results

Tested December 2024:
1. ✅ Both workflows appear in Settings → Workflows
2. ✅ Changed "ABC Electric - Panel Upgrades" to OUTREACH_ACTIVE → 4 tasks created
3. ✅ Changed "Metro Plumbing Co" to WARM → 1 HOT LEAD task created
4. ✅ Variable resolution working (opportunity names in task titles)
5. ✅ Workflows can be enabled/disabled in UI
6. ✅ Workflows visible and editable via canvas

---

## Admin Workflow Customization (CRITICAL UX REQUIREMENT)

### Why This Matters

Admins need **full control** over playbook automation - not just timing, but everything:
- What steps are in the playbook
- What type of task each step creates (email, call, letter, etc.)
- When each step fires (day 0, 3, 7, 14, etc.)
- What content/templates are used
- Ability to add, remove, or reorder steps

### How This Is Achieved

**Twenty's built-in Workflow Builder provides all of this.** Once playbooks are converted to real Workflow records, admins can:

1. **Go to Settings → Workflows**
2. **Click on a playbook** (e.g., "Partner Outreach Playbook")
3. **See visual canvas** with all steps connected
4. **Edit any step:**
   - Change delay timing (days/hours/minutes)
   - Change task type (email → call)
   - Change task title/content
   - Add conditions (only fire if niche = "Plumber")
5. **Add new steps** - Drag in additional actions
6. **Remove steps** - Delete what doesn't work
7. **Reorder steps** - Change the sequence
8. **Enable/disable** - Toggle workflow on/off

### What Admins Can Configure

| Customization | How | Example |
|---------------|-----|---------|
| **Add steps** | Drag "Create Record" action onto canvas | Add 5th follow-up |
| **Remove steps** | Delete action from canvas | Remove "Final Touch" |
| **Change timing** | Edit Delay action | Change day 3 → day 5 |
| **Change task type** | Edit CREATE_RECORD field value | Email → Call |
| **Add conditions** | Insert Filter action | Only for Plumber niche |
| **Change trigger** | Edit trigger settings | Fire on different stage |
| **Disable workflow** | Toggle switch | Pause all automation |

### Seeded Workflows Are Starting Points

The default playbooks seeded on workspace init are **templates, not fixed**:
- "Partner Outreach Playbook" (day 0, 3, 7, 14) - Admin can change to any schedule
- "Hot Lead Alert" (on WARM stage) - Admin can change trigger or actions

**Each playbook will evolve over time** as admins learn what works for their business.

---

## CURRENT IMPLEMENTATION (What Was Built - Needs Refactor)

### What Was Implemented
1. **Opportunity stages replaced** with partner pipeline: IMPORTED → OUTREACH_ACTIVE → ENGAGED → WARM → MEETING → ACTIVE_PARTNER → DORMANT → DO_NOT_CONTACT
2. **PlaybookModule** created with event listener pattern (not using Twenty's workflow engine)
3. **Auto-task creation** when Opportunity moves to OUTREACH_ACTIVE (4 tasks at Day 0, 3, 7, 14)
4. **Hot lead task** when Opportunity moves to WARM

### Key Files Created
```
packages/twenty-server/src/modules/voltcrm/
├── voltcrm.module.ts                                    # Parent module
└── playbook/
    ├── playbook.module.ts                               # NestJS module
    ├── listeners/opportunity-stage-change.listener.ts   # Event listener
    ├── services/playbook-executor.service.ts            # Task creation logic
    ├── types/playbook.types.ts                          # TypeScript types
    └── constants/outreach-cadence.constants.ts          # Cadence config
```

### Key Files Modified
- `packages/twenty-server/src/modules/opportunity/standard-objects/opportunity.workspace-entity.ts` - Stage options
- `packages/twenty-server/src/modules/modules.module.ts` - Added VoltcrmModule

### Important Patterns for PR4/PR5
- Use `@OnDatabaseBatchEvent('objectName', DatabaseEventAction.UPDATED)` for listening to entity changes
- Use `GlobalWorkspaceOrmManager.getRepository()` with `shouldBypassPermissionChecks: true` for system operations
- Use `buildSystemAuthContext(workspaceId)` for auth context
- Tasks are linked to entities via `TaskTarget` records (taskId + opportunityId/companyId/personId)

### Stage Values (For Reference)
```typescript
'IMPORTED' | 'OUTREACH_ACTIVE' | 'ENGAGED' | 'WARM' | 'MEETING' | 'ACTIVE_PARTNER' | 'DORMANT' | 'DO_NOT_CONTACT'
```

---

## Objective

Configure the Partner Pipeline stages on the Opportunity object and create workflow automation that generates task cadences when a deal enters "Outreach Active" stage.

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

**Stop condition:** If PR1 is not merged, do not proceed. Update status to `BLOCKED` and notify user.

### Phase 1: Preflight Check

```bash
# 1. Ensure clean working directory
git status

# 2. Create branch from latest staging
git checkout staging
git pull origin staging
git checkout -b feat/voltcrm-pipeline-workflows

# 3. Verify data model exists
ls packages/twenty-server/src/modules/voltcrm/
# Should see: asset/, proof-pack/, niche-template/, message-draft/, import-batch/
```

### Phase 2: Research Workflow Patterns

Study these files to understand Twenty's workflow engine:

```
# Workflow trigger types:
packages/twenty-server/src/modules/workflow/workflow-trigger/types/workflow-trigger.type.ts

# Database event trigger:
packages/twenty-server/src/modules/workflow/workflow-trigger/automated-trigger/listeners/

# Workflow actions:
packages/twenty-server/src/modules/workflow/workflow-executor/workflow-actions/

# Task creation action:
packages/twenty-server/src/modules/workflow/workflow-executor/workflow-actions/record-crud/create-record.workflow-action.ts

# Delay action:
packages/twenty-server/src/modules/workflow/workflow-executor/workflow-actions/delay/delay.workflow-action.ts

# Opportunity entity (for stage field):
packages/twenty-server/src/modules/opportunity/standard-objects/opportunity.workspace-entity.ts
```

### Phase 3: Implementation

#### Step 3.1: Extend Opportunity Stages

**File:** `packages/twenty-server/src/modules/opportunity/standard-objects/opportunity.workspace-entity.ts`

**CAUTION:** This is in the CAUTION zone. Make minimal changes.

Find the `stage` field and update the options:

```typescript
@WorkspaceField({
  standardId: OPPORTUNITY_STANDARD_FIELD_IDS.stage,
  type: FieldMetadataType.SELECT,
  label: msg`Stage`,
  description: msg`Opportunity stage`,
  icon: 'IconProgressCheck',
  options: [
    { value: 'IMPORTED', label: 'Imported', position: 0, color: 'gray' },
    { value: 'OUTREACH_ACTIVE', label: 'Outreach Active', position: 1, color: 'blue' },
    { value: 'ENGAGED', label: 'Engaged', position: 2, color: 'purple' },
    { value: 'WARM', label: 'Warm', position: 3, color: 'orange' },
    { value: 'MEETING', label: 'Meeting', position: 4, color: 'yellow' },
    { value: 'ACTIVE_PARTNER', label: 'Active Partner', position: 5, color: 'green' },
    { value: 'DORMANT', label: 'Dormant', position: 6, color: 'gray' },
    { value: 'DO_NOT_CONTACT', label: 'Do Not Contact', position: 7, color: 'red' },
  ],
  defaultValue: "'IMPORTED'",
})
stage: string;
```

#### Step 3.2: Create Playbook Workflow Service

**File:** `packages/twenty-server/src/modules/voltcrm/playbook/playbook.service.ts`

```bash
mkdir -p packages/twenty-server/src/modules/voltcrm/playbook
```

Create a service that:
1. Listens for Opportunity stage changes
2. When stage changes to "OUTREACH_ACTIVE", creates task cadence
3. Links tasks to the Opportunity, Company, and Contact

**Cadence to create:**
| Day | Task |
|-----|------|
| 0 | Initial Email |
| 3 | Follow-up Call |
| 7 | Second Email |
| 14 | Final Touch |

#### Step 3.3: Create Playbook Module

**File:** `packages/twenty-server/src/modules/voltcrm/playbook/playbook.module.ts`

Register the service and any event listeners.

#### Step 3.4: Create Workflow Template (Seed Data)

**File:** `packages/twenty-server/src/modules/voltcrm/playbook/seeds/outreach-playbook.seed.ts`

Create seed data for the default outreach playbook workflow that can be imported.

#### Step 3.5: Create "Warm Lead" Notification

When stage changes to "WARM":
- Send notification to workspace owner
- Or create a high-priority task for sales follow-up

### Phase 4: Testing

```bash
# 1. TypeScript compilation
npx nx typecheck twenty-server

# 2. Lint check
npx nx lint twenty-server --fix

# 3. Run unit tests
npx nx test twenty-server --testPathPattern=playbook

# 4. Manual testing (requires running app):
# - Create an Opportunity
# - Move to "Outreach Active" stage
# - Verify 4 tasks created with correct due dates
# - Move to "Warm" stage
# - Verify notification triggered
```

### Phase 5: Review

```
/review
```

Check for:
- [ ] Minimal changes to Opportunity entity (only stage options)
- [ ] Playbook logic in VoltCRM safe zone
- [ ] No hardcoded user IDs or workspace IDs
- [ ] Tasks properly linked via TaskTarget
- [ ] Due dates calculated correctly

### Phase 6: Commit & Push

```bash
git add .
git commit -m "feat(voltcrm): add pipeline stages and playbook workflows

- Extend Opportunity with partner pipeline stages
- Create playbook service for outreach cadence automation
- Auto-create task sequence on 'Outreach Active' stage
- Add warm lead notification on 'Warm' stage

Part of PRD V1B - Local B2B Outreach CRM"

git push -u origin feat/voltcrm-pipeline-workflows
```

### Phase 7: Update Status

1. Update this file's Status to `REVIEW`
2. Update `docs/prd/README.md` status table
3. Commit status updates

---

## Files to Create

| File | Purpose |
|------|---------|
| `packages/twenty-server/src/modules/voltcrm/playbook/playbook.module.ts` | Playbook NestJS module |
| `packages/twenty-server/src/modules/voltcrm/playbook/playbook.service.ts` | Playbook automation logic |
| `packages/twenty-server/src/modules/voltcrm/playbook/listeners/opportunity-stage-change.listener.ts` | Event listener |
| `packages/twenty-server/src/modules/voltcrm/playbook/seeds/outreach-playbook.seed.ts` | Seed data |

## Files to Modify

| File | Changes |
|------|---------|
| `packages/twenty-server/src/modules/opportunity/standard-objects/opportunity.workspace-entity.ts` | Update stage options |
| `packages/twenty-server/src/modules/voltcrm/voltcrm.module.ts` | Import PlaybookModule |

---

## Acceptance Criteria

- [ ] Opportunity has 8 partner pipeline stages
- [ ] Moving to "Outreach Active" creates 4 scheduled tasks
- [ ] Tasks are linked to Opportunity, Company, Contact
- [ ] Moving to "Warm" triggers notification
- [ ] Bi-directional stage movement works (can move backwards)
- [ ] TypeScript compiles without errors
- [ ] Lint passes
- [ ] Unit tests pass

---

## Playbook Task Cadence Detail

```
Day 0:  "Initial Email"     - type: EMAIL
Day 3:  "Follow-up Call"    - type: CALL
Day 7:  "Second Email"      - type: EMAIL
Day 14: "Final Touch"       - type: EMAIL (or MAILER)
```

Each task should include:
- Title with the contact/company name
- Due date calculated from enrollment date
- Status: TODO
- Linked to: Opportunity, Company (via taskTargets)

---

## Troubleshooting

### Tasks not being created
1. Check workflow trigger is properly registered
2. Verify DATABASE_EVENT listener is active
3. Check logs for errors: `railway logs --service twenty-volt-github`

### Wrong due dates
Ensure timezone handling is correct. Use UTC for calculations.

### Notification not sent
Verify notification service is configured and user preferences allow notifications.

---

## Reference Links

- [Workflow Engine Architecture](../../IMPLEMENTATION-PLAN.md#phase-2-partner-pipeline--playbook-workflows)
- [Opportunity Entity](../../../packages/twenty-server/src/modules/opportunity/standard-objects/opportunity.workspace-entity.ts)
- [Original PRD - Module B](../PRD-V1B.md#module-b--partner-pipeline--playbooks-cadences)

---

# REFACTOR WORKFLOW (NEW - December 2024)

## Objective

Convert the hidden PlaybookModule to real Workflow records that appear in Twenty's Settings → Workflows UI.

---

## AGENT WORKFLOW (Refactor)

### Phase 0: Research Twenty's Workflow System

Study these files to understand how to create workflows programmatically:

```
# Workflow entities:
packages/twenty-server/src/modules/workflow/common/standard-objects/workflow.workspace-entity.ts
packages/twenty-server/src/modules/workflow/common/standard-objects/workflow-version.workspace-entity.ts
packages/twenty-server/src/modules/workflow/common/standard-objects/workflow-run.workspace-entity.ts

# Workflow triggers:
packages/twenty-server/src/modules/workflow/workflow-trigger/types/workflow-trigger.type.ts
packages/twenty-server/src/modules/workflow/workflow-trigger/automated-trigger/

# Workflow actions (especially CREATE_RECORD):
packages/twenty-server/src/modules/workflow/workflow-executor/workflow-actions/
```

**Key Questions to Answer:**
1. How is `WorkflowVersion.trigger` JSON structured for DATABASE_EVENT triggers?
2. How is `WorkflowVersion.steps` JSON structured for CREATE_RECORD actions?
3. How do existing workflows get seeded on workspace creation?

### Phase 1: Create Workflow Seeder

**File:** `packages/twenty-server/src/modules/voltcrm/playbook/services/playbook-workflow-seeder.service.ts`

Create a service that seeds these workflows on workspace initialization:

**Workflow 1: "Partner Outreach Playbook"**
```typescript
{
  name: "Partner Outreach Playbook",
  trigger: {
    type: "DATABASE_EVENT",
    settings: {
      eventName: "opportunity.updated",
      objectType: "opportunity",
      condition: { stage: { eq: "OUTREACH_ACTIVE" } }
    }
  },
  steps: [
    {
      type: "CREATE_RECORD",
      objectType: "task",
      data: { title: "Initial Email - {{opportunity.name}}", dueAt: "{{now}}" }
    },
    {
      type: "CREATE_RECORD",
      objectType: "task",
      data: { title: "Follow-up Call - {{opportunity.name}}", dueAt: "{{now + 3 days}}" }
    },
    {
      type: "CREATE_RECORD",
      objectType: "task",
      data: { title: "Second Email - {{opportunity.name}}", dueAt: "{{now + 7 days}}" }
    },
    {
      type: "CREATE_RECORD",
      objectType: "task",
      data: { title: "Final Touch - {{opportunity.name}}", dueAt: "{{now + 14 days}}" }
    }
  ]
}
```

**Workflow 2: "Hot Lead Alert"**
```typescript
{
  name: "Hot Lead Alert",
  trigger: {
    type: "DATABASE_EVENT",
    settings: {
      eventName: "opportunity.updated",
      objectType: "opportunity",
      condition: { stage: { eq: "WARM" } }
    }
  },
  steps: [
    {
      type: "CREATE_RECORD",
      objectType: "task",
      data: {
        title: "HOT LEAD: {{opportunity.name}}",
        dueAt: "{{now}}",
        status: "TODO"
      }
    }
  ]
}
```

### Phase 2: Remove Hidden Listener

**File to modify:** `packages/twenty-server/src/modules/voltcrm/playbook/listeners/opportunity-stage-change.listener.ts`

Either:
- Delete this file entirely, OR
- Keep it but make it conditional (only run if workflow doesn't exist)

### Phase 3: Hook into Workspace Initialization

Find where workspace initialization happens and add the workflow seeder:

```
# Look for workspace creation hooks:
packages/twenty-server/src/engine/core-modules/workspace/
packages/twenty-server/src/engine/core-modules/seed-manager/
```

### Phase 4: Testing

```bash
# TypeScript check
npx nx typecheck twenty-server

# Lint
npx nx lint twenty-server --fix

# Manual testing:
# 1. Create fresh workspace (or reset database)
# 2. Navigate to Settings → Workflows
# 3. Verify "Partner Outreach Playbook" appears
# 4. Verify "Hot Lead Alert" appears
# 5. Test enabling/disabling workflows
# 6. Test that workflow triggers when Opportunity stage changes
```

### Phase 5: Commit

```bash
git checkout staging
git pull origin staging
git checkout -b feat/voltcrm-visible-workflows
# ... make changes ...
git add .
git commit -m "refactor(voltcrm): convert playbooks to visible workflows

- Remove hidden OpportunityStageChangeListener
- Create PlaybookWorkflowSeeder service
- Seed 'Partner Outreach Playbook' workflow on workspace init
- Seed 'Hot Lead Alert' workflow on workspace init
- Users can now see, edit, and disable playbooks in Settings → Workflows

Fixes UX issue where automation was invisible to users."

git push -u origin feat/voltcrm-visible-workflows
```

---

## Acceptance Criteria (Refactor) - ✅ COMPLETE

### Visibility
- [x] Hidden listener removed or disabled
- [x] "Partner Outreach Playbook" appears in Settings → Workflows
- [x] "Hot Lead Alert" appears in Settings → Workflows

### Admin Customization (CRITICAL)
- [x] Admin can add new steps to playbook
- [x] Admin can remove steps from playbook
- [x] Admin can change step timing (days/hours/minutes)
- [x] Admin can change task types (email → call)
- [x] Admin can reorder steps
- [x] Admin can enable/disable workflows
- [x] Admin can edit workflow trigger conditions
- [x] Changes only affect NEW contacts (in-progress playbooks continue)

### Execution
- [x] Workflow execution creates tasks correctly
- [x] Existing functionality preserved (same tasks created)
- [ ] Task targets (Opportunity, Company) linked correctly *(Note: Task creation works; TaskTarget linking not yet verified)*

### Quality
- [x] TypeScript compiles without errors
- [x] Lint passes
- [ ] Unit tests for workflow seeding *(Deferred - seeder tested manually)*
