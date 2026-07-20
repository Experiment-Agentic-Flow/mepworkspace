import { Injectable } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { CosttypesPartialState } from './costtypes-state.interface';
import { costtypesQuery } from './costtypes.selectors';
import {
  LoadCosttypes,
  CreateCostType,
  CostTypeEdit,
  CostTypeDelete,
  DuplicateCostType,
  RestoreCostType,
  ClearCostTypeEditError,
  ClearCostTypeLoadError,
  CostTypeHardDelete,
  ClearRestoredCostType,
  ClearDeletedCostType,
  ClearCostType,
  ClearDuplicatedCostType,
  ClearCreatedCostType,
  ClearUpdatedCostType,
} from './costtypes.actions';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';

@Injectable()
export class CosttypesFacade {
  loaded$ = this.store.pipe(select(costtypesQuery.getLoaded));
  loadError$ = this.store.pipe(select(costtypesQuery.getLoadError));
  allCosttypes$ = this.store.pipe(select(costtypesQuery.getAllCostTypes));
  error$ = this.store.pipe(select(costtypesQuery.getError));
  getCreated$ = this.store.pipe(select(costtypesQuery.getCreated));
  createdId$ = this.store.pipe(select(costtypesQuery.getCreatedId));
  getUpdated$ = this.store.pipe(select(costtypesQuery.getUpdated));
  updateError$ = this.store.pipe(select(costtypesQuery.getUpdatedError));
  duplicatedCostTypeId$ = this.store.pipe(select(costtypesQuery.getDuplicatedCostTypeId));
  getDuplicatedCostType$ = this.store.pipe(select(costtypesQuery.getDuplicatedCostType));
  restoredCostTypeId$ = this.store.pipe(select(costtypesQuery.getRestoredCostTypeId));
  restoredCostType$ = this.store.pipe(select(costtypesQuery.getRestoredCostType));
  deletedCostType$ = this.store.pipe(select(costtypesQuery.getDeletedCostType));

  constructor(private store: Store<CosttypesPartialState>) {}

  loadAllCostTypes() {
    this.store.dispatch(new LoadCosttypes());
  }

  createCostType(costtype: CostTypeDto) {
    this.store.dispatch(new CreateCostType(costtype));
  }

  // Reducer needs dto to merge updated w/ existing ones
  editCostType(dto: CostTypeDto, patch: JsonPatch) {
    this.store.dispatch(new CostTypeEdit(dto, patch));
  }

  deleteCostType(id: string) {
    this.store.dispatch(new CostTypeDelete(id));
  }

  duplicateCostType(id: string) {
    this.store.dispatch(new DuplicateCostType(id));
  }

  restoreCostType(id: string) {
    this.store.dispatch(new RestoreCostType(id));
  }

  clearCostTypeEditError() {
    this.store.dispatch(new ClearCostTypeEditError());
  }

  clearCostTypeLoadError() {
    this.store.dispatch(new ClearCostTypeLoadError());
  }

  hardDeleteCostType(id: string) {
    this.store.dispatch(new CostTypeHardDelete(id));
  }

  clearRestoredCostType() {
    this.store.dispatch(new ClearRestoredCostType());
  }

  clearDeletedCostType() {
    this.store.dispatch(new ClearDeletedCostType());
  }

  clearCostType() {
    this.store.dispatch(new ClearCostType());
  }

  clearDuplicatedCostType() {
    this.store.dispatch(new ClearDuplicatedCostType());
  }

  clearCreatedCostType() {
    this.store.dispatch(new ClearCreatedCostType());
  }

  clearUpdatedCostType() {
    this.store.dispatch(new ClearUpdatedCostType());
  }
}
