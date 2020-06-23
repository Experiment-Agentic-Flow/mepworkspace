import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { UnitsPartialState } from './units.reducer';
import { unitsQuery } from './units.selectors';
import {
  // LoadUnits,
  CreateUnit,
  UnitEdit,
  DeleteUnit,
  RestoreUnit,
  ClearUnitsError,
  ClearDeletedUnit,
  ClearRestoredUnit,
  ClearUnits,
  ClearCreatedUnit,
  ClearUpdatedUnit,
  // LoadUnitSystems,
  // LoadUnitTypes,
  ClearUnitSystems,
  ClearUnitTypes,
  LoadUnitOfMeasureAndMetadata
} from './units.actions';
import { JsonPatch } from '../../CrudService';
import { UnitDto } from '../../units/models/dto/unit-dto';

@Injectable()
export class UnitsFacade {
  // unitsLoaded$ = this.store.pipe(select(unitsQuery.getUnitsLoaded));
  // allUnits$ = this.store.pipe(select(unitsQuery.getAllUnits));
  unitOfMeasureAndMetadataLoaded$ = this.store.pipe(select(unitsQuery.getUnitOfMeasureAndMetadataLoaded));
  allUnitOfMeasureAndMetadata$ = this.store.pipe(select(unitsQuery.getAllUnitOfMeasureAndMetadata));
  getCreated$ = this.store.pipe(select(unitsQuery.getCreated));
  createdId$ = this.store.pipe(select(unitsQuery.getCreatedId));
  getUpdated$ = this.store.pipe(select(unitsQuery.getUpdated));
  deletedUnit$ = this.store.pipe(select(unitsQuery.getDeletedUnit));
  // unitsError$ = this.store.pipe(select(unitsQuery.getUnitsError));
  unitOfMeasureAndMetadataError$ = this.store.pipe(select(unitsQuery.getUnitOfMeasureAndMetadataError));
  restoredUnit$ = this.store.pipe(select(unitsQuery.getRestoredUnit));

  // unitSystemsLoaded$ = this.store.pipe(select(unitsQuery.getUnitSystemsLoaded));
  // allUnitSystems$ = this.store.pipe(select(unitsQuery.getAllUnitSystems));

  // unitTypesLoaded$ = this.store.pipe(select(unitsQuery.getUnitTypesLoaded));
  // allUnitTypes$ = this.store.pipe(select(unitsQuery.getAllUnitTypes));

  constructor(private store: Store<UnitsPartialState>) {}

  // loadAllUnits() {
  //   this.store.dispatch(new LoadUnits());
  // }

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

  // loadAllUnitSystems() {
  //   this.store.dispatch(new LoadUnitSystems());
  // }

  clearUnitSystems() {
    this.store.dispatch(new ClearUnitSystems());
  }

  // loadAllUnitTypes() {
  //   this.store.dispatch(new LoadUnitTypes());
  // }

  clearUnitTypes() {
    this.store.dispatch(new ClearUnitTypes());
  }
}
