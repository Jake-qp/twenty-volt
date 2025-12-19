import { msg } from '@lingui/core/macro';
import { STANDARD_OBJECT_IDS } from 'twenty-shared/metadata';
import {
  type ActorMetadata,
  FieldMetadataType,
  RelationOnDeleteAction,
} from 'twenty-shared/types';

import { RelationType } from 'src/engine/metadata-modules/field-metadata/interfaces/relation-type.interface';
import { type Relation } from 'src/engine/workspace-manager/workspace-sync-metadata/interfaces/relation.interface';

import { BaseWorkspaceEntity } from 'src/engine/twenty-orm/base.workspace-entity';
import { WorkspaceEntity } from 'src/engine/twenty-orm/decorators/workspace-entity.decorator';
import { WorkspaceField } from 'src/engine/twenty-orm/decorators/workspace-field.decorator';
import { WorkspaceIsFieldUIReadOnly } from 'src/engine/twenty-orm/decorators/workspace-is-field-ui-readonly.decorator';
import { WorkspaceIsNullable } from 'src/engine/twenty-orm/decorators/workspace-is-nullable.decorator';
import { WorkspaceJoinColumn } from 'src/engine/twenty-orm/decorators/workspace-join-column.decorator';
import { WorkspaceRelation } from 'src/engine/twenty-orm/decorators/workspace-relation.decorator';
import { VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';
import { STANDARD_OBJECT_ICONS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons';
import { VoltcrmAssetWorkspaceEntity } from 'src/modules/voltcrm/asset/standard-objects/asset.workspace-entity';
import { VoltcrmNicheTemplateWorkspaceEntity } from 'src/modules/voltcrm/niche-template/standard-objects/niche-template.workspace-entity';

@WorkspaceEntity({
  standardId: STANDARD_OBJECT_IDS.voltcrmMessageDraft,
  namePlural: 'voltcrmMessageDrafts',
  labelSingular: msg`Message Draft`,
  labelPlural: msg`Message Drafts`,
  description: msg`AI-generated drafts linked to tasks`,
  icon: STANDARD_OBJECT_ICONS.voltcrmMessageDraft,
  labelIdentifierStandardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.subject,
})
export class VoltcrmMessageDraftWorkspaceEntity extends BaseWorkspaceEntity {
  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.subject,
    type: FieldMetadataType.TEXT,
    label: msg`Subject`,
    description: msg`Email subject line`,
    icon: 'IconMail',
  })
  @WorkspaceIsNullable()
  subject: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.openingLine,
    type: FieldMetadataType.TEXT,
    label: msg`Opening Line`,
    description: msg`Personalized opening line`,
    icon: 'IconQuote',
  })
  openingLine: string;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.body,
    type: FieldMetadataType.RICH_TEXT_V2,
    label: msg`Body`,
    description: msg`Full message body`,
    icon: 'IconFileText',
  })
  @WorkspaceIsNullable()
  body: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.ctaUsed,
    type: FieldMetadataType.TEXT,
    label: msg`CTA Used`,
    description: msg`Call-to-action used in this draft`,
    icon: 'IconClick',
  })
  @WorkspaceIsNullable()
  ctaUsed: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.fieldsUsed,
    type: FieldMetadataType.RAW_JSON,
    label: msg`Fields Used`,
    description: msg`JSON data of fields used for personalization`,
    icon: 'IconBraces',
  })
  @WorkspaceIsNullable()
  fieldsUsed: Record<string, unknown> | null;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.generatedAt,
    type: FieldMetadataType.DATE_TIME,
    label: msg`Generated At`,
    description: msg`When the draft was generated`,
    icon: 'IconClock',
  })
  generatedAt: Date;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.createdBy,
    type: FieldMetadataType.ACTOR,
    label: msg`Created by`,
    icon: 'IconCreativeCommonsSa',
    description: msg`The creator of the record`,
  })
  @WorkspaceIsFieldUIReadOnly()
  createdBy: ActorMetadata;

  // Relations
  // Note: Relations to Task, Person, Company, Opportunity will be added
  // in a future PR when we extend those standard entities with inverse fields.
  // For now, we store IDs as plain text fields for reference.

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.task,
    type: FieldMetadataType.TEXT,
    label: msg`Task ID`,
    description: msg`ID of the task this draft is linked to`,
    icon: 'IconCheckbox',
  })
  @WorkspaceIsNullable()
  taskId: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.contact,
    type: FieldMetadataType.TEXT,
    label: msg`Contact ID`,
    description: msg`ID of the person this draft is for`,
    icon: 'IconUser',
  })
  @WorkspaceIsNullable()
  contactId: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.company,
    type: FieldMetadataType.TEXT,
    label: msg`Company ID`,
    description: msg`ID of the company this draft is for`,
    icon: 'IconBuildingSkyscraper',
  })
  @WorkspaceIsNullable()
  companyId: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.opportunity,
    type: FieldMetadataType.TEXT,
    label: msg`Opportunity ID`,
    description: msg`ID of the opportunity this draft is linked to`,
    icon: 'IconTargetArrow',
  })
  @WorkspaceIsNullable()
  opportunityId: string | null;

  @WorkspaceRelation({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.asset,
    type: RelationType.MANY_TO_ONE,
    label: msg`Asset`,
    description: msg`Primary asset used in this draft`,
    icon: 'IconPhoto',
    inverseSideTarget: () => VoltcrmAssetWorkspaceEntity,
    inverseSideFieldKey: 'messageDrafts',
    onDelete: RelationOnDeleteAction.SET_NULL,
  })
  @WorkspaceIsNullable()
  asset: Relation<VoltcrmAssetWorkspaceEntity> | null;

  @WorkspaceJoinColumn('asset')
  assetId: string | null;

  @WorkspaceRelation({
    standardId: VOLTCRM_MESSAGE_DRAFT_STANDARD_FIELD_IDS.nicheTemplate,
    type: RelationType.MANY_TO_ONE,
    label: msg`Niche Template`,
    description: msg`Template used to generate this draft`,
    icon: 'IconTemplate',
    inverseSideTarget: () => VoltcrmNicheTemplateWorkspaceEntity,
    inverseSideFieldKey: 'messageDrafts',
    onDelete: RelationOnDeleteAction.SET_NULL,
  })
  @WorkspaceIsNullable()
  nicheTemplate: Relation<VoltcrmNicheTemplateWorkspaceEntity> | null;

  @WorkspaceJoinColumn('nicheTemplate')
  nicheTemplateId: string | null;
}
