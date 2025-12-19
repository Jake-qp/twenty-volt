import { UseGuards, UsePipes } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';

import { ResolverValidationPipe } from 'src/engine/core-modules/graphql/pipes/resolver-validation.pipe';
import { type WorkspaceEntity } from 'src/engine/core-modules/workspace/workspace.entity';
import { AuthWorkspace } from 'src/engine/decorators/auth/auth-workspace.decorator';
import { WorkspaceAuthGuard } from 'src/engine/guards/workspace-auth.guard';
import { type GenerateDraftInput } from 'src/modules/voltcrm/ai-personalization/dtos/generate-draft.input';
import { GeneratedDraftOutput } from 'src/modules/voltcrm/ai-personalization/dtos/generated-draft.output';
import { type SaveDraftInput } from 'src/modules/voltcrm/ai-personalization/dtos/save-draft.input';
import { SavedDraftOutput } from 'src/modules/voltcrm/ai-personalization/dtos/saved-draft.output';
import { type AiDraftGeneratorService } from 'src/modules/voltcrm/ai-personalization/services/ai-draft-generator.service';

@UseGuards(WorkspaceAuthGuard)
@Resolver()
@UsePipes(ResolverValidationPipe)
export class AiPersonalizationResolver {
  constructor(
    private readonly aiDraftGeneratorService: AiDraftGeneratorService,
  ) {}

  @Mutation(() => GeneratedDraftOutput)
  async generateMessageDraft(
    @Args('input') input: GenerateDraftInput,
    @AuthWorkspace() { id: workspaceId }: WorkspaceEntity,
  ): Promise<GeneratedDraftOutput> {
    return this.aiDraftGeneratorService.generateDraft(input, workspaceId);
  }

  @Mutation(() => SavedDraftOutput)
  async saveMessageDraft(
    @Args('input') input: SaveDraftInput,
    @AuthWorkspace() { id: workspaceId }: WorkspaceEntity,
  ): Promise<SavedDraftOutput> {
    return this.aiDraftGeneratorService.saveDraft(input, workspaceId);
  }
}
