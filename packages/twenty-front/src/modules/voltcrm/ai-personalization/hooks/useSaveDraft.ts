import { useMutation } from '@apollo/client';
import { useCallback } from 'react';

import { SAVE_MESSAGE_DRAFT } from '@/voltcrm/ai-personalization/graphql/mutations';

export type SaveDraftInput = {
  taskId: string;
  nicheTemplateId: string;
  assetId: string;
  subject?: string;
  openingLine: string;
  body: string;
  ctaUsed: string;
  fieldsUsed: Record<string, unknown>;
  contactId?: string;
  companyId?: string;
};

type SaveDraftMutationData = {
  saveMessageDraft: {
    id: string;
  };
};

type SaveDraftMutationVariables = {
  input: SaveDraftInput;
};

export const useSaveDraft = () => {
  const [saveDraftMutation, { loading, error, data }] = useMutation<
    SaveDraftMutationData,
    SaveDraftMutationVariables
  >(SAVE_MESSAGE_DRAFT);

  const saveDraft = useCallback(
    async (input: SaveDraftInput) => {
      const result = await saveDraftMutation({
        variables: { input },
      });

      return result.data?.saveMessageDraft;
    },
    [saveDraftMutation],
  );

  return {
    saveDraft,
    loading,
    error,
    savedDraft: data?.saveMessageDraft,
  };
};
