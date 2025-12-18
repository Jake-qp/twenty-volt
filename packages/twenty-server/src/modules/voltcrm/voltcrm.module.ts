import { Module } from '@nestjs/common';

import { PlaybookModule } from 'src/modules/voltcrm/playbook/playbook.module';

@Module({
  imports: [PlaybookModule],
})
export class VoltcrmModule {}
