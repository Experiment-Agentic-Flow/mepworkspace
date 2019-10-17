import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { UnitsPartialState } from './units.reducer';
import {
  LoadUnits,
  UnitsLoaded,
  UnitsLoadError,
  UnitsActionTypes,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited
} from './units.actions';
import { UnitDto } from 'apps/twineui/src/app/dto/unit-dto';
import { map, mapTo, mergeMap } from 'rxjs/operators';
import { UnitsService } from '../../units/service/units.service';

@Injectable()
export class UnitsEffects {
  @Effect() loadUnits$ = this.dataPersistence.fetch(UnitsActionTypes.LoadUnits, {
    run: (action: LoadUnits, state: UnitsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.unitsService.getUnits().pipe(
        map(data => {
          return new UnitsLoaded(data);
        })
      );
    },

    onError: (action: LoadUnits, error) => {
      console.error('Error', error);
      return new UnitsLoadError(error);
    }
  });

  @Effect()
  createUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.CreateUnit, {
    run: (action: CreateUnit) => {
      return this.unitsService.add(action.payload).pipe(mergeMap(data => [new UnitCreated(data)]));
    },
    onError: (action: CreateUnit, error) => {
      console.error('Error', error);
      return new UnitsLoadError(error);
    }
  });

  @Effect()
  editUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.UnitEdit, {
    run: (action: UnitEdit) => {
      return this.unitsService
        .update<UnitDto>(action.payload.id, action.patch)
        .pipe(mergeMap(data => [new UnitEdited(data)]));
    },
    onError: (action: UnitEdit, error) => {
      console.error('Error', error);
      return new UnitsLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private unitsService: UnitsService,
    private dataPersistence: DataPersistence<UnitsPartialState>
  ) {}
}
