import { useMutation } from '@apollo/client';
import { useCallback } from 'react';

import { GENERATE_MESSAGE_DRAFT } from '@/voltcrm/ai-personalization/graphql/mutations';

export type GenerateDraftInput = {
  taskId: string;
  nicheTemplateId: string;
  assetId: string;
  selectedCta: string;
  contactId?: string;
  companyId?: string;
};

export type GeneratedDraft = {
  subject?: string;
  openingLine: string;
  body: string;
  ctaUsed: string;
  fieldsUsed: Record<string, unknown>;
};

type GenerateDraftMutationData = {
  generateMessageDraft: GeneratedDraft;
};

type GenerateDraftMutationVariables = {
  input: GenerateDraftInput;
};

export const useGenerateDraft = () => {
  const [generateDraftMutation, { loading, error, data }] = useMutation<
    GenerateDraftMutationData,
    GenerateDraftMutationVariables
  >(GENERATE_MESSAGE_DRAFT);

  const generateDraft = useCallback(
    async (input: GenerateDraftInput) => {
      const result = await generateDraftMutation({
        variables: { input },
      });

      return result.data?.generateMessageDraft;
    },
    [generateDraftMutation],
  );

  return {
    generateDraft,
    loading,
    error,
    draft: data?.generateMessageDraft,
  };
};
