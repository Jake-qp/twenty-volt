# V1B PRD - Local B2B Outreach

## PRD 1B (v0.3) — Referral Partner Outreach CRM (Twenty Fork) + Proof Assets + AI Personalization

### Executive summary

PRD 1B is the **fastest path to revenue**: import the partner lists you already have (plumbers, HVAC, GCs, remodelers, etc.), run a **repeatable outreach cadence** driven by tasks, and make every message feel niche-specific using a **Proof Asset Library + AI-assisted personalization**.

This stays aligned with the VoltCRM foundation: fork Twenty CRM (Companies, Contacts, Deals, Tasks, Notes, pipelines, workflow automations) and use the workflow engine to create outreach tasks when a Deal enters a stage . The VA’s success metric remains: **95% inside the CRM, no spreadsheets** .

---

# 1) Goals and non-goals

## Goals (week-1)

1. Import CSV lists → dedupe/normalize → tag by niche/territory → enroll into playbooks.
2. VA executes outreach from a **single daily queue** (tasks) .
3. VA builds “proof assets” from ServiceTitan **manually** (copy/paste + upload photos) and reuses them in campaigns.
4. In an Email/Letter task, VA clicks **Generate Personalized Draft** and gets a recipient-specific draft (review + copy/paste into email platform).

## Explicit non-goals (still out of scope for 1B)

- **No in-platform email sending**
- **No ServiceTitan integration** (manual pull only for week-1)
- No building-manager / commercial property lead finder (later module)

---

# 2) Users

- **Owner / Sales Lead:** wants a warm partner list and to step in when a relationship becomes “Warm” .
- **VA:** runs daily tasks, logs outcomes, builds assets, generates drafts .
- **Admin/Tech:** imports lists, sets up niches/templates/playbooks, manages permissions.

---

# 3) Core marketing approach (what we’re optimizing for)

We are not “email blasting.” We are doing **relationship outreach** to local trade partners:

- niche-specific positioning (plumber language ≠ GC language)
- proof of relevant work (project outcomes, photos, testimonials)
- simple CTA (“Worth a quick call?” / “Want 2 examples we did for plumbers?”)
- multi-touch cadence (email + call + mailer + swag) consistent with the base workflow engine cadence

---

# 4) Product modules (1B scope)

## Module A — Partner List Import + Data Hygiene

**Must-have**

- CSV import for Companies + Contacts.
- Column mapping profiles saved per list type.
- Normalize: email/phone/address (light parsing).
- Dedupe (MVP rules): domain/email/phone + company name.

**Outputs**

- Clean Companies/Contacts tagged with:
    - `niche` (Plumber/HVAC/GC/Remodeler/…)
    - `territory` (city/zip/county)
    - `source_list` + `import_batch_id`

## Module B — Partner Pipeline + Playbooks (Cadences)

Use Deals as the "Partner Opportunity" and Twenty workflows to create tasks when stage changes.

**Pipeline stages (MVP)**

- Imported → Outreach Active → Engaged → Warm → Meeting → Active Partner → Dormant → Do Not Contact

**Playbook behavior**

- When Deal enters **Outreach Active**, create a cadence of tasks (email/call/mailer/etc.)
- When Deal becomes **Warm**, notify Owner

**Playbook Customization (Admin UX)**

Admins configure playbooks via **Settings → Workflows** using Twenty's built-in Workflow Builder:

| What Admins Can Customize | How |
|---------------------------|-----|
| Add/remove steps | Drag actions onto visual canvas |
| Change timing | Edit Delay action (days/hours/minutes) |
| Change task types | Edit CREATE_RECORD action field values |
| Add conditions | Insert Filter action (e.g., only for Plumber niche) |
| Reorder steps | Drag to reorder on canvas |
| Enable/disable | Toggle switch |

**Default playbooks are starting templates** — admins can fully customize based on what works for their business. No developer help required.

**VA Playbook Visibility**

VAs can see automation context in the task drawer:
- Which playbook created this task
- Step position (e.g., "Step 2 of 4")
- What's scheduled next for this contact

## Module C — Niche Asset Library (Proof)

A fast way for VA to turn past jobs into reusable “proof blocks.”

**Asset requirements**

- Structured fields: Title, niche tags, work tags, Problem/Fix/Outcome, city/state (optional), date (optional), source ref.
- **Attachment support (better UX):** assets can store photos/PDFs directly (upload + preview + download).
- Asset states: Draft / Approved (optional review gate).

**Proof Packs**

- Curated sets of 3–7 assets per niche + a default intro paragraph.

## Module D — Niche Templates (per trade)

Templates are not generic. Each niche gets its own “voice” and selling points.

