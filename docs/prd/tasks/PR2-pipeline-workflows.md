# PR2: Pipeline & Playbook Workflows

## Metadata
- **Status:** `MERGED`
- **Branch:** `feat/voltcrm-pipeline-workflows`
- **PR:** #4 (merged to staging)
- **Merge Commit:** `96065ff2a98fbe8dad3702e4a39d2422f550951a`
- **Depends On:** PR1 (Data Model) - MERGED
- **Blocks:** PR4, PR5
- **Estimated Scope:** ~5 files to create/modify

---

## IMPLEMENTATION NOTES (For Future Agents)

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
