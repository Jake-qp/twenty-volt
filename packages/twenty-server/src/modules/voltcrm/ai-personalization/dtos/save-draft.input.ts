import { Field, InputType } from '@nestjs/graphql';

import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import GraphQLJSON from 'graphql-type-json';

import { UUIDScalarType } from 'src/engine/api/graphql/workspace-schema-builder/graphql-types/scalars';

@InputType()
export class SaveDraftInput {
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
  @IsOptional()
  @Field({ nullable: true })
  subject?: string;

  @IsString()
  @IsNotEmpty()
  @Field()
  openingLine: string;

  @IsString()
  @IsNotEmpty()
  @Field()
  body: string;

  @IsString()
  @IsNotEmpty()
  @Field()
  ctaUsed: string;

  @Field(() => GraphQLJSON)
  fieldsUsed: Record<string, unknown>;

  @IsUUID()
  @IsOptional()
  @Field(() => UUIDScalarType, { nullable: true })
  contactId?: string;

  @IsUUID()
  @IsOptional()
  @Field(() => UUIDScalarType, { nullable: true })
  companyId?: string;
}
