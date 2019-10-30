import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { UnitsPartialState } from './units.reducer';
import { unitsQuery } from './units.selectors';
import { LoadUnits, CreateUnit, UnitEdit, LoadOppositeUnitSystemUnits } from './units.actions';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { JsonPatch } from '../../CrudService';

@Injectable()
export class UnitsFacade {
  loaded$ = this.store.pipe(select(unitsQuery.getLoaded));
  allUnits$ = this.store.pipe(select(unitsQuery.getAllUnits));
  allOppositeUnitSystemUnits$ = this.store.pipe(select(unitsQuery.getAllOppositeUnitSystemUnits));
  selectedUnits$ = this.store.pipe(select(unitsQuery.getSelectedUnits));
  getCreated$ = this.store.pipe(select(unitsQuery.getCreated));
  createdId$ = this.store.pipe(select(unitsQuery.getCreatedId));

  constructor(private store: Store<UnitsPartialState>) {}

  loadAllUnits() {
    this.store.dispatch(new LoadUnits());
  }

  loadOppositeUnitSystemUnits(unitSystemId: string, unitTypeId: string) {
    this.store.dispatch(new LoadOppositeUnitSystemUnits(unitSystemId, unitTypeId));
  }

  createUnit(units: UnitDto) {
    this.store.dispatch(new CreateUnit(units));
  }

  editUnit(dto: UnitDto, patch: JsonPatch) {
    this.store.dispatch(new UnitEdit(dto, patch));
  }
}
