import { useUpdateOneRecord } from '@/object-record/hooks/useUpdateOneRecord';
import { type Asset } from '@/voltcrm/asset/types/Asset';

const VOLTCRM_ASSET_OBJECT_NAME_SINGULAR = 'voltcrmAsset';

export type UpdateAssetInput = Partial<
  Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>
>;

export const useUpdateAsset = () => {
  const { updateOneRecord } = useUpdateOneRecord<Asset>({
    objectNameSingular: VOLTCRM_ASSET_OBJECT_NAME_SINGULAR,
  });

  const updateAsset = async (
    assetId: string,
    input: UpdateAssetInput,
  ): Promise<Asset | null> => {
    const updatedAsset = await updateOneRecord({
      idToUpdate: assetId,
      updateOneRecordInput: input,
    });

    return updatedAsset as Asset | null;
  };

  return {
    updateAsset,
  };
};
