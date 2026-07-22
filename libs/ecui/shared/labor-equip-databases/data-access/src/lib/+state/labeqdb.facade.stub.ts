import { of } from 'rxjs';
import { LabEqDbsFacade } from './labeqdb.facade';
import { LabEqDbDto } from '../models/dto/lab-eq-db-dto';
import { LabEqTradeDto } from '../models/dto/lab-eq-trade-dto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/lab-eq-blended-rate-table-dto';
import { BaseRateColumn } from '../models/dto/base-rate-column';
import { LabEqRateTableDto } from '../models/dto/lab-eq-rate-table-dto';
import { UserRateColumn } from '../models/dto/user-rate-column';
import { LabEqRateTableMemberDto } from '../models/dto/lab-eq-rate-table-member-dto';

export class LabEqDbsFacadeStub {
  static provide() {
    return { provide: LabEqDbsFacade, useFactory: () => new LabEqDbsFacadeStub() };
  }

  get selectedRateTableId$() {
    return of('');
  }
  get selectedDbId$() {
    return of('');
  }

  get allDatabases$() {
    return of([]);
  }
  get allTrades$() {
    return of([]);
  }
  get allRateTables$() {
    return of([]);
  }
  get allRateTableMembers$() {
    return of([]);
  }
  get allBlendedRateTables$() {
    return of([]);
  }

  get databasesLoaded$() {
    return of(true);
  }
  get tradesLoaded$() {
    return of(true);
  }
  get crewsLoaded$() {
    return of(true);
  }
  get rateTablesLoaded$() {
    return of(true);
  }
  get rateTableMembersLoaded$() {
    return of(true);
  }
  get blendedRateTablesLoaded$() {
    return of(true);
  }

  get tradesError$() {
    return of({});
  }
  get databaseError$() {
    return of({});
  }
  get crewsError$() {
    return of({});
  }
  get rateTableError$() {
    return of({});
  }
  get rateTableMemberError$() {
    return of({});
  }
  get blendedRateTableError$() {
    return of({});
  }

  get pendingColumnOps$() {
    return of(0);
  }
  get columnOperationsFailed$() {
    return of(false);
  }
  get getUpdatedRateTable$() {
    return of({});
  }
  get getUpdatedRateTableSettings$() {
    return of({});
  }

  get getCreatedRateTable$() {
    return of({});
  }

  loadAllLabEqDbs() {}
  loadAllLabEqTrades() {}
  loadAllCrews() {}
  loadAllRateTables() {}
  loadAllRateTableMembers(rateTableId: string) {}
  loadAllBlendedRateTables() {}

  setSelectedDbId(id: string) {}
  setSelectedRateTableId(id: string) {}

  createLabEqDb(labEqDb: LabEqDbDto) {}
  updateLabEqDb(labEqDb: LabEqDbDto) {}
  deleteLabEqDb(id: string) {}

  createTrade(trade: LabEqTradeDto) {}
  updateTrade(trade: LabEqTradeDto) {}
  deleteTrade(id: string) {}

  createCrew(labEqCrew: LabEqCrewDto) {}
  updateCrew(labEqCrew: LabEqCrewDto) {}
  deleteCrewById(id: string) {}

  createBlendedRateTable(blendedRateTable: LabEqBlendedRateTableDto) {}
  updateBlendedRateTable(blendedRateTable: LabEqBlendedRateTableDto) {}
  deleteBlendedRateTableById() {}

  createRateTable(rateTable: LabEqRateTableDto) {}
  updateRateTable(rateTable: LabEqRateTableDto) {}
  createRateTableMembers(member: LabEqRateTableMemberDto) {}
  updateRateTableMember(member: LabEqRateTableMemberDto[]) {}
  deleteRateTableById(id: string) {}

  addBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {}
  removeBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {}
  addUserRate(rateTableId: string, userRateColumn: UserRateColumn) {}
  removeUserRate(rateTableId: string, userRateColumn: UserRateColumn) {}
}
