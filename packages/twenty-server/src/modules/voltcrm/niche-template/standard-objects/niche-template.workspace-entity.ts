import { msg } from '@lingui/core/macro';
import { STANDARD_OBJECT_IDS } from 'twenty-shared/metadata';
import { FieldMetadataType, RelationOnDeleteAction } from 'twenty-shared/types';

import { RelationType } from 'src/engine/metadata-modules/field-metadata/interfaces/relation-type.interface';
import { type Relation } from 'src/engine/workspace-manager/workspace-sync-metadata/interfaces/relation.interface';

import { BaseWorkspaceEntity } from 'src/engine/twenty-orm/base.workspace-entity';
import { WorkspaceEntity } from 'src/engine/twenty-orm/decorators/workspace-entity.decorator';
import { WorkspaceField } from 'src/engine/twenty-orm/decorators/workspace-field.decorator';
import { WorkspaceIsNullable } from 'src/engine/twenty-orm/decorators/workspace-is-nullable.decorator';
import { WorkspaceIsSystem } from 'src/engine/twenty-orm/decorators/workspace-is-system.decorator';
import { WorkspaceRelation } from 'src/engine/twenty-orm/decorators/workspace-relation.decorator';
import { VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';
import { STANDARD_OBJECT_ICONS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons';
import { VoltcrmMessageDraftWorkspaceEntity } from 'src/modules/voltcrm/message-draft/standard-objects/message-draft.workspace-entity';

@WorkspaceEntity({
  standardId: STANDARD_OBJECT_IDS.voltcrmNicheTemplate,
  namePlural: 'voltcrmNicheTemplates',
  labelSingular: msg`Niche Template`,
  labelPlural: msg`Niche Templates`,
  description: msg`Trade-specific message templates`,
  icon: STANDARD_OBJECT_ICONS.voltcrmNicheTemplate,
  labelIdentifierStandardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.name,
})
export class VoltcrmNicheTemplateWorkspaceEntity extends BaseWorkspaceEntity {
  @WorkspaceField({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.name,
    type: FieldMetadataType.TEXT,
    label: msg`Name`,
    description: msg`Template name`,
    icon: 'IconTemplate',
  })
  name: string;

  @WorkspaceField({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.nicheTag,
    type: FieldMetadataType.SELECT,
    label: msg`Niche Tag`,
    description: msg`Target trade niche for this template`,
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
    ],
    defaultValue: "'PLUMBER'",
  })
  nicheTag: string;

  @WorkspaceField({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.channel,
    type: FieldMetadataType.SELECT,
    label: msg`Channel`,
    description: msg`Communication channel for this template`,
    icon: 'IconSend',
    options: [
      { value: 'EMAIL', label: 'Email', position: 0, color: 'blue' },
      { value: 'LETTER', label: 'Letter', position: 1, color: 'green' },
    ],
    defaultValue: "'EMAIL'",
  })
  channel: string;

  @WorkspaceField({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.subjectTemplate,
    type: FieldMetadataType.TEXT,
    label: msg`Subject Template`,
    description: msg`Email subject template (for email channel)`,
    icon: 'IconMail',
  })
  @WorkspaceIsNullable()
  subjectTemplate: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.bodyTemplate,
    type: FieldMetadataType.RICH_TEXT_V2,
    label: msg`Body Template`,
    description: msg`Message body template with slots: {{OpeningLine}}, {{ProofBlock}}, {{CTA}}`,
    icon: 'IconFileText',
  })
  @WorkspaceIsNullable()
  bodyTemplate: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.allowedCTAs,
    type: FieldMetadataType.MULTI_SELECT,
    label: msg`Allowed CTAs`,
    description: msg`Call-to-action options available for this template`,
    icon: 'IconClick',
    options: [
      { value: 'QUICK_CALL', label: 'Quick Call', position: 0, color: 'blue' },
      {
        value: 'SEND_EXAMPLES',
        label: 'Send Examples',
        position: 1,
        color: 'green',
      },
      {
        value: 'COFFEE_MEETING',
        label: 'Coffee Meeting',
        position: 2,
        color: 'orange',
      },
      {
        value: 'REFER_CLIENT',
        label: 'Refer a Client',
        position: 3,
        color: 'purple',
      },
    ],
  })
  @WorkspaceIsNullable()
  allowedCTAs: string[] | null;

  @WorkspaceField({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.position,
    type: FieldMetadataType.POSITION,
    label: msg`Position`,
    description: msg`Template record position`,
    icon: 'IconHierarchy2',
    defaultValue: 0,
  })
  @WorkspaceIsSystem()
  position: number;

  // Relations
  @WorkspaceRelation({
    standardId: VOLTCRM_NICHE_TEMPLATE_STANDARD_FIELD_IDS.messageDrafts,
    type: RelationType.ONE_TO_MANY,
    label: msg`Message Drafts`,
    description: msg`Drafts generated from this template`,
    icon: 'IconMail',
    inverseSideTarget: () => VoltcrmMessageDraftWorkspaceEntity,
    inverseSideFieldKey: 'nicheTemplate',
    onDelete: RelationOnDeleteAction.SET_NULL,
  })
  @WorkspaceIsNullable()
  messageDrafts: Relation<VoltcrmMessageDraftWorkspaceEntity[]>;
}
