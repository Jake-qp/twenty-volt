import styled from '@emotion/styled';
import { useState } from 'react';
import { IconEdit, IconTrash, IconX } from 'twenty-ui/display';
import { Button, LightIconButton } from 'twenty-ui/input';
import { Tag, type TagColor } from 'twenty-ui/components';

import { useDeleteAsset } from '@/voltcrm/asset/hooks/useDeleteAsset';
import { useUpdateAsset } from '@/voltcrm/asset/hooks/useUpdateAsset';
import {
  type Asset,
  ASSET_NICHE_TAG_OPTIONS,
  ASSET_STATUS_OPTIONS,
  ASSET_WORK_TAG_OPTIONS,
} from '@/voltcrm/asset/types/Asset';

import { AssetAttachmentUpload } from './AssetAttachmentUpload';
import { AssetForm, type AssetFormData } from './AssetForm';

type AssetDetailDrawerProps = {
  asset: Asset;
  onClose: () => void;
  onDeleted: () => void;
};

const StyledDrawer = styled.div`
  background-color: ${({ theme }) => theme.background.primary};
  border-left: 1px solid ${({ theme }) => theme.border.color.medium};
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 100vw;
  width: 480px;
`;

const StyledHeader = styled.div`
  align-items: center;
  border-bottom: 1px solid ${({ theme }) => theme.border.color.light};
  display: flex;
  justify-content: space-between;
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledTitle = styled.h3`
  color: ${({ theme }) => theme.font.color.primary};
  flex: 1;
  font-size: ${({ theme }) => theme.font.size.lg};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledHeaderActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(1)};
`;

const StyledContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledSection = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing(4)};
`;

const StyledSectionTitle = styled.h4`
  margin: 0 0 ${({ theme }) => theme.spacing(2)} 0;
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  color: ${({ theme }) => theme.font.color.secondary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const StyledFieldRow = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing(3)};
`;

const StyledFieldLabel = styled.div`
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme }) => theme.font.color.tertiary};
  margin-bottom: ${({ theme }) => theme.spacing(1)};
`;

const StyledFieldValue = styled.div`
  font-size: ${({ theme }) => theme.font.size.md};
  color: ${({ theme }) => theme.font.color.primary};
  white-space: pre-wrap;
`;

const StyledTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing(1)};
`;

const StyledDeleteConfirm = styled.div`
  background-color: ${({ theme }) => theme.background.danger};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(3)};
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledDeleteMessage = styled.p`
  color: ${({ theme }) => theme.font.color.primary};
  margin: 0;
`;

const StyledDeleteActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(2)};
  justify-content: flex-end;
