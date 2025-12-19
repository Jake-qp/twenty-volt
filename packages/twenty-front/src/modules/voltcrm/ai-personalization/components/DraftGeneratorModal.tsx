import styled from '@emotion/styled';
import { useCallback, useState } from 'react';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { Button } from '@/ui/input/button/components/Button';
import { Select } from '@/ui/input/components/Select';
import { Modal } from '@/ui/modal/components/Modal';
import { DraftPreview } from '@/voltcrm/ai-personalization/components/DraftPreview';
import { useGenerateDraft } from '@/voltcrm/ai-personalization/hooks/useGenerateDraft';
import { useSaveDraft } from '@/voltcrm/ai-personalization/hooks/useSaveDraft';
import {
  draftGeneratorModalOpenState,
  generatedDraftState,
  selectedAssetIdState,
  selectedCtaState,
  selectedNicheTemplateIdState,
} from '@/voltcrm/ai-personalization/states/draftGeneratorState';
import { IconSparkles } from 'twenty-ui/display';

const StyledModalContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(4)};
  padding: ${({ theme }) => theme.spacing(4)};
  min-width: 500px;
`;

const StyledFormSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledLabel = styled.label`
  color: ${({ theme }) => theme.font.color.primary};
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.medium};
`;

const StyledButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(2)};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing(4)};
`;

const StyledLoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing(8)};
  gap: ${({ theme }) => theme.spacing(4)};
`;

const StyledLoadingText = styled.div`
  color: ${({ theme }) => theme.font.color.secondary};
  font-size: ${({ theme }) => theme.font.size.md};
`;

const StyledErrorText = styled.div`
  color: ${({ theme }) => theme.color.red};
  font-size: ${({ theme }) => theme.font.size.sm};
  padding: ${({ theme }) => theme.spacing(2)};
  background: ${({ theme }) => theme.background.danger};
  border-radius: ${({ theme }) => theme.border.radius.sm};
