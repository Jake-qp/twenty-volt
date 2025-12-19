import { Module } from '@nestjs/common';

import { AiPersonalizationModule } from 'src/modules/voltcrm/ai-personalization/ai-personalization.module';
import { PlaybookModule } from 'src/modules/voltcrm/playbook/playbook.module';
import { StageSyncModule } from 'src/modules/voltcrm/stage-sync/stage-sync.module';

@Module({
  imports: [PlaybookModule, AiPersonalizationModule, StageSyncModule],
})
export class VoltcrmModule {}
