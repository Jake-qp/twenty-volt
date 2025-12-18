# PR6: CSV Import Module

## Metadata
- **Status:** `NOT_STARTED`
- **Branch:** `feat/voltcrm-csv-import`
- **Depends On:** PR1 (Data Model) - MUST BE MERGED
- **Blocks:** None
- **Estimated Scope:** ~10 backend files, ~10 frontend files

---

## Objective

Build the CSV import system for partner lists:
- Multi-step import wizard
- Column mapping with saved profiles
- Data normalization (email, phone, address)
- Deduplication with preview
- Tag assignment (niche, territory, source)

---

## AGENT WORKFLOW

Execute these phases in order. Do not skip steps.

### Phase 0: Dependency Check

```bash
# Verify PR1 is merged into staging
git fetch origin
git log origin/staging --oneline | head -10

# Look for: "feat(voltcrm): add data model"
# If not found, STOP
```

**Stop condition:** If PR1 is not merged, do not proceed. Update status to `BLOCKED`.

### Phase 1: Preflight Check

```bash
# 1. Ensure clean working directory
git status

# 2. Create branch from latest staging
git checkout staging
git pull origin staging
git checkout -b feat/voltcrm-csv-import

# 3. Verify ImportBatch entity exists
ls packages/twenty-server/src/modules/voltcrm/import-batch/
```

### Phase 2: Research Patterns

Check if Twenty has existing import functionality:
```
# Search for existing import code:
grep -r "import" --include="*.ts" packages/twenty-server/src/engine/core-modules/ | grep -i csv
grep -r "spreadsheet" packages/twenty-server/src/

# File upload patterns:
packages/twenty-server/src/engine/core-modules/file/

# Data creation patterns:
packages/twenty-server/src/modules/company/
packages/twenty-server/src/modules/person/
```

**Use Context7:**
```
/docs nestjs file upload
/docs csv parsing typescript
```

### Phase 3: Backend Implementation

#### Step 3.1: Create CSV Import Directory

```bash
mkdir -p packages/twenty-server/src/modules/voltcrm/csv-import/{services,resolvers,dtos}
```

#### Step 3.2: Create CSV Parser Service

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/csv-parser.service.ts`

Service to:
- Parse CSV file buffer
- Detect delimiter (comma, semicolon, tab)
- Extract headers
- Return rows as objects
- Handle encoding issues (UTF-8, etc.)

```typescript
@Injectable()
export class CsvParserService {
  parseFile(buffer: Buffer): {
    headers: string[];
    rows: Record<string, string>[];
    rowCount: number;
  } {
    // Use csv-parse or papaparse library
  }

  previewFile(buffer: Buffer, limit: number = 10): {
    headers: string[];
    previewRows: Record<string, string>[];
    totalRowCount: number;
  } {
    // Return first N rows for preview
  }
}
```

#### Step 3.3: Create Column Mapper Service

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/column-mapper.service.ts`

Service to:
- Map CSV columns to CRM fields
- Save mapping profiles
- Load saved profiles
- Auto-suggest mappings based on column names

Target fields for Company:
- name, domain, linkedinLink, address, nicheTags, territory, sourceList

Target fields for Person (Contact):
- firstName, lastName, email, phone, jobTitle, linkedinLink

```typescript
export type FieldMapping = {
  csvColumn: string;
  crmField: string;
  crmObject: 'company' | 'person';
  transform?: 'email' | 'phone' | 'address' | 'none';
};

export type MappingProfile = {
  name: string;
  mappings: FieldMapping[];
};
```

#### Step 3.4: Create Data Normalizer Service

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/data-normalizer.service.ts`

Service to normalize:

**Email:**
- Lowercase
- Trim whitespace
- Validate format

**Phone:**
- Extract digits
- Format as +1XXXXXXXXXX (US)
- Handle extensions

**Address:**
- Parse street, city, state, zip
- Standardize state abbreviations

```typescript
@Injectable()
export class DataNormalizerService {
  normalizeEmail(raw: string): string | null;
  normalizePhone(raw: string): string | null;
  normalizeAddress(raw: string): {
    street: string;
    city: string;
    state: string;
    zip: string;
  } | null;
}
```

#### Step 3.5: Create Deduplication Service

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/deduplication.service.ts`

Service to detect duplicates:

