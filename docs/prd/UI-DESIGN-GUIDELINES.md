# VoltCRM UI Design Guidelines

> **For AI Agents:** Follow these patterns exactly to maintain UI consistency with Twenty CRM.

## Golden Rule

**NEVER invent new UI patterns.** Always use existing Twenty components and styling patterns.

---

## Component Library Locations

```
# Shared reusable components (USE THESE FIRST)
packages/twenty-ui/src/
├── components/     # Chip, Tag, Pill
├── display/        # Avatar, Icons, Typography, Banner
├── input/          # Buttons, Checkboxes, Radio, Select
├── layout/         # Card, Section
└── theme/          # Theme constants

# Application-specific patterns (REFERENCE THESE)
packages/twenty-front/src/modules/
├── ui/input/components/    # TextInput, Select, etc.
├── activities/tasks/       # TaskRow, TaskCard patterns
├── object-record/          # RecordCard, RecordTable, RecordDetail
```

---

## Styling Rules

### 1. Always Use Emotion Styled Components

```typescript
import styled from '@emotion/styled';

const StyledContainer = styled.div`
  // styles here
`;
```

### 2. Always Use Theme Variables

```typescript
// CORRECT - Use theme
const StyledCard = styled.div`
  background: ${({ theme }) => theme.background.secondary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  padding: ${({ theme }) => theme.spacing(3)};
  color: ${({ theme }) => theme.font.color.primary};
`;

// WRONG - Hardcoded values
const StyledCard = styled.div`
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 12px;
`;
```

### 3. Theme Reference

```typescript
// Spacing (4px base unit)
theme.spacing(1)  // 4px
theme.spacing(2)  // 8px
theme.spacing(3)  // 12px
theme.spacing(4)  // 16px

// Font
theme.font.size.xs    // 0.85rem
theme.font.size.sm    // 0.92rem
theme.font.size.md    // 1rem
theme.font.weight.regular  // 400
theme.font.weight.medium   // 500
theme.font.weight.semiBold // 600

// Colors
theme.font.color.primary    // Main text
theme.font.color.secondary  // Subdued text
theme.font.color.tertiary   // Hint text
theme.font.color.danger     // Error/warning

// Backgrounds
theme.background.primary    // Main background
theme.background.secondary  // Card background
theme.background.tertiary   // Hover state

// Borders
theme.border.color.medium   // Standard border
theme.border.color.strong   // Hover/active border
theme.border.radius.sm      // 4px
theme.border.radius.md      // 8px
```

---

## Component Patterns

### Cards

**Always use this pattern for cards:**

```typescript
const StyledCard = styled.div`
  background-color: ${({ theme }) => theme.background.secondary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  padding: ${({ theme }) => theme.spacing(3)};

  &:hover {
    border-color: ${({ theme }) => theme.border.color.strong};
  }
`;
```

**Reference:** `packages/twenty-front/src/modules/object-record/record-card/components/RecordCard.tsx`

### List Items / Rows

**Pattern for clickable rows:**

```typescript
const StyledRow = styled.div`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing(2)};
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.background.tertiary};
  }

  &[data-selected='true'] {
    background-color: ${({ theme }) => theme.accent.quaternary};
  }
`;
```

**Reference:** `packages/twenty-front/src/modules/activities/tasks/components/TaskRow.tsx`

### Buttons

**Use Twenty's Button component:**

```typescript
import { Button } from '@/ui/input/button/components/Button';

<Button
  title="Generate Draft"
  variant="primary"      // primary | secondary | tertiary
  accent="blue"          // default | blue | danger
  size="small"           // small | medium
  Icon={IconSparkles}
  onClick={handleClick}
/>
```

**Reference:** `packages/twenty-ui/src/input/button/components/Button/Button.tsx`

### Tags / Chips

**Use existing Tag/Chip components:**

```typescript
import { Tag } from '@/ui/display/tag/components/Tag';
import { Chip } from '@/ui/display/chip/components/Chip';

<Tag color="blue" text="Plumber" />
<Chip label="Email" variant="highlighted" size="small" />
```

### Form Inputs

**Use Twenty's input components:**

```typescript
import { TextInput } from '@/ui/input/components/TextInput';
import { Select } from '@/ui/input/components/Select';

<TextInput
  label="Asset Name"
  value={name}
  onChange={setName}
  placeholder="Enter name..."
/>

<Select
  dropdownId="niche-select"
  label="Niche"
  options={nicheOptions}
  value={selectedNiche}
  onChange={setSelectedNiche}
/>
```

### Modals / Drawers

**Use Twenty's modal system:**

```typescript
import { Modal } from '@/ui/modal/components/Modal';

<Modal isOpen={isOpen} onClose={handleClose}>
  <Modal.Header>Title</Modal.Header>
  <Modal.Content>Content here</Modal.Content>
  <Modal.Footer>
    <Button title="Cancel" variant="secondary" onClick={handleClose} />
    <Button title="Confirm" variant="primary" onClick={handleConfirm} />
  </Modal.Footer>
</Modal>
```

---

## State Styling Patterns

### Selected State

