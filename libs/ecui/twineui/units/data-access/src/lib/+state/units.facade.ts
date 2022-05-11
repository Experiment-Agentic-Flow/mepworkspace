import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { UnitsPartialState } from './units.reducer';
import { unitsQuery } from './units.selectors';
import {
  LoadUnitOfMeasureAndMetadata,
  CreateUnit,
  UnitEdit,
  DeleteUnit,
  RestoreUnit,
  ClearUnitsError,
  ClearDeletedUnit,
  ClearRestoredUnit,
  ClearUnits,
  ClearCreatedUnit,
  ClearUpdatedUnit
} from './units.actions';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';

@Injectable()
export class UnitsFacade {
  unitOfMeasureAndMetadataLoaded$ = this.store.pipe(select(unitsQuery.getUnitOfMeasureAndMetadataLoaded));
  allUnitOfMeasureAndMetadata$ = this.store.pipe(select(unitsQuery.getAllUnitOfMeasureAndMetadata));
  getCreated$ = this.store.pipe(select(unitsQuery.getCreated));
  createdId$ = this.store.pipe(select(unitsQuery.getCreatedId));
  getUpdated$ = this.store.pipe(select(unitsQuery.getUpdated));
  deletedUnit$ = this.store.pipe(select(unitsQuery.getDeletedUnit));
  unitOfMeasureAndMetadataError$ = this.store.pipe(select(unitsQuery.getUnitOfMeasureAndMetadataError));
  restoredUnit$ = this.store.pipe(select(unitsQuery.getRestoredUnit));

  constructor(private store: Store<UnitsPartialState>) {}

  loadAllUnitOfMeasureAndMetadata() {
    this.store.dispatch(new LoadUnitOfMeasureAndMetadata());
  }

  createUnit(units: UnitDto) {
    this.store.dispatch(new CreateUnit(units));
  }

  editUnit(dto: UnitDto, patch: JsonPatch) {
    this.store.dispatch(new UnitEdit(dto, patch));
  }

  deleteUnit(id: string) {
    this.store.dispatch(new DeleteUnit(id));
  }

  clearCreatedUnit() {
    this.store.dispatch(new ClearCreatedUnit());
  }

  clearUpdatedUnit() {
    this.store.dispatch(new ClearUpdatedUnit());
  }

  restoreUnit(id: string) {
    this.store.dispatch(new RestoreUnit(id));
  }

  clearUnits() {
    this.store.dispatch(new ClearUnits());
  }

  clearUnitsError() {
    this.store.dispatch(new ClearUnitsError());
  }

  clearDeletedUnit() {
    this.store.dispatch(new ClearDeletedUnit());
  }

  clearRestoredUnit() {
    this.store.dispatch(new ClearRestoredUnit());
  }
}
