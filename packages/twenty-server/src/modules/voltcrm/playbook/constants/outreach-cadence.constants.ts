import { type PlaybookCadence } from 'src/modules/voltcrm/playbook/types/playbook.types';

export const OUTREACH_CADENCE: PlaybookCadence = {
  name: 'Partner Outreach Cadence',
  triggerStage: 'OUTREACH_ACTIVE',
  steps: [
    {
      dayOffset: 0,
      title: 'Initial Email',
      taskType: 'EMAIL',
      description: 'Send initial outreach email introducing services',
    },
    {
      dayOffset: 3,
      title: 'Follow-up Call',
      taskType: 'CALL',
      description: 'Call to follow up on initial email',
    },
    {
      dayOffset: 7,
      title: 'Second Email',
      taskType: 'EMAIL',
      description: 'Send follow-up email with additional value proposition',
    },
    {
      dayOffset: 14,
      title: 'Final Touch',
      taskType: 'EMAIL',
      description: 'Final outreach attempt before moving to dormant',
    },
  ],
};

export const WARM_LEAD_STAGE = 'WARM';

export const OUTREACH_ACTIVE_STAGE = 'OUTREACH_ACTIVE';