```typescript
&[data-selected='true'] {
  background-color: ${({ theme }) => theme.accent.quaternary};
  border-color: ${({ theme }) => theme.color.blue};
}
```

### Disabled State

```typescript
opacity: ${({ disabled }) => (disabled ? 0.5 : 1)};
cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
pointer-events: ${({ disabled }) => (disabled ? 'none' : 'auto')};
```

### Error/Danger State

```typescript
color: ${({ hasError, theme }) =>
  hasError ? theme.font.color.danger : theme.font.color.primary};
border-color: ${({ hasError, theme }) =>
  hasError ? theme.color.red : theme.border.color.medium};
```

### Overdue/Past Due

```typescript
// For dates that are past due
color: ${({ isPast, theme }) =>
  isPast ? theme.font.color.danger : theme.font.color.secondary};
```

---

## Layout Patterns

### Page Layout

```typescript
const StyledPageContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledPageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing(4)};
`;

const StyledPageContent = styled.div`
  flex: 1;
  overflow-y: auto;
`;
```

### Grid Layout (for cards)

```typescript
const StyledGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: ${({ theme }) => theme.spacing(3)};
`;
```

### Flex Row with Gap

```typescript
const StyledRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing(2)};
`;
```

---

## Icons

**Always use Twenty's icon system:**

```typescript
import { IconSparkles, IconMail, IconPhone } from 'twenty-ui';

// Use as component
<IconSparkles size={16} />

// Use in Button
<Button Icon={IconSparkles} title="Generate" />
```

**Icon sizes:**
- Small: 14px or 16px
- Medium: 20px
- Large: 24px

---

## Typography

### Titles

```typescript
import { H2Title } from '@/ui/display/typography/components/H2Title';

<H2Title
  title="VA Today Queue"
  description="Tasks due today and overdue"
/>
```

### Text Truncation

```typescript
import { OverflowingTextWithTooltip } from '@/ui/display/tooltip/OverflowingTextWithTooltip';

<OverflowingTextWithTooltip text={longText} />
```

---

## DO NOT

1. **DO NOT** use inline styles
2. **DO NOT** hardcode colors, spacing, or font sizes
3. **DO NOT** create new button/input styles - use existing components
4. **DO NOT** use CSS modules or external CSS files
5. **DO NOT** use `!important`
6. **DO NOT** create inconsistent hover/focus states

---

## Quick Reference Files

When building UI, reference these files for patterns:

| Component Type | Reference File |
|----------------|----------------|
| Card | `twenty-front/src/modules/object-record/record-card/components/RecordCard.tsx` |
| Task Row | `twenty-front/src/modules/activities/tasks/components/TaskRow.tsx` |
| Button | `twenty-ui/src/input/button/components/Button/Button.tsx` |
| Input | `twenty-front/src/modules/ui/input/components/TextInput.tsx` |
| Select | `twenty-front/src/modules/ui/input/components/Select.tsx` |
| Tag | `twenty-ui/src/components/tag/Tag.tsx` |
| Modal | `twenty-front/src/modules/ui/modal/` |
| Theme | `twenty-ui/src/theme/constants/` |

---

## Example: Asset Card (Correct Pattern)

```typescript
import styled from '@emotion/styled';
import { Tag } from '@/ui/display/tag/components/Tag';
import { IconPhoto } from 'twenty-ui';

type AssetCardProps = {
  name: string;
  nicheTags: string[];
  status: 'DRAFT' | 'APPROVED';
  thumbnailUrl?: string;
  onClick: () => void;
};

const StyledCard = styled.div`
  background-color: ${({ theme }) => theme.background.secondary};
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  cursor: pointer;
  overflow: hidden;

  &:hover {
    border-color: ${({ theme }) => theme.border.color.strong};
  }
`;

const StyledThumbnail = styled.div`
  height: 120px;
  background-color: ${({ theme }) => theme.background.tertiary};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StyledContent = styled.div`
  padding: ${({ theme }) => theme.spacing(3)};
`;

const StyledName = styled.div`
  font-size: ${({ theme }) => theme.font.size.md};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  color: ${({ theme }) => theme.font.color.primary};
  margin-bottom: ${({ theme }) => theme.spacing(2)};
`;

const StyledTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing(1)};
`;

export const AssetCard = ({
  name,
  nicheTags,
  status,
  thumbnailUrl,
  onClick
}: AssetCardProps) => {
  return (
    <StyledCard onClick={onClick}>
      <StyledThumbnail>
        {thumbnailUrl ? (
          <img src={thumbnailUrl} alt={name} />
        ) : (
          <IconPhoto size={32} />
        )}
      </StyledThumbnail>
      <StyledContent>
        <StyledName>{name}</StyledName>
        <StyledTags>
          {nicheTags.map((tag) => (
            <Tag key={tag} color="gray" text={tag} />
          ))}
          <Tag
            color={status === 'APPROVED' ? 'green' : 'orange'}
            text={status}
          />
        </StyledTags>
      </StyledContent>
    </StyledCard>
  );
};
```

This example follows all Twenty patterns: Emotion styled-components, theme variables, existing Tag component, proper hover states, and correct spacing.
