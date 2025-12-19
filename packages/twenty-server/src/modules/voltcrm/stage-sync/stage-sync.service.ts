import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { STANDARD_OBJECT_IDS } from 'twenty-shared/metadata';
import { Repository } from 'typeorm';

import { FieldMetadataEntity } from 'src/engine/metadata-modules/field-metadata/field-metadata.entity';
import { ObjectMetadataEntity } from 'src/engine/metadata-modules/object-metadata/object-metadata.entity';
import { OPPORTUNITY_STANDARD_FIELD_IDS } from 'src/engine/workspace-manager/workspace-sync-metadata/constants/standard-field-ids';

const VOLTCRM_OPPORTUNITY_STAGE_OPTIONS = [
  { value: 'IMPORTED', label: 'Imported', position: 0, color: 'gray' },
  {
    value: 'OUTREACH_ACTIVE',
    label: 'Outreach Active',
    position: 1,
    color: 'blue',
  },
  { value: 'ENGAGED', label: 'Engaged', position: 2, color: 'purple' },
  { value: 'WARM', label: 'Warm', position: 3, color: 'orange' },
  { value: 'MEETING', label: 'Meeting', position: 4, color: 'yellow' },
  {
    value: 'ACTIVE_PARTNER',
    label: 'Active Partner',
    position: 5,
    color: 'green',
  },
  { value: 'DORMANT', label: 'Dormant', position: 6, color: 'gray' },
  {
    value: 'DO_NOT_CONTACT',
    label: 'Do Not Contact',
    position: 7,
    color: 'red',
  },
];

@Injectable()
export class StageSyncService implements OnModuleInit {
  private readonly logger = new Logger(StageSyncService.name);

  constructor(
    @InjectRepository(ObjectMetadataEntity)
    private readonly objectMetadataRepository: Repository<ObjectMetadataEntity>,

    @InjectRepository(FieldMetadataEntity)
    private readonly fieldMetadataRepository: Repository<FieldMetadataEntity>,
  ) {}

  async onModuleInit(): Promise<void> {
    // Delay to allow app to fully initialize
    setTimeout(() => {
      this.syncOpportunityStageOptions().catch((error) => {
        this.logger.error('Failed to sync opportunity stage options', error);
      });
    }, 5000);
  }

  async syncOpportunityStageOptions(): Promise<void> {
    this.logger.log('Checking opportunity stage field options...');

    try {
      // Find all opportunity objects across workspaces
      const opportunityObjects = await this.objectMetadataRepository.find({
        where: {
          standardId: STANDARD_OBJECT_IDS.opportunity,
        },
      });

      if (!opportunityObjects || opportunityObjects.length === 0) {
        this.logger.log('No opportunity objects found');

        return;
      }

      let updatedCount = 0;

      for (const opportunityObject of opportunityObjects) {
        // Find the stage field for this opportunity object
        const stageField = await this.fieldMetadataRepository.findOne({
          where: {
            objectMetadataId: opportunityObject.id,
            standardId: OPPORTUNITY_STANDARD_FIELD_IDS.stage,
          },
        });

        if (!stageField) {
          this.logger.warn(
            `Stage field not found for workspace ${opportunityObject.workspaceId}`,
          );
          continue;
        }

        // Check if options need updating
        const currentOptions = stageField.options as Array<{
          value: string;
          label: string;
          position: number;
          color: string;
        }>;

        const hasVoltCRMStages = currentOptions?.some(
          (opt) => opt.value === 'OUTREACH_ACTIVE',
        );

        if (hasVoltCRMStages) {
          this.logger.log(
            `Workspace ${opportunityObject.workspaceId} already has VoltCRM stages`,
          );
          continue;
        }

        // Update the stage field options
        await this.fieldMetadataRepository.update(stageField.id, {
          options: VOLTCRM_OPPORTUNITY_STAGE_OPTIONS,
          defaultValue: "'IMPORTED'",
        });

        updatedCount++;
        this.logger.log(
          `Updated opportunity stage options for workspace ${opportunityObject.workspaceId}`,
        );
      }

      this.logger.log(
        `Stage sync complete. Updated ${updatedCount} workspace(s).`,
      );
    } catch (error) {
      this.logger.error('Failed to sync opportunity stage options', error);
    }
  }
}
