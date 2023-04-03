import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { LabEqDbsPartialState } from './labeqdb.reducer';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LoadLabEqDbs, CreateLabEqDb, LabEqDbUpdate, LabEqDbDelete, DuplicateLabEqDb, RestoreLabEqDb, ClearLabEqDbUpdateError, LabEqDbHardDelete, ClearRestoredLabEqDb, ClearDeletedLabEqDb, ClearLabEqDb, ClearDuplicatedLabEqDb, ClearCreatedLabEqDb, ClearUpdatedLabEqDb } from './labeqdb.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';
import { BaseRateColumn, LabEqRateTableDto, UserRateColumn } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';
import { of } from "rxjs";

@Injectable()
export class LabEqDbsFacade {
  databasesLoaded$ = this.store.pipe(select(LabEqDbsQuery.getLaborDatabasesLoaded));
  databases$ = this.store.pipe(select(LabEqDbsQuery.getAllLabEqDbs));
  databaseError$ = this.store.pipe(select(LabEqDbsQuery.getLaborDatabasesError));
  selectedDb$ = this.store.pipe(select(LabEqDbsQuery.getSelectedDb));
  selectedDbId$ = this.store.pipe(select(LabEqDbsQuery.getSelectedDbId));

  getCreated$ = this.store.pipe(select(LabEqDbsQuery.getCreatedDb));
  createdId$ = this.store.pipe(select(LabEqDbsQuery.getCreatedDbId));
  getUpdated$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedDb));
  updateError$ = this.store.pipe(select(LabEqDbsQuery.getUpdateDbError));
  duplicatedLabEqDbId$ = this.store.pipe(select(LabEqDbsQuery.getDuplicatedLabEqDbId));
  getDuplicatedLabEqDb$ = this.store.pipe(select(LabEqDbsQuery.getDuplicatedLabEqDb));
  restoredLabEqDbId$ = this.store.pipe(select(LabEqDbsQuery.getRestoredLabEqDbId));
  restoredLabEqDb$ = this.store.pipe(select(LabEqDbsQuery.getRestoredLabEqDb));
  deletedLabEqDb$ = this.store.pipe(select(LabEqDbsQuery.getDeletedLabEqDb));
  //Trades
  tradesLoaded$ = this.store.pipe(select(LabEqDbsQuery.getTradesLoaded));
  allTrades$ = this.store.pipe(select(LabEqDbsQuery.getAllTrades));
  tradesError$ = this.store.pipe(select(LabEqDbsQuery.getTradesError));
  getCreatedTrade$ = this.store.pipe(select(LabEqDbsQuery.getCreatedTrade));
  createdTradeId$ = this.store.pipe(select(LabEqDbsQuery.getCreatedTradeId));
  getUpdatedTrade$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedTrade));
  updateTradeError$ = this.store.pipe(select(LabEqDbsQuery.getUpdateTradeError));
  deletedTrade$ = this.store.pipe(select(LabEqDbsQuery.getDeletedTrade));  
  //Crews
  crewsLoaded$ = this.store.pipe(select(LabEqDbsQuery.getCrewLoaded));
  allCrews$ = this.store.pipe(select(LabEqDbsQuery.getAllCrews));
  crewsError$ = this.store.pipe(select(LabEqDbsQuery.getCrewError));
  getCreatedCrew$ = this.store.pipe(select(LabEqDbsQuery.getCreatedCrew));
  createdCrewId$ = this.store.pipe(select(LabEqDbsQuery.getCrewCreatedId));
  getUpdatedCrew$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedCrew));
  updateCrewError$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedCrewError));
  deletedCrew$ = this.store.pipe(select(LabEqDbsQuery.getDeletedCrew));
  //BlendedRateTable
  blendedRateTablesLoaded$ = this.store.pipe(select(LabEqDbsQuery.getBlendedRateTablesLoaded));
  allBlendedRateTables$ = this.store.pipe(select(LabEqDbsQuery.getAllBlendedRateTables));
  blendedRateTableError$ = this.store.pipe(select(LabEqDbsQuery.getBlendedRateTableError));
  getCreatedBlendedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getCreatedBlendedRateTable));
  createdBlendedRateTableId$ = this.store.pipe(select(LabEqDbsQuery.getBlendedRateTableCreatedId));
  getUpdatedBlendedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedBlendedRateTable));
  updateBlendedRateTableError$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedBlendedRateTableError));
  deletedBlendedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getDeletedBlendedRateTable));
  //RateTables
  rateTablesLoaded$ = this.store.pipe(select(LabEqDbsQuery.getRateTablesLoaded));
  allRateTables$ = this.store.pipe(select(LabEqDbsQuery.getAllRateTables));
  rateTableError$ = this.store.pipe(select(LabEqDbsQuery.getRateTableError));
  getCreatedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getCreatedRateTable));
  createdRateTableId$ = this.store.pipe(select(LabEqDbsQuery.getRateTableCreatedId));
  getUpdatedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRateTable));
  getUpdatedRateTableSettings$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRateTableSettings));
  updateRateTableError$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRateTableError));
  deletedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getDeletedRateTable));

  //RateTableMembers
  rateTableMembersLoaded$ = this.store.pipe(select(LabEqDbsQuery.getRateTableMembersLoaded));
  allRateTableMembers$ = this.store.pipe(select(LabEqDbsQuery.getAllRateTableMembers));
  rateTableMemberError$ = this.store.pipe(select(LabEqDbsQuery.getRateTableMemberError));
  selectedRateTableId$ = this.store.pipe(select(LabEqDbsQuery.getSelectedRateTableId));
  getCreatedRateTableMember$ = this.store.pipe(select(LabEqDbsQuery.getCreatedRateTableMember));
  createdRateTableMemberId$ = this.store.pipe(select(LabEqDbsQuery.getRateTableMemberCreatedId));
  getUpdatedRateTableMember$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRateTableMember));
  updateRateTableMemberError$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRateTableMemberError));
  deletedRateTableMembers$ = this.store.pipe(select(LabEqDbsQuery.getDeletedRateTableMembers));

  constructor(private store: Store<LabEqDbsPartialState>) { }

  loadAllLabEqDbs() {
    this.store.dispatch(LabEqActions.LoadLabEqDbs());
  }

  createLabEqDb(LabEqDb: LabEqDbDto) {
    this.store.dispatch(LabEqActions.CreateLabEqDb({ payload: LabEqDb }));
  }

  setSelectedDbId(id: string) {
    this.store.dispatch(LabEqActions.SelectedDbIdChanged({ id }));
  }

  // Reducer needs dto to merge updated w/ existing ones
  updateLabEqDb(dto: LabEqDbDto) {
    this.store.dispatch(LabEqActions.LabEqDbUpdate({ payload: dto}));
  }

  deleteLabEqDb(id: string) {
    this.store.dispatch(LabEqActions.LabEqDbDelete({ id }))
  }

  //Trades
  loadAllTrades(databaseId: string){
    this.store.dispatch(LabEqActions.LoadTrades({payload: databaseId}));
  }
  createTrade(Trade: LabEqTradeDto){
    this.store.dispatch(LabEqActions.CreateTrade({payload:Trade}));
  }

  updateTrade(dto: LabEqTradeDto) {
    this.store.dispatch(LabEqActions.TradeUpdate({ payload: dto }));
  }

  deleteTrade(id: string) {
    this.store.dispatch(LabEqActions.TradeDelete({ id }))
  }

  duplicateLabEqDb(id: string) {
    this.store.dispatch(new DuplicateLabEqDb(id));
  }

  restoreLabEqDb(id: string) {
    this.store.dispatch(new RestoreLabEqDb(id));
  }

  clearLabEqDbUpdateError() {
    this.store.dispatch(new ClearLabEqDbUpdateError());
  }

  hardDeleteLabEqDb(id: string) {
    this.store.dispatch(new LabEqDbHardDelete(id));
  }

  clearRestoredLabEqDb() {
    this.store.dispatch(new ClearRestoredLabEqDb());
  }

  clearDeletedLabEqDb() {
    this.store.dispatch(new ClearDeletedLabEqDb());
  }

  clearLabEqDb() {
    this.store.dispatch(new ClearLabEqDb());
  }

  clearDuplicatedLabEqDb() {
    this.store.dispatch(new ClearDuplicatedLabEqDb());
  }

  clearCreatedLabEqDb() {
    this.store.dispatch(new ClearCreatedLabEqDb());
  }

  clearUpdatedLabEqDb() {
    this.store.dispatch(new ClearUpdatedLabEqDb());
  }

  loadAllCrews(databaseId: string) {
    this.store.dispatch(LabEqActions.LoadCrews({payload: databaseId}));
  }

  createCrew(LabEqCrew: LabEqCrewDto) {
    this.store.dispatch(LabEqActions.CreateCrew({ payload: LabEqCrew }));
  }

  updateCrew(crew: LabEqCrewDto) {
    this.store.dispatch(LabEqActions.CrewUpdate({ payload: crew }));
  }

  deleteCrewById(id: string) {
    this.store.dispatch(LabEqActions.CrewDelete({ id }));
  }

  //BlendedRateTable
  loadBlendedRateTable(databaseId: string) {
    this.store.dispatch(LabEqActions.LoadBlendedRateTable({ payload: databaseId}));
  }

  createBlendedRateTable(blendedRateTable: LabEqBlendedRateTableDto) {
    this.store.dispatch(LabEqActions.CreateBlendedRateTable({ payload: blendedRateTable }));
  }

  updateBlendedRateTable(blendedRateTable: LabEqBlendedRateTableDto) {
    this.store.dispatch(LabEqActions.BlendedRateTableUpdate({ payload: blendedRateTable }));
  }

  deleteBlendedRateTableById(id: string) {
    this.store.dispatch(LabEqActions.BlendedRateTableDelete({ id }));
  }

  //RateTables
  loadAllRateTables(databaseId: string) {
    this.store.dispatch(LabEqActions.LoadRateTables({payload: databaseId}));
  }

  setSelectedRateTableId(id: string) {
    this.store.dispatch(LabEqActions.SelectedRateTableIdChanged({ id }));
  }

  createRateTable(LabEqRateTable: LabEqRateTableDto) {
    this.store.dispatch(LabEqActions.CreateRateTable({ payload: LabEqRateTable }));
  }

  updateRateTable(rateTable: LabEqRateTableDto) {
    this.store.dispatch(LabEqActions.RateTableUpdate({ payload: rateTable }));
  }

  deleteRateTableById(id: string) {
    this.store.dispatch(LabEqActions.RateTableDelete({ id }));
  }

  
  //RateTableMembers
  loadAllRateTableMembers(rateTableId: string) {
    this.store.dispatch(LabEqActions.LoadRateTableMembers({payload: rateTableId}));
  }

  createRateTableMembers(LabEqRateTableMember: LabEqRateTableMemberDto) {
    this.store.dispatch(LabEqActions.CreateRateTableMember({ payload: LabEqRateTableMember }));
  }

  updateRateTableMember(rateTableMember: LabEqRateTableMemberDto[]) {
    this.store.dispatch(LabEqActions.RateTableMemberUpdate({ payload: rateTableMember }));
  }

  deleteRateTableMembersById(ids: string[]) {
    this.store.dispatch(LabEqActions.RateTableMembersDelete({ids}));
  }

  // BaseRateColumn
  addBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {
    this.store.dispatch(LabEqActions.BaseRateColumnAdd({ rateTableId, payload: baseRateColumn }));
  }

  removeBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {
    this.store.dispatch(LabEqActions.BaseRateColumnRemove({ rateTableId, payload: baseRateColumn }));
  }

  // UserRateColumn
  addUserRate(rateTableId: string, userRateColumn: UserRateColumn) {
    this.store.dispatch(LabEqActions.UserRateColumnAdd({ rateTableId, payload: userRateColumn }));
  }

  removeUserRate(rateTableId: string, userRateColumn: UserRateColumn) {
    this.store.dispatch(LabEqActions.UserRateColumnRemove({ rateTableId, payload: userRateColumn }));
  }
}