`;

const getTagColor = (
  value: string,
  options: { value: string; color: string }[],
): TagColor => {
  const option = options.find((opt) => opt.value === value);
  return (option?.color as TagColor) ?? 'gray';
};

const getTagLabel = (
  value: string,
  options: { value: string; label: string }[],
): string => {
  const option = options.find((opt) => opt.value === value);
  return option?.label ?? value;
};

export const AssetDetailDrawer = ({
  asset,
  onClose,
  onDeleted,
}: AssetDetailDrawerProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { updateAsset } = useUpdateAsset();
  const { deleteAsset } = useDeleteAsset();

  const handleEdit = () => {
    setIsEditing(true);
    setIsDeleting(false);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSubmit = async (formData: AssetFormData) => {
    setIsLoading(true);
    try {
      await updateAsset(asset.id, {
        name: formData.name,
        nicheTags: formData.nicheTags,
        workTags: formData.workTags,
        problem: formData.problem || null,
        fix: formData.fix || null,
        outcome: formData.outcome || null,
        city: formData.city || null,
        state: formData.state || null,
        jobDate: formData.jobDate || null,
        sourceRef: formData.sourceRef || null,
        status: formData.status,
      });
      setIsEditing(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    setIsDeleting(true);
    setIsEditing(false);
  };

  const handleConfirmDelete = async () => {
    setIsLoading(true);
    try {
      await deleteAsset(asset.id);
      onDeleted();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelDelete = () => {
    setIsDeleting(false);
  };

  if (isEditing) {
    return (
      <StyledDrawer>
        <StyledHeader>
          <StyledTitle>Edit Asset</StyledTitle>
          <LightIconButton Icon={IconX} onClick={handleCancelEdit} />
        </StyledHeader>
        <StyledContent>
          <AssetForm
            asset={asset}
            onSubmit={handleSubmit}
            onCancel={handleCancelEdit}
            isLoading={isLoading}
          />
          <StyledSection>
            <StyledSectionTitle>Attachments</StyledSectionTitle>
            <AssetAttachmentUpload assetId={asset.id} />
          </StyledSection>
        </StyledContent>
      </StyledDrawer>
    );
  }

  return (
    <StyledDrawer>
      <StyledHeader>
        <StyledTitle>{asset.name || 'Untitled Asset'}</StyledTitle>
        <StyledHeaderActions>
          <LightIconButton Icon={IconEdit} onClick={handleEdit} />
          <LightIconButton
            Icon={IconTrash}
            accent="danger"
            onClick={handleDelete}
          />
          <LightIconButton Icon={IconX} onClick={onClose} />
        </StyledHeaderActions>
      </StyledHeader>

      <StyledContent>
        {isDeleting && (
          <StyledDeleteConfirm>
            <StyledDeleteMessage>
              Are you sure you want to delete this asset? This action cannot be
              undone.
            </StyledDeleteMessage>
            <StyledDeleteActions>
              <Button
                title="Cancel"
                variant="secondary"
                onClick={handleCancelDelete}
                disabled={isLoading}
              />
              <Button
                title="Delete"
                variant="primary"
                accent="danger"
                onClick={handleConfirmDelete}
                disabled={isLoading}
              />
            </StyledDeleteActions>
          </StyledDeleteConfirm>
        )}

        <StyledSection>
          <StyledSectionTitle>Status</StyledSectionTitle>
          <Tag
            color={getTagColor(asset.status, ASSET_STATUS_OPTIONS)}
            text={getTagLabel(asset.status, ASSET_STATUS_OPTIONS)}
          />
        </StyledSection>

        <StyledSection>
          <StyledSectionTitle>Niche Tags</StyledSectionTitle>
          <StyledTags>
            {asset.nicheTags?.length ? (
              asset.nicheTags.map((tag) => (
                <Tag
                  key={tag}
                  color={getTagColor(tag, ASSET_NICHE_TAG_OPTIONS)}
                  text={getTagLabel(tag, ASSET_NICHE_TAG_OPTIONS)}
                />
              ))
            ) : (
              <StyledFieldValue>No tags</StyledFieldValue>
            )}
          </StyledTags>
        </StyledSection>

        <StyledSection>
          <StyledSectionTitle>Work Tags</StyledSectionTitle>
          <StyledTags>
            {asset.workTags?.length ? (
              asset.workTags.map((tag) => (
                <Tag
                  key={tag}
                  color={getTagColor(tag, ASSET_WORK_TAG_OPTIONS)}
                  text={getTagLabel(tag, ASSET_WORK_TAG_OPTIONS)}
                />
              ))
            ) : (
              <StyledFieldValue>No tags</StyledFieldValue>
            )}
          </StyledTags>
        </StyledSection>

        <StyledSection>
          <StyledSectionTitle>Details</StyledSectionTitle>

          <StyledFieldRow>
            <StyledFieldLabel>Problem</StyledFieldLabel>
            <StyledFieldValue>
              {asset.problem || 'Not specified'}
            </StyledFieldValue>
          </StyledFieldRow>

          <StyledFieldRow>
            <StyledFieldLabel>Fix</StyledFieldLabel>
            <StyledFieldValue>{asset.fix || 'Not specified'}</StyledFieldValue>
          </StyledFieldRow>

          <StyledFieldRow>
            <StyledFieldLabel>Outcome</StyledFieldLabel>
            <StyledFieldValue>
              {asset.outcome || 'Not specified'}
            </StyledFieldValue>
          </StyledFieldRow>
        </StyledSection>

        <StyledSection>
          <StyledSectionTitle>Location</StyledSectionTitle>
          <StyledFieldValue>
            {[asset.city, asset.state].filter(Boolean).join(', ') ||
              'Not specified'}
          </StyledFieldValue>
        </StyledSection>

        {asset.jobDate && (
          <StyledSection>
            <StyledSectionTitle>Job Date</StyledSectionTitle>
            <StyledFieldValue>{asset.jobDate}</StyledFieldValue>
          </StyledSection>
        )}

        {asset.sourceRef && (
          <StyledSection>
            <StyledSectionTitle>Source Reference</StyledSectionTitle>
            <StyledFieldValue>{asset.sourceRef}</StyledFieldValue>
          </StyledSection>
        )}

        <StyledSection>
          <StyledSectionTitle>Attachments</StyledSectionTitle>
          <AssetAttachmentUpload assetId={asset.id} disabled />
        </StyledSection>
      </StyledContent>
    </StyledDrawer>
  );
};
