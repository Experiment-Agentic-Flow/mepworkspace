import { LabEqType } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';

export interface LabEqTradeOrPiece {
  id: string;
  databaseId: string;
  code: string;
  name: string;
}

export interface LabEqCrewOrFleet {
  id: string;
  databaseId: string;
  code: string;
  name: string;
  crewMembers: {
    quantity: number,
    tradeId: string;
  }[];
}

export interface LabEqRateTableBaseColumn {
  id: string;
  name: string;
}

export interface LabEqRateTable {
  id: string;
  databaseId: string;
  name: string;
  baseRateColumns: LabEqRateTableBaseColumn[];
}

export interface LabEqRateTableMember {
  id: string;
  rateTableId: string;
  tradeId: string;
  memberBaseRates: {
    totalRate: number;
  }[];
}

export interface LabEqDatabase {
  id: string;
  name: string;
  type: LabEqType;
}
