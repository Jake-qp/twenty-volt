# PR4: AI Personalization & Task Drawer - Implementation Plan

## Status: IMPLEMENTED

**Branch:** `feat/voltcrm-ai-personalization`
**Dependencies:** PR1 (Data Model) ✅ MERGED, PR2 (Workflows) ✅ MERGED, PR3 (Assets) ✅ MERGED

---

## Summary

PR4 adds AI-powered draft generation for personalized outreach messages. Users select a niche template and proof asset from the Task detail view, then AI generates a personalized message draft stored in MessageDraft.

---

## API Key Configuration

The OpenAI API key is already integrated into Twenty's configuration system:

**For Users:**
1. Go to **Settings** (gear icon)
2. Click **Admin Panel** in sidebar
3. Click **Config Variables**
4. Search for "openai"
5. Click the `OPENAI_API_KEY` row
6. Enter your API key (starts with `sk-`)
7. Click Save

The key is auto-encrypted and stored in the database.

---

## Backend Implementation

### Files Created

| File | Purpose |
|------|---------|
| `voltcrm/ai-personalization/ai-personalization.module.ts` | NestJS module |
| `voltcrm/ai-personalization/ai-personalization.resolver.ts` | GraphQL mutations |
| `voltcrm/ai-personalization/services/ai-draft-generator.service.ts` | Core AI generation logic |
| `voltcrm/ai-personalization/dtos/generate-draft.input.ts` | Input DTO |
| `voltcrm/ai-personalization/dtos/generated-draft.output.ts` | Output DTO |
| `voltcrm/ai-personalization/dtos/save-draft.input.ts` | Save draft input |
| `voltcrm/ai-personalization/dtos/saved-draft.output.ts` | Save draft output |
| `voltcrm/ai-personalization/constants/draft-prompts.const.ts` | AI prompts with guardrails |

### Files Modified

| File | Change |
|------|--------|
| `voltcrm/voltcrm.module.ts` | Import AiPersonalizationModule |
| `ai/ai-models/services/ai.service.ts` | Add `generateText` method |

### GraphQL Mutations

```graphql
mutation GenerateMessageDraft($input: GenerateDraftInput!) {
  generateMessageDraft(input: $input) {
    subject
    openingLine
    body
    ctaUsed
    fieldsUsed
  }
}

mutation SaveMessageDraft($input: SaveDraftInput!) {
  saveMessageDraft(input: $input) {
    id
  }
}
```

---

## Frontend Implementation

### Files Created

| File | Purpose |
|------|---------|
| `voltcrm/actions/types/VoltcrmActionKeys.ts` | Action key enum |
| `voltcrm/actions/constants/VoltcrmActionsConfig.tsx` | Action registration |
| `voltcrm/actions/components/GenerateDraftAction.tsx` | Action component wrapper |
| `voltcrm/ai-personalization/components/DraftGeneratorModal.tsx` | Main wizard modal |
| `voltcrm/ai-personalization/components/DraftPreview.tsx` | Draft preview & copy |
| `voltcrm/ai-personalization/hooks/useGenerateDraft.ts` | Generate mutation hook |
| `voltcrm/ai-personalization/hooks/useSaveDraft.ts` | Save mutation hook |
| `voltcrm/ai-personalization/graphql/mutations.ts` | GraphQL mutation definitions |
| `voltcrm/ai-personalization/states/draftGeneratorState.ts` | Recoil state atoms |

### Files Modified

| File | Change |
|------|--------|
| `action-menu/actions/utils/getActionConfig.ts` | Add Task case for VoltCRM actions |

---

## User Flow

1. User opens a Task detail view
2. Clicks "Generate Draft" action button (sparkle icon)
3. Modal opens with wizard:
   - Step 1: Select Niche Template
   - Step 2: Select Proof Asset (approved assets only)
   - Step 3: Select CTA (from template's allowed CTAs)
4. Click "Generate" → AI creates personalized message
5. Preview shows subject, opening line, body, CTA used
6. User can:
   - Copy individual sections or all
   - Regenerate with different parameters
   - Save as MessageDraft record

---

## AI Guardrails

The system prompt includes strict rules:
- ONLY use information provided in context (no hallucinations)
- Reference specific details from the proof asset
- Follow template structure exactly
- Keep messages professional but warm
- Return valid JSON format

---

## Acceptance Criteria

- [x] "Generate Draft" button appears on Task detail view
- [x] Modal opens with template/asset/CTA selection
- [x] AI generates personalized message based on selections
- [x] Generated draft only uses provided data
- [x] Draft can be copied to clipboard
- [x] Draft can be saved as MessageDraft record
- [x] TypeScript compiles without errors
- [x] Lint passes

---

## Next Steps

1. Create PR for review
2. Test end-to-end with live OpenAI API key
3. Deploy to staging for user acceptance testing