**Company duplicates:**
- Same domain
- Same name (fuzzy match)

**Person duplicates:**
- Same email
- Same phone
- Same name + company

```typescript
export type DuplicateMatch = {
  importRow: number;
  matchType: 'exact' | 'fuzzy';
  matchedField: 'email' | 'phone' | 'domain' | 'name';
  existingRecordId: string;
  existingRecordName: string;
  confidence: number; // 0-100
};

@Injectable()
export class DeduplicationService {
  async findDuplicates(
    records: ImportRecord[],
    workspaceId: string,
  ): Promise<DuplicateMatch[]>;
}
```

#### Step 3.6: Create Import Executor Service

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/import-executor.service.ts`

Service to execute import:
1. Create ImportBatch record
2. For each row:
   - Check if duplicate (skip or update)
   - Create Company (if new)
   - Create Person linked to Company
   - Apply tags (niche, territory, source)
3. Return summary

```typescript
export type ImportResult = {
  batchId: string;
  totalRows: number;
  companiesCreated: number;
  contactsCreated: number;
  duplicatesSkipped: number;
  errors: Array<{ row: number; error: string }>;
};
```

#### Step 3.7: Create DTOs

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/dtos/import-preview.input.ts`

```typescript
@InputType()
export class ImportPreviewInput {
  @Field(() => GraphQLUpload)
  file: FileUpload;
}
```

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/dtos/import-execute.input.ts`

```typescript
@InputType()
export class ImportExecuteInput {
  @Field(() => GraphQLUpload)
  file: FileUpload;

  @Field(() => [FieldMappingInput])
  mappings: FieldMappingInput[];

  @Field(() => [String], { nullable: true })
  nicheTags?: string[];

  @Field({ nullable: true })
  territory?: string;

  @Field({ nullable: true })
  sourceList?: string;

  @Field({ nullable: true })
  saveMappingProfileAs?: string;

  @Field()
  skipDuplicates: boolean;
}
```

#### Step 3.8: Create GraphQL Resolver

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/resolvers/csv-import.resolver.ts`

Mutations:
- `importPreview(file)` - Returns headers, preview rows, mapping suggestions
- `importExecute(input)` - Executes import and returns results
- `getMappingProfiles()` - Returns saved profiles
- `deleteMappingProfile(name)` - Deletes a saved profile

#### Step 3.9: Create Module

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/csv-import.module.ts`

### Phase 4: Frontend Implementation

#### Step 4.1: Create Import Directory

```bash
mkdir -p packages/twenty-front/src/modules/voltcrm/csv-import/{components,hooks,states}
```

#### Step 4.2: Create Import Hooks

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/hooks/useImportPreview.ts`

Hook to upload file and get preview.

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/hooks/useImportExecute.ts`

Hook to execute import with mappings.

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/hooks/useMappingProfiles.ts`

Hook to load/save mapping profiles.

#### Step 4.3: Create Import Wizard

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/components/ImportWizard.tsx`

Multi-step wizard:

**Step 1: Upload**
- File dropzone
- Drag-and-drop or click to select
- Show file name and size
- "Next" button

**Step 2: Map Columns**
- Show CSV headers on left
- CRM field selectors on right
- Auto-suggest mappings
- Load saved profile dropdown
- "Save as Profile" option

**Step 3: Configure Tags**
- Niche tags multi-select (apply to all)
- Territory input (apply to all)
- Source list name
- Skip duplicates checkbox

**Step 4: Preview & Confirm**
- Show preview of first 10 rows mapped
- Show duplicate detection summary
- "Import" button

**Step 5: Results**
- Show import summary
- Companies created count
- Contacts created count
- Duplicates skipped count
- Errors list (if any)
- "Done" button

#### Step 4.4: Create Column Mapper Component

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/components/ColumnMapper.tsx`

Visual column mapping interface:
- Left column: CSV headers with sample values
- Right column: Dropdown to select CRM field
- Transform indicator (email, phone, address)
- Clear mapping button

#### Step 4.5: Create Duplicate Review Component

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/components/DuplicateReview.tsx`

Shows detected duplicates:
- Import row data
- Existing record data
- Match confidence
- Actions: Skip, Update, Create Anyway

#### Step 4.6: Create Import Summary Component

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/components/ImportSummary.tsx`

Final results display:
- Success/partial/failure status
- Breakdown by type
- Error details (expandable)
- Link to view imported records

