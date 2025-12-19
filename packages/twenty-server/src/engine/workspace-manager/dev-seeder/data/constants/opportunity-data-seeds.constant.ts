import { COMPANY_DATA_SEED_IDS } from 'src/engine/workspace-manager/dev-seeder/data/constants/company-data-seeds.constant';
import { PERSON_DATA_SEED_IDS } from 'src/engine/workspace-manager/dev-seeder/data/constants/person-data-seeds.constant';
import { WORKSPACE_MEMBER_DATA_SEED_IDS } from 'src/engine/workspace-manager/dev-seeder/data/constants/workspace-member-data-seeds.constant';

type OpportunityDataSeed = {
  id: string;
  name: string;
  amountAmountMicros: number;
  amountCurrencyCode: string;
  closeDate: Date;
  stage: string;
  position: number;
  pointOfContactId: string;
  companyId: string;
  createdBySource: string;
  createdByWorkspaceMemberId: string;
  createdByName: string;
};

export const OPPORTUNITY_DATA_SEED_COLUMNS: (keyof OpportunityDataSeed)[] = [
  'id',
  'name',
  'amountAmountMicros',
  'amountCurrencyCode',
  'closeDate',
  'stage',
  'position',
  'pointOfContactId',
  'companyId',
  'createdBySource',
  'createdByWorkspaceMemberId',
  'createdByName',
];

const GENERATE_OPPORTUNITY_IDS = (): Record<string, string> => {
  const OPPORTUNITY_IDS: Record<string, string> = {};

  for (let INDEX = 1; INDEX <= 50; INDEX++) {
    const HEX_INDEX = INDEX.toString(16).padStart(4, '0');

    OPPORTUNITY_IDS[`ID_${INDEX}`] =
      `50505050-${HEX_INDEX}-4e7c-8001-123456789abc`;
  }

  return OPPORTUNITY_IDS;
};

export const OPPORTUNITY_DATA_SEED_IDS = GENERATE_OPPORTUNITY_IDS();

