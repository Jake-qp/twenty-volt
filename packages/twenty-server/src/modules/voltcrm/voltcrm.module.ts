import { Module } from '@nestjs/common';

import { AiPersonalizationModule } from 'src/modules/voltcrm/ai-personalization/ai-personalization.module';
import { PlaybookModule } from 'src/modules/voltcrm/playbook/playbook.module';

@Module({
  imports: [PlaybookModule, AiPersonalizationModule],
})
export class VoltcrmModule {}
