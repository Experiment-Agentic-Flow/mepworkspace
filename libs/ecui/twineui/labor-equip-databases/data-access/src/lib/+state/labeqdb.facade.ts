import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { LabEqDbsPartialState } from './labeqdb.reducer';
import { LabEqDbsQuery } from './labeqdb.selectors';
import { LoadLabEqDbs, CreateLabEqDb, LabEqDbEdit, LabEqDbDelete, DuplicateLabEqDb, RestoreLabEqDb, ClearLabEqDbEditError, LabEqDbHardDelete, ClearRestoredLabEqDb, ClearDeletedLabEqDb, ClearLabEqDb, ClearDuplicatedLabEqDb, ClearCreatedLabEqDb, ClearUpdatedLabEqDb } from './labeqdb.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto } from '@hcworkspace/ecui/shared/labor-equip-databases/data-access';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

@Injectable()
export class LabEqDbsFacade {
  loaded$ = this.store.pipe(select(LabEqDbsQuery.getLoaded));
  allLabEqDbs$ = this.store.pipe(select(LabEqDbsQuery.getAllLabEqDbs));
  error$ = this.store.pipe(select(LabEqDbsQuery.getError));
  getCreated$ = this.store.pipe(select(LabEqDbsQuery.getCreated));
  createdId$ = this.store.pipe(select(LabEqDbsQuery.getCreatedId));
  getUpdated$ = this.store.pipe(select(LabEqDbsQuery.getUpdated));
  updateError$ = this.store.pipe(select(LabEqDbsQuery.getUpdatedError));
  duplicatedLabEqDbId$ = this.store.pipe(select(LabEqDbsQuery.getDuplicatedLabEqDbId));
  getDuplicatedLabEqDb$ = this.store.pipe(select(LabEqDbsQuery.getDuplicatedLabEqDb));
  restoredLabEqDbId$ = this.store.pipe(select(LabEqDbsQuery.getRestoredLabEqDbId));
  restoredLabEqDb$ = this.store.pipe(select(LabEqDbsQuery.getRestoredLabEqDb));
  deletedLabEqDb$ = this.store.pipe(select(LabEqDbsQuery.getDeletedLabEqDb));

  constructor(private store: Store<LabEqDbsPartialState>) { }

  loadAllLabEqDbs() {
    this.store.dispatch(new LoadLabEqDbs());
  }

  createLabEqDb(LabEqDb: LabEqDbDto) {
    this.store.dispatch(new CreateLabEqDb(LabEqDb));
  }

  // Reducer needs dto to merge updated w/ existing ones
  editLabEqDb(dto: LabEqDbDto, patch: JsonPatch) {
    this.store.dispatch(new LabEqDbEdit(dto, patch));
  }

  deleteLabEqDb(id: string) {
    this.store.dispatch(new LabEqDbDelete(id))
  }

  duplicateLabEqDb(id: string) {
    this.store.dispatch(new DuplicateLabEqDb(id));
  }

  restoreLabEqDb(id: string) {
    this.store.dispatch(new RestoreLabEqDb(id));
  }

  clearLabEqDbEditError() {
    this.store.dispatch(new ClearLabEqDbEditError());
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

  clearCreatedLabEqDb(){
    this.store.dispatch(new ClearCreatedLabEqDb());
  }

  clearUpdatedLabEqDb(){
    this.store.dispatch(new ClearUpdatedLabEqDb());
  }

}