#### Step 4.7: Add Route/Entry Point

Add access to import wizard:
- Could be a menu item in Companies/People views
- Or dedicated route `/voltcrm/import`

### Phase 5: Testing & Verification

**MANDATORY: Read `docs/prd/TESTING-GUIDELINES.md` before proceeding.**

#### Step 5.1: TypeScript Compilation

```bash
# Both packages must pass
npx nx typecheck twenty-server
npx nx typecheck twenty-front
```

**If errors:** Fix them before proceeding. Do NOT skip.

#### Step 5.2: Lint Check

```bash
npx nx lint twenty-server --fix
npx nx lint twenty-front --fix
```

#### Step 5.3: Create Backend Parser Tests

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/__tests__/csv-parser.service.spec.ts`

```typescript
import { CsvParserService } from '../csv-parser.service';

describe('CsvParserService', () => {
  let service: CsvParserService;

  beforeEach(() => {
    service = new CsvParserService();
  });

  describe('parseFile', () => {
    it('should parse comma-separated CSV', () => {
      const csv = 'name,email\nJohn,john@example.com';
      const buffer = Buffer.from(csv);

      const result = service.parseFile(buffer);

      expect(result.headers).toEqual(['name', 'email']);
      expect(result.rows[0].name).toBe('John');
      expect(result.rowCount).toBe(1);
    });

    it('should parse semicolon-separated CSV', () => {
      const csv = 'name;email\nJohn;john@example.com';
      const buffer = Buffer.from(csv);

      const result = service.parseFile(buffer);

      expect(result.headers).toEqual(['name', 'email']);
      expect(result.rows[0].email).toBe('john@example.com');
    });

    it('should handle quoted fields with commas', () => {
      const csv = 'name,address\n"Smith, John","123 Main St"';
      const buffer = Buffer.from(csv);

      const result = service.parseFile(buffer);

      expect(result.rows[0].name).toBe('Smith, John');
    });

    it('should handle empty file', () => {
      const buffer = Buffer.from('');

      expect(() => service.parseFile(buffer)).toThrow();
    });
  });

  describe('previewFile', () => {
    it('should return only first N rows', () => {
      const rows = Array(100).fill('John,john@example.com').join('\n');
      const csv = 'name,email\n' + rows;
      const buffer = Buffer.from(csv);

      const result = service.previewFile(buffer, 10);

      expect(result.previewRows.length).toBe(10);
      expect(result.totalRowCount).toBe(100);
    });
  });
});
```

#### Step 5.4: Create Backend Normalizer Tests

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/__tests__/data-normalizer.service.spec.ts`

```typescript
import { DataNormalizerService } from '../data-normalizer.service';

describe('DataNormalizerService', () => {
  let service: DataNormalizerService;

  beforeEach(() => {
    service = new DataNormalizerService();
  });

  describe('normalizeEmail', () => {
    it('should lowercase email', () => {
      expect(service.normalizeEmail('John@Example.COM'))
        .toBe('john@example.com');
    });

    it('should trim whitespace', () => {
      expect(service.normalizeEmail('  john@example.com  '))
        .toBe('john@example.com');
    });

    it('should return null for invalid email', () => {
      expect(service.normalizeEmail('not-an-email')).toBeNull();
      expect(service.normalizeEmail('missing@domain')).toBeNull();
      expect(service.normalizeEmail('')).toBeNull();
    });

    it('should handle special characters', () => {
      expect(service.normalizeEmail('john+test@example.com'))
        .toBe('john+test@example.com');
    });
  });

  describe('normalizePhone', () => {
    it('should normalize US phone with parentheses', () => {
      expect(service.normalizePhone('(555) 123-4567'))
        .toBe('+15551234567');
    });

    it('should normalize phone with dashes', () => {
      expect(service.normalizePhone('555-123-4567'))
        .toBe('+15551234567');
    });

    it('should normalize phone with spaces', () => {
      expect(service.normalizePhone('555 123 4567'))
        .toBe('+15551234567');
    });

    it('should handle 10-digit input', () => {
      expect(service.normalizePhone('5551234567'))
        .toBe('+15551234567');
    });

    it('should handle 11-digit with leading 1', () => {
      expect(service.normalizePhone('15551234567'))
        .toBe('+15551234567');
    });

    it('should return null for invalid phone', () => {
      expect(service.normalizePhone('123')).toBeNull();
      expect(service.normalizePhone('')).toBeNull();
      expect(service.normalizePhone('abc')).toBeNull();
    });
  });

  describe('normalizeAddress', () => {
    it('should parse full address', () => {
      const result = service.normalizeAddress('123 Main St, Austin, TX 78701');

      expect(result).toEqual({
        street: '123 Main St',
        city: 'Austin',
        state: 'TX',
        zip: '78701',
      });
    });

    it('should handle address without zip', () => {
      const result = service.normalizeAddress('123 Main St, Austin, TX');

      expect(result?.city).toBe('Austin');
      expect(result?.state).toBe('TX');
    });

    it('should standardize state abbreviations', () => {
      const result = service.normalizeAddress('Austin, Texas');

      expect(result?.state).toBe('TX');
    });

    it('should return null for unparseable address', () => {
      expect(service.normalizeAddress('')).toBeNull();
      expect(service.normalizeAddress('gibberish')).toBeNull();
    });
  });
});
```

