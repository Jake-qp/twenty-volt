import { FieldActorSource } from 'twenty-shared/types';
import { v4 as uuidv4 } from 'uuid';
import { type EntityManager } from 'typeorm';

// Pre-generated UUID v4s for consistency across seeds
const OUTREACH_WORKFLOW_ID = 'f2acedb7-d2f0-411a-8353-d50fef74d993';
const OUTREACH_VERSION_ID = '861f8efb-9b5c-446e-af9e-03f351e2567b';

const HOT_LEAD_WORKFLOW_ID = '6c323766-9421-4202-96cf-6e0955a39ab1';
const HOT_LEAD_VERSION_ID = '6fc6f464-99cc-40d9-a404-4d970aed3859';

// Step UUIDs for Partner Outreach Playbook
const OUTREACH_FILTER_STEP_ID = uuidv4();
const OUTREACH_TASK_1_STEP_ID = uuidv4();
const OUTREACH_DELAY_1_STEP_ID = uuidv4();
const OUTREACH_TASK_2_STEP_ID = uuidv4();
const OUTREACH_DELAY_2_STEP_ID = uuidv4();
const OUTREACH_TASK_3_STEP_ID = uuidv4();
const OUTREACH_DELAY_3_STEP_ID = uuidv4();
const OUTREACH_TASK_4_STEP_ID = uuidv4();

// Step UUIDs for Hot Lead Alert
const HOT_LEAD_FILTER_STEP_ID = uuidv4();
const HOT_LEAD_TASK_STEP_ID = uuidv4();

// Filter group UUIDs
const OUTREACH_FILTER_GROUP_ID = uuidv4();
const HOT_LEAD_FILTER_GROUP_ID = uuidv4();

const buildOutputSchemaForOpportunity = () => ({
  object: {
    label: 'Opportunity',
    isLeaf: false,
    type: 'object',
    value: {},
  },
});

const buildTriggerForOpportunityUpdate = (nextStepId: string) => ({
  type: 'DATABASE_EVENT',
  name: 'When Opportunity is Updated',
  settings: {
    eventName: 'opportunity.updated',
    fields: ['stage'],
    outputSchema: buildOutputSchemaForOpportunity(),
  },
  nextStepIds: [nextStepId],
});

const buildFilterStep = (
  stepId: string,
  filterGroupId: string,
  filterId: string,
  stageName: string,
  stageValue: string,
  nextStepIds: string[],
) => ({
  id: stepId,
  name: `Check Stage is ${stageName}`,
  type: 'FILTER',
  valid: true,
  settings: {
    input: {
      stepFilterGroups: [
        {
          id: filterGroupId,
          logicalOperator: 'AND',
        },
      ],
      stepFilters: [
        {
          id: filterId,
          type: 'SELECT',
          stepOutputKey: '{{trigger.properties.after.stage}}',
          operand: 'IS',
          value: stageValue,
          stepFilterGroupId: filterGroupId,
        },
      ],
    },
    outputSchema: {},
    errorHandlingOptions: {
      retryOnFailure: { value: false },
      continueOnFailure: { value: false },
    },
  },
  __typename: 'WorkflowAction',
  nextStepIds,
});

const buildDelayStep = (
  stepId: string,
  days: number,
  nextStepId: string | null,
) => ({
  id: stepId,
  name: `Wait ${days} day${days === 1 ? '' : 's'}`,
  type: 'DELAY',
  valid: true,
  settings: {
    input: {
      delayType: 'DURATION',
      duration: {
        days,
        hours: 0,
        minutes: 0,
        seconds: 0,
      },
    },
    outputSchema: {},
    errorHandlingOptions: {
      retryOnFailure: { value: false },
      continueOnFailure: { value: false },
    },
  },
  __typename: 'WorkflowAction',
  nextStepIds: nextStepId ? [nextStepId] : null,
});

const buildCreateTaskStep = (
  stepId: string,
  taskTitle: string,
  taskBody: string,
  nextStepId: string | null,
) => ({
  id: stepId,
  name: `Create Task: ${taskTitle}`,
  type: 'CREATE_RECORD',
  valid: true,
  settings: {
    input: {
      objectName: 'task',
      objectRecord: {
        title: `${taskTitle} - {{trigger.properties.after.name}}`,
        status: 'TODO',
        body: taskBody,
      },
    },
    outputSchema: {},
    errorHandlingOptions: {
      retryOnFailure: { value: false },
      continueOnFailure: { value: true },
    },
  },
  __typename: 'WorkflowAction',
  nextStepIds: nextStepId ? [nextStepId] : null,
});

