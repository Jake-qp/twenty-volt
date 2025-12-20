import { msg } from '@lingui/core/macro';
import { STANDARD_OBJECT_IDS } from 'twenty-shared/metadata';
import { v4 } from 'uuid';

import { type FlatApplication } from 'src/engine/core-modules/application/types/flat-application.type';
import { type ObjectMetadataEntity } from 'src/engine/metadata-modules/object-metadata/object-metadata.entity';
import { type ViewDefinition } from 'src/engine/workspace-manager/standard-objects-prefill-data/types/view-definition.interface';
import { DEFAULT_VIEW_FIELD_SIZE } from 'src/engine/workspace-manager/standard-objects-prefill-data/views/constants/DEFAULT_VIEW_FIELD_SIZE';
import {
  BASE_OBJECT_STANDARD_FIELD_IDS,
  VOLTCRM_ASSET_STANDARD_FIELD_IDS,
} from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';

// Static UUIDs for VoltCRM Asset view (ensures consistency across workspace resets)
const VOLTCRM_ASSET_VIEW_IDS = {
  view: '20202020-b001-a001-a001-000000000001',
  fields: {
    name: '20202020-b001-a001-a001-000000000101',
    nicheTags: '20202020-b001-a001-a001-000000000102',
    workTags: '20202020-b001-a001-a001-000000000103',
    status: '20202020-b001-a001-a001-000000000104',
    city: '20202020-b001-a001-a001-000000000105',
    state: '20202020-b001-a001-a001-000000000106',
    problem: '20202020-b001-a001-a001-000000000107',
    fix: '20202020-b001-a001-a001-000000000108',
    outcome: '20202020-b001-a001-a001-000000000109',
    jobDate: '20202020-b001-a001-a001-000000000110',
    sourceRef: '20202020-b001-a001-a001-000000000111',
    createdBy: '20202020-b001-a001-a001-000000000112',
    createdAt: '20202020-b001-a001-a001-000000000113',
  },
};

export const voltcrmAssetsAllView = ({
  objectMetadataItems,
  useCoreNaming = false,
  twentyStandardFlatApplication,
}: {
  objectMetadataItems: ObjectMetadataEntity[];
  useCoreNaming?: boolean;
  twentyStandardFlatApplication: FlatApplication;
}): ViewDefinition => {
  const assetObjectMetadata = objectMetadataItems.find(
    (object) => object.standardId === STANDARD_OBJECT_IDS.voltcrmAsset,
  );

  if (!assetObjectMetadata) {
    throw new Error('VoltCRM Asset object metadata not found');
  }

  return {
    id: v4(),
    universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.view,
    applicationId: twentyStandardFlatApplication.id,
    name: useCoreNaming ? msg`All {objectLabelPlural}` : 'All Assets',
    objectMetadataId: assetObjectMetadata.id,
    type: 'table',
    key: 'INDEX',
    position: 0,
    icon: 'IconPhoto',
    filters: [],
    fields: [
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.name,
          )?.id ?? '',
        position: 0,
        isVisible: true,
        size: DEFAULT_VIEW_FIELD_SIZE,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.name,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.nicheTags,
          )?.id ?? '',
        position: 1,
        isVisible: true,
        size: 150,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.nicheTags,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.workTags,
          )?.id ?? '',
        position: 2,
        isVisible: true,
        size: 150,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.workTags,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.status,
          )?.id ?? '',
        position: 3,
        isVisible: true,
        size: 120,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.status,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.city,
          )?.id ?? '',
        position: 4,
        isVisible: true,
        size: 120,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.city,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.state,
          )?.id ?? '',
        position: 5,
        isVisible: true,
        size: 100,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.state,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.problem,
          )?.id ?? '',
        position: 6,
        isVisible: true,
        size: 200,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.problem,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.fix,
          )?.id ?? '',
        position: 7,
        isVisible: true,
        size: 200,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.fix,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.outcome,
          )?.id ?? '',
        position: 8,
        isVisible: true,
        size: 200,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.outcome,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.jobDate,
          )?.id ?? '',
        position: 9,
        isVisible: true,
        size: 120,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.jobDate,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.sourceRef,
          )?.id ?? '',
        position: 10,
        isVisible: true,
        size: 150,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.sourceRef,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === VOLTCRM_ASSET_STANDARD_FIELD_IDS.createdBy,
          )?.id ?? '',
        position: 11,
        isVisible: true,
        size: 150,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.createdBy,
      },
      {
        fieldMetadataId:
          assetObjectMetadata.fields.find(
            (field) =>
              field.standardId === BASE_OBJECT_STANDARD_FIELD_IDS.createdAt,
          )?.id ?? '',
        position: 12,
        isVisible: true,
        size: 150,
        universalIdentifier: VOLTCRM_ASSET_VIEW_IDS.fields.createdAt,
      },
    ],
  };
};
