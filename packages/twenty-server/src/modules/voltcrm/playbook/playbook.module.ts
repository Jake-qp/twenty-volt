import { Module } from '@nestjs/common';

import { OpportunityStageChangeListener } from 'src/modules/voltcrm/playbook/listeners/opportunity-stage-change.listener';
import { PlaybookExecutorService } from 'src/modules/voltcrm/playbook/services/playbook-executor.service';

@Module({
  providers: [PlaybookExecutorService, OpportunityStageChangeListener],
  exports: [PlaybookExecutorService],
})
export class PlaybookModule {}