// Rich task body content for each outreach step
const TASK_BODY_DAY_0 = `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ACTION: Send personalized intro email

WHAT TO INCLUDE:
• Introduce yourself and your company
• Mention their industry ({{trigger.properties.after.name}})
• Reference their location
• Include 1-2 relevant proof points

NEXT STEPS:
→ Check relevant Proof Pack for assets
→ Or use "Generate AI Draft" button
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

const TASK_BODY_DAY_3 = `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ACTION: Make follow-up phone call

WHAT TO DO:
• Check if they received your email
• Ask about their current situation
• Listen for pain points and needs
• Offer to send relevant case study

TALKING POINTS:
→ "I sent an email a few days ago..."
→ "What's your biggest challenge right now?"
→ "We helped [similar company] achieve..."
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

const TASK_BODY_DAY_7 = `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ACTION: Send follow-up email

WHAT TO INCLUDE:
• Reference your call attempt
• Provide specific value (case study/tip)
• Offer concrete meeting time
• Keep it short and actionable

EXAMPLE:
→ "I tried reaching you on [day]..."
→ "Thought you'd find this relevant..."
→ "Would Tuesday at 2pm work?"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

const TASK_BODY_DAY_14 = `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ACTION: Final outreach (for now)

WHAT TO DO:
• Send a brief, no-pressure message
• Provide one last piece of value
• Leave the door open for future
• Mark as "Nurture" if no response

TONE:
→ "I don't want to be a pest..."
→ "Here's something useful regardless..."
→ "Happy to reconnect when timing is better"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;

