import { msg } from '@lingui/core/macro';
import { STANDARD_OBJECT_IDS } from 'twenty-shared/metadata';
import { type ActorMetadata, FieldMetadataType } from 'twenty-shared/types';

import { BaseWorkspaceEntity } from 'src/engine/twenty-orm/base.workspace-entity';
import { WorkspaceEntity } from 'src/engine/twenty-orm/decorators/workspace-entity.decorator';
import { WorkspaceField } from 'src/engine/twenty-orm/decorators/workspace-field.decorator';
import { WorkspaceIsFieldUIReadOnly } from 'src/engine/twenty-orm/decorators/workspace-is-field-ui-readonly.decorator';
import { WorkspaceIsNullable } from 'src/engine/twenty-orm/decorators/workspace-is-nullable.decorator';
import { VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';
import { STANDARD_OBJECT_ICONS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons';

@WorkspaceEntity({
  standardId: STANDARD_OBJECT_IDS.voltcrmImportBatch,
  namePlural: 'voltcrmImportBatches',
  labelSingular: msg`Import Batch`,
  labelPlural: msg`Import Batches`,
  description: msg`Tracking for CSV imports`,
  icon: STANDARD_OBJECT_ICONS.voltcrmImportBatch,
  labelIdentifierStandardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.name,
})
export class VoltcrmImportBatchWorkspaceEntity extends BaseWorkspaceEntity {
  @WorkspaceField({
    standardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.name,
    type: FieldMetadataType.TEXT,
    label: msg`Name`,
    description: msg`Import batch name`,
    icon: 'IconUpload',
  })
  name: string;

  @WorkspaceField({
    standardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.sourceFile,
    type: FieldMetadataType.TEXT,
    label: msg`Source File`,
    description: msg`Original filename of the imported CSV`,
    icon: 'IconFile',
  })
  sourceFile: string;

  @WorkspaceField({
    standardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.rowCount,
    type: FieldMetadataType.NUMBER,
    label: msg`Row Count`,
    description: msg`Total number of rows in the import`,
    icon: 'IconListNumbers',
    defaultValue: 0,
  })
  rowCount: number;

  @WorkspaceField({
    standardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.duplicatesFound,
    type: FieldMetadataType.NUMBER,
    label: msg`Duplicates Found`,
    description: msg`Number of duplicate records identified`,
    icon: 'IconCopy',
    defaultValue: 0,
  })
  duplicatesFound: number;

  @WorkspaceField({
    standardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.importedAt,
    type: FieldMetadataType.DATE_TIME,
    label: msg`Imported At`,
    description: msg`When the import was completed`,
    icon: 'IconClock',
  })
  importedAt: Date;

  @WorkspaceField({
    standardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.mappingProfile,
    type: FieldMetadataType.RAW_JSON,
    label: msg`Mapping Profile`,
    description: msg`Column mapping configuration used for this import`,
    icon: 'IconBraces',
  })
  @WorkspaceIsNullable()
  mappingProfile: Record<string, unknown> | null;

  @WorkspaceField({
    standardId: VOLTCRM_IMPORT_BATCH_STANDARD_FIELD_IDS.createdBy,
    type: FieldMetadataType.ACTOR,
    label: msg`Created by`,
    icon: 'IconCreativeCommonsSa',
    description: msg`The creator of the record`,
  })
  @WorkspaceIsFieldUIReadOnly()
  createdBy: ActorMetadata;
}
