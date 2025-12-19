import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';
import { type Asset } from '@/voltcrm/asset/types/Asset';

const VOLTCRM_ASSET_OBJECT_NAME_SINGULAR = 'voltcrmAsset';

export type CreateAssetInput = Partial<
  Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>
>;

export const useCreateAsset = () => {
  const { createOneRecord, loading } = useCreateOneRecord<Asset>({
    objectNameSingular: VOLTCRM_ASSET_OBJECT_NAME_SINGULAR,
    shouldMatchRootQueryFilter: true,
  });

  const createAsset = async (input: CreateAssetInput): Promise<Asset> => {
    const createdAsset = await createOneRecord({
      ...input,
      status: input.status ?? 'DRAFT',
    });

    return createdAsset as Asset;
  };

  return {
    createAsset,
    loading,
  };
};
