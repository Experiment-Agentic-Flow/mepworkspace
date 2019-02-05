import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';

import { CloseoutPartialState } from './closeout.reducer';
import { LoadAllLaborTotals, AllLaborTotalsLoaded, AllLaborTotalsLoadError, CloseoutActionTypes } from './closeout.actions';
import { ToastService } from '@hcworkspace/toast';
import { CloseoutService } from './services/closeout.service';
import { map } from 'rxjs/operators';

@Injectable()
export class CloseoutEffects {
  // @Effect()
  // loadCloseout$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadAllLaborTotals, {
  //   run: (action: LoadAllLaborTotals, state: CloseoutPartialState) => {
  //     // Your custom REST 'load' logic goes here. For now just return an empty list...
  //     return new AllLaborTotalsLoaded();
  //   },

  //   onError: (action: LoadAllLaborTotals, error) => {
  //     console.error('Error', error);
  //     return new AllLaborTotalsLoadError(error);
  //   }
  // });

  loadAllLaborTotals$ = this.dataPersistence.fetch(CloseoutActionTypes.LoadAllLaborTotals, {
    run: (action: LoadAllLaborTotals, state: CloseoutPartialState) => {
      return this.closeoutService.getAllLaborTotals(action.payload).pipe(
        map ( data => {
          return new AllLaborTotalsLoaded(data);
        })
      )
    },
    onError: (action: LoadAllLaborTotals, error) => {
      console.error('Error', error);
      return new AllLaborTotalsLoadError(error);
    }
  });

  constructor(private actions$: Actions, private dataPersistence: DataPersistence<CloseoutPartialState>,
    private toast: ToastService, private closeoutService: CloseoutService) {}
}
