import { Module } from '@nestjs/common';

import { AiPersonalizationResolver } from 'src/modules/voltcrm/ai-personalization/ai-personalization.resolver';
import { AiDraftGeneratorService } from 'src/modules/voltcrm/ai-personalization/services/ai-draft-generator.service';

@Module({
  providers: [AiDraftGeneratorService, AiPersonalizationResolver],
  exports: [AiDraftGeneratorService],
})
export class AiPersonalizationModule {}