export class LabEqDbsFacadeStub {
  static provide() { return { provide: LabEqDbsFacade, useFactory: () => new LabEqDbsFacadeStub() } }

  get selectedRateTableId$() { return of(""); }
  get selectedDbId$() { return of(""); }

  get allDatabases$() { return of([]); }
  get allTrades$() { return of([]); }
  get allRateTables$() { return of([]); }
  get allRateTableMembers$() { return of([]); }
  get allBlendedRateTables$() { return of([]); }

  get databasesLoaded$() { return of(true); }
  get tradesLoaded$() {return of(true) }
  get crewsLoaded$() {return of(true) }
  get rateTablesLoaded$() {return of(true) }
  get rateTableMembersLoaded$() { return of(true); }
  get blendedRateTablesLoaded$() {return of(true) }

  get tradesError$() { return of({}); }
  get databaseError$() { return of({}); }
  get crewsError$() { return of({}); }
  get rateTableError$() { return of({}); }
  get rateTableMemberError$() { return of({}); }
  get blendedRateTableError$() { return of({}); }

  get getUpdatedRateTable$() { return of({}); }
  get getUpdatedRateTableSettings$() { return of({}); }

  get getCreatedRateTable$() { return of({}); }

  loadAllLabEqDbs() { }
  loadAllLabEqTrades() { }
  loadAllCrews() { }
  loadAllRateTables() { }
  loadAllRateTableMembers(rateTableId: string) {}
  loadAllBlendedRateTables() { }


