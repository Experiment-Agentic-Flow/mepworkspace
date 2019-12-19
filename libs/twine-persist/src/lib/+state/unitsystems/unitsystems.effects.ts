import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { UnitsystemsPartialState } from './unitsystems.reducer';
import {
  LoadUnitsystems,
  UnitsystemsLoaded,
  UnitsystemsLoadError,
  UnitsystemsActionTypes
} from './unitsystems.actions';
import { UnitSystemService } from '../../units/service/unitsystem.service';
import { map } from 'rxjs/operators';

@Injectable()
export class UnitsystemsEffects {
  @Effect() loadUnitsystems$ = this.dataPersistence.fetch(UnitsystemsActionTypes.LoadUnitsystems, {
    run: (action: LoadUnitsystems, state: UnitsystemsPartialState) => {
      return this.unitSystemService.getUnitSystems().pipe(
        map(data => {
          return new UnitsystemsLoaded(data);
        })
      );
    },

    onError: (action: LoadUnitsystems, error) => {
      console.error('Error', error);
      return new UnitsystemsLoadError(error);
    }
  });

  constructor(private actions$: Actions,private unitSystemService: UnitSystemService, private dataPersistence: DataPersistence<UnitsystemsPartialState>) {}
}
