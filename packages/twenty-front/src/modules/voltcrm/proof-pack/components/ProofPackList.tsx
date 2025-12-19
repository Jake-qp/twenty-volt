import styled from '@emotion/styled';
import { useState } from 'react';
import { IconPlus } from 'twenty-ui/display';
import { Button } from 'twenty-ui/input';

import { Select } from '@/ui/input/components/Select';
import {
  ASSET_NICHE_TAG_OPTIONS,
  type AssetNicheTag,
} from '@/voltcrm/asset/types/Asset';
import { useProofPacks } from '@/voltcrm/proof-pack/hooks/useProofPacks';

import { ProofPackCard } from './ProofPackCard';

type ProofPackListProps = {
  onCreateClick: () => void;
  onProofPackClick: (proofPackId: string) => void;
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

const NICHE_FILTER_OPTIONS: { value: AssetNicheTag | ''; label: string }[] = [
  { value: '', label: 'All Niches' },
  ...ASSET_NICHE_TAG_OPTIONS,
];

export const ProofPackList = ({
  onCreateClick,
  onProofPackClick,
}: ProofPackListProps) => {
  const [nicheFilter, setNicheFilter] = useState<AssetNicheTag | ''>('');

  const { proofPacks, loading } = useProofPacks({
    nicheFilter: nicheFilter ? [nicheFilter] : undefined,
  });

  return (
    <StyledContainer>
      <StyledHeader>
        <StyledTitle>Proof Packs</StyledTitle>
        <Button
          Icon={IconPlus}
          title="New Pack"
          variant="primary"
          onClick={onCreateClick}
        />
      </StyledHeader>

      <StyledFilters>
        <Select
          dropdownId="proof-pack-niche-filter"
          value={nicheFilter}
          options={NICHE_FILTER_OPTIONS}
          onChange={setNicheFilter}
        />
      </StyledFilters>

      {loading ? (
        <StyledLoadingState>Loading proof packs...</StyledLoadingState>
      ) : proofPacks.length === 0 ? (
        <StyledEmptyState>
          <span>No proof packs found</span>
          <Button
            Icon={IconPlus}
            title="Create your first pack"
            variant="secondary"
            onClick={onCreateClick}
          />
        </StyledEmptyState>
      ) : (
        <StyledGrid>
          {proofPacks.map((proofPack) => (
            <ProofPackCard
              key={proofPack.id}
              proofPack={proofPack}
              onClick={() => onProofPackClick(proofPack.id)}
            />
          ))}
        </StyledGrid>
      )}
    </StyledContainer>
  );
};
