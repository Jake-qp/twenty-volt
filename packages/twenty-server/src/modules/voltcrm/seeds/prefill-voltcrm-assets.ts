import { type EntityManager } from 'typeorm';
import { FieldActorSource } from 'twenty-shared/types';

// Pre-generated UUIDs for consistency
// Plumber assets
export const PLUMBER_ASSET_1_ID = '22222222-aaaa-4000-8000-000000000001';
export const PLUMBER_ASSET_2_ID = '22222222-aaaa-4000-8000-000000000002';
export const PLUMBER_ASSET_3_ID = '22222222-aaaa-4000-8000-000000000003';
export const PLUMBER_ASSET_4_ID = '22222222-aaaa-4000-8000-000000000004';

// HVAC assets
export const HVAC_ASSET_1_ID = '22222222-bbbb-4000-8000-000000000001';
export const HVAC_ASSET_2_ID = '22222222-bbbb-4000-8000-000000000002';
export const HVAC_ASSET_3_ID = '22222222-bbbb-4000-8000-000000000003';
export const HVAC_ASSET_4_ID = '22222222-bbbb-4000-8000-000000000004';

// General Contractor assets
export const GC_ASSET_1_ID = '22222222-cccc-4000-8000-000000000001';
export const GC_ASSET_2_ID = '22222222-cccc-4000-8000-000000000002';
export const GC_ASSET_3_ID = '22222222-cccc-4000-8000-000000000003';
export const GC_ASSET_4_ID = '22222222-cccc-4000-8000-000000000004';

