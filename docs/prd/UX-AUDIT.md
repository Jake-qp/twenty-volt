# VoltCRM UI/UX Audit Report

**Date:** December 2024
**Status:** ✅ COMPLETE - Documentation Updated
**Purpose:** Assess whether UI/UX is intuitive and complete before continuing development

---

## Action Items Completed

| Item | Status | Where Documented |
|------|--------|------------------|
| Admin workflow customization | ✅ Clarified | PR2-pipeline-workflows.md |
| VA playbook visibility | ✅ Specified | PR5-va-queue.md (PlaybookInfoCard) |
| VA future tasks view | ✅ Specified | PR5-va-queue.md (FutureTasksList) |
| Implementation order | ✅ Updated | README.md |
| PRD clarification | ✅ Updated | PRD-V1B.md |

---

## Executive Summary

**The VA execution experience is well-designed**, but **admin configuration is critically incomplete**. Specifically:

| Area | Status | Verdict |
|------|--------|---------|
| VA Task Queue | ✅ Well-specified | Ready for implementation |
| AI Draft Generation | ✅ Well-specified | Implemented |
| Asset Library | ✅ Implemented | Complete |
| Proof Pack Management | ✅ Implemented | Complete |
| **Playbook Configuration** | ❌ NO UI | **BLOCKER** |
| **Playbook Visibility** | ❌ NO UI | **HIGH** gap |
| NicheTemplate Editing | ⚠️ Generic pages only | Needs attention |

---

## Critical Finding: Playbook Configuration

### The Problem

The PRD mentions playbook workflows (day 0, day 3, day 7, day 14 tasks) **5+ times** as a core feature, but there is **zero UI specification** for how admins:
- Create playbooks
- Configure task timing
- Edit what happens at each step
- Preview automation before it runs
- Enable/disable playbooks

### Current State

The PR2 implementation used **hidden event listeners** that:
- Users can't see in the UI
- Users can't edit or customize
- Creates tasks programmatically without visibility

### The Solution: Twenty's Workflow Builder

**Good news:** Twenty already has a **full visual workflow builder** that users can access at Settings → Workflows.

The workflow builder supports:
- Trigger configuration (when stage changes to X)
- Action steps (create record, send email, etc.)
- **Delay actions** with configurable days/hours/minutes/seconds
- Visual drag-and-drop canvas
- Enable/disable toggles

**If we properly implement the PR2 refactor** (convert hidden listeners to real Workflow records), then:
1. Playbooks will appear in Settings → Workflows
2. Admins can edit step timing through Twenty's built-in UI
3. Admins can enable/disable playbooks
4. Execution history is tracked

---

## Gap Analysis by User Role

### Admin User Gaps

| Feature | Current State | Gap | Fix Required |
|---------|---------------|-----|--------------|
| Create playbook | Not possible | Cannot create automation | PR2 refactor + seeding |
| Edit playbook timing | Not possible | Can't change day 1→day 3 | PR2 refactor enables this |
| See all workflows | Hidden | No visibility | PR2 refactor shows in UI |
| Disable playbook | Not possible | No control | PR2 refactor enables this |
| Edit NicheTemplate | Generic Twenty list | Works but not optimized | Low priority |
| Preview template output | Not available | Can't see final message | Future enhancement |

### VA User Gaps

| Feature | Current State | Gap | Fix Required |
|---------|---------------|-----|--------------|
| See today's tasks | Designed in PR5 | Ready to implement | PR5 implementation |
| Generate draft | Implemented | Working | ✅ Complete |
| See scheduled tasks | NOT available | VA doesn't know what's coming | **NEW: Add playbook visibility** |
| Mark outcome | Designed in PR5 | Ready to implement | PR5 implementation |
| See playbook context | NOT available | VA doesn't know why task exists | **NEW: Add playbook info card** |

---

## Recommended Changes

### MUST FIX Before V1

#### 1. Complete PR2 Refactor (Visible Workflows)

Convert hidden automation to real Workflow records that:
- Appear in Settings → Workflows
- Can be edited by admins
- Show execution history

This is **already documented** in PR2-pipeline-workflows.md under "REFACTOR WORKFLOW" section.

#### 2. Add "Playbook Info" to Task Detail (NEW)

When viewing a task created by a playbook, show:
```
┌─────────────────────────────────────┐
│ 📋 Part of: Partner Outreach Playbook│
│ Step 2 of 4                          │
│ ─────────────────────────────────── │
│ Next: "Second Email" in 4 days       │
│ After: "Final Touch" in 11 days      │
└─────────────────────────────────────┘
```

This gives VA visibility into what's scheduled.

**Add to PR5:** Include `PlaybookInfoCard` component in task detail drawer.

#### 3. Seed Default Workflows on Workspace Init

Ensure "Partner Outreach Playbook" and "Hot Lead Alert" workflows are auto-created:
- Appear immediately in Settings → Workflows
- Pre-configured with day 0, 3, 7, 14 delays
- Admins can modify timing from day 1

This is **already documented** in PR2 refactor section.

