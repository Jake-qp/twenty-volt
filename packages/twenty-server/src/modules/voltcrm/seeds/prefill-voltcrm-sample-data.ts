import { type EntityManager } from 'typeorm';
import { FieldActorSource } from 'twenty-shared/types';

// Pre-generated UUIDs for sample companies
export const ABC_PLUMBING_ID = '44444444-aaaa-4000-8000-000000000001';
export const METRO_HVAC_ID = '44444444-bbbb-4000-8000-000000000002';
export const QUALITY_BUILDERS_ID = '44444444-cccc-4000-8000-000000000003';
export const FAST_DRAIN_ID = '44444444-dddd-4000-8000-000000000004';
export const COOL_AIR_ID = '44444444-eeee-4000-8000-000000000005';

// Pre-generated UUID for sample opportunity
export const ABC_PLUMBING_OPP_ID = '55555555-aaaa-4000-8000-000000000001';

export const prefillVoltcrmSampleData = async (
  entityManager: EntityManager,
  schemaName: string,
) => {
  // ========== SAMPLE COMPANIES ==========
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.company`, [
      'id',
      'name',
      'domainNamePrimaryLinkUrl',
      'addressAddressStreet1',
      'addressAddressStreet2',
      'addressAddressCity',
      'addressAddressState',
      'addressAddressPostcode',
      'addressAddressCountry',
      'employees',
      'position',
      'createdBySource',
      'createdByWorkspaceMemberId',
      'createdByName',
      'createdByContext',
    ])
    .orIgnore()
    .values([
      {
        id: ABC_PLUMBING_ID,
        name: 'ABC Plumbing',
        domainNamePrimaryLinkUrl: 'https://abcplumbing.com',
        addressAddressStreet1: '123 Main Street',
        addressAddressStreet2: null,
        addressAddressCity: 'Phoenix',
        addressAddressState: 'AZ',
        addressAddressPostcode: '85001',
        addressAddressCountry: 'United States',
        employees: 12,
        position: 100, // Higher position to separate from default companies
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM Sample',
        createdByContext: {},
      },
      {
        id: METRO_HVAC_ID,
        name: 'Metro HVAC Services',
        domainNamePrimaryLinkUrl: 'https://metrohvac.com',
        addressAddressStreet1: '456 Commerce Drive',
        addressAddressStreet2: 'Suite 200',
        addressAddressCity: 'Dallas',
        addressAddressState: 'TX',
        addressAddressPostcode: '75201',
        addressAddressCountry: 'United States',
        employees: 25,
        position: 101,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM Sample',
        createdByContext: {},
      },
      {
        id: QUALITY_BUILDERS_ID,
        name: 'Quality Builders LLC',
        domainNamePrimaryLinkUrl: 'https://qualitybuilders.com',
        addressAddressStreet1: '789 Construction Way',
        addressAddressStreet2: null,
        addressAddressCity: 'Denver',
        addressAddressState: 'CO',
        addressAddressPostcode: '80202',
        addressAddressCountry: 'United States',
        employees: 45,
        position: 102,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM Sample',
        createdByContext: {},
      },
      {
        id: FAST_DRAIN_ID,
        name: 'Fast Drain Solutions',
        domainNamePrimaryLinkUrl: 'https://fastdrain.com',
        addressAddressStreet1: '321 Service Road',
        addressAddressStreet2: null,
        addressAddressCity: 'Austin',
        addressAddressState: 'TX',
        addressAddressPostcode: '78701',
        addressAddressCountry: 'United States',
        employees: 8,
        position: 103,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM Sample',
        createdByContext: {},
      },
      {
        id: COOL_AIR_ID,
        name: 'Cool Air Systems',
        domainNamePrimaryLinkUrl: 'https://coolair.com',
        addressAddressStreet1: '555 Comfort Lane',
        addressAddressStreet2: 'Building A',
        addressAddressCity: 'Miami',
        addressAddressState: 'FL',
        addressAddressPostcode: '33101',
        addressAddressCountry: 'United States',
        employees: 18,
        position: 104,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM Sample',
        createdByContext: {},
      },
    ])
    .execute();

  // ========== SAMPLE OPPORTUNITY ==========
  // This opportunity is in OUTREACH_ACTIVE stage to trigger the Partner Outreach Playbook
  // and create sample tasks for the user to see
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.opportunity`, [
      'id',
      'name',
      'stage',
      'companyId',
      'position',
      'createdBySource',
      'createdByWorkspaceMemberId',
      'createdByName',
      'createdByContext',
    ])
    .orIgnore()
    .values([
      {
        id: ABC_PLUMBING_OPP_ID,
        name: 'ABC Plumbing - Partnership Opportunity',
        stage: 'OUTREACH_ACTIVE',
        companyId: ABC_PLUMBING_ID,
        position: 1,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM Sample',
        createdByContext: {},
      },
    ])
    .execute();
};
