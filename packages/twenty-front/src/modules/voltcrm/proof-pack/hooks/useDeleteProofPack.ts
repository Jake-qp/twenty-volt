import { useDeleteOneRecord } from '@/object-record/hooks/useDeleteOneRecord';

const VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR = 'voltcrmProofPack';

export const useDeleteProofPack = () => {
  const { deleteOneRecord } = useDeleteOneRecord({
    objectNameSingular: VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR,
  });

  const deleteProofPack = async (proofPackId: string): Promise<void> => {
    await deleteOneRecord(proofPackId);
  };

  return {
    deleteProofPack,
  };
};
