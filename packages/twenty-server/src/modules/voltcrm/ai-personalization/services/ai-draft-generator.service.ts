import { Injectable, Logger } from '@nestjs/common';

import { type AiModelRegistryService } from 'src/engine/metadata-modules/ai/ai-models/services/ai-model-registry.service';
import { type AiService } from 'src/engine/metadata-modules/ai/ai-models/services/ai.service';
import { type GlobalWorkspaceOrmManager } from 'src/engine/twenty-orm/global-workspace-datasource/global-workspace-orm.manager';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import {
  buildDraftUserPrompt,
  DRAFT_SYSTEM_PROMPT,
  type DraftPromptContext,
} from 'src/modules/voltcrm/ai-personalization/constants/draft-prompts.const';
import { type GenerateDraftInput } from 'src/modules/voltcrm/ai-personalization/dtos/generate-draft.input';
import { type GeneratedDraftOutput } from 'src/modules/voltcrm/ai-personalization/dtos/generated-draft.output';
import { type SaveDraftInput } from 'src/modules/voltcrm/ai-personalization/dtos/save-draft.input';

// Type definitions for workspace entities
type NicheTemplateRecord = {
  channel?: string;
  subjectTemplate?: string;
  bodyTemplate?: string;
  allowedCTAs?: unknown;
};

type AssetRecord = {
  name?: string;
  problem?: string;
  fix?: string;
  outcome?: string;
  city?: string;
  state?: string;
  nicheTags?: unknown;
};

type TaskRecord = {
  id: string;
  title?: string;
};

type TaskTargetRecord = {
  personId?: string;
  companyId?: string;
};

type PersonRecord = {
  name?: { firstName?: string; lastName?: string };
  emails?: { primaryEmail?: string };
  phones?: { primaryPhoneNumber?: string };
};

type CompanyRecord = {
  name?: string;
  address?: { addressCity?: string };
};

@Injectable()
export class AiDraftGeneratorService {
  private readonly logger = new Logger(AiDraftGeneratorService.name);

  constructor(
    private readonly aiService: AiService,
    private readonly aiModelRegistryService: AiModelRegistryService,
    private readonly globalWorkspaceOrmManager: GlobalWorkspaceOrmManager,
  ) {}

