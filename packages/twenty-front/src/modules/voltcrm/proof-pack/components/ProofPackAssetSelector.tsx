import styled from '@emotion/styled';
import { useState } from 'react';
import {
  IconChevronRight,
  IconChevronUp,
  IconChevronDown,
  IconSearch,
  IconX,
} from 'twenty-ui/display';
import { LightIconButton, TextInput } from 'twenty-ui/input';
import { Tag, type TagColor } from 'twenty-ui/components';

import { useAssets } from '@/voltcrm/asset/hooks/useAssets';
import {
  type Asset,
  ASSET_NICHE_TAG_OPTIONS,
} from '@/voltcrm/asset/types/Asset';
import {
  PROOF_PACK_MAX_ASSETS,
  PROOF_PACK_MIN_ASSETS,
} from '@/voltcrm/proof-pack/types/ProofPack';

type ProofPackAssetSelectorProps = {
  selectedAssetIds: string[];
  onSelectionChange: (assetIds: string[]) => void;
};

const StyledContainer = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(3)};
  height: 400px;
`;

const StyledPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid ${({ theme }) => theme.border.color.medium};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  overflow: hidden;
`;

const StyledPanelHeader = styled.div`
  background-color: ${({ theme }) => theme.background.secondary};
  border-bottom: 1px solid ${({ theme }) => theme.border.color.light};
  color: ${({ theme }) => theme.font.color.secondary};
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  padding: ${({ theme }) => theme.spacing(2)};
`;

const StyledPanelContent = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const StyledSearchWrapper = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.border.color.light};
  padding: ${({ theme }) => theme.spacing(2)};
`;

const StyledAssetItem = styled.div<{ isSelected?: boolean }>`
  display: flex;
  align-items: center;
  padding: ${({ theme }) => theme.spacing(2)};
  cursor: pointer;
  transition: background-color 160ms ease-in-out;
  background-color: ${({ theme, isSelected }) =>
    isSelected ? theme.accent.quaternary : 'transparent'};

  &:hover {
    background-color: ${({ theme }) => theme.background.tertiary};
  }
`;

const StyledAssetInfo = styled.div`
  flex: 1;
  min-width: 0;
`;

const StyledAssetName = styled.div`
  color: ${({ theme }) => theme.font.color.primary};
  font-size: ${({ theme }) => theme.font.size.sm};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledAssetTags = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(1)};
  margin-top: ${({ theme }) => theme.spacing(1)};
`;

const StyledAssetActions = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(1)};
`;

const StyledOrderNumber = styled.div`
  align-items: center;
  background-color: ${({ theme }) => theme.color.blue};
  border-radius: ${({ theme }) => theme.border.radius.sm};
  color: white;
  display: flex;
  font-size: ${({ theme }) => theme.font.size.sm};
  font-weight: ${({ theme }) => theme.font.weight.medium};
  height: 24px;
  justify-content: center;
  margin-right: ${({ theme }) => theme.spacing(2)};
  width: 24px;
`;

const StyledEmptyState = styled.div`
  align-items: center;
  color: ${({ theme }) => theme.font.color.tertiary};
  display: flex;
  font-size: ${({ theme }) => theme.font.size.sm};
  height: 100%;
  justify-content: center;
`;

