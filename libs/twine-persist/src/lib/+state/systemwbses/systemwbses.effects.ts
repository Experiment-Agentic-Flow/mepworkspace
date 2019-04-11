import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { SystemwbsesPartialState } from './systemwbses.reducer';
import {
  LoadSystemwbses,
  SystemwbsesLoaded,
  SystemwbsesLoadError,
  SystemwbsesActionTypes
} from './systemwbses.actions';
import { SystemwbsService } from '../../systemwbses/services/systemwbs.service';
import { map } from 'rxjs/operators';

@Injectable()
export class SystemwbsesEffects {
  @Effect()
  loadSystemwbses$ = this.dataPersistence.fetch(SystemwbsesActionTypes.LoadSystemwbses, {
    run: (action: LoadSystemwbses, state: SystemwbsesPartialState) => {
      return this.systemWbses.getAllSystemWbses().pipe(
        map(data => {
          return new SystemwbsesLoaded(data);
        })
      );
    },

    onError: (action: LoadSystemwbses, error) => {
      console.error('Error', error);
      return new SystemwbsesLoadError(error);
    }
  });

  constructor(
    private actions$: Actions,
    private systemWbses: SystemwbsService,
    private dataPersistence: DataPersistence<SystemwbsesPartialState>
  ) {}
}
