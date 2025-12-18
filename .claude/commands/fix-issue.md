---
allowed-tools: Read, Grep, Glob, Edit, Write, Bash, Task, mcp__github__*, mcp__context7__*
argument-hint: [issue-number]
description: Investigate and fix a GitHub issue
model: sonnet
---

Fix GitHub issue: $ARGUMENTS

## Workflow

### 1. FETCH ISSUE
Use MCP to get issue details:
```
mcp__github__get_issue with owner="Jake-qp", repo="twenty-volt", issue_number=<number>
```

### 2. UNDERSTAND
- Read the issue description and comments
- Identify the affected area of code
- Determine if this is a bug, feature, or enhancement

### 3. LOCATE CODE
- Use Grep/Glob to find relevant files
- Use Explore agent if the scope is unclear
- Check if the issue involves upstream code (CAUTION ZONE)

### 4. RESEARCH
If the fix involves library APIs:
- Use Context7 to verify correct patterns
- Don't guess at API signatures

### 5. REPRODUCE (if applicable)
- Understand how to reproduce the issue
- Consider writing a failing test first

### 6. IMPLEMENT FIX
- Make minimal changes to fix the issue
- Add regression test to prevent recurrence
- Follow project code principles

### 7. VERIFY
```bash
npx nx lint <package> --fix
npx nx test <package>
```

### 8. SUMMARIZE
Report:
- Root cause
- Fix applied
- Tests added
- Suggested commit message: `fix: <description> (closes #<issue>)`