#### Step 5.5: Create Backend Deduplication Tests

**File:** `packages/twenty-server/src/modules/voltcrm/csv-import/services/__tests__/deduplication.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { DeduplicationService } from '../deduplication.service';

describe('DeduplicationService', () => {
  let service: DeduplicationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeduplicationService,
        // Mock repositories for existing records
      ],
    }).compile();

    service = module.get<DeduplicationService>(DeduplicationService);
  });

  describe('findDuplicates', () => {
    it('should detect exact email match', async () => {
      const records = [
        { email: 'john@example.com', name: 'John' },
      ];

      // Mock existing record with same email
      const result = await service.findDuplicates(records, 'workspace-1');

      expect(result.length).toBe(1);
      expect(result[0].matchedField).toBe('email');
      expect(result[0].matchType).toBe('exact');
    });

    it('should detect domain match', async () => {
      const records = [
        { companyDomain: 'example.com', name: 'Example Corp' },
      ];

      const result = await service.findDuplicates(records, 'workspace-1');

      expect(result[0].matchedField).toBe('domain');
    });

    it('should detect fuzzy name match', async () => {
      const records = [
        { companyName: 'ABC Plumbing Inc' },
      ];

      // Mock existing "ABC Plumbing"
      const result = await service.findDuplicates(records, 'workspace-1');

      expect(result[0].matchType).toBe('fuzzy');
      expect(result[0].confidence).toBeGreaterThan(80);
    });
  });
});
```

#### Step 5.6: Create Frontend Hook Tests

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/hooks/__tests__/useImportPreview.test.ts`

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { useImportPreview } from '../useImportPreview';

describe('useImportPreview', () => {
  it('should handle file upload', async () => {
    const file = new File(['name,email\nJohn,john@example.com'], 'test.csv');

    const mocks = [/* upload mutation mock */];

    const { result } = renderHook(() => useImportPreview(), {
      wrapper: ({ children }) => (
        <MockedProvider mocks={mocks}>{children}</MockedProvider>
      ),
    });

    await result.current.uploadFile(file);

    await waitFor(() => {
      expect(result.current.headers).toContain('name');
      expect(result.current.headers).toContain('email');
    });
  });
});
```

#### Step 5.7: Create Frontend Component Tests

**File:** `packages/twenty-front/src/modules/voltcrm/csv-import/components/__tests__/ColumnMapper.test.tsx`

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '@emotion/react';
import { THEME_LIGHT } from 'twenty-ui';
import { ColumnMapper } from '../ColumnMapper';

describe('ColumnMapper', () => {
  const mockHeaders = ['Company Name', 'Email', 'Phone'];
  const mockMappings = {};

  it('should render all CSV headers', () => {
    render(
      <ThemeProvider theme={THEME_LIGHT}>
        <ColumnMapper
          headers={mockHeaders}
          mappings={mockMappings}
          onMappingChange={jest.fn()}
        />
      </ThemeProvider>
    );

    expect(screen.getByText('Company Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Phone')).toBeInTheDocument();
  });

  it('should call onMappingChange when field selected', () => {
    const handleChange = jest.fn();

    render(
      <ThemeProvider theme={THEME_LIGHT}>
        <ColumnMapper
          headers={mockHeaders}
          mappings={mockMappings}
          onMappingChange={handleChange}
        />
      </ThemeProvider>
    );

    // Open dropdown for Email column
    fireEvent.click(screen.getAllByRole('combobox')[1]);
    fireEvent.click(screen.getByText('Person - email'));

    expect(handleChange).toHaveBeenCalledWith('Email', {
      crmField: 'email',
      crmObject: 'person',
    });
  });
});
```

#### Step 5.8: Run All Tests

```bash
# Run backend tests
npx nx test twenty-server --testPathPattern=csv-import