export const prefillVoltcrmWorkflows = async (
  entityManager: EntityManager,
  schemaName: string,
) => {
  // ===========================================
  // WORKFLOW 1: Partner Outreach Playbook
  // ===========================================
  // Flow: Filter → Task (Day 0) → Delay 3d → Task (Day 3) → Delay 4d → Task (Day 7) → Delay 7d → Task (Day 14)
  const outreachTrigger = buildTriggerForOpportunityUpdate(
    OUTREACH_FILTER_STEP_ID,
  );

  const outreachSteps = [
    buildFilterStep(
      OUTREACH_FILTER_STEP_ID,
      OUTREACH_FILTER_GROUP_ID,
      uuidv4(),
      'Outreach Active',
      'OUTREACH_ACTIVE',
      [OUTREACH_TASK_1_STEP_ID],
    ),
    // Day 0: Initial Email
    buildCreateTaskStep(
      OUTREACH_TASK_1_STEP_ID,
      '[Day 0] Send Intro Email',
      TASK_BODY_DAY_0,
      OUTREACH_DELAY_1_STEP_ID,
    ),
    // Wait 3 days
    buildDelayStep(OUTREACH_DELAY_1_STEP_ID, 3, OUTREACH_TASK_2_STEP_ID),
    // Day 3: Follow-up Call
    buildCreateTaskStep(
      OUTREACH_TASK_2_STEP_ID,
      '[Day 3] Follow-up Call',
      TASK_BODY_DAY_3,
      OUTREACH_DELAY_2_STEP_ID,
    ),
    // Wait 4 days (Day 3 + 4 = Day 7)
    buildDelayStep(OUTREACH_DELAY_2_STEP_ID, 4, OUTREACH_TASK_3_STEP_ID),
    // Day 7: Second Email
    buildCreateTaskStep(
      OUTREACH_TASK_3_STEP_ID,
      '[Day 7] Send Follow-up Email',
      TASK_BODY_DAY_7,
      OUTREACH_DELAY_3_STEP_ID,
    ),
    // Wait 7 days (Day 7 + 7 = Day 14)
    buildDelayStep(OUTREACH_DELAY_3_STEP_ID, 7, OUTREACH_TASK_4_STEP_ID),
    // Day 14: Final Touch
    buildCreateTaskStep(
      OUTREACH_TASK_4_STEP_ID,
      '[Day 14] Final Outreach',
      TASK_BODY_DAY_14,
      null,
    ),
  ];

  // Insert Partner Outreach Playbook workflow
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.workflow`, [
      'id',
      'name',
      'lastPublishedVersionId',
      'statuses',
      'position',
      'createdBySource',
      'createdByWorkspaceMemberId',
      'createdByName',
      'createdByContext',
    ])
    .orIgnore()
    .values([
      {
        id: OUTREACH_WORKFLOW_ID,
        name: 'Partner Outreach Playbook',
        lastPublishedVersionId: OUTREACH_VERSION_ID,
        statuses: ['ACTIVE'],
        position: 10,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
    ])
    .execute();

  // Insert Partner Outreach Playbook version
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.workflowVersion`, [
      'id',
      'name',
      'trigger',
      'steps',
      'status',
      'position',
      'workflowId',
    ])
    .orIgnore()
    .values([
      {
        id: OUTREACH_VERSION_ID,
        name: 'v1',
        trigger: JSON.stringify(outreachTrigger),
        steps: JSON.stringify(outreachSteps),
        status: 'ACTIVE',
        position: 1,
        workflowId: OUTREACH_WORKFLOW_ID,
      },
    ])
    .execute();

  // Insert automated trigger for Partner Outreach Playbook
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.workflowAutomatedTrigger`, [
      'id',
      'type',
      'settings',
      'workflowId',
    ])
    .orIgnore()
    .values([
      {
        id: uuidv4(),
        type: 'DATABASE_EVENT',
        settings: JSON.stringify({
          eventName: 'opportunity.updated',
          fields: ['stage'],
        }),
        workflowId: OUTREACH_WORKFLOW_ID,
      },
    ])
    .execute();

  // ===========================================
  // WORKFLOW 2: Hot Lead Alert
  // ===========================================
  const hotLeadTrigger = buildTriggerForOpportunityUpdate(
    HOT_LEAD_FILTER_STEP_ID,
  );

  const hotLeadSteps = [
    buildFilterStep(
      HOT_LEAD_FILTER_STEP_ID,
      HOT_LEAD_FILTER_GROUP_ID,
      uuidv4(),
      'Warm',
      'WARM',
      [HOT_LEAD_TASK_STEP_ID],
    ),
    {
      id: HOT_LEAD_TASK_STEP_ID,
      name: 'Create Hot Lead Task',
      type: 'CREATE_RECORD',
      valid: true,
      settings: {
        input: {
          objectName: 'task',
          objectRecord: {
            title:
              'HOT LEAD: {{trigger.properties.after.name}} - Schedule Meeting',
            status: 'TODO',
            body: 'This opportunity has moved to WARM stage. Schedule a meeting immediately!',
          },
        },
        outputSchema: {},
        errorHandlingOptions: {
          retryOnFailure: { value: false },
          continueOnFailure: { value: false },
        },
      },
      __typename: 'WorkflowAction',
      nextStepIds: null,
    },
  ];

  // Insert Hot Lead Alert workflow
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.workflow`, [
      'id',
      'name',
      'lastPublishedVersionId',
      'statuses',
      'position',
      'createdBySource',
      'createdByWorkspaceMemberId',
      'createdByName',
      'createdByContext',
    ])
    .orIgnore()
    .values([
      {
        id: HOT_LEAD_WORKFLOW_ID,
        name: 'Hot Lead Alert',
        lastPublishedVersionId: HOT_LEAD_VERSION_ID,
        statuses: ['ACTIVE'],
        position: 11,
        createdBySource: FieldActorSource.SYSTEM,
        createdByWorkspaceMemberId: null,
        createdByName: 'VoltCRM',
        createdByContext: {},
      },
    ])
    .execute();

  // Insert Hot Lead Alert version
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.workflowVersion`, [
      'id',
      'name',
      'trigger',
      'steps',
      'status',
      'position',
      'workflowId',
    ])
    .orIgnore()
    .values([
      {
        id: HOT_LEAD_VERSION_ID,
        name: 'v1',
        trigger: JSON.stringify(hotLeadTrigger),
        steps: JSON.stringify(hotLeadSteps),
        status: 'ACTIVE',
        position: 1,
        workflowId: HOT_LEAD_WORKFLOW_ID,
      },
    ])
    .execute();

  // Insert automated trigger for Hot Lead Alert
  await entityManager
    .createQueryBuilder()
    .insert()
    .into(`${schemaName}.workflowAutomatedTrigger`, [
      'id',
      'type',
      'settings',
      'workflowId',
    ])
    .orIgnore()
    .values([
      {
        id: uuidv4(),
        type: 'DATABASE_EVENT',
        settings: JSON.stringify({
          eventName: 'opportunity.updated',
          fields: ['stage'],
        }),
        workflowId: HOT_LEAD_WORKFLOW_ID,
      },
    ])
    .execute();
};