---

### SHOULD FIX Before V1

#### 4. Add "Future Tasks" View for Contact/Opportunity

In contact or opportunity detail, show upcoming scheduled tasks:
```
┌─────────────────────────────────────┐
│ 📅 Scheduled Tasks                   │
│ ─────────────────────────────────── │
│ Dec 22 - Follow-up Call              │
│ Dec 28 - Second Email                │
│ Jan 4  - Final Touch                 │
└─────────────────────────────────────┘
```

**Add to PR5:** Query tasks with dueDate > now for this opportunity.

#### 5. Document NicheTemplate Slots

Add help text in NicheTemplate edit form showing:
- Available slots: `{{OpeningLine}}`, `{{ProofBlock}}`, `{{CTA}}`
- Character limits
- Example template

Can be done with Twenty's generic form + custom field descriptions.

---

### CAN DEFER to V2

| Feature | Reason |
|---------|--------|
| Batch task operations | VA throughput optimization |
| Template versioning | Edge case handling |
| Import history view | Import batch tracking |
| Advanced suppression rules | Auto-DNC from bounces |

---

## Updated PR Status

Based on this audit, here are recommended status changes:

| PR | Current Status | Recommended | Notes |
|----|----------------|-------------|-------|
| PR2 | NEEDS_REFACTOR | **IN_PROGRESS** | Priority #1 - enables admin workflow editing |
| PR4 | NOT_STARTED | NOT_STARTED | Wait for PR2 |
| PR5 | NOT_STARTED | **UPDATE SPEC** | Add playbook info card, future tasks |
| PR6 | SCOPE_CHANGED | SCOPE_CHANGED | Low priority |

---

## PR5 Specification Updates Needed

Add these components to PR5 task file:

### PlaybookInfoCard Component
- Show which playbook created this task
- Show position in sequence (step 2 of 4)
- Show what's coming next
- Link to workflow in Settings (admin only)

### FutureTasksList Component
- Show upcoming tasks for this contact/opportunity
- Filter by playbook or show all
- Include due dates
- Allow VA to see full schedule

### TaskDetailDrawer Updates
- Add PlaybookInfoCard in header area
- Show contact's full task timeline
- Indicate if task is part of automation

---

## User Flows Verified

### ✅ VA Daily Workflow
1. Open VA Queue (/voltcrm/va-queue) → See today's tasks
2. Click task → See task detail with contact info
3. Click "Generate Draft" → AI generates personalized message
4. Preview → Copy to clipboard
5. Mark outcome → Task complete, next task ready

**Status:** Well-designed, PR5 ready to implement

### ⚠️ Admin Playbook Setup (After PR2 Refactor)
1. Go to Settings → Workflows
2. See "Partner Outreach Playbook" pre-seeded
3. Click to edit → Visual workflow builder opens
4. Edit delay step → Change from 3 days to 5 days
5. Save → Automation updated for all new contacts

**Status:** Will work after PR2 refactor - no additional UI needed

### ❌ VA Playbook Awareness (NEEDS WORK)
1. VA sees task "Follow-up Call"
2. VA wonders: "Is there more scheduled after this?"
3. **CURRENT:** No way to know
4. **NEEDED:** PlaybookInfoCard shows "Step 2 of 4, next: Second Email in 4 days"

**Status:** Needs PR5 update

---

## Questions for User

1. **Playbook editing:** Is using Twenty's workflow builder sufficient, or do you want a simplified "Playbook Editor" specific to VoltCRM?

2. **VA visibility:** Do you want VA to see ALL scheduled tasks for a contact, or just tasks from the current playbook?

3. **Workflow seeding:** Should workflows be auto-created for all new workspaces, or is this a one-time setup for VoltCRM?

---

## Conclusion

The UI/UX will be **excellent and intuitive** after implementing the documented changes:

### Admin Experience
- ✅ **Playbook configuration:** Uses Twenty's built-in Workflow Builder
- ✅ **Full customization:** Add/remove steps, change timing, change task types, reorder steps
- ✅ **No custom UI needed:** Twenty's workflow canvas is sufficient

### VA Experience
- ✅ **PlaybookInfoCard:** Shows "Part of X playbook, Step 2 of 4" (added to PR5)
- ✅ **FutureTasksList:** Shows all scheduled tasks for contact (added to PR5)
- ✅ **Daily Queue:** Optimized task execution with outcomes

### Implementation Order
1. **PR2 Refactor** → Makes admin UX work (visible, customizable workflows)
2. **PR4** → AI personalization (draft generation)
3. **PR5 with updates** → Makes VA UX complete (playbook visibility, future tasks)
4. **PR6** → Import hooks (low priority)

### Documentation Updated
- `docs/prd/tasks/PR2-pipeline-workflows.md` - Admin customization section added
- `docs/prd/tasks/PR5-va-queue.md` - PlaybookInfoCard + FutureTasksList specs added
- `docs/prd/README.md` - Status table and implementation order updated
- `docs/prd/PRD-V1B.md` - Workflow customization clarified
