import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { type AssetNicheTag } from '@/voltcrm/asset/types/Asset';
import { type ProofPack } from '@/voltcrm/proof-pack/types/ProofPack';
import { type RecordGqlOperationFilter } from 'twenty-shared/types';

const VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR = 'voltcrmProofPack';

type UseProofPacksOptions = {
  nicheFilter?: AssetNicheTag[];
  skip?: boolean;
};

export const useProofPacks = (options?: UseProofPacksOptions) => {
  const { nicheFilter, skip } = options ?? {};

  const buildFilter = (): RecordGqlOperationFilter | undefined => {
    if (nicheFilter !== undefined && nicheFilter.length > 0) {
      return {
        nicheTags: {
          containsAny: nicheFilter,
        },
      };
    }
    return undefined;
  };

  const {
    records: proofPacks,
    loading,
    error,
    totalCount,
    fetchMoreRecords,
    hasNextPage,
    refetch,
  } = useFindManyRecords<ProofPack>({
    objectNameSingular: VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR,
    filter: buildFilter(),
    orderBy: [{ createdAt: 'DescNullsFirst' }],
    skip,
  });

  return {
    proofPacks,
    loading,
    error,
    totalCount,
    fetchMoreRecords,
    hasNextPage,
    refetch,
  };
};
