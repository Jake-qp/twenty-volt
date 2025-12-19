import { useUpdateOneRecord } from '@/object-record/hooks/useUpdateOneRecord';
import { type ProofPack } from '@/voltcrm/proof-pack/types/ProofPack';

const VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR = 'voltcrmProofPack';

export type UpdateProofPackInput = Partial<
  Omit<ProofPack, 'id' | 'createdAt' | 'updatedAt'>
>;

export const useUpdateProofPack = () => {
  const { updateOneRecord } = useUpdateOneRecord<ProofPack>({
    objectNameSingular: VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR,
  });

  const updateProofPack = async (
    proofPackId: string,
    input: UpdateProofPackInput,
  ): Promise<ProofPack | null> => {
    const updatedProofPack = await updateOneRecord({
      idToUpdate: proofPackId,
      updateOneRecordInput: input,
    });

    return updatedProofPack as ProofPack | null;
  };

  return {
    updateProofPack,
  };
};
