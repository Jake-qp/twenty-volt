import { msg } from '@lingui/core/macro';
import { STANDARD_OBJECT_IDS } from 'twenty-shared/metadata';
import { FieldMetadataType } from 'twenty-shared/types';

import { BaseWorkspaceEntity } from 'src/engine/twenty-orm/base.workspace-entity';
import { WorkspaceEntity } from 'src/engine/twenty-orm/decorators/workspace-entity.decorator';
import { WorkspaceField } from 'src/engine/twenty-orm/decorators/workspace-field.decorator';
import { WorkspaceIsNullable } from 'src/engine/twenty-orm/decorators/workspace-is-nullable.decorator';
import { WorkspaceIsSystem } from 'src/engine/twenty-orm/decorators/workspace-is-system.decorator';
import { VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';
import { STANDARD_OBJECT_ICONS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons';

@WorkspaceEntity({
  standardId: STANDARD_OBJECT_IDS.voltcrmProofPack,
  namePlural: 'voltcrmProofPacks',
  labelSingular: msg`Proof Pack`,
  labelPlural: msg`Proof Packs`,
  description: msg`Curated sets of 3-7 assets per niche`,
  icon: STANDARD_OBJECT_ICONS.voltcrmProofPack,
  labelIdentifierStandardId: VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.name,
})
export class VoltcrmProofPackWorkspaceEntity extends BaseWorkspaceEntity {
  @WorkspaceField({
    standardId: VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.name,
    type: FieldMetadataType.TEXT,
    label: msg`Name`,
    description: msg`Proof pack name`,
    icon: 'IconFolder',
  })
  name: string;

  @WorkspaceField({
    standardId: VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.nicheTags,
    type: FieldMetadataType.MULTI_SELECT,
    label: msg`Niche Tags`,
    description: msg`Target trade niches for this proof pack`,
    icon: 'IconTag',
    options: [
      { value: 'PLUMBER', label: 'Plumber', position: 0, color: 'blue' },
      { value: 'HVAC', label: 'HVAC', position: 1, color: 'green' },
      {
        value: 'GC',
        label: 'General Contractor',
        position: 2,
        color: 'orange',
      },
      { value: 'REMODELER', label: 'Remodeler', position: 3, color: 'purple' },
      {
        value: 'PROPERTY_MANAGER',
        label: 'Property Manager',
        position: 4,
        color: 'yellow',
      },
      { value: 'OTHER', label: 'Other', position: 5, color: 'gray' },
    ],
  })
  @WorkspaceIsNullable()
  nicheTags: string[] | null;

  @WorkspaceField({
    standardId: VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.introParagraph,
    type: FieldMetadataType.RICH_TEXT_V2,
    label: msg`Intro Paragraph`,
    description: msg`Introduction text for this proof pack`,
    icon: 'IconFileText',
  })
  @WorkspaceIsNullable()
  introParagraph: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.position,
    type: FieldMetadataType.POSITION,
    label: msg`Position`,
    description: msg`Proof pack record position`,
    icon: 'IconHierarchy2',
    defaultValue: 0,
  })
  @WorkspaceIsSystem()
  position: number;
}
