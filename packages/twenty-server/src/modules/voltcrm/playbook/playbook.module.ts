import { Module } from '@nestjs/common';

import { PlaybookExecutorService } from 'src/modules/voltcrm/playbook/services/playbook-executor.service';

// Note: OpportunityStageChangeListener has been removed.
// Playbook automation is now handled by visible Workflows in Settings → Workflows.
// See: prefill-voltcrm-workflows.ts for the workflow definitions.

@Module({
  providers: [PlaybookExecutorService],
  exports: [PlaybookExecutorService],
})
export class PlaybookModule {}