# Run frontend tests
npx nx test twenty-front --testPathPattern=csv-import

# Run full test suites for regressions
npx nx test twenty-server --passWithNoTests
npx nx test twenty-front --passWithNoTests
```

**Expected:** All tests pass.

#### Step 5.9: Create Test CSV Files

**File:** `packages/twenty-e2e-testing/fixtures/test-import-valid.csv`

```csv
Company Name,Contact First,Contact Last,Email,Phone,Website,City,State
ABC Plumbing,John,Smith,john@abcplumbing.com,555-123-4567,abcplumbing.com,Austin,TX
XYZ HVAC,Jane,Doe,jane@xyzhvac.com,(555) 987-6543,xyzhvac.com,Houston,TX
123 Electric,Bob,Johnson,bob@123electric.com,555.456.7890,123electric.com,Dallas,TX
```

**File:** `packages/twenty-e2e-testing/fixtures/test-import-duplicates.csv`

```csv
Company Name,Email
ABC Plumbing,john@abcplumbing.com
ABC Plumbing,different@abcplumbing.com
```

#### Step 5.10: Manual Testing Checklist

Start the dev server:
```bash
yarn start
```

| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| Upload Valid CSV | 1. Navigate to Import 2. Upload test-import-valid.csv | Preview shows 3 rows |
| Auto-detect Columns | Check mapping suggestions | "Company Name" → Company.name suggested |
| Map All Columns | Map each column to CRM field | All columns mapped |
| Save Mapping Profile | 1. Enter profile name 2. Click Save | Profile saved, appears in dropdown |
| Load Mapping Profile | 1. Upload new file 2. Select saved profile | Mappings auto-applied |
| Email Normalization | Check email field | Lowercased, trimmed |
| Phone Normalization | Check phone field | Formatted as +1XXXXXXXXXX |
| Detect Duplicates | Import file with duplicates | Duplicates flagged with review option |
| Skip Duplicates | Check "Skip Duplicates" and import | Only new records created |
| Import Success | Complete import wizard | Companies and contacts created |
| ImportBatch Created | Check database | ImportBatch record exists |
| Tag Assignment | Set niche tag during import | All companies have tag |

#### Step 5.11: Large File Test

Create a CSV with 1000+ rows and test:
- Preview loads in < 3 seconds
- Import completes in < 60 seconds
- Progress indicator shown
- Memory usage reasonable

#### Step 5.12: Error Handling Tests

| Test Case | Steps | Expected Result |
|-----------|-------|-----------------|
| Invalid File Type | Upload .xlsx file | Error: "Please upload a CSV file" |
| Empty File | Upload empty CSV | Error: "File is empty" |
| Missing Headers | Upload CSV with no header row | Error shown, import blocked |
| Malformed CSV | Upload file with mismatched columns | Error shown with row number |
| Large File | Upload 20MB file | Error: "File too large" or progress shown |

#### Step 5.13: Browser Console Check

Open browser DevTools and verify:
- No console errors during import
- Upload progress shown in Network tab
- No memory leaks (check Performance tab during large import)

### Phase 6: Review

```
/review
```

Check for:
- [ ] File upload handles large files
- [ ] Error handling for malformed CSVs
- [ ] Normalization functions are robust
- [ ] Duplicate detection is accurate
- [ ] ImportBatch record created with stats
- [ ] Tags applied correctly
- [ ] No `any` types
- [ ] Named exports only

### Phase 7: Commit & Push

```bash
git add .
git commit -m "feat(voltcrm): add CSV import module

Backend:
- Add CSV parser with delimiter detection
- Create column mapping with saved profiles
- Add data normalization (email, phone, address)
- Implement duplicate detection
- Create ImportBatch records for tracking

Frontend:
- Add multi-step import wizard
- Create visual column mapper
- Add duplicate review interface
- Show import summary with error details

