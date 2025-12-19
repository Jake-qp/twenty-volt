import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { type AssetNicheTag } from '@/voltcrm/asset/types/Asset';

export type ProofPack = ObjectRecord & {
  name: string;
  nicheTags: AssetNicheTag[] | null;
  introParagraph: string | null;
};

export const PROOF_PACK_MIN_ASSETS = 3;
export const PROOF_PACK_MAX_ASSETS = 7;
