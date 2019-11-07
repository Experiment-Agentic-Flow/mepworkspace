import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { UnitsPartialState } from './units.reducer';
import { unitsQuery } from './units.selectors';
import { LoadUnits,CreateUnit,UnitEdit, DeleteUnit, RestoreUnit } from './units.actions';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { JsonPatch } from '../../CrudService';

@Injectable()
export class UnitsFacade {
  loaded$ = this.store.pipe(select(unitsQuery.getLoaded));
  allUnits$ = this.store.pipe(select(unitsQuery.getAllUnits));

  constructor(private store: Store<UnitsPartialState>) {}

  loadAllUnits() {
    this.store.dispatch(new LoadUnits());
  }

  createUnit(units: UnitDto) {
    this.store.dispatch(new CreateUnit(units));
  }

  editUnit(dto: UnitDto, patch: JsonPatch) {
    this.store.dispatch(new UnitEdit(dto, patch));
  }

  deleteUnit(id:string){
    this.store.dispatch(new DeleteUnit(id));
  }

  restoreUnit(units: UnitDto) {
    this.store.dispatch(new RestoreUnit(units));
  }
}
