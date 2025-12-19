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
const OUTREACH_TASK_2_STEP_ID = uuidv4();
const OUTREACH_TASK_3_STEP_ID = uuidv4();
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

const buildCreateTaskStep = (
  stepId: string,
  taskTitle: string,
  dayOffset: number,
  nextStepId: string | null,
) => ({
  id: stepId,
  name: `Create Task: ${taskTitle.split(' - ')[0]}`,
  type: 'CREATE_RECORD',
  valid: true,
  settings: {
    input: {
      objectName: 'task',
      objectRecord: {
        title: `${taskTitle} - {{trigger.properties.after.name}}`,
        status: 'TODO',
        // Note: dueAt calculation would need server-side logic
        // For now, using trigger timestamp as base
        body: `Day ${dayOffset} task for opportunity {{trigger.properties.after.name}}`,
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

export const prefillVoltcrmWorkflows = async (
  entityManager: EntityManager,
  schemaName: string,
) => {
  // ===========================================
  // WORKFLOW 1: Partner Outreach Playbook
  // ===========================================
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
    buildCreateTaskStep(
      OUTREACH_TASK_1_STEP_ID,
      'Initial Email',
      0,
      OUTREACH_TASK_2_STEP_ID,
    ),
    buildCreateTaskStep(
      OUTREACH_TASK_2_STEP_ID,
      'Follow-up Call',
      3,
      OUTREACH_TASK_3_STEP_ID,
    ),
    buildCreateTaskStep(
      OUTREACH_TASK_3_STEP_ID,
      'Second Email',
      7,
      OUTREACH_TASK_4_STEP_ID,
    ),
    buildCreateTaskStep(OUTREACH_TASK_4_STEP_ID, 'Final Touch', 14, null),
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
