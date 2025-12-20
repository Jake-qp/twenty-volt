import { msg } from '@lingui/core/macro';
import { STANDARD_OBJECT_IDS } from 'twenty-shared/metadata';
import { v4 } from 'uuid';

import { type FlatApplication } from 'src/engine/core-modules/application/types/flat-application.type';
import { type ObjectMetadataEntity } from 'src/engine/metadata-modules/object-metadata/object-metadata.entity';
import { type ViewDefinition } from 'src/engine/workspace-manager/standard-objects-prefill-data/types/view-definition.interface';
import { DEFAULT_VIEW_FIELD_SIZE } from 'src/engine/workspace-manager/standard-objects-prefill-data/views/constants/DEFAULT_VIEW_FIELD_SIZE';
import { VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';

// Static UUIDs for VoltCRM Proof Pack view (ensures consistency across workspace resets)
const VOLTCRM_PROOF_PACK_VIEW_IDS = {
  view: '20202020-b001-a002-a002-000000000001',
  fields: {
    name: '20202020-b001-a002-a002-000000000101',
    nicheTags: '20202020-b001-a002-a002-000000000102',
    introParagraph: '20202020-b001-a002-a002-000000000103',
  },
};

export const voltcrmProofPacksAllView = ({
  objectMetadataItems,
  useCoreNaming = false,
  twentyStandardFlatApplication,
}: {
  objectMetadataItems: ObjectMetadataEntity[];
  useCoreNaming?: boolean;
  twentyStandardFlatApplication: FlatApplication;
}): ViewDefinition => {
  const proofPackObjectMetadata = objectMetadataItems.find(
    (object) => object.standardId === STANDARD_OBJECT_IDS.voltcrmProofPack,
  );

  if (!proofPackObjectMetadata) {
    throw new Error('VoltCRM Proof Pack object metadata not found');
  }

  return {
    id: v4(),
    universalIdentifier: VOLTCRM_PROOF_PACK_VIEW_IDS.view,
    applicationId: twentyStandardFlatApplication.id,
    name: useCoreNaming ? msg`All {objectLabelPlural}` : 'All Proof Packs',
    objectMetadataId: proofPackObjectMetadata.id,
    type: 'table',
    key: 'INDEX',
    position: 0,
    icon: 'IconFolder',
    filters: [],
    fields: [
      {
        fieldMetadataId:
          proofPackObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.name,
          )?.id ?? '',
        position: 0,
        isVisible: true,
        size: DEFAULT_VIEW_FIELD_SIZE,
        universalIdentifier: VOLTCRM_PROOF_PACK_VIEW_IDS.fields.name,
      },
      {
        fieldMetadataId:
          proofPackObjectMetadata.fields.find(
            (field) =>
              field.standardId ===
              VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.nicheTags,
          )?.id ?? '',
        position: 1,
        isVisible: true,
        size: 150,
        universalIdentifier: VOLTCRM_PROOF_PACK_VIEW_IDS.fields.nicheTags,
      },
      {
        fieldMetadataId:
          proofPackObjectMetadata.fields.find(
            (field) =>
              field.standardId ===
              VOLTCRM_PROOF_PACK_STANDARD_FIELD_IDS.introParagraph,
          )?.id ?? '',
        position: 2,
        isVisible: true,
        size: 300,
        universalIdentifier: VOLTCRM_PROOF_PACK_VIEW_IDS.fields.introParagraph,
      },
    ],
  };
};
