import { type EntityManager } from 'typeorm';

// Pre-generated UUIDs for consistency
export const PLUMBER_PROOF_PACK_ID = '33333333-aaaa-4000-8000-000000000001';
export const HVAC_PROOF_PACK_ID = '33333333-bbbb-4000-8000-000000000002';
export const GC_PROOF_PACK_ID = '33333333-cccc-4000-8000-000000000003';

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
        introParagraphBlocknote: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Here are some examples of the quality work we deliver for plumbing companies:',
                },
              ],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Fast Response',
                        },
                        {
                          type: 'text',
                          text: ' - Emergency service within 45 minutes',
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Quality Work',
                        },
                        {
                          type: 'text',
                          text: ' - Licensed, insured, and guaranteed',
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Proven Results',
                        },
                        {
                          type: 'text',
                          text: ' - 5-star reviews from satisfied customers',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        }),
        introParagraphMarkdown:
          'Here are some examples of the quality work we deliver for plumbing companies:\n\n- **Fast Response** - Emergency service within 45 minutes\n- **Quality Work** - Licensed, insured, and guaranteed\n- **Proven Results** - 5-star reviews from satisfied customers',
        position: 1,
      },
      {
        id: HVAC_PROOF_PACK_ID,
        name: 'HVAC Success Stories',
        nicheTags: ['HVAC'],
        introParagraphBlocknote: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: "Our HVAC partners consistently deliver exceptional results. Here's what sets them apart:",
                },
              ],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Same-Day Service',
                        },
                        {
                          type: 'text',
                          text: ' - No waiting in the summer heat',
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Energy Efficiency',
                        },
                        {
                          type: 'text',
                          text: ' - Modern systems that save 30%+ on bills',
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Full Warranties',
                        },
                        {
                          type: 'text',
                          text: ' - 10-year parts and labor coverage',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        }),
        introParagraphMarkdown:
          "Our HVAC partners consistently deliver exceptional results. Here's what sets them apart:\n\n- **Same-Day Service** - No waiting in the summer heat\n- **Energy Efficiency** - Modern systems that save 30%+ on bills\n- **Full Warranties** - 10-year parts and labor coverage",
        position: 2,
      },
      {
        id: GC_PROOF_PACK_ID,
        name: 'General Contractor Success Stories',
        nicheTags: ['GC'],
        introParagraphBlocknote: JSON.stringify({
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'We partner with contractors who deliver on their promises. See the results:',
                },
              ],
            },
            { type: 'paragraph', content: [] },
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'On-Time Delivery',
                        },
                        {
                          type: 'text',
                          text: ' - Projects completed when promised',
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Budget Discipline',
                        },
                        {
                          type: 'text',
                          text: ' - No surprise costs or overruns',
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [
                        {
                          type: 'text',
                          marks: [{ type: 'bold' }],
                          text: 'Quality Craftsmanship',
                        },
                        {
                          type: 'text',
                          text: ' - Work that stands the test of time',
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        }),
        introParagraphMarkdown:
          'We partner with contractors who deliver on their promises. See the results:\n\n- **On-Time Delivery** - Projects completed when promised\n- **Budget Discipline** - No surprise costs or overruns\n- **Quality Craftsmanship** - Work that stands the test of time',
        position: 3,
      },
    ])
    .execute();
};
