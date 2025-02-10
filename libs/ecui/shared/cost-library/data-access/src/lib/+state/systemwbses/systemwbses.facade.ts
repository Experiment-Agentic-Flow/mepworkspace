import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';

import { systemwbsesQuery } from './systemwbses.selectors';
import { SystemwbsesPartialState } from './systemwbses.reducer';
import {
  LoadSystemwbses,
  CreateWbsType,
  SelectWbsTypes,
  ClearSelectedWbsTypes,
  UpdateWbsType,
  DeleteWbsType,
  ClearWbsTypeError,
  ClearDeletedWbsType,
  ClearUpdatedWbsType,
  ClearWbsTypeUpdateError,
  ClearSystemwbsesState,
  ImportItems,
  ClearImportedItems
} from './systemwbses.actions';
import { WbsTypeDto } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

// DEV: Please sync up with SystemWbsesFacadeStub (in spec) whenever you change SystemwbsesFacade
@Injectable({
  providedIn: 'root'
})
export class SystemwbsesFacade {
  isSystemWbsesLoaded$ = this.store.pipe(select(systemwbsesQuery.getLoaded));
  allSystemWbses$ = this.store.pipe(select(systemwbsesQuery.getAllSystemwbses));
  error$ = this.store.pipe(select(systemwbsesQuery.getError));
  getSelectedWbsTypes$ = this.store.pipe(select(systemwbsesQuery.getSelectedWbsTypes));
  getUpdated$ = this.store.pipe(select(systemwbsesQuery.getUpdated));
  deletedWbsType$ = this.store.pipe(select(systemwbsesQuery.getDeletedWbsType));
  updateError$ = this.store.pipe(select(systemwbsesQuery.getUpdateError));
  itemsImported$ = this.store.pipe(select(systemwbsesQuery.getItemsImported));

  constructor(private store: Store<SystemwbsesPartialState>) {}

  loadAllSystemWbses(type: string = 'parent') {
    this.store.dispatch(new LoadSystemwbses(type));
  }

  createWbs(wbsType: WbsTypeDto[]) {
    this.store.dispatch(new CreateWbsType(wbsType));
  }

  // this does not seem to be used
  selectWbsTypes(selectedId: string) {
    this.store.dispatch(new SelectWbsTypes(selectedId));
  }

  updateWbsType(id: string, patch: JsonPatch) {
    this.store.dispatch(new UpdateWbsType(id, patch));
  }

  clearSelectedWbsTypes() {
    this.store.dispatch(new ClearSelectedWbsTypes());
  }

  deleteWbsType(id: string) {
    this.store.dispatch(new DeleteWbsType(id));
  }

  clearWbsTypeError() {
    this.store.dispatch(new ClearWbsTypeError());
  }

  clearDeletedWbsType() {
    this.store.dispatch(new ClearDeletedWbsType());
  }

  clearUpdatedWbsType() {
    this.store.dispatch(new ClearUpdatedWbsType());
  }

  clearWbsTypeUpdateError() {
    this.store.dispatch(new ClearWbsTypeUpdateError());
  }

  clearSystemwbsesState() {
    this.store.dispatch(new ClearSystemwbsesState());
  }

  importItems(rootWorkBreakDownTypeId: string, formData: FormData) {
    this.store.dispatch(new ImportItems(rootWorkBreakDownTypeId , formData));
  }

  clearImportedItems() {
    this.store.dispatch(new ClearImportedItems());
  }
}
