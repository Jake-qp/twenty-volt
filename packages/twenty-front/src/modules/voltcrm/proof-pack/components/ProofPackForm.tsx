import styled from '@emotion/styled';
import { useState } from 'react';
import { IconCheck, IconX } from 'twenty-ui/display';
import { Button, TextInput } from 'twenty-ui/input';

import { TextArea } from '@/ui/input/components/TextArea';
import {
  type AssetNicheTag,
  ASSET_NICHE_TAG_OPTIONS,
} from '@/voltcrm/asset/types/Asset';
import { type ProofPack } from '@/voltcrm/proof-pack/types/ProofPack';

type ProofPackFormProps = {
  proofPack?: ProofPack;
  onSubmit: (data: ProofPackFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
};

export type ProofPackFormData = {
  name: string;
  nicheTags: AssetNicheTag[];
  introParagraph: string;
};

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(4)};
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledFormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(1)};
`;

const StyledLabel = styled.label`
  color: ${({ theme }) => theme.font.color.secondary};
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.medium};
`;

const StyledButtonRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing(2)};
  margin-top: ${({ theme }) => theme.spacing(2)};
`;

const StyledMultiSelectWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing(1)};
`;

const StyledChip = styled.div<{ isSelected: boolean; color: string }>`
  padding: ${({ theme }) => `${theme.spacing(1)} ${theme.spacing(2)}`};
  border-radius: ${({ theme }) => theme.border.radius.pill};
  font-size: ${({ theme }) => theme.font.size.sm};
  cursor: pointer;
  transition: all 160ms ease-in-out;
  background-color: ${({ theme, isSelected, color }) =>
    isSelected ? theme.tag.background[color] : theme.background.tertiary};
  color: ${({ theme, isSelected, color }) =>
    isSelected ? theme.tag.text[color] : theme.font.color.secondary};
  border: 1px solid
    ${({ theme, isSelected }) =>
      isSelected ? 'transparent' : theme.border.color.medium};

  &:hover {
    border-color: ${({ theme }) => theme.border.color.strong};
  }
`;

const getInitialFormData = (proofPack?: ProofPack): ProofPackFormData => ({
  name: proofPack?.name ?? '',
  nicheTags: (proofPack?.nicheTags as AssetNicheTag[]) ?? [],
  introParagraph: proofPack?.introParagraph ?? '',
});

export const ProofPackForm = ({
  proofPack,
  onSubmit,
  onCancel,
  isLoading,
}: ProofPackFormProps) => {
  const [formData, setFormData] = useState<ProofPackFormData>(
    getInitialFormData(proofPack),
  );

  const isEditing = Boolean(proofPack);

  const handleChange = <K extends keyof ProofPackFormData>(
    field: K,
    value: ProofPackFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleNicheTag = (tag: AssetNicheTag) => {
    const currentTags = formData.nicheTags;
    const newTags = currentTags.includes(tag)
      ? currentTags.filter((t) => t !== tag)
      : [...currentTags, tag];
    handleChange('nicheTags', newTags);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <StyledForm onSubmit={handleSubmit}>
      <StyledFormField>
        <StyledLabel>Name *</StyledLabel>
        <TextInput
          placeholder="Proof pack name"
          value={formData.name}
          onChange={(value) => handleChange('name', value)}
          disabled={isLoading}
        />
      </StyledFormField>

      <StyledFormField>
        <StyledLabel>Niche Tags</StyledLabel>
        <StyledMultiSelectWrapper>
          {ASSET_NICHE_TAG_OPTIONS.map((option) => (
            <StyledChip
              key={option.value}
              isSelected={formData.nicheTags.includes(option.value)}
              color={option.color}
              onClick={() => toggleNicheTag(option.value)}
            >
              {option.label}
            </StyledChip>
          ))}
        </StyledMultiSelectWrapper>
      </StyledFormField>

      <StyledFormField>
        <StyledLabel>Introduction Paragraph</StyledLabel>
        <TextArea
          textAreaId="proof-pack-intro"
          placeholder="Introduction text for this proof pack..."
          value={formData.introParagraph}
          onChange={(value) => handleChange('introParagraph', value)}
          minRows={4}
        />
      </StyledFormField>

      <StyledButtonRow>
        <Button
          Icon={IconX}
          title="Cancel"
          variant="secondary"
          onClick={onCancel}
          disabled={isLoading}
        />
        <Button
          Icon={IconCheck}
          title={isEditing ? 'Update Pack' : 'Create Pack'}
          variant="primary"
          onClick={handleSubmit}
          disabled={isLoading || !formData.name.trim()}
        />
      </StyledButtonRow>
    </StyledForm>
  );
};
