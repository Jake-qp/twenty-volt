import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';

import { FieldMetadataEntity } from 'src/engine/metadata-modules/field-metadata/field-metadata.entity';
import { ObjectMetadataEntity } from 'src/engine/metadata-modules/object-metadata/object-metadata.entity';
import { StageSyncService } from 'src/modules/voltcrm/stage-sync/stage-sync.service';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [ObjectMetadataEntity, FieldMetadataEntity],
      'metadata',
    ),
  ],
  providers: [StageSyncService],
  exports: [StageSyncService],
})
export class StageSyncModule {}
