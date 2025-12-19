import { Field, InputType } from '@nestjs/graphql';

import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

import { UUIDScalarType } from 'src/engine/api/graphql/workspace-schema-builder/graphql-types/scalars';

@InputType()
export class GenerateDraftInput {
  @IsUUID()
  @IsNotEmpty()
  @Field(() => UUIDScalarType)
  taskId: string;

  @IsUUID()
  @IsNotEmpty()
  @Field(() => UUIDScalarType)
  nicheTemplateId: string;

  @IsUUID()
  @IsNotEmpty()
  @Field(() => UUIDScalarType)
  assetId: string;

  @IsString()
  @IsNotEmpty()
  @Field(() => String)
  selectedCta: string;

  @IsUUID()
  @IsOptional()
  @Field(() => UUIDScalarType, { nullable: true })
  contactId?: string;

  @IsUUID()
  @IsOptional()
  @Field(() => UUIDScalarType, { nullable: true })
  companyId?: string;
}
