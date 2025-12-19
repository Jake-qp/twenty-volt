import { useCreateOneRecord } from '@/object-record/hooks/useCreateOneRecord';
import { type ProofPack } from '@/voltcrm/proof-pack/types/ProofPack';

const VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR = 'voltcrmProofPack';

export type CreateProofPackInput = Partial<
  Omit<ProofPack, 'id' | 'createdAt' | 'updatedAt'>
>;

export const useCreateProofPack = () => {
  const { createOneRecord, loading } = useCreateOneRecord<ProofPack>({
    objectNameSingular: VOLTCRM_PROOF_PACK_OBJECT_NAME_SINGULAR,
    shouldMatchRootQueryFilter: true,
  });

  const createProofPack = async (
    input: CreateProofPackInput,
  ): Promise<ProofPack> => {
    const createdProofPack = await createOneRecord(input);
    return createdProofPack as ProofPack;
  };

  return {
    createProofPack,
    loading,
  };
};