  async generateDraft(
    input: GenerateDraftInput,
    workspaceId: string,
  ): Promise<GeneratedDraftOutput> {
    const authContext = buildSystemAuthContext(workspaceId);

    return await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
      authContext,
      async () => {
        // Fetch the required data
        const [template, asset, task] = await Promise.all([
          this.fetchNicheTemplate(workspaceId, input.nicheTemplateId),
          this.fetchAsset(workspaceId, input.assetId),
          this.fetchTask(workspaceId, input.taskId),
        ]);

        if (!template) {
          throw new Error(`NicheTemplate not found: ${input.nicheTemplateId}`);
        }

        if (!asset) {
          throw new Error(`Asset not found: ${input.assetId}`);
        }

        if (!task) {
          throw new Error(`Task not found: ${input.taskId}`);
        }

        // Get contact and company from task targets
        const taskTargets = await this.fetchTaskTargets(
          workspaceId,
          input.taskId,
        );
        const personId = input.contactId || taskTargets?.personId;
        const companyId = input.companyId || taskTargets?.companyId;

        let contactName = 'Contact';
        let contactEmail: string | undefined;
        let contactPhone: string | undefined;
        let companyName = 'Company';
        let companyTerritory: string | undefined;

        if (personId) {
          const person = await this.fetchPerson(workspaceId, personId);

          if (person) {
            contactName =
              `${person.name?.firstName || ''} ${person.name?.lastName || ''}`.trim() ||
              'Contact';
            contactEmail = person.emails?.primaryEmail;
            contactPhone = person.phones?.primaryPhoneNumber;
          }
        }

        if (companyId) {
          const companyRecord = await this.fetchCompany(workspaceId, companyId);

          if (companyRecord) {
            companyName = companyRecord.name || 'Company';
            companyTerritory = companyRecord.address?.addressCity;
          }
        }

        // Determine channel type
        const channel: 'EMAIL' | 'LETTER' =
          template.channel === 'LETTER' ? 'LETTER' : 'EMAIL';

        // Build the prompt context
        const promptContext: DraftPromptContext = {
          contact: {
            name: contactName,
            email: contactEmail,
            phone: contactPhone,
          },
          company: {
            name: companyName,
            nicheTags: [],
            territory: companyTerritory,
          },
          template: {
            channel,
            subjectTemplate: template.subjectTemplate,
            bodyTemplate: template.bodyTemplate || '',
            allowedCTAs: this.extractCTAValues(template.allowedCTAs),
          },
          asset: {
            name: asset.name || 'Proof Asset',
            problem: asset.problem,
            fix: asset.fix,
            outcome: asset.outcome,
            city: asset.city,
            state: asset.state,
            nicheTags: this.extractTagValues(asset.nicheTags),
          },
          selectedCta: input.selectedCta,
        };

        // Generate the draft using AI
        const generatedText = await this.callAiModel(promptContext);

        // Parse the JSON response
        return this.parseAiResponse(generatedText);
      },
    );
  }

  async saveDraft(
    input: SaveDraftInput,
    workspaceId: string,
  ): Promise<{ id: string }> {
    const authContext = buildSystemAuthContext(workspaceId);

    return await this.globalWorkspaceOrmManager.executeInWorkspaceContext(
      authContext,
      async () => {
        const messageDraftRepository =
          await this.globalWorkspaceOrmManager.getRepository(
            workspaceId,
            'voltcrmMessageDraft',
            { shouldBypassPermissionChecks: true },
          );

        const draft = await messageDraftRepository.save({
          subject: input.subject,
          openingLine: input.openingLine,
          body: input.body,
          ctaUsed: input.ctaUsed,
          fieldsUsed: input.fieldsUsed,
          taskId: input.taskId,
          contactId: input.contactId,
          companyId: input.companyId,
          nicheTemplateId: input.nicheTemplateId,
          assetId: input.assetId,
          generatedAt: new Date(),
        });

        this.logger.log(
          `Saved message draft ${draft.id} for task ${input.taskId}`,
        );

        return { id: draft.id as string };
      },
    );
  }

  private async fetchNicheTemplate(
    workspaceId: string,
    templateId: string,
  ): Promise<NicheTemplateRecord | null> {
    const repository = await this.globalWorkspaceOrmManager.getRepository(
      workspaceId,
      'voltcrmNicheTemplate',
      { shouldBypassPermissionChecks: true },
    );

    const result = await repository.findOne({ where: { id: templateId } });

    return result as NicheTemplateRecord | null;
  }

  private async fetchAsset(
    workspaceId: string,
    assetId: string,
  ): Promise<AssetRecord | null> {
    const repository = await this.globalWorkspaceOrmManager.getRepository(
      workspaceId,
      'voltcrmAsset',
      { shouldBypassPermissionChecks: true },
    );

    const result = await repository.findOne({ where: { id: assetId } });

    return result as AssetRecord | null;
  }

  private async fetchTask(
    workspaceId: string,
    taskId: string,
  ): Promise<TaskRecord | null> {
    const repository = await this.globalWorkspaceOrmManager.getRepository(
      workspaceId,
      'task',
      { shouldBypassPermissionChecks: true },
    );

    const result = await repository.findOne({ where: { id: taskId } });

    return result as TaskRecord | null;
  }

  private async fetchTaskTargets(
    workspaceId: string,
    taskId: string,
  ): Promise<TaskTargetRecord | null> {
    const repository = await this.globalWorkspaceOrmManager.getRepository(
      workspaceId,
      'taskTarget',
      { shouldBypassPermissionChecks: true },
    );

    const result = await repository.findOne({ where: { taskId } });

    return result as TaskTargetRecord | null;
  }

  private async fetchPerson(
    workspaceId: string,
    personId: string,
  ): Promise<PersonRecord | null> {
    const repository = await this.globalWorkspaceOrmManager.getRepository(
      workspaceId,
      'person',
      { shouldBypassPermissionChecks: true },
    );

    const result = await repository.findOne({ where: { id: personId } });

    return result as PersonRecord | null;
  }

  private async fetchCompany(
    workspaceId: string,
    companyId: string,
  ): Promise<CompanyRecord | null> {
    const repository = await this.globalWorkspaceOrmManager.getRepository(
      workspaceId,
      'company',
      { shouldBypassPermissionChecks: true },
    );

    const result = await repository.findOne({ where: { id: companyId } });

    return result as CompanyRecord | null;
  }

  private extractCTAValues(allowedCTAs: unknown): string[] {
    if (!allowedCTAs || !Array.isArray(allowedCTAs)) {
      return ['Schedule a call'];
    }

    return allowedCTAs.map((cta: string | { value: string }) =>
      typeof cta === 'string' ? cta : cta.value,
    );
  }

  private extractTagValues(tags: unknown): string[] {
    if (!tags || !Array.isArray(tags)) {
      return [];
    }

    return tags.map((tag: string | { value: string }) =>
      typeof tag === 'string' ? tag : tag.value,
    );
  }

  private async callAiModel(context: DraftPromptContext): Promise<string> {
    const model = this.aiModelRegistryService.getDefaultPerformanceModel();

    if (!model) {
      throw new Error(
        'No AI model available. Please configure an API key in Settings → Admin Panel → Config Variables.',
      );
    }

    this.logger.log(`Generating draft using model: ${model.modelId}`);

    const userPrompt = buildDraftUserPrompt(context);

    const result = await this.aiService.generateText({
      messages: [
        { role: 'system', content: DRAFT_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      options: {
        model: model.model,
        temperature: 0.7,
        maxOutputTokens: 1500,
      },
    });

    return result;
  }

  private parseAiResponse(response: string): GeneratedDraftOutput {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error('No JSON object found in AI response');
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        subject?: string;
        openingLine?: string;
        body?: string;
        ctaUsed?: string;
        fieldsUsed?: string[];
      };

      if (!parsed.openingLine || !parsed.body || !parsed.ctaUsed) {
        throw new Error('Missing required fields in AI response');
      }

      return {
        subject: parsed.subject,
        openingLine: parsed.openingLine,
        body: parsed.body,
        ctaUsed: parsed.ctaUsed,
        fieldsUsed: {
          fields: parsed.fieldsUsed || [],
          generatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error('Failed to parse AI response', {
        response: response.substring(0, 500),
        error: error instanceof Error ? error.message : 'Unknown error',
      });

      throw new Error(
        'Failed to parse AI response. The model returned an invalid format.',
      );
    }
  }
}