const StyledLimitIndicator = styled.div<{ isAtLimit: boolean }>`
  padding: ${({ theme }) => theme.spacing(2)};
  background-color: ${({ theme, isAtLimit }) =>
    isAtLimit ? theme.background.danger : theme.background.secondary};
  border-top: 1px solid ${({ theme }) => theme.border.color.light};
  font-size: ${({ theme }) => theme.font.size.sm};
  color: ${({ theme, isAtLimit }) =>
    isAtLimit ? theme.font.color.danger : theme.font.color.secondary};
  text-align: center;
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

export const ProofPackAssetSelector = ({
  selectedAssetIds,
  onSelectionChange,
}: ProofPackAssetSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { assets, loading } = useAssets();

  // Filter out already selected assets for available list
  const availableAssets = assets.filter(
    (asset) =>
      !selectedAssetIds.includes(asset.id) &&
      (searchQuery === '' ||
        asset.name?.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  // Get selected assets in order
  const selectedAssets = selectedAssetIds
    .map((id) => assets.find((a) => a.id === id))
    .filter((a): a is Asset => a !== undefined);

  const isAtMaxLimit = selectedAssetIds.length >= PROOF_PACK_MAX_ASSETS;
  const isBelowMinLimit = selectedAssetIds.length < PROOF_PACK_MIN_ASSETS;

  const handleAddAsset = (assetId: string) => {
    if (isAtMaxLimit) return;
    onSelectionChange([...selectedAssetIds, assetId]);
  };

  const handleRemoveAsset = (assetId: string) => {
    onSelectionChange(selectedAssetIds.filter((id) => id !== assetId));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newIds = [...selectedAssetIds];
    [newIds[index - 1], newIds[index]] = [newIds[index], newIds[index - 1]];
    onSelectionChange(newIds);
  };

  const handleMoveDown = (index: number) => {
    if (index === selectedAssetIds.length - 1) return;
    const newIds = [...selectedAssetIds];
    [newIds[index], newIds[index + 1]] = [newIds[index + 1], newIds[index]];
    onSelectionChange(newIds);
  };

  return (
    <StyledContainer>
      {/* Available Assets Panel */}
      <StyledPanel>
        <StyledPanelHeader>Available Assets</StyledPanelHeader>
        <StyledSearchWrapper>
          <TextInput
            LeftIcon={IconSearch}
            placeholder="Search assets..."
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </StyledSearchWrapper>
        <StyledPanelContent>
          {loading ? (
            <StyledEmptyState>Loading assets...</StyledEmptyState>
          ) : availableAssets.length === 0 ? (
            <StyledEmptyState>
              {searchQuery ? 'No matching assets' : 'No assets available'}
            </StyledEmptyState>
          ) : (
            availableAssets.map((asset) => (
              <StyledAssetItem
                key={asset.id}
                onClick={() => handleAddAsset(asset.id)}
              >
                <StyledAssetInfo>
                  <StyledAssetName>{asset.name}</StyledAssetName>
                  <StyledAssetTags>
                    {asset.nicheTags
                      ?.slice(0, 2)
                      .map((tag) => (
                        <Tag
                          key={tag}
                          color={getTagColor(tag, ASSET_NICHE_TAG_OPTIONS)}
                          text={getTagLabel(tag, ASSET_NICHE_TAG_OPTIONS)}
                        />
                      ))}
                  </StyledAssetTags>
                </StyledAssetInfo>
                <StyledAssetActions>
                  <LightIconButton
                    Icon={IconChevronRight}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddAsset(asset.id);
                    }}
                    disabled={isAtMaxLimit}
                  />
                </StyledAssetActions>
              </StyledAssetItem>
            ))
          )}
        </StyledPanelContent>
      </StyledPanel>

      {/* Selected Assets Panel */}
      <StyledPanel>
        <StyledPanelHeader>
          Selected Assets ({selectedAssetIds.length}/{PROOF_PACK_MAX_ASSETS})
        </StyledPanelHeader>
        <StyledPanelContent>
          {selectedAssets.length === 0 ? (
            <StyledEmptyState>
              Select assets from the left panel
            </StyledEmptyState>
          ) : (
            selectedAssets.map((asset, index) => (
              <StyledAssetItem key={asset.id}>
                <StyledOrderNumber>{index + 1}</StyledOrderNumber>
                <StyledAssetInfo>
                  <StyledAssetName>{asset.name}</StyledAssetName>
                  <StyledAssetTags>
                    {asset.nicheTags
                      ?.slice(0, 2)
                      .map((tag) => (
                        <Tag
                          key={tag}
                          color={getTagColor(tag, ASSET_NICHE_TAG_OPTIONS)}
                          text={getTagLabel(tag, ASSET_NICHE_TAG_OPTIONS)}
                        />
                      ))}
                  </StyledAssetTags>
                </StyledAssetInfo>
                <StyledAssetActions>
                  <LightIconButton
                    Icon={IconChevronUp}
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                  />
                  <LightIconButton
                    Icon={IconChevronDown}
                    onClick={() => handleMoveDown(index)}
                    disabled={index === selectedAssets.length - 1}
                  />
                  <LightIconButton
                    Icon={IconX}
                    accent="danger"
                    onClick={() => handleRemoveAsset(asset.id)}
                  />
                </StyledAssetActions>
              </StyledAssetItem>
            ))
          )}
        </StyledPanelContent>
        <StyledLimitIndicator isAtLimit={isBelowMinLimit}>
          {isBelowMinLimit
            ? `Add at least ${PROOF_PACK_MIN_ASSETS - selectedAssetIds.length} more asset(s)`
            : `${selectedAssetIds.length} of ${PROOF_PACK_MIN_ASSETS}-${PROOF_PACK_MAX_ASSETS} assets selected`}
        </StyledLimitIndicator>
      </StyledPanel>
    </StyledContainer>
  );
};
