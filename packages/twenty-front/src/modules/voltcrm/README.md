# VoltCRM Frontend Modules

This directory contains **fork-specific frontend modules** for VoltCRM.

## Why This Directory Exists

This is a **SAFE ZONE** for VoltCRM customizations. Code here:
- Will NOT conflict with upstream twentyhq/twenty updates
- Is isolated from core Twenty UI components
- Can be safely developed without merge conflict concerns

## Guidelines

### DO
- Create new React components here for VoltCRM-specific features
- Import and use upstream components (don't modify them)
- Create VoltCRM-specific Recoil atoms/selectors here
- Add tests and stories alongside components

### DON'T
- Move upstream components here
- Modify files outside this directory for VoltCRM features
- Create dependencies that upstream code relies on

## Structure

```
voltcrm/
├── feature-name/
│   ├── components/
│   │   ├── FeatureComponent.tsx
│   │   └── FeatureComponent.test.tsx
│   ├── hooks/
│   │   └── useFeature.ts
│   ├── states/
│   │   └── featureState.ts
│   └── graphql/
│       └── featureQueries.ts
```

## Code Conventions

Follow Twenty's code principles:
- **Functional components only** (no classes)
- **Named exports only** (no default exports)
- **Types over interfaces**
- **No 'any' type**
- **Emotion for styling**
- **Recoil for state**

## Example Component

```typescript
// VoltcrmSettings.tsx
import styled from '@emotion/styled';
import { useRecoilState } from 'recoil';
import { voltcrmSettingsState } from '../states/voltcrmSettingsState';

const StyledContainer = styled.div`
  padding: ${({ theme }) => theme.spacing(4)};
`;

export const VoltcrmSettings = () => {
  const [settings, setSettings] = useRecoilState(voltcrmSettingsState);

  return (
    <StyledContainer>
      {/* VoltCRM-specific settings UI */}
    </StyledContainer>
  );
};
```

## Example State

```typescript
// voltcrmSettingsState.ts
import { atom } from 'recoil';

export type VoltcrmSettings = {
  featureEnabled: boolean;
};

export const voltcrmSettingsState = atom<VoltcrmSettings>({
  key: 'voltcrmSettingsState',
  default: {
    featureEnabled: false,
  },
});
```
