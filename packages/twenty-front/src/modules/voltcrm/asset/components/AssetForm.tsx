import styled from '@emotion/styled';
import { useState } from 'react';
import { IconCheck, IconX } from 'twenty-ui/display';
import { Button, TextInput } from 'twenty-ui/input';

import { Select } from '@/ui/input/components/Select';
import { TextArea } from '@/ui/input/components/TextArea';
import {
  type Asset,
  type AssetNicheTag,
  type AssetStatus,
  type AssetWorkTag,
  ASSET_NICHE_TAG_OPTIONS,
  ASSET_STATUS_OPTIONS,
  ASSET_WORK_TAG_OPTIONS,
} from '@/voltcrm/asset/types/Asset';

type AssetFormProps = {
  asset?: Asset;
  onSubmit: (data: AssetFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
};

export type AssetFormData = {
  name: string;
  nicheTags: AssetNicheTag[];
  workTags: AssetWorkTag[];
  problem: string;
  fix: string;
  outcome: string;
  city: string;
  state: string;
  jobDate: string;
  sourceRef: string;
  status: AssetStatus;
};

const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(4)};
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledFormRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(3)};

  @media (max-width: 600px) {
    flex-direction: column;
  }
`;

const StyledFormField = styled.div<{ flex?: number }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(1)};
  flex: ${({ flex }) => flex ?? 1};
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

const getInitialFormData = (asset?: Asset): AssetFormData => ({
  name: asset?.name ?? '',
  nicheTags: (asset?.nicheTags as AssetNicheTag[]) ?? [],
  workTags: (asset?.workTags as AssetWorkTag[]) ?? [],
  problem: asset?.problem ?? '',
  fix: asset?.fix ?? '',
  outcome: asset?.outcome ?? '',
  city: asset?.city ?? '',
  state: asset?.state ?? '',
  jobDate: asset?.jobDate ?? '',
  sourceRef: asset?.sourceRef ?? '',
  status: (asset?.status as AssetStatus) ?? 'DRAFT',
});

export const AssetForm = ({
  asset,
  onSubmit,
  onCancel,
  isLoading,
}: AssetFormProps) => {
  const [formData, setFormData] = useState<AssetFormData>(
    getInitialFormData(asset),
  );

  const isEditing = Boolean(asset);

  const handleChange = <K extends keyof AssetFormData>(
    field: K,
    value: AssetFormData[K],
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

  const toggleWorkTag = (tag: AssetWorkTag) => {
    const currentTags = formData.workTags;
    const newTags = currentTags.includes(tag)
      ? currentTags.filter((t) => t !== tag)
      : [...currentTags, tag];
    handleChange('workTags', newTags);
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
          placeholder="Asset name"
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
        <StyledLabel>Work Tags</StyledLabel>
        <StyledMultiSelectWrapper>
          {ASSET_WORK_TAG_OPTIONS.map((option) => (
            <StyledChip
              key={option.value}
              isSelected={formData.workTags.includes(option.value)}
              color={option.color}
              onClick={() => toggleWorkTag(option.value)}
            >
              {option.label}
            </StyledChip>
          ))}
        </StyledMultiSelectWrapper>
      </StyledFormField>

      <StyledFormField>
        <StyledLabel>Problem</StyledLabel>
        <TextArea
          textAreaId="asset-problem"
          placeholder="What was the issue?"
          value={formData.problem}
          onChange={(value) => handleChange('problem', value)}
          minRows={2}
        />
      </StyledFormField>

      <StyledFormField>
        <StyledLabel>Fix</StyledLabel>
        <TextArea
          textAreaId="asset-fix"
          placeholder="What was done to resolve it?"
          value={formData.fix}
          onChange={(value) => handleChange('fix', value)}
          minRows={2}
        />
      </StyledFormField>

      <StyledFormField>
        <StyledLabel>Outcome</StyledLabel>
        <TextArea
          textAreaId="asset-outcome"
          placeholder="Results and metrics from the work"
          value={formData.outcome}
          onChange={(value) => handleChange('outcome', value)}
          minRows={2}
        />
      </StyledFormField>

      <StyledFormRow>
        <StyledFormField>
          <StyledLabel>City</StyledLabel>
          <TextInput
            placeholder="City"
            value={formData.city}
            onChange={(value) => handleChange('city', value)}
          />
        </StyledFormField>
        <StyledFormField>
          <StyledLabel>State</StyledLabel>
          <TextInput
            placeholder="State"
            value={formData.state}
            onChange={(value) => handleChange('state', value)}
          />
        </StyledFormField>
      </StyledFormRow>

      <StyledFormRow>
        <StyledFormField>
          <StyledLabel>Job Date</StyledLabel>
          <TextInput
            placeholder="YYYY-MM-DD"
            value={formData.jobDate}
            onChange={(value) => handleChange('jobDate', value)}
          />
        </StyledFormField>
        <StyledFormField>
          <StyledLabel>Source Reference</StyledLabel>
          <TextInput
            placeholder="e.g., ServiceTitan job ID"
            value={formData.sourceRef}
            onChange={(value) => handleChange('sourceRef', value)}
          />
        </StyledFormField>
      </StyledFormRow>

      <StyledFormField>
        <StyledLabel>Status</StyledLabel>
        <Select
          dropdownId="asset-status"
          value={formData.status}
          options={ASSET_STATUS_OPTIONS}
          onChange={(value) => handleChange('status', value)}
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
          title={isEditing ? 'Update Asset' : 'Create Asset'}
          variant="primary"
          onClick={handleSubmit}
          disabled={isLoading || !formData.name.trim()}
        />
      </StyledButtonRow>
    </StyledForm>
  );
};
