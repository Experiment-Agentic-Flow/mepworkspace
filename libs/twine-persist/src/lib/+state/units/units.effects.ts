import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { UnitsPartialState } from './units.reducer';
import {
  LoadUnits,
  UnitsLoaded,
  UnitsActionTypes,
  CreateUnit,
  UnitCreated,
  UnitEdit,
  UnitEdited,
  DeleteUnit,
  UnitDeleted,
  RestoreUnit,
  UnitRestored,
  UnitsError
} from './units.actions';
import { UnitDto } from 'libs/twine-persist/src/lib/units/models/dto/unit-dto';
import { map, mergeMap } from 'rxjs/operators';
import { UnitService } from '../../units/service/units.service';

@Injectable()
export class UnitsEffects {
  @Effect() loadUnits$ = this.dataPersistence.fetch(UnitsActionTypes.LoadUnits, {
    run: (action: LoadUnits, state: UnitsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.unitService.getUnits().pipe(
        map(data => {
          return new UnitsLoaded(data);
        })
      );
    },

    onError: (action: LoadUnits, error) => {
      console.error('Error', error);
      return new UnitsError({ id: undefined, message: error.error, type: 'load' });
    }
  });

  @Effect()
  createUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.CreateUnit, {
    run: (action: CreateUnit) => {
      return this.unitService.add(action.payload).pipe(mergeMap(data => [new UnitCreated(data)]));
    },
    onError: (action: CreateUnit, error) => {
      console.error('Error', error);
      return new UnitsError({ id: undefined, message: error.error, type: 'create' });
    }
  });

  @Effect()
  editUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.UnitEdit, {
    run: (action: UnitEdit) => {
      return this.unitService
        .update<UnitDto>(action.payload.id, action.patch)
        .pipe(mergeMap(data => {
          return [new UnitEdited(data)];
        }));
    },
    onError: (action: UnitEdit, error) => {
      console.error('Error', error);
     return new UnitsError({ id: action.payload.id, message: error.error, type: 'edit' });
    }
  });

  @Effect()
  deleteUnit$ = this.dataPersistence.pessimisticUpdate(UnitsActionTypes.DeleteUnit, {
    run: (action: DeleteUnit) => {
      return this.unitService
        .delete(action.payload)
        .pipe(mergeMap(data => {
          return [new UnitDeleted(action.payload)];
        }));
    },
    onError: (action: DeleteUnit, error) => {
      console.error('Error', error);
      return new UnitsError({ id: action.payload, message: error.error, type: 'delete' });
    }
  });

  @Effect()
  restoreUnit$ = this.dataPersistence.fetch(UnitsActionTypes.RestoreUnit, {
    run: (action: RestoreUnit) => {
      return this.unitService.restore<UnitDto>(action.payload).pipe(mergeMap(data => [new UnitRestored(data)]));
    },
    onError: (action: RestoreUnit, error) => {
      console.error('Error', error);
      return new UnitsError({ id: action.payload, message: error.error, type: 'restore' });
    }
  });

  constructor(
    private actions$: Actions,
    private unitService: UnitService,
    private dataPersistence: DataPersistence<UnitsPartialState>
  ) { }
}
