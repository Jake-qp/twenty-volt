import { Field, ObjectType } from '@nestjs/graphql';

import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class GeneratedDraftOutput {
  @Field({ nullable: true })
  subject?: string;

  @Field()
  openingLine: string;

  @Field()
  body: string;

  @Field()
  ctaUsed: string;

  @Field(() => GraphQLJSON)
  fieldsUsed: Record<string, unknown>;
}
