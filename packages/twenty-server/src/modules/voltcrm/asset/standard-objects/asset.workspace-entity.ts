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
import { WorkspaceIsNullable } from 'src/engine/twenty-orm/decorators/workspace-is-nullable.decorator';
import { WorkspaceIsSystem } from 'src/engine/twenty-orm/decorators/workspace-is-system.decorator';
import { WorkspaceRelation } from 'src/engine/twenty-orm/decorators/workspace-relation.decorator';
import { WorkspaceIsFieldUIReadOnly } from 'src/engine/twenty-orm/decorators/workspace-is-field-ui-readonly.decorator';
import { VOLTCRM_ASSET_STANDARD_FIELD_IDS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';
import { STANDARD_OBJECT_ICONS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-object-icons';
import { AttachmentWorkspaceEntity } from 'src/modules/attachment/standard-objects/attachment.workspace-entity';
import { VoltcrmMessageDraftWorkspaceEntity } from 'src/modules/voltcrm/message-draft/standard-objects/message-draft.workspace-entity';

@WorkspaceEntity({
  standardId: STANDARD_OBJECT_IDS.voltcrmAsset,
  namePlural: 'voltcrmAssets',
  labelSingular: msg`Asset`,
  labelPlural: msg`Assets`,
  description: msg`Proof content from past jobs with problem/fix/outcome`,
  icon: STANDARD_OBJECT_ICONS.voltcrmAsset,
  labelIdentifierStandardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.name,
})
export class VoltcrmAssetWorkspaceEntity extends BaseWorkspaceEntity {
  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.name,
    type: FieldMetadataType.TEXT,
    label: msg`Name`,
    description: msg`Asset title`,
    icon: 'IconPhoto',
  })
  name: string;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.nicheTags,
    type: FieldMetadataType.MULTI_SELECT,
    label: msg`Niche Tags`,
    description: msg`Target trade niches for this asset`,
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
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.workTags,
    type: FieldMetadataType.MULTI_SELECT,
    label: msg`Work Tags`,
    description: msg`Type of electrical work performed`,
    icon: 'IconTool',
    options: [
      {
        value: 'PANEL_UPGRADE',
        label: 'Panel Upgrade',
        position: 0,
        color: 'blue',
      },
      { value: 'REWIRE', label: 'Rewire', position: 1, color: 'green' },
      {
        value: 'EV_CHARGER',
        label: 'EV Charger',
        position: 2,
        color: 'turquoise',
      },
      { value: 'LIGHTING', label: 'Lighting', position: 3, color: 'yellow' },
      {
        value: 'SERVICE_CALL',
        label: 'Service Call',
        position: 4,
        color: 'orange',
      },
      { value: 'OTHER', label: 'Other', position: 5, color: 'gray' },
    ],
  })
  @WorkspaceIsNullable()
  workTags: string[] | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.problem,
    type: FieldMetadataType.TEXT,
    label: msg`Problem`,
    description: msg`What was the issue`,
    icon: 'IconAlertTriangle',
  })
  @WorkspaceIsNullable()
  problem: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.fix,
    type: FieldMetadataType.TEXT,
    label: msg`Fix`,
    description: msg`What was done to resolve the issue`,
    icon: 'IconHammer',
  })
  @WorkspaceIsNullable()
  fix: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.outcome,
    type: FieldMetadataType.TEXT,
    label: msg`Outcome`,
    description: msg`Results and metrics from the work`,
    icon: 'IconChartBar',
  })
  @WorkspaceIsNullable()
  outcome: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.city,
    type: FieldMetadataType.TEXT,
    label: msg`City`,
    description: msg`City where the work was performed`,
    icon: 'IconMapPin',
  })
  @WorkspaceIsNullable()
  city: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.state,
    type: FieldMetadataType.TEXT,
    label: msg`State`,
    description: msg`State where the work was performed`,
    icon: 'IconMap',
  })
  @WorkspaceIsNullable()
  state: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.jobDate,
    type: FieldMetadataType.DATE,
    label: msg`Job Date`,
    description: msg`Date when the work was completed`,
    icon: 'IconCalendar',
  })
  @WorkspaceIsNullable()
  jobDate: Date | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.sourceRef,
    type: FieldMetadataType.TEXT,
    label: msg`Source Reference`,
    description: msg`External reference ID (e.g., ServiceTitan job ID)`,
    icon: 'IconLink',
  })
  @WorkspaceIsNullable()
  sourceRef: string | null;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.status,
    type: FieldMetadataType.SELECT,
    label: msg`Status`,
    description: msg`Asset approval status`,
    icon: 'IconStatusChange',
    options: [
      { value: 'DRAFT', label: 'Draft', position: 0, color: 'gray' },
      { value: 'APPROVED', label: 'Approved', position: 1, color: 'green' },
    ],
    defaultValue: "'DRAFT'",
  })
  status: string;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.position,
    type: FieldMetadataType.POSITION,
    label: msg`Position`,
    description: msg`Asset record position`,
    icon: 'IconHierarchy2',
    defaultValue: 0,
  })
  @WorkspaceIsSystem()
  position: number;

  @WorkspaceField({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.createdBy,
    type: FieldMetadataType.ACTOR,
    label: msg`Created by`,
    icon: 'IconCreativeCommonsSa',
    description: msg`The creator of the record`,
  })
  @WorkspaceIsFieldUIReadOnly()
  createdBy: ActorMetadata;

  // Relations
  @WorkspaceRelation({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.attachments,
    type: RelationType.ONE_TO_MANY,
    label: msg`Attachments`,
    description: msg`Photos and files for this asset`,
    icon: 'IconFileImport',
    inverseSideTarget: () => AttachmentWorkspaceEntity,
    onDelete: RelationOnDeleteAction.CASCADE,
  })
  @WorkspaceIsNullable()
  @WorkspaceIsSystem()
  attachments: Relation<AttachmentWorkspaceEntity[]>;

  @WorkspaceRelation({
    standardId: VOLTCRM_ASSET_STANDARD_FIELD_IDS.messageDrafts,
    type: RelationType.ONE_TO_MANY,
    label: msg`Message Drafts`,
    description: msg`Drafts using this asset`,
    icon: 'IconMail',
    inverseSideTarget: () => VoltcrmMessageDraftWorkspaceEntity,
    inverseSideFieldKey: 'asset',
    onDelete: RelationOnDeleteAction.SET_NULL,
  })
  @WorkspaceIsNullable()
  messageDrafts: Relation<VoltcrmMessageDraftWorkspaceEntity[]>;
}
