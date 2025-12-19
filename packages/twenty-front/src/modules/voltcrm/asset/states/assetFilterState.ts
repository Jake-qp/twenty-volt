import {
  type AssetNicheTag,
  type AssetStatus,
} from '@/voltcrm/asset/types/Asset';
import { createState } from 'twenty-ui/utilities';

export type AssetStatusFilter = AssetStatus | 'ALL';

export const assetNicheFilterState = createState<AssetNicheTag[]>({
  key: 'assetNicheFilterState',
  defaultValue: [],
});

export const assetStatusFilterState = createState<AssetStatusFilter>({
  key: 'assetStatusFilterState',
  defaultValue: 'ALL',
});

export const assetSearchQueryState = createState<string>({
  key: 'assetSearchQueryState',
  defaultValue: '',
});

export const selectedAssetIdState = createState<string | null>({
  key: 'selectedAssetIdState',
  defaultValue: null,
});
