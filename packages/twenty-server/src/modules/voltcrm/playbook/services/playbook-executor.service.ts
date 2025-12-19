import { Injectable, Logger } from '@nestjs/common';

import { type GlobalWorkspaceOrmManager } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-orm.manager';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { type PlaybookCadence } from 'src/modules/voltcrm/playbook/types/playbook.types';

export type CreateTaskCadenceParams = {
  workspaceId: string;
  opportunityId: string;
  opportunityName: string | null;
  companyId: string | null;
  personId: string | null;
  cadence: PlaybookCadence;
};

export type CreateWarmLeadTaskParams = {
  workspaceId: string;
  opportunityId: string;
  opportunityName: string | null;
  companyId: string | null;
  personId: string | null;
};

@Injectable()
export class PlaybookExecutorService {
  private readonly logger = new Logger(PlaybookExecutorService.name);

  constructor(
    private readonly globalWorkspaceOrmManager: GlobalWorkspaceOrmManager,
  ) {}

  async createTaskCadence(params: CreateTaskCadenceParams): Promise<void> {
    const {
      workspaceId,
      opportunityId,
      opportunityName,
      companyId,
      personId,
      cadence,
    } = params;

    const authContext = buildSystemAuthContext(workspaceId);

    this.logger.log(
      `Creating ${cadence.steps.length} tasks for cadence "${cadence.name}" on opportunity ${opportunityId}`,
    );

    await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
      authContext,
      async () => {
        const taskRepository =
          await this.globalWorkspaceOrmManager.getRepository(
            workspaceId,
            'task',
            { shouldBypassPermissionChecks: true },
          );

        const taskTargetRepository =
          await this.globalWorkspaceOrmManager.getRepository(
            workspaceId,
            'taskTarget',
            { shouldBypassPermissionChecks: true },
          );

        const now = new Date();

        for (const step of cadence.steps) {
          const dueAt = new Date(now);

          dueAt.setDate(dueAt.getDate() + step.dayOffset);

          const taskTitle = opportunityName
            ? `${step.title} - ${opportunityName}`
            : step.title;

          const task = await taskRepository.save({
            title: taskTitle,
            status: 'TODO',
            dueAt,
          });

          this.logger.debug(
            `Created task "${taskTitle}" with due date ${dueAt.toISOString()}`,
          );

          await taskTargetRepository.save({
            taskId: task.id,
            opportunityId,
            companyId,
            personId,
          });
        }
      },
    );

    this.logger.log(
      `Successfully created ${cadence.steps.length} tasks for opportunity ${opportunityId}`,
    );
  }

  async createWarmLeadTask(params: CreateWarmLeadTaskParams): Promise<void> {
    const { workspaceId, opportunityId, opportunityName, companyId, personId } =
      params;

    const authContext = buildSystemAuthContext(workspaceId);

    this.logger.log(`Creating warm lead task for opportunity ${opportunityId}`);

    await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
      authContext,
      async () => {
        const taskRepository =
          await this.globalWorkspaceOrmManager.getRepository(
            workspaceId,
            'task',
            { shouldBypassPermissionChecks: true },
          );

        const taskTargetRepository =
          await this.globalWorkspaceOrmManager.getRepository(
            workspaceId,
            'taskTarget',
            { shouldBypassPermissionChecks: true },
          );

        const taskTitle = opportunityName
          ? `Hot Lead: ${opportunityName} - Schedule Meeting`
          : 'Hot Lead - Schedule Meeting';

        const task = await taskRepository.save({
          title: taskTitle,
          status: 'TODO',
          dueAt: new Date(),
        });

        this.logger.debug(`Created warm lead task "${taskTitle}"`);

        await taskTargetRepository.save({
          taskId: task.id,
          opportunityId,
          companyId,
          personId,
        });
      },
    );

    this.logger.log(
      `Successfully created warm lead task for opportunity ${opportunityId}`,
    );
  }
}