**NicheTemplate requirements**

- `niche_tag`
- channel: Email / Letter
- subject template (optional)
- body template with slots:
    - `{{OpeningLine}}` (AI-generated)
    - `{{ProofBlock}}` (inserted from selected asset/pack)
    - `{{CTA}}` (AI-chosen from allowed list)
    - consistent signature/footer block

## Module E — AI Personalization (single-record, VA-in-the-loop)

Goal: avoid robotic copy/paste while keeping messages grounded and truthful.

**UX requirement (confirmed)**

- Add a **custom UI control** in the Email/Letter task drawer: **Generate Personalized Draft**.

**Behavior**

- Works **one contact at a time** (no bulk generation).
- Inputs: Contact + Company + Deal context, selected NicheTemplate, selected Proof Pack/assets.
- Output: Subject (optional), Opening line, Body plaintext, Assets used, and “what fields were used.”

**Storage**

- Save output as a **MessageDraft** record linked to the Task + Contact + Assets used.

**Guardrails**

- AI may only reference:
    - CRM fields present
    - Proof Asset content
    - approved boilerplate blocks
- No invented claims. No “I saw you on…” unless that data exists.

## Module F — VA Execution UX

**Must-have**

- VA “Today Queue” (due today + overdue) based on Tasks.
- Task completion logging + outcomes (select field): Sent / Left VM / No Answer / Interested / Not Interested / Wrong Contact / Needs Research.
- Deal stage quick-move from task context.

## Module G — Compliance + Suppression

**Must-have fields**

- Do Not Contact, Do Not Email, Do Not Mail, Reason, Date.
    
    **Rules**
    
- Suppressed contacts cannot be enrolled in playbooks.
- Suppressed contacts show warning in task drawer.

---

# 5) Data model (additions to Twenty)

## New custom objects

1. **Asset**
2. **ProofPack**
3. **NicheTemplate**
4. **MessageDraft**
5. **ImportBatch** (optional but helpful)

## Relationships (must-have)

- Task ↔ Contact (existing)
- Task ↔ Deal (existing)
- Task ↔ NicheTemplate (new relation)
- Task ↔ ProofPack (new relation)
- Task ↔ Asset(s) (new relation: selected proof)
- MessageDraft ↔ Task / Contact / Company / Deal / Asset(s)

---

# 6) Primary workflows (end-to-end)

## Workflow 1 — Import & tag list

Admin uploads CSV → mapping → dedupe → apply niche/territory/source tags.

## Workflow 2 — Create Deal + enroll into playbook

For selected Companies/Contacts, create Deals and move to **Outreach Active** → workflow engine creates tasks on schedule .

## Workflow 3 — VA executes tasks daily

VA completes tasks, logs outcomes, moves stage as needed. Success is “95% inside CRM” .

## Workflow 4 — VA builds proof assets (manual ServiceTitan pull)

Manager assigns “Create 10 plumber assets” task → VA creates Asset records + uploads attachments → (optional) mark Approved.

## Workflow 5 — VA generates and uses personalized draft

Inside an Email/Letter task:

1. select NicheTemplate (auto-default by niche)
2. select Proof Pack / Asset(s) (auto-suggest by niche/work tags)
3. click **Generate Personalized Draft**
4. review/edit
5. copy/paste to sending tool

---

# 7) Acceptance criteria (Definition of Done)

## Data + Setup

- Import at least 3 niche lists and create clean Companies/Contacts.
- Create at least 3 NicheTemplates (Plumber/HVAC/GC).

## Proof Assets

- Create 30+ Assets with attachments (photos/PDFs).
- Create at least 1 Proof Pack per niche.

## Outreach Execution

- Enroll 100 contacts into playbooks.
- VA can complete daily outreach from the CRM task queue with outcomes logged.

## AI Personalization

- From an Email/Letter task drawer, VA can generate a MessageDraft in one click.
- Draft is stored and linked to task + assets used.
- VA can copy/paste draft in under 60 seconds end-to-end.

---

# 8) Build plan (optimized for 1-week ship with AI coding agents)

## Must ship

- Custom objects + relations (Asset, ProofPack, NicheTemplate, MessageDraft)
- Asset attachments (upload/store/preview)
- Task drawer: template picker, proof picker, **Generate Draft button**, draft display + copy buttons
- Workflow cadence task creation (stage change → tasks)
- VA Today Queue + outcome logging
- Suppression fields + enrollment guard

## Should ship

- “Suggested Proof Pack” auto-selection by niche/work tags
- Asset approval toggle + filters

## Later

- In-platform email sending
- ServiceTitan API integration
- Advanced reporting

---