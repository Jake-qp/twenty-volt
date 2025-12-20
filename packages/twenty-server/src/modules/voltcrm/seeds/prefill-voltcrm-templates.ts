import { type EntityManager } from 'typeorm';

// Pre-generated UUIDs for consistency
export const PLUMBER_TEMPLATE_ID = '11111111-aaaa-4000-8000-000000000001';
export const HVAC_TEMPLATE_ID = '11111111-aaaa-4000-8000-000000000002';
export const GC_TEMPLATE_ID = '11111111-aaaa-4000-8000-000000000003';

// Default body template as blocknote JSON
const createDefaultBodyTemplate = (middleText: string) =>
  JSON.stringify({
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: '{{OpeningLine}}' }],
      },
      { type: 'paragraph', content: [] },
      {
        type: 'paragraph',
        content: [{ type: 'text', text: middleText }],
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
  });

export const prefillVoltcrmTemplates = async (
  entityManager: EntityManager,
  schemaName: string,
) => {
  // Insert into the actual columns that exist in the workspace table
  // RICH_TEXT_V2 fields are stored as bodyTemplateBlocknote and bodyTemplateMarkdown
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.voltcrmNicheTemplate`, [
      'id',
      'name',
      'nicheTag',
      'channel',
      'subjectTemplate',
      'bodyTemplateBlocknote',
      'bodyTemplateMarkdown',
      'allowedCTAs',
      'position',
    ])
    .orIgnore()
    .values([
      {
        id: PLUMBER_TEMPLATE_ID,
        name: 'Plumber Outreach Template',
        nicheTag: 'PLUMBER',
        channel: 'EMAIL',
        subjectTemplate: 'Quick question about {{company}} plumbing projects',
        bodyTemplateBlocknote: createDefaultBodyTemplate(
          "We've helped plumbing companies like yours grow by connecting them with quality subcontracting opportunities.",
        ),
        bodyTemplateMarkdown:
          "{{OpeningLine}}\n\nWe've helped plumbing companies like yours grow by connecting them with quality subcontracting opportunities.\n\n{{ProofBlock}}\n\n{{CTA}}",
        allowedCTAs: ['QUICK_CALL', 'SEND_EXAMPLES'],
        position: 1,
      },
      {
        id: HVAC_TEMPLATE_ID,
        name: 'HVAC Outreach Template',
        nicheTag: 'HVAC',
        channel: 'EMAIL',
        subjectTemplate: 'Helping HVAC companies like {{company}} grow',
        bodyTemplateBlocknote: createDefaultBodyTemplate(
          "Your 5-star reviews show your team's commitment to quality HVAC work. We think there could be a great partnership opportunity here.",
        ),
        bodyTemplateMarkdown:
          "{{OpeningLine}}\n\nYour 5-star reviews show your team's commitment to quality HVAC work. We think there could be a great partnership opportunity here.\n\n{{ProofBlock}}\n\n{{CTA}}",
        allowedCTAs: ['QUICK_CALL', 'SEND_EXAMPLES', 'COFFEE_MEETING'],
        position: 2,
      },
      {
        id: GC_TEMPLATE_ID,
        name: 'General Contractor Template',
        nicheTag: 'GC',
        channel: 'EMAIL',
        subjectTemplate: 'Partnership opportunity for {{company}}',
        bodyTemplateBlocknote: createDefaultBodyTemplate(
          "We specialize in connecting general contractors with reliable specialty trade partners. I've been following your growth and think we could help.",
        ),
        bodyTemplateMarkdown:
          "{{OpeningLine}}\n\nWe specialize in connecting general contractors with reliable specialty trade partners. I've been following your growth and think we could help.\n\n{{ProofBlock}}\n\n{{CTA}}",
        allowedCTAs: ['QUICK_CALL', 'COFFEE_MEETING', 'REFER_CLIENT'],
        position: 3,
      },
    ])
    .execute();
};
