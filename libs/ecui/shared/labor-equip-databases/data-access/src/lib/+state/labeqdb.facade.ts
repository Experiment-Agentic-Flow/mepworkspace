import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { LabEqDbsPartialState } from './labeqdb.reducer';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LoadLabEqDbs, CreateLabEqDb, LabEqDbUpdate, LabEqDbDelete, DuplicateLabEqDb, RestoreLabEqDb, ClearLabEqDbUpdateError, LabEqDbHardDelete, ClearRestoredLabEqDb, ClearDeletedLabEqDb, ClearLabEqDb, ClearDuplicatedLabEqDb, ClearCreatedLabEqDb, ClearUpdatedLabEqDb } from './labeqdb.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto, LabEqType } from '../models/dto/labeqdbdto';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import * as LabEqActions from './labeqdb.actions';
import { LabEqTradeDto } from '../models/dto/labeqtradedto';
import { LabEqCrewDto } from '../models/dto/labeqcrewdto';
import { LabEqBlendedRateTableDto } from '../models/dto/labeqblendedratetabledto';
import { LabEqRateTableDto } from '../models/dto/labeqratetabledto';
import { LabEqRateTableMemberDto } from '../models/dto/labeqratetablememberdto';

@Injectable()
export class LabEqDbsFacade {
  databasesLoaded$ = this.store.pipe(select(LabEqDbsQuery.getLaborDatabasesLoaded));
  databases$ = this.store.pipe(select(LabEqDbsQuery.getAllLabEqDbs));
  databaseError$ = this.store.pipe(select(LabEqDbsQuery.getLaborDatabasesError));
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
  blendedRateTableLoaded$ = this.store.pipe(select(LabEqDbsQuery.getBlendedRateTableLoaded));
  blendedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getBlendedRateTable));
  blendedRateTableError$ = this.store.pipe(select(LabEqDbsQuery.getBlendedRateTableError));
  getCreatedBlendedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getCreatedBlendedRateTable));
  createdBlendedRateTableId$ = this.store.pipe(select(LabEqDbsQuery.getBlendedRateTableCreatedId));
  getUpdatedBlendedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedBlendedRateTable));
  updateBlendedRateTableError$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedBlendedRateTableError));
  deletedBlendedRateTable$ = this.store.pipe(select(LabEqDbsQuery.getDeletedBlendedRateTable));
  //Ratetables
  ratetablesLoaded$ = this.store.pipe(select(LabEqDbsQuery.getRatetablesLoaded));
  allRatetables$ = this.store.pipe(select(LabEqDbsQuery.getAllRatetables));
  ratetableError$ = this.store.pipe(select(LabEqDbsQuery.getRatetableError));
  getCreatedRatetable$ = this.store.pipe(select(LabEqDbsQuery.getCreatedRatetable));
  createdRatetableId$ = this.store.pipe(select(LabEqDbsQuery.getRatetableCreatedId));
  getUpdatedRatetable$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRatetable));
  updateRatetablerror$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRatetableError));
  deletedRatetable$ = this.store.pipe(select(LabEqDbsQuery.getDeletedRatetable));

  //RatetableMembers
  ratetableMembersLoaded$ = this.store.pipe(select(LabEqDbsQuery.getRatetableMembersLoaded));
  allRatetableMembers$ = this.store.pipe(select(LabEqDbsQuery.getAllRatetableMembers));
  ratetableMembersError$ = this.store.pipe(select(LabEqDbsQuery.getRatetableMembersError));
  selectedRatetableId$ = this.store.pipe(select(LabEqDbsQuery.getSelectedRatetableId));
  getCreatedRatetableMembers$ = this.store.pipe(select(LabEqDbsQuery.getCreatedRatetableMember));
  createdRatetableMembersId$ = this.store.pipe(select(LabEqDbsQuery.getRatetableMemberCreatedId));
  getUpdatedRatetableMembers$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRatetableMember));
  updateRatetableMembersrror$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedRatetableMemberError));
  deletedRatetableMembers$ = this.store.pipe(select(LabEqDbsQuery.getDeletedRatetableMember));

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

  //Ratetables
  loadAllRatetables(databaseId: string) {
    this.store.dispatch(LabEqActions.LoadRatetables({payload: databaseId}));
  }

  setSelectedRatetableId(id: string) {
    this.store.dispatch(LabEqActions.SelectedRatetableIdChanged({ id }));
  }

  createRatetable(LabEqRatetable: LabEqRateTableDto) {
    this.store.dispatch(LabEqActions.CreateRatetable({ payload: LabEqRatetable }));
  }

  updateRatetable(ratetable: LabEqRateTableDto) {
    this.store.dispatch(LabEqActions.RatetableUpdate({ payload: ratetable }));
  }

  deleteRatetableById(id: string) {
    this.store.dispatch(LabEqActions.RatetableDelete({ id }));
  }

  
  //RatetableMembers
  loadAllRatetableMembers(tableId: string) {
    this.store.dispatch(LabEqActions.LoadRatetableMembers({payload: tableId}));
  }

  createRatetableMembers(LabEqRatetableMember: LabEqRateTableMemberDto) {
    this.store.dispatch(LabEqActions.CreateRatetableMembers({ payload: LabEqRatetableMember }));
  }

  updateRatetableMembers(ratetableMember: LabEqRateTableMemberDto) {
    this.store.dispatch(LabEqActions.RatetableMembersUpdate({ payload: ratetableMember }));
  }

  deleteRatetableMembersById(ids: string[]) {
    this.store.dispatch(LabEqActions.RatetableMembersDelete({ids}));
  }

}
