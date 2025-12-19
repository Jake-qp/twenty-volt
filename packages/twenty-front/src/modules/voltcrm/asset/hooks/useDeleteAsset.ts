import { useDeleteOneRecord } from '@/object-record/hooks/useDeleteOneRecord';

const VOLTCRM_ASSET_OBJECT_NAME_SINGULAR = 'voltcrmAsset';

export const useDeleteAsset = () => {
  const { deleteOneRecord } = useDeleteOneRecord({
    objectNameSingular: VOLTCRM_ASSET_OBJECT_NAME_SINGULAR,
  });

  const deleteAsset = async (assetId: string): Promise<void> => {
    await deleteOneRecord(assetId);
  };

  return {
    deleteAsset,
  };
};
