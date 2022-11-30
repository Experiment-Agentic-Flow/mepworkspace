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
  
  /** ********************************************************************* ******************
  |   *          BEGIN OBSERVABLES FOR STORE STATE IN CREW                               *   |
  *** ********************************************************************* *****************/  
  crewsLoaded$ = this.store.pipe(select(LabEqDbsQuery.getCrewLoaded));
  allCrews$ = this.store.pipe(select(LabEqDbsQuery.getAllLabEqCrew));
  crewsError$ = this.store.pipe(select(LabEqDbsQuery.getCrewError));
  selectedCrewId$ = this.store.pipe(select(LabEqDbsQuery.getSelectedCrewId));
  getCreatedCrew$ = this.store.pipe(select(LabEqDbsQuery.getCreatedCrew));
  createdCrewId$ = this.store.pipe(select(LabEqDbsQuery.getCrewCreatedId));
  getUpdatedCrew$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedCrew));
  updateCrewError$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedCrewError));
  deletedCrew$ = this.store.pipe(select(LabEqDbsQuery.getDeletedLabEqCrew));
  /** ********************************************************************* ******************
  |   *          OBSERVABLES FOR STORE STATE IN CREW END                                 *   |
  *** ********************************************************************* *****************/ 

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

  /** ********************************************************************* ******************
  |   *          MASKING ALL INTERNAL INTERACTIONS IN CREW BEGINS                        *   |
  *** ********************************************************************* *****************/
  loadAllLabEqCrews(databaseId: string) {
    this.store.dispatch(LabEqActions.LoadLabEqCrews({payload: databaseId}));
  }

  createLabEqCrew(LabEqCrew: LabEqCrewDto) {
    this.store.dispatch(LabEqActions.CreateLabEqCrew({ payload: LabEqCrew }));
  }

  setSelectedCrewId(id: string) {
    this.store.dispatch(LabEqActions.SelectedCrewIdChanged({ id }));
  }

  updateLabEqCrew(dto: LabEqCrewDto, patch: JsonPatch) {
    this.store.dispatch(LabEqActions.LabEqCrewUpdate({ payload: dto, patch }));
  }

  deleteLabEqCrewById(id: string) {
    this.store.dispatch(LabEqActions.LabEqCrewDelete({ id }));
  }
  /** ********************************************************************* ******************
  |   *          MASKING ALL INTERNAL INTERACTIONS IN CREW END                           *   |
  *** ********************************************************************* *****************/


}