`;

type DraftGeneratorModalProps = {
  taskId: string;
  contactId?: string;
  companyId?: string;
};

export const DraftGeneratorModal = ({
  taskId,
  contactId,
  companyId,
}: DraftGeneratorModalProps) => {
  const [isOpen, setIsOpen] = useRecoilState(draftGeneratorModalOpenState);
  const [selectedTemplateId, setSelectedTemplateId] = useRecoilState(
    selectedNicheTemplateIdState,
  );
  const [selectedAssetId, setSelectedAssetId] =
    useRecoilState(selectedAssetIdState);
  const [selectedCta, setSelectedCta] = useRecoilState(selectedCtaState);
  const setGeneratedDraft = useSetRecoilState(generatedDraftState);
  const generatedDraft = useRecoilValue(generatedDraftState);

  const [step, setStep] = useState<'form' | 'loading' | 'preview'>('form');
  const [error, setError] = useState<string | null>(null);

  const { generateDraft } = useGenerateDraft();
  const { saveDraft, loading: saving } = useSaveDraft();

  // Fetch templates
  const { records: templates } = useFindManyRecords({
    objectNameSingular: 'voltcrmNicheTemplate',
    limit: 50,
  });

  // Fetch assets
  const { records: assets } = useFindManyRecords({
    objectNameSingular: 'voltcrmAsset',
    filter: { status: { eq: 'APPROVED' } },
    limit: 50,
  });

  // Get selected template for CTA options
  const selectedTemplate = templates?.find(
    (t: { id: string }) => t.id === selectedTemplateId,
  );
  const allowedCTAs = (
    selectedTemplate as { allowedCTAs?: Array<{ value: string }> }
  )?.allowedCTAs;

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setStep('form');
    setError(null);
    setSelectedTemplateId(null);
    setSelectedAssetId(null);
    setSelectedCta(null);
    setGeneratedDraft(null);
  }, [
    setIsOpen,
    setSelectedTemplateId,
    setSelectedAssetId,
    setSelectedCta,
    setGeneratedDraft,
  ]);

  const handleGenerate = useCallback(async () => {
    if (!selectedTemplateId || !selectedAssetId || !selectedCta) {
      setError('Please select a template, asset, and CTA');

      return;
    }

    setStep('loading');
    setError(null);

    try {
      const draft = await generateDraft({
        taskId,
        nicheTemplateId: selectedTemplateId,
        assetId: selectedAssetId,
        selectedCta,
        contactId,
        companyId,
      });

      if (draft) {
        setGeneratedDraft(draft);
        setStep('preview');
      } else {
        throw new Error('No draft generated');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate draft');
      setStep('form');
    }
  }, [
    selectedTemplateId,
    selectedAssetId,
    selectedCta,
    taskId,
    contactId,
    companyId,
    generateDraft,
    setGeneratedDraft,
  ]);

  const handleRegenerate = useCallback(() => {
    setStep('form');
    setGeneratedDraft(null);
  }, [setGeneratedDraft]);

  const handleSave = useCallback(async () => {
    if (!generatedDraft || !selectedTemplateId || !selectedAssetId) {
      return;
    }

    try {
      await saveDraft({
        taskId,
        nicheTemplateId: selectedTemplateId,
        assetId: selectedAssetId,
        subject: generatedDraft.subject,
        openingLine: generatedDraft.openingLine,
        body: generatedDraft.body,
        ctaUsed: generatedDraft.ctaUsed,
        fieldsUsed: generatedDraft.fieldsUsed,
        contactId,
        companyId,
      });

      handleClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save draft');
    }
  }, [
    generatedDraft,
    selectedTemplateId,
    selectedAssetId,
    taskId,
    contactId,
    companyId,
    saveDraft,
    handleClose,
  ]);

  if (!isOpen) {
    return null;
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <Modal.Header>Generate Personalized Draft</Modal.Header>
      <Modal.Content>
        {step === 'form' && (
          <StyledModalContent>
            {error && <StyledErrorText>{error}</StyledErrorText>}

            <StyledFormSection>
              <StyledLabel>Select Template</StyledLabel>
              <Select
                dropdownId="template-select"
                value={selectedTemplateId || ''}
                options={
                  templates?.map((t: { id: string; name: string }) => ({
                    value: t.id,
                    label: t.name,
                  })) || []
                }
                onChange={(value) => {
                  setSelectedTemplateId(value);
                  setSelectedCta(null);
                }}
              />
            </StyledFormSection>

            <StyledFormSection>
              <StyledLabel>Select Proof Asset</StyledLabel>
              <Select
                dropdownId="asset-select"
                value={selectedAssetId || ''}
                options={
                  assets?.map((a: { id: string; name: string }) => ({
                    value: a.id,
                    label: a.name,
                  })) || []
                }
                onChange={setSelectedAssetId}
              />
            </StyledFormSection>

            {selectedTemplateId && allowedCTAs && (
              <StyledFormSection>
                <StyledLabel>Select Call to Action</StyledLabel>
                <Select
                  dropdownId="cta-select"
                  value={selectedCta || ''}
                  options={allowedCTAs.map((cta: { value: string }) => ({
                    value: cta.value,
                    label: cta.value.replace(/_/g, ' '),
                  }))}
                  onChange={setSelectedCta}
                />
              </StyledFormSection>
            )}

            <StyledButtonRow>
              <Button
                title="Cancel"
                variant="secondary"
                onClick={handleClose}
              />
              <Button
                title="Generate"
                variant="primary"
                accent="blue"
                Icon={IconSparkles}
                onClick={handleGenerate}
                disabled={
                  !selectedTemplateId || !selectedAssetId || !selectedCta
                }
              />
            </StyledButtonRow>
          </StyledModalContent>
        )}

        {step === 'loading' && (
          <StyledLoadingContainer>
            <IconSparkles size={32} />
            <StyledLoadingText>
              Generating personalized draft...
            </StyledLoadingText>
          </StyledLoadingContainer>
        )}

        {step === 'preview' && generatedDraft && (
          <DraftPreview
            draft={generatedDraft}
            onRegenerate={handleRegenerate}
            onSave={handleSave}
            isSaving={saving}
          />
        )}
      </Modal.Content>
    </Modal>
  );
};
