import styled from '@emotion/styled';
import { useRecoilState, useSetRecoilState } from 'recoil';
import { IconPlus, IconSearch } from 'twenty-ui/display';
import { Button, TextInput } from 'twenty-ui/input';

import { Select } from '@/ui/input/components/Select';
import { useAssets } from '@/voltcrm/asset/hooks/useAssets';
import {
  assetNicheFilterState,
  assetSearchQueryState,
  assetStatusFilterState,
  selectedAssetIdState,
  type AssetStatusFilter,
} from '@/voltcrm/asset/states/assetFilterState';
import {
  ASSET_NICHE_TAG_OPTIONS,
  ASSET_STATUS_OPTIONS,
  type AssetNicheTag,
} from '@/voltcrm/asset/types/Asset';

import { AssetCard } from './AssetCard';

type AssetListProps = {
  onCreateClick: () => void;
  onAssetClick: (assetId: string) => void;
};

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: ${({ theme }) => theme.spacing(4)};
`;

const StyledHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing(4)};
`;

const StyledTitle = styled.h2`
  font-size: ${({ theme }) => theme.font.size.lg};
  font-weight: ${({ theme }) => theme.font.weight.semiBold};
  color: ${({ theme }) => theme.font.color.primary};
  margin: 0;
`;

const StyledFilters = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing(2)};
  margin-bottom: ${({ theme }) => theme.spacing(4)};
  flex-wrap: wrap;
`;

const StyledSearchWrapper = styled.div`
  flex: 1;
  min-width: 200px;
  max-width: 300px;
`;

const StyledGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: ${({ theme }) => theme.spacing(3)};
  overflow-y: auto;
  flex: 1;
`;

const StyledEmptyState = styled.div`
  align-items: center;
  color: ${({ theme }) => theme.font.color.tertiary};
  display: flex;
  flex-direction: column;
  font-size: ${({ theme }) => theme.font.size.md};
  gap: ${({ theme }) => theme.spacing(3)};
  height: 300px;
  justify-content: center;
`;

const StyledLoadingState = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: ${({ theme }) => theme.font.color.tertiary};
`;

const STATUS_FILTER_OPTIONS: { value: AssetStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All Status' },
  ...ASSET_STATUS_OPTIONS,
];

const NICHE_FILTER_OPTIONS: { value: AssetNicheTag | ''; label: string }[] = [
  { value: '', label: 'All Niches' },
  ...ASSET_NICHE_TAG_OPTIONS,
];

export const AssetList = ({ onCreateClick, onAssetClick }: AssetListProps) => {
  const [assetSearchQuery, setAssetSearchQuery] = useRecoilState(
    assetSearchQueryState,
  );
  const [assetStatusFilter, setAssetStatusFilter] = useRecoilState(
    assetStatusFilterState,
  );
  const [assetNicheFilter, setAssetNicheFilter] = useRecoilState(
    assetNicheFilterState,
  );
  const setSelectedAssetId = useSetRecoilState(selectedAssetIdState);

  const { assets, loading } = useAssets();

  const handleAssetClick = (assetId: string) => {
    setSelectedAssetId(assetId);
    onAssetClick(assetId);
  };

  const handleNicheFilterChange = (value: AssetNicheTag | '') => {
    setAssetNicheFilter(value !== '' ? [value] : []);
  };

  return (
    <StyledContainer>
      <StyledHeader>
        <StyledTitle>Assets</StyledTitle>
        <Button
          Icon={IconPlus}
          title="New Asset"
          variant="primary"
          onClick={onCreateClick}
        />
      </StyledHeader>

      <StyledFilters>
        <StyledSearchWrapper>
          <TextInput
            LeftIcon={IconSearch}
            placeholder="Search assets..."
            value={assetSearchQuery}
            onChange={setAssetSearchQuery}
          />
        </StyledSearchWrapper>
        <Select
          dropdownId="asset-niche-filter"
          value={assetNicheFilter[0] ?? ''}
          options={NICHE_FILTER_OPTIONS}
          onChange={handleNicheFilterChange}
        />
        <Select
          dropdownId="asset-status-filter"
          value={assetStatusFilter}
          options={STATUS_FILTER_OPTIONS}
          onChange={setAssetStatusFilter}
        />
      </StyledFilters>

      {loading ? (
        <StyledLoadingState>Loading assets...</StyledLoadingState>
      ) : assets.length === 0 ? (
        <StyledEmptyState>
          <span>No assets found</span>
          <Button
            Icon={IconPlus}
            title="Create your first asset"
            variant="secondary"
            onClick={onCreateClick}
          />
        </StyledEmptyState>
      ) : (
        <StyledGrid>
          {assets.map((asset) => (
            <AssetCard
              key={asset.id}
              asset={asset}
              onClick={() => handleAssetClick(asset.id)}
            />
          ))}
        </StyledGrid>
      )}
    </StyledContainer>
  );
};
