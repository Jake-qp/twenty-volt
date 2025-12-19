import { Injectable, Logger } from '@nestjs/common';

import { OnDatabaseBatchEvent } from 'src/engine/api/graphql/graphql-query-runner/decorators/on-database-batch-event.decorator';
import { DatabaseEventAction } from 'src/engine/api/graphql/graphql-query-runner/enums/database-event-action';
import { type ObjectRecordUpdateEvent } from 'src/engine/core-modules/event-emitter/types/object-record-update.event';
import { type WorkspaceEventBatch } from 'src/engine/workspace-event-emitter/types/workspace-event-batch.type';
import {
  OUTREACH_ACTIVE_STAGE,
  OUTREACH_CADENCE,
  WARM_LEAD_STAGE,
} from 'src/modules/voltcrm/playbook/constants/outreach-cadence.constants';
import { type PlaybookExecutorService } from 'src/modules/voltcrm/playbook/services/playbook-executor.service';

type OpportunityRecord = {
  id: string;
  name: string | null;
  stage: string;
  companyId: string | null;
  pointOfContactId: string | null;
};

@Injectable()
export class OpportunityStageChangeListener {
  private readonly logger = new Logger(OpportunityStageChangeListener.name);

  constructor(
    private readonly playbookExecutorService: PlaybookExecutorService,
  ) {}

  @OnDatabaseBatchEvent('opportunity', DatabaseEventAction.UPDATED)
  async handleOpportunityUpdate(
    payload: WorkspaceEventBatch<ObjectRecordUpdateEvent<OpportunityRecord>>,
  ): Promise<void> {
    const { workspaceId, events } = payload;

    if (!workspaceId) {
      this.logger.warn('No workspaceId in payload, skipping');

      return;
    }

    for (const event of events) {
      const { updatedFields } = event.properties;

      if (!updatedFields?.includes('stage')) {
        continue;
      }

      const oldStage = event.properties.before.stage;
      const newStage = event.properties.after.stage;

      if (oldStage === newStage) {
        continue;
      }

      this.logger.log(
        `Opportunity ${event.recordId} stage changed: ${oldStage} → ${newStage}`,
      );

      const opportunityAfter = event.properties.after;

      if (newStage === OUTREACH_ACTIVE_STAGE) {
        await this.handleOutreachActiveStage(
          workspaceId,
          event.recordId,
          opportunityAfter,
        );
      }

      if (newStage === WARM_LEAD_STAGE) {
        await this.handleWarmLeadStage(
          workspaceId,
          event.recordId,
          opportunityAfter,
        );
      }
    }
  }

  private async handleOutreachActiveStage(
    workspaceId: string,
    opportunityId: string,
    opportunity: OpportunityRecord,
  ): Promise<void> {
    this.logger.log(
      `Triggering outreach cadence for opportunity ${opportunityId}`,
    );

    try {
      await this.playbookExecutorService.createTaskCadence({
        workspaceId,
        opportunityId,
        opportunityName: opportunity.name,
        companyId: opportunity.companyId,
        personId: opportunity.pointOfContactId,
        cadence: OUTREACH_CADENCE,
      });
    } catch (error) {
      this.logger.error(
        `Failed to create outreach cadence for opportunity ${opportunityId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  private async handleWarmLeadStage(
    workspaceId: string,
    opportunityId: string,
    opportunity: OpportunityRecord,
  ): Promise<void> {
    this.logger.log(
      `Triggering warm lead task for opportunity ${opportunityId}`,
    );

    try {
      await this.playbookExecutorService.createWarmLeadTask({
        workspaceId,
        opportunityId,
        opportunityName: opportunity.name,
        companyId: opportunity.companyId,
        personId: opportunity.pointOfContactId,
      });
    } catch (error) {
      this.logger.error(
        `Failed to create warm lead task for opportunity ${opportunityId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
