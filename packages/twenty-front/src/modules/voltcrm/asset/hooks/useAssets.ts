import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import {
  assetNicheFilterState,
  assetSearchQueryState,
  assetStatusFilterState,
} from '@/voltcrm/asset/states/assetFilterState';
import { type Asset } from '@/voltcrm/asset/types/Asset';
import { useRecoilValue } from 'recoil';
import { type RecordGqlOperationFilter } from 'twenty-shared/types';

const VOLTCRM_ASSET_OBJECT_NAME_SINGULAR = 'voltcrmAsset';

export const useAssets = (options?: { skip?: boolean }) => {
  const assetNicheFilter = useRecoilValue(assetNicheFilterState);
  const assetStatusFilter = useRecoilValue(assetStatusFilterState);
  const assetSearchQuery = useRecoilValue(assetSearchQueryState);

  const buildFilter = (): RecordGqlOperationFilter | undefined => {
    const conditions: RecordGqlOperationFilter[] = [];

    if (assetNicheFilter.length > 0) {
      conditions.push({
        nicheTags: {
          containsAny: assetNicheFilter,
        },
      });
    }

    if (assetStatusFilter !== 'ALL') {
      conditions.push({
        status: {
          eq: assetStatusFilter,
        },
      });
    }

    if (assetSearchQuery.trim() !== '') {
      conditions.push({
        name: {
          ilike: `%${assetSearchQuery.trim()}%`,
        },
      });
    }

    if (conditions.length === 0) {
      return undefined;
    }

    if (conditions.length === 1) {
      return conditions[0];
    }

    return { and: conditions };
  };

  const {
    records: assets,
    loading,
    error,
    totalCount,
    fetchMoreRecords,
    hasNextPage,
    refetch,
  } = useFindManyRecords<Asset>({
    objectNameSingular: VOLTCRM_ASSET_OBJECT_NAME_SINGULAR,
    filter: buildFilter(),
    orderBy: [{ createdAt: 'DescNullsFirst' }],
    skip: options?.skip,
  });

  return {
    assets,
    loading,
    error,
    totalCount,
    fetchMoreRecords,
    hasNextPage,
    refetch,
  };
};
