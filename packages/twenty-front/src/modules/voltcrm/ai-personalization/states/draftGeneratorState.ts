import { atom } from 'recoil';

import { type GeneratedDraft } from '@/voltcrm/ai-personalization/hooks/useGenerateDraft';

export const draftGeneratorModalOpenState = atom<boolean>({
  key: 'draftGeneratorModalOpenState',
  default: false,
});

export const draftGeneratorStepState = atom<number>({
  key: 'draftGeneratorStepState',
  default: 0,
});

export const selectedNicheTemplateIdState = atom<string | null>({
  key: 'selectedNicheTemplateIdState',
  default: null,
});

export const selectedAssetIdState = atom<string | null>({
  key: 'selectedAssetIdState',
  default: null,
});

export const selectedCtaState = atom<string | null>({
  key: 'selectedCtaState',
  default: null,
});

export const generatedDraftState = atom<GeneratedDraft | null>({
  key: 'generatedDraftState',
  default: null,
});

export const draftGeneratorLoadingState = atom<boolean>({
  key: 'draftGeneratorLoadingState',
  default: false,
});

export const draftGeneratorErrorState = atom<string | null>({
  key: 'draftGeneratorErrorState',
  default: null,
});
