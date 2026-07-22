import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';

export interface LabEqDbsState {
  laborDatabases: LabEqDbDto[]; // list of LabEqDbs; analogous to a sql normalized table
  loadedLaborDatabases: boolean; // has the LabEqDbs list been loaded
  databaseError?: any; // last known error (if any)
  selectedDbId: string;
  selectedRateTableId: string;
  createdDb?: LabEqDbDto;
  createdDbId?: string | number;
  updatedDb?: LabEqDbDto;
  updatedError?: { LabEqDb: LabEqDbDto; error: string };
  duplicatedId?: string;
  duplicated?: LabEqDbDto;
  restoredLabEqDb?: LabEqDbDto;
  restoredLabEqDbId?: string;
  deletedLabEqDbId?: string;
  trades: LabEqTradeDto[];
  loadedTrades: boolean;
  createdTrade: LabEqTradeDto;
  createdTradeId?: string | number;
  errorOnTrades?: any;
  updatedTrade: LabEqTradeDto;
  updatedTradeError?: { LabEqTrade: LabEqTradeDto; error: string };
  deletedTradeId: string;
  /** CREW */
  crewList: LabEqCrewDto[];
  crewLoaded: boolean;
  errorOnCrewLoad?: any;
  createdCrew?: LabEqCrewDto;
  createdCrewId?: string | number;
  updatedCrew?: LabEqCrewDto;
  updatedCrewError?: { LabEqCrew: LabEqCrewDto; error: string };
  deletedCrewId?: string;
  //BlendedRateTable
  blendedRateTable: LabEqBlendedRateTableDto[];
  blendedRateTablesLoaded: boolean;
  createdBlendedRateTable: LabEqBlendedRateTableDto;
  createdBlendedRateTableId?: string;
  errorOnBlendedRateTable?: any;
  updatedBlendedRateTable: LabEqBlendedRateTableDto;
  updatedBlendedRateTableError?: { LabEqBlendedRateTable: LabEqBlendedRateTableDto; error: string };
  deletedBlendedRateTableId?: string;
  /** RATETABLE */
  rateTablesList: LabEqRateTableDto[];
  rateTablesLoaded: boolean;
  errorOnRateTableLoad?: any;
  createdRateTable?: LabEqRateTableDto;
  createdRateTableId?: string | number;
  updatedRateTable?: LabEqRateTableDto;
  updatedRateTableColumnFields?: LabEqRateTableDto;
  updatedRateTableError?: { LabEqRateTable: LabEqRateTableDto; error: string };
  deletedRateTableId?: string;
  /** Number of user rate column add/remove operations still awaiting a backend response */
  pendingColumnOps: number;
  /** Whether the current column-operation batch contains a failed request. */
  columnOperationFailedInBatch: boolean;

  /** RATETABLEMEMBERS */
  rateTableMembersList: LabEqRateTableMemberDto[];
  rateTableMembersLoaded: boolean;
  errorOnRateTableMembersLoad?: any;
  createdRateTableMember?: LabEqRateTableMemberDto;
  createdRateTableMemberId?: string | number;
  updatedRateTableMember?: LabEqRateTableMemberDto;
  updatedRateTableMemberError?: { LabEqRateTableMember: LabEqRateTableMemberDto; error: string };
  deletedRateTableMemberId?: string;
}
