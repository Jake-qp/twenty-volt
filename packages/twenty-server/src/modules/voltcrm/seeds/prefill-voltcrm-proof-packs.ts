import { type EntityManager } from 'typeorm';

// Pre-generated UUIDs for consistency
export const PLUMBER_PROOF_PACK_ID = '33333333-aaaa-4000-8000-000000000001';
export const HVAC_PROOF_PACK_ID = '33333333-bbbb-4000-8000-000000000002';
export const GC_PROOF_PACK_ID = '33333333-cccc-4000-8000-000000000003';

// Helper to create Blocknote paragraph format (array of blocks, not doc object)
const createBlocknote = (text: string, id: string) =>
  JSON.stringify([
    {
      id,
      type: 'paragraph',
      props: {
        textColor: 'default',
        backgroundColor: 'default',
        textAlignment: 'left',
      },
      content: [{ type: 'text', text, styles: {} }],
      children: [],
    },
  ]);

export const prefillVoltcrmProofPacks = async (
  entityManager: EntityManager,
  schemaName: string,
) => {
  // RICH_TEXT_V2 fields are stored as introParagraphBlocknote and introParagraphMarkdown
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.voltcrmProofPack`, [
      'id',
      'name',
      'nicheTags',
      'introParagraphBlocknote',
      'introParagraphMarkdown',
      'position',
    ])
    .orIgnore()
    .values([
      {
        id: PLUMBER_PROOF_PACK_ID,
        name: 'Plumber Success Stories',
        nicheTags: ['PLUMBER'],
        introParagraphBlocknote: createBlocknote(
          'Here are some examples of the quality work we deliver for plumbing companies. Our partners provide fast emergency response within 45 minutes, licensed and insured quality work, and proven results with 5-star customer reviews.',
          'plumber-intro-1',
        ),
        introParagraphMarkdown:
          'Here are some examples of the quality work we deliver for plumbing companies. Our partners provide fast emergency response within 45 minutes, licensed and insured quality work, and proven results with 5-star customer reviews.',
        position: 1,
      },
      {
        id: HVAC_PROOF_PACK_ID,
        name: 'HVAC Success Stories',
        nicheTags: ['HVAC'],
        introParagraphBlocknote: createBlocknote(
          "Our HVAC partners consistently deliver exceptional results. They offer same-day service so you're not waiting in the heat, energy-efficient modern systems that save 30%+ on bills, and full 10-year parts and labor warranties.",
          'hvac-intro-1',
        ),
        introParagraphMarkdown:
          "Our HVAC partners consistently deliver exceptional results. They offer same-day service so you're not waiting in the heat, energy-efficient modern systems that save 30%+ on bills, and full 10-year parts and labor warranties.",
        position: 2,
      },
      {
        id: GC_PROOF_PACK_ID,
        name: 'General Contractor Success Stories',
        nicheTags: ['GC'],
        introParagraphBlocknote: createBlocknote(
          'We partner with contractors who deliver on their promises. Our GC partners are known for on-time project delivery, strict budget discipline with no surprise costs, and quality craftsmanship that stands the test of time.',
          'gc-intro-1',
        ),
        introParagraphMarkdown:
          'We partner with contractors who deliver on their promises. Our GC partners are known for on-time project delivery, strict budget discipline with no surprise costs, and quality craftsmanship that stands the test of time.',
        position: 3,
      },
    ])
    .execute();
};
