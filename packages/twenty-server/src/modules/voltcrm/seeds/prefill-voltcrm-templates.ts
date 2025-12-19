import { type EntityManager } from 'typeorm';
import { FieldActorSource } from 'twenty-shared/types';

// Pre-generated UUIDs for consistency
export const PLUMBER_TEMPLATE_ID = '11111111-aaaa-4000-8000-000000000001';
export const HVAC_TEMPLATE_ID = '11111111-aaaa-4000-8000-000000000002';
export const GC_TEMPLATE_ID = '11111111-aaaa-4000-8000-000000000003';

export const prefillVoltcrmTemplates = async (
  entityManager: EntityManager,
  schemaName: string,
) => {
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.voltcrmNicheTemplate`, [
      'id',
      'name',
      'nicheTag',
      'channel',
      'subjectTemplate',
      'bodyTemplate',
      'allowedCTAs',
      'position',
      'createdBySource',
      'createdByWorkspaceMemberId',
      'createdByName',
      'createdByContext',
    ])
    .orIgnore()
    .values([
      {
        id: PLUMBER_TEMPLATE_ID,
        name: 'Plumber Outreach Template',
        nicheTag: 'PLUMBER',
        channel: 'EMAIL',
        subjectTemplate: 'Quick question about {{company}} plumbing projects',
        bodyTemplate: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{OpeningLine}}' }],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: "We've helped plumbing companies like yours grow by connecting them with quality subcontracting opportunities.",
                },
              ],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{ProofBlock}}' }],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{CTA}}' }],
            },
          ],
        }),
        allowedCTAs: ['QUICK_CALL', 'SEND_EXAMPLES'],
        position: 1,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: HVAC_TEMPLATE_ID,
        name: 'HVAC Outreach Template',
        nicheTag: 'HVAC',
        channel: 'EMAIL',
        subjectTemplate: 'Helping HVAC companies like {{company}} grow',
        bodyTemplate: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{OpeningLine}}' }],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: "Your 5-star reviews show your team's commitment to quality HVAC work. We think there could be a great partnership opportunity here.",
                },
              ],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{ProofBlock}}' }],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{CTA}}' }],
            },
          ],
        }),
        allowedCTAs: ['QUICK_CALL', 'SEND_EXAMPLES', 'COFFEE_MEETING'],
        position: 2,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
      {
        id: GC_TEMPLATE_ID,
        name: 'General Contractor Template',
        nicheTag: 'GC',
        channel: 'EMAIL',
        subjectTemplate: 'Partnership opportunity for {{company}}',
        bodyTemplate: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{OpeningLine}}' }],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: "We specialize in connecting general contractors with reliable specialty trade partners. I've been following your growth and think we could help.",
                },
              ],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{ProofBlock}}' }],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '{{CTA}}' }],
            },
          ],
        }),
        allowedCTAs: ['QUICK_CALL', 'COFFEE_MEETING', 'REFER_CLIENT'],
        position: 3,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
    ])
    .execute();
};