// VoltCRM opportunity templates for partner/contractor outreach
const OPPORTUNITY_TEMPLATES = [
  { name: 'ABC Electric - Panel Upgrades', amount: 25000, stage: 'IMPORTED' },
  { name: 'Johnson HVAC Services', amount: 18000, stage: 'OUTREACH_ACTIVE' },
  { name: 'Metro Plumbing Co', amount: 32000, stage: 'ENGAGED' },
  { name: 'Sunrise Solar Install', amount: 45000, stage: 'WARM' },
  { name: 'Premier Electric Group', amount: 89000, stage: 'MEETING' },
  { name: 'Cool Air HVAC Partners', amount: 67000, stage: 'ACTIVE_PARTNER' },
  { name: 'City Wide Plumbing', amount: 32000, stage: 'DORMANT' },
  { name: 'Quick Fix Electric', amount: 12000, stage: 'DO_NOT_CONTACT' },
  { name: 'ProTech HVAC Solutions', amount: 18000, stage: 'IMPORTED' },
  {
    name: 'Elite Electrical Services',
    amount: 95000,
    stage: 'OUTREACH_ACTIVE',
  },
  { name: 'Comfort Zone HVAC', amount: 85000, stage: 'ENGAGED' },
  { name: 'Pipeline Masters Plumbing', amount: 21000, stage: 'WARM' },
  { name: 'SunPower Solar Systems', amount: 78000, stage: 'MEETING' },
  {
    name: 'Volt Electric Contractors',
    amount: 150000,
    stage: 'ACTIVE_PARTNER',
  },
  { name: 'AirFlow HVAC Experts', amount: 62000, stage: 'IMPORTED' },
  { name: 'DrainPro Plumbing', amount: 9500, stage: 'DORMANT' },
  { name: 'Bright Spark Electric', amount: 43000, stage: 'OUTREACH_ACTIVE' },
  { name: 'Arctic Air Conditioning', amount: 75000, stage: 'ENGAGED' },
  { name: 'HomeFlow Plumbing', amount: 54000, stage: 'WARM' },
  { name: 'GreenEnergy Solar', amount: 125000, stage: 'MEETING' },
  { name: 'PowerLine Electric', amount: 38000, stage: 'IMPORTED' },
  { name: 'ClimateControl HVAC', amount: 45000, stage: 'ACTIVE_PARTNER' },
  { name: 'RapidFlow Plumbing', amount: 16000, stage: 'OUTREACH_ACTIVE' },
  { name: 'SolarMax Installation', amount: 85000, stage: 'ENGAGED' },
  { name: 'WireWorks Electric', amount: 65000, stage: 'WARM' },
  { name: 'ThermoTech HVAC', amount: 15500, stage: 'MEETING' },
  { name: 'AquaFix Plumbing', amount: 29000, stage: 'IMPORTED' },
  { name: 'EcoSolar Partners', amount: 72000, stage: 'ACTIVE_PARTNER' },
  { name: 'Circuit Pro Electric', amount: 135000, stage: 'OUTREACH_ACTIVE' },
  { name: 'CoolBreeze HVAC', amount: 21000, stage: 'ENGAGED' },
  { name: 'PipeDream Plumbing', amount: 8500, stage: 'WARM' },
  { name: 'SunRise Solar Co', amount: 18000, stage: 'MEETING' },
  { name: 'SparkMaster Electric', amount: 49000, stage: 'IMPORTED' },
  { name: 'AllSeason HVAC', amount: 32000, stage: 'ACTIVE_PARTNER' },
  { name: 'FlowRight Plumbing', amount: 75000, stage: 'OUTREACH_ACTIVE' },
  { name: 'BrightFuture Solar', amount: 28000, stage: 'ENGAGED' },
  { name: 'AmperElectric', amount: 19500, stage: 'WARM' },
  { name: 'TempRight HVAC', amount: 34000, stage: 'MEETING' },
  { name: 'ClearDrain Plumbing', amount: 280000, stage: 'IMPORTED' },
  { name: 'SolarEdge Install', amount: 12000, stage: 'ACTIVE_PARTNER' },
  { name: 'VoltAge Electric', amount: 58000, stage: 'OUTREACH_ACTIVE' },
  { name: 'AirPerfect HVAC', amount: 16500, stage: 'ENGAGED' },
  { name: 'DrainMaster Pro', amount: 95000, stage: 'WARM' },
  { name: 'SunBeam Solar', amount: 42000, stage: 'MEETING' },
  { name: 'ElectroPro Services', amount: 35000, stage: 'IMPORTED' },
  { name: 'FrostFree HVAC', amount: 7500, stage: 'ACTIVE_PARTNER' },
  { name: 'WaterWorks Plumbing', amount: 110000, stage: 'OUTREACH_ACTIVE' },
  { name: 'SolTech Solar', amount: 24000, stage: 'ENGAGED' },
  { name: 'HighVolt Electric', amount: 68000, stage: 'WARM' },
  { name: 'ComfortAir HVAC', amount: 195000, stage: 'MEETING' },
];

const GENERATE_OPPORTUNITY_SEEDS = (): OpportunityDataSeed[] => {
  const OPPORTUNITY_SEEDS: OpportunityDataSeed[] = [];

  for (let INDEX = 1; INDEX <= 50; INDEX++) {
    const TEMPLATE_INDEX = (INDEX - 1) % OPPORTUNITY_TEMPLATES.length;
    const TEMPLATE = OPPORTUNITY_TEMPLATES[TEMPLATE_INDEX];

    const DAYS_AHEAD = Math.floor(Math.random() * 90) + 1;
    const CLOSE_DATE = new Date();

    CLOSE_DATE.setDate(CLOSE_DATE.getDate() + DAYS_AHEAD);

    OPPORTUNITY_SEEDS.push({
      id: OPPORTUNITY_DATA_SEED_IDS[`ID_${INDEX}`],
      name: TEMPLATE.name,
      amountAmountMicros: TEMPLATE.amount * 1000000,
      amountCurrencyCode: 'USD',
      closeDate: CLOSE_DATE,
      stage: TEMPLATE.stage,
      position: INDEX,
      pointOfContactId:
        PERSON_DATA_SEED_IDS[
          `ID_${INDEX}` as keyof typeof PERSON_DATA_SEED_IDS
        ] || PERSON_DATA_SEED_IDS.ID_1,
      companyId:
        COMPANY_DATA_SEED_IDS[
          `ID_${Math.ceil(INDEX / 2)}` as keyof typeof COMPANY_DATA_SEED_IDS
        ] || COMPANY_DATA_SEED_IDS.ID_1,
      createdBySource: 'MANUAL',
      createdByWorkspaceMemberId: WORKSPACE_MEMBER_DATA_SEED_IDS.TIM,
      createdByName: 'Tim Cook',
    });
  }

  return OPPORTUNITY_SEEDS;
};

export const OPPORTUNITY_DATA_SEEDS = GENERATE_OPPORTUNITY_SEEDS();
