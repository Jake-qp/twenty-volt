import { type DataSource, type EntityManager } from 'typeorm';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';
import { prefillCompanies } from 'src/engine/workspace-manager/standard-objects-prefill-data/prefill-companies';
import { prefillPeople } from 'src/engine/workspace-manager/standard-objects-prefill-data/prefill-people';
import { prefillWorkflows } from 'src/engine/workspace-manager/standard-objects-prefill-data/prefill-workflows';
import { prefillVoltcrmWorkflows } from 'src/modules/voltcrm/playbook/standard-objects-prefill-data/prefill-voltcrm-workflows';
import { prefillVoltcrmTemplates } from 'src/modules/voltcrm/seeds/prefill-voltcrm-templates';
import { prefillVoltcrmAssets } from 'src/modules/voltcrm/seeds/prefill-voltcrm-assets';
import { prefillVoltcrmProofPacks } from 'src/modules/voltcrm/seeds/prefill-voltcrm-proof-packs';
import { prefillVoltcrmSampleData } from 'src/modules/voltcrm/seeds/prefill-voltcrm-sample-data';

export const standardObjectsPrefillData = async (
  dataSource: DataSource,
  schemaName: string,
  flatObjectMetadataMaps: FlatEntityMaps<FlatObjectMetadata>,
  flatFieldMetadataMaps: FlatEntityMaps<FlatFieldMetadata>,
) => {
  dataSource.transaction(async (entityManager: EntityManager) => {
    await prefillCompanies(entityManager, schemaName);

    await prefillPeople(entityManager, schemaName);

    await prefillWorkflows(
      entityManager,
      schemaName,
      flatObjectMetadataMaps,
      flatFieldMetadataMaps,
    );

    // VoltCRM prefill data
    await prefillVoltcrmWorkflows(entityManager, schemaName);
    await prefillVoltcrmTemplates(entityManager, schemaName);
    await prefillVoltcrmAssets(entityManager, schemaName);
    await prefillVoltcrmProofPacks(entityManager, schemaName);
    await prefillVoltcrmSampleData(entityManager, schemaName);
  });
};
