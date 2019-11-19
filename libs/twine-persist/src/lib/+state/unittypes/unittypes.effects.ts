import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { UnittypesPartialState } from './unittypes.reducer';
import { LoadUnittypes, UnittypesLoaded, UnittypesLoadError, UnittypesActionTypes } from './unittypes.actions';
import { UnitTypeService } from '../../units/service/unittype.service';
import { map } from 'rxjs/operators';

@Injectable()
export class UnittypesEffects {
  @Effect() loadUnittypes$ = this.dataPersistence.fetch(UnittypesActionTypes.LoadUnittypes, {
    run: (action: LoadUnittypes, state: UnittypesPartialState) => {
      return this.unitTypeService.getUnitTypes().pipe(
        map(data => {
          // TODO: Remove custom unit type when not necessary in future.
          let customTypeString = 'custom';
          return new UnittypesLoaded(data.filter(d => d.typeName.toLocaleLowerCase() !== customTypeString.toLocaleLowerCase()));
        })
      );
    },

    onError: (action: LoadUnittypes, error) => {
      console.error('Error', error);
      return new UnittypesLoadError(error);
    }
  });

  constructor(private actions$: Actions,private unitTypeService: UnitTypeService, private dataPersistence: DataPersistence<UnittypesPartialState>) {}
}
