import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/angular';

import { ScheduleitemsPartialState } from './scheduleitems.reducer';
import {
  LoadScheduleitems,
  ScheduleitemsLoaded,
  ScheduleitemsLoadError,
  ScheduleitemsActionTypes
} from './scheduleitems.actions';

@Injectable()
export class ScheduleitemsEffects {
  @Effect() loadScheduleitems$ = this.dataPersistence.fetch(ScheduleitemsActionTypes.LoadScheduleitems, {
    run: (action: LoadScheduleitems, state: ScheduleitemsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new ScheduleitemsLoaded([]);
    },

    onError: (action: LoadScheduleitems, error) => {
      console.error('Error', error);
      return new ScheduleitemsLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<ScheduleitemsPartialState>) {}
}
