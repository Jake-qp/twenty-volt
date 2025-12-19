import { type ObjectRecord } from '@/object-record/types/ObjectRecord';

export type AssetNicheTag =
  | 'PLUMBER'
  | 'HVAC'
  | 'GC'
  | 'REMODELER'
  | 'PROPERTY_MANAGER'
  | 'OTHER';

export type AssetWorkTag =
  | 'PANEL_UPGRADE'
  | 'REWIRE'
  | 'EV_CHARGER'
  | 'LIGHTING'
  | 'SERVICE_CALL'
  | 'OTHER';

export type AssetStatus = 'DRAFT' | 'APPROVED';

export type Asset = ObjectRecord & {
  name: string;
  nicheTags: AssetNicheTag[] | null;
  workTags: AssetWorkTag[] | null;
  problem: string | null;
  fix: string | null;
  outcome: string | null;
  city: string | null;
  state: string | null;
  jobDate: string | null;
  sourceRef: string | null;
  status: AssetStatus;
};

export const ASSET_NICHE_TAG_OPTIONS: {
  value: AssetNicheTag;
  label: string;
  color: string;
}[] = [
  { value: 'PLUMBER', label: 'Plumber', color: 'blue' },
  { value: 'HVAC', label: 'HVAC', color: 'green' },
  { value: 'GC', label: 'General Contractor', color: 'orange' },
  { value: 'REMODELER', label: 'Remodeler', color: 'purple' },
  { value: 'PROPERTY_MANAGER', label: 'Property Manager', color: 'yellow' },
  { value: 'OTHER', label: 'Other', color: 'gray' },
];

export const ASSET_WORK_TAG_OPTIONS: {
  value: AssetWorkTag;
  label: string;
  color: string;
}[] = [
  { value: 'PANEL_UPGRADE', label: 'Panel Upgrade', color: 'blue' },
  { value: 'REWIRE', label: 'Rewire', color: 'green' },
  { value: 'EV_CHARGER', label: 'EV Charger', color: 'turquoise' },
  { value: 'LIGHTING', label: 'Lighting', color: 'yellow' },
  { value: 'SERVICE_CALL', label: 'Service Call', color: 'orange' },
  { value: 'OTHER', label: 'Other', color: 'gray' },
];

export const ASSET_STATUS_OPTIONS: {
  value: AssetStatus;
  label: string;
  color: string;
}[] = [
  { value: 'DRAFT', label: 'Draft', color: 'gray' },
  { value: 'APPROVED', label: 'Approved', color: 'green' },
];
