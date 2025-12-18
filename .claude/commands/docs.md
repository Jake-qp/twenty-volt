---
allowed-tools: mcp__context7__*
argument-hint: [library] [topic]
description: Fetch up-to-date documentation for a library using Context7
model: haiku
---

Fetch documentation for: $ARGUMENTS

## Usage Examples
- `/project:docs react hooks`
- `/project:docs nestjs modules`
- `/project:docs typeorm relations`
- `/project:docs recoil selectors`
- `/project:docs emotion theming`

## Workflow

### 1. RESOLVE LIBRARY ID
```
mcp__context7__resolve-library-id with libraryName="<library>"
```

### 2. FETCH DOCUMENTATION
```
mcp__context7__get-library-docs with context7CompatibleLibraryID="<id>" topic="<topic>"
```

### 3. PRESENT KEY INFORMATION
Extract and present:
- Relevant API signatures
- Usage patterns
- Code examples
- Common pitfalls

## Priority Libraries for This Project

| Library | Common Topics |
|---------|---------------|
| React 18 | hooks, suspense, transitions, context |
| NestJS | modules, guards, interceptors, pipes |
| TypeORM | entities, migrations, relations, querybuilder |
| Recoil | atoms, selectors, effects, async |
| GraphQL Yoga | resolvers, subscriptions, context |
| Emotion | styled, css, theming, keyframes |
| BullMQ | queues, workers, jobs, events |

## Why This Matters
Using Context7 prevents:
- Hallucinating non-existent APIs
- Using deprecated patterns
- Outdated code examples
- Wrong method signatures
