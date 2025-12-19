---
allowed-tools: Read, Grep, Glob, Edit, Write, Bash, Task, mcp__context7__*
description: Plan and implement a new feature using TDD
model: sonnet
---

Implement the feature: $ARGUMENTS

## Workflow

### 1. PREFLIGHT CHECK
First, determine where this feature should live:
- Is it VoltCRM-specific? → Create in `packages/*/src/modules/voltcrm/`
- Is it a modification to upstream code? → Document why and proceed carefully

### 2. RESEARCH
- Use Explore agent to find related existing code
- Check existing patterns in the target directory
- Use Context7 to get current documentation for relevant libraries

### 3. DOCUMENTATION CHECK
Before implementing, fetch docs for libraries you'll use:
- React patterns: `mcp__context7__resolve-library-id` → `mcp__context7__get-library-docs`
- NestJS patterns: Same process
- Any other library in the stack

### 4. PLAN
Create a brief implementation plan:
- List files to create/modify
- Identify test requirements
- Note any upstream conflict risks

### 5. TEST FIRST (TDD)
- Write failing tests for expected behavior
- Tests go in same directory with `.test.ts` or `.spec.ts` extension

### 6. IMPLEMENT
- Write minimal code to pass tests
- Follow project principles:
  - Functional components only (no classes)
  - Named exports only (no default exports)
  - No 'any' types
  - Use Recoil for state, Emotion for styling

### 7. VERIFY
Run after implementation:
```bash
npx nx lint <package> --fix
npx nx typecheck <package>
npx nx test <package>
```

### 8. SUMMARIZE
Report:
- Files created/modified
- Tests added
- Any upstream conflict risks
- Suggested commit message

---

## Before Committing

**Local testing is REQUIRED before committing:**

1. Ensure `/project:dev` is running (or run `/project:dev status` to check)
2. Manually verify the feature works at http://localhost:3001
3. Run `/project:test` to ensure all tests pass
4. Only then proceed with `/commit`

**Do NOT push to staging without local verification.**