Part of PRD V1B - Local B2B Outreach CRM"

git push -u origin feat/voltcrm-csv-import
```

### Phase 8: Update Status

1. Update this file's Status to `REVIEW`
2. Update `docs/prd/README.md` status table
3. Commit status updates

---

## Files to Create

### Backend
| File | Purpose |
|------|---------|
| `csv-import/csv-import.module.ts` | NestJS module |
| `csv-import/services/csv-parser.service.ts` | Parse CSV files |
| `csv-import/services/column-mapper.service.ts` | Column mapping logic |
| `csv-import/services/data-normalizer.service.ts` | Normalize data |
| `csv-import/services/deduplication.service.ts` | Find duplicates |
| `csv-import/services/import-executor.service.ts` | Execute import |
| `csv-import/resolvers/csv-import.resolver.ts` | GraphQL resolver |
| `csv-import/dtos/*.ts` | Input/output types |

### Frontend
| File | Purpose |
|------|---------|
| `csv-import/hooks/useImportPreview.ts` | Preview upload |
| `csv-import/hooks/useImportExecute.ts` | Execute import |
| `csv-import/hooks/useMappingProfiles.ts` | Manage profiles |
| `csv-import/components/ImportWizard.tsx` | Main wizard |
| `csv-import/components/ColumnMapper.tsx` | Mapping UI |
| `csv-import/components/DuplicateReview.tsx` | Duplicate preview |
| `csv-import/components/ImportSummary.tsx` | Results display |

---

## Acceptance Criteria

- [ ] Can upload CSV file (up to 10MB)
- [ ] Wizard shows preview of first 10 rows
- [ ] Can map CSV columns to CRM fields
- [ ] Can save mapping profile for reuse
- [ ] Can load saved mapping profile
- [ ] Email addresses normalized (lowercase, trimmed)
- [ ] Phone numbers normalized to standard format
- [ ] Duplicates detected by email/phone/domain
- [ ] Can skip or include duplicates
- [ ] Companies created with linked contacts
- [ ] Niche tags applied to companies
- [ ] Territory applied to companies
- [ ] Source list name recorded
- [ ] ImportBatch record created with stats
- [ ] Clear error messages for failed rows
- [ ] TypeScript compiles without errors
- [ ] Lint passes

---

## CSV Format Example

```csv
Company Name,Contact First,Contact Last,Email,Phone,Website,City,State
ABC Plumbing,John,Smith,john@abcplumbing.com,555-123-4567,abcplumbing.com,Austin,TX
XYZ HVAC,Jane,Doe,jane@xyzhvac.com,(555) 987-6543,xyzhvac.com,Houston,TX
```

Expected mappings:
| CSV Column | CRM Field | Object |
|------------|-----------|--------|
| Company Name | name | Company |
| Contact First | firstName | Person |
| Contact Last | lastName | Person |
| Email | email | Person |
| Phone | phone | Person |
| Website | domain | Company |
| City | city (in address) | Company |
| State | state (in address) | Company |

---

## Normalization Rules

### Email
- Input: `  John.Smith@EXAMPLE.COM  `
- Output: `john.smith@example.com`

### Phone (US)
- Input: `(555) 123-4567 ext. 123`
- Output: `+15551234567` (extension stored separately)

### Address
- Input: `123 Main St, Austin, TX 78701`
- Output:
  ```json
  {
    "addressStreet1": "123 Main St",
    "addressCity": "Austin",
    "addressState": "TX",
    "addressPostcode": "78701"
  }
  ```

---

## Troubleshooting

### File upload fails
1. Check file size limits
2. Verify content type is text/csv
3. Check for encoding issues

### Mapping not working
1. Verify column names match exactly
2. Check for hidden characters in headers
3. Try re-uploading file

### Duplicates not detected
1. Ensure normalization ran first
2. Check comparison logic
3. Verify existing records have normalized data

### Import slow for large files
1. Consider batch processing
2. Add progress indicator
3. Process in background job

---

## Reference Links

- [ImportBatch Entity](../../IMPLEMENTATION-PLAN.md#5-importbatch)
- [Company Extensions](../../IMPLEMENTATION-PLAN.md#company-extensions)
- [Original PRD - Module A](../PRD-V1B.md#module-a--partner-list-import--data-hygiene)