export const prefillVoltcrmAssets = async (
  entityManager: EntityManager,
  schemaName: string,
) => {
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.voltcrmAsset`, [
      'id',
      'name',
      'nicheTags',
      'workTags',
      'problem',
      'fix',
      'outcome',
      'city',
      'state',
      'status',
      'position',
      'createdBySource',
      'createdByWorkspaceMemberId',
      'createdByName',
      'createdByContext',
    ])
    .orIgnore()
    .values([
      // ========== PLUMBER ASSETS ==========
      {
        id: PLUMBER_ASSET_1_ID,
        name: 'Before/After: Kitchen Drain Repair',
        nicheTags: ['PLUMBER'],
        workTags: ['SERVICE_CALL'],
        problem:
          'Kitchen sink was completely clogged, backing up into dishwasher. Customer had tried multiple drain cleaners with no success.',
        fix: 'Snaked main kitchen drain line, removed years of grease buildup. Installed new P-trap and garbage disposal connection.',
        outcome:
          'Full drainage restored same day. Customer left 5-star review praising fast response time.',
        city: 'Phoenix',
        state: 'AZ',
        status: 'APPROVED',
        position: 1,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: PLUMBER_ASSET_2_ID,
        name: '5-Star Review: Emergency Pipe Fix',
        nicheTags: ['PLUMBER'],
        workTags: ['SERVICE_CALL'],
        problem:
          'Burst pipe in basement at 2am causing flooding. Water was damaging finished basement.',
        fix: 'Emergency response within 45 minutes. Shut off main, replaced burst section of copper pipe, installed new shutoff valve.',
        outcome:
          '"They saved our basement! Arrived in under an hour at 2am and fixed everything. True professionals." - Sarah M.',
        city: 'Scottsdale',
        state: 'AZ',
        status: 'APPROVED',
        position: 2,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: PLUMBER_ASSET_3_ID,
        name: 'Case Study: Metro Plumbing 3x Growth',
        nicheTags: ['PLUMBER'],
        workTags: ['OTHER'],
        problem:
          'Metro Plumbing was stuck at $400K annual revenue with inconsistent lead flow and no partnership network.',
        fix: 'Partnered with VoltCRM to build referral relationships with 12 general contractors and 5 property management companies.',
        outcome:
          'Grew from $400K to $1.2M in 18 months. Now has consistent monthly referrals averaging 15-20 jobs.',
        city: 'Phoenix',
        state: 'AZ',
        status: 'APPROVED',
        position: 3,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: PLUMBER_ASSET_4_ID,
        name: 'Testimonial: Fast Response Time',
        nicheTags: ['PLUMBER'],
        workTags: ['SERVICE_CALL'],
        problem:
          'Property manager needed reliable plumber for 50+ unit apartment complex.',
        fix: 'Established priority response agreement with guaranteed 2-hour response for emergencies.',
        outcome:
          '"Best plumber we\'ve ever worked with. Always on time, fair prices, and they actually answer the phone." - Tom R., PM',
        city: 'Mesa',
        state: 'AZ',
        status: 'APPROVED',
        position: 4,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },

      // ========== HVAC ASSETS ==========
      {
        id: HVAC_ASSET_1_ID,
        name: 'Before/After: AC Unit Installation',
        nicheTags: ['HVAC'],
        workTags: ['OTHER'],
        problem:
          '20-year-old AC unit failing in July. Home reaching 95 degrees during peak hours.',
        fix: 'Same-day removal of old unit. Installed new 16 SEER Carrier system with smart thermostat integration.',
        outcome:
          'Home cooling to 72 degrees within 2 hours. 30% reduction in energy bills. Full 10-year warranty.',
        city: 'Dallas',
        state: 'TX',
        status: 'APPROVED',
        position: 5,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: HVAC_ASSET_2_ID,
        name: '5-Star Review: Summer AC Repair',
        nicheTags: ['HVAC'],
        workTags: ['SERVICE_CALL'],
        problem:
          'AC stopped working on the hottest day of summer. Family with newborn needed urgent help.',
        fix: 'Diagnosed failed capacitor within 15 minutes. Had replacement part on truck. System running in under an hour.',
        outcome:
          '"A lifesaver! They came out same day and had us cool again before dinner. So grateful!" - Jessica L.',
        city: 'Fort Worth',
        state: 'TX',
        status: 'APPROVED',
        position: 6,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: HVAC_ASSET_3_ID,
        name: 'Case Study: Cool Air Systems ROI',
        nicheTags: ['HVAC'],
        workTags: ['OTHER'],
        problem:
          'Cool Air Systems relied solely on Angi leads at $150-200 per lead with low close rates.',
        fix: 'Built partnership program with 8 home builders and 15 real estate agents for new construction and home sale referrals.',
        outcome:
          'Reduced cost per acquisition by 60%. Average job size increased from $3,500 to $8,500 with builder partnerships.',
        city: 'Dallas',
        state: 'TX',
        status: 'APPROVED',
        position: 7,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: HVAC_ASSET_4_ID,
        name: 'Testimonial: Professional Service',
        nicheTags: ['HVAC'],
        workTags: ['SERVICE_CALL'],
        problem:
          'Commercial property needed reliable HVAC partner for 3 office buildings.',
        fix: 'Created custom maintenance agreement with quarterly inspections and priority emergency service.',
        outcome:
          '"The most professional HVAC company we\'ve worked with in 20 years. They treat our buildings like their own." - Mike S.',
        city: 'Arlington',
        state: 'TX',
        status: 'APPROVED',
        position: 8,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },

      // ========== GENERAL CONTRACTOR ASSETS ==========
      {
        id: GC_ASSET_1_ID,
        name: 'Before/After: Kitchen Remodel',
        nicheTags: ['GC', 'REMODELER'],
        workTags: ['OTHER'],
        problem:
          '1970s kitchen with outdated layout, poor lighting, and failing appliances. Homeowners wanted open concept.',
        fix: 'Complete demo and rebuild. Removed load-bearing wall (with proper permits), installed new cabinets, quartz counters, and modern lighting.',
        outcome:
          'Transformed dark galley kitchen into bright open-concept space. Project completed on time and under budget.',
        city: 'Denver',
        state: 'CO',
        status: 'APPROVED',
        position: 9,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: GC_ASSET_2_ID,
        name: '5-Star Review: Home Addition',
        nicheTags: ['GC'],
        workTags: ['OTHER'],
        problem:
          'Growing family needed additional bedroom and bathroom. Limited backyard space for traditional addition.',
        fix: 'Designed and built 400 sq ft second-story addition with minimal disruption to first floor living.',
        outcome:
          '"From design to final walkthrough, they were amazing. Our home feels twice as big now!" - The Martinez Family',
        city: 'Aurora',
        state: 'CO',
        status: 'APPROVED',
        position: 10,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: GC_ASSET_3_ID,
        name: 'Case Study: Quality Builders Growth',
        nicheTags: ['GC'],
        workTags: ['OTHER'],
        problem:
          'Quality Builders was winning only 1 in 10 bids, spending too much time on estimates that went nowhere.',
        fix: 'Implemented VoltCRM partnership system to get warm referrals from architects and real estate developers.',
        outcome:
          'Bid-to-win ratio improved to 4 in 10. Revenue grew 85% in first year with same crew size.',
        city: 'Denver',
        state: 'CO',
        status: 'APPROVED',
        position: 11,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: GC_ASSET_4_ID,
        name: 'Testimonial: On-Time Completion',
        nicheTags: ['GC'],
        workTags: ['OTHER'],
        problem:
          'Real estate investor needed reliable GC for multiple flip projects simultaneously.',
        fix: 'Established project management system with weekly updates and guaranteed timeline commitments.',
        outcome:
          '"They\'ve done 6 flips for us now. Always on time, always on budget. My go-to contractor." - David K., Investor',
        city: 'Boulder',
        state: 'CO',
        status: 'APPROVED',
        position: 12,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
    ])
    .execute();
};