  setSelectedDbId(id: string) {}
  setSelectedRateTableId(id: string) {}


  createLabEqDb(LabEqDb: LabEqDbDto) { }
  updateLabEqDb(LabEqDb: LabEqDbDto) { }
  deleteLabEqDb(id: string) { }
  
  createTrade(trade: LabEqTradeDto) { }
  updateTrade(trade: LabEqTradeDto) { }
  deleteTrade(id: string) { }

  createCrew(labEqCrew: LabEqCrewDto) { }
  updateCrew(labEqCrew: LabEqCrewDto) { }
  deleteCrewById(id: string) { }

  createBlendedRateTable(blendedRateTable: LabEqBlendedRateTableDto) { }
  updateBlendedRateTable(blendedRateTable: LabEqBlendedRateTableDto)  { }
  deleteBlendedRateTableById()  { }

  createRateTable(rateTable: LabEqRateTableDto) { }
  updateRateTable(rateTable: LabEqRateTableDto) {}
  createRateTableMembers(member: LabEqRateTableMemberDto) {}
  updateRateTableMember (member: LabEqRateTableMemberDto[]) {}
  deleteRateTableById (id: string) { }

  addBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {}
  removeBaseRate(rateTableId: string, baseRateColumn: BaseRateColumn) {}
  addUserRate(rateTableId: string, userRateColumn: UserRateColumn) {}
  removeUserRate(rateTableId: string, userRateColumn: UserRateColumn) {}
}