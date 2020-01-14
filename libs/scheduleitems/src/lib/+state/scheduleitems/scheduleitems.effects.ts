import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { of } from 'rxjs';
import { mapTo } from 'rxjs/operators';
import { DataPersistence } from '@nrwl/nx';
import { ToastService } from '@hcworkspace/utils-common';

import { ScheduleitemsPartialState } from './scheduleitems.reducer';
import { ScheduleItemsService } from '../../services/scheduleitems.service';
import {
  LoadScheduleitems,
  ScheduleitemsLoaded,
  ScheduleitemsLoadError,
  ScheduleitemsActionTypes,
  SaveScheduleitem,
  ScheduleitemSaved,
  ScheduleitemSaveError
} from './scheduleitems.actions';

@Injectable()
export class ScheduleitemsEffects {
  constructor(private actions$: Actions, private dataPersistence: DataPersistence<ScheduleitemsPartialState>,
    private scheduleItemsService: ScheduleItemsService, private toastService: ToastService) { }

  @Effect()
  loadScheduleitems$ = this.dataPersistence.fetch(ScheduleitemsActionTypes.LoadScheduleitems, {
    run: (action: LoadScheduleitems, state: ScheduleitemsPartialState) => {
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return new ScheduleitemsLoaded([]);
    },

    onError: (_: LoadScheduleitems, error) => {
      console.error('Error', error);
      return new ScheduleitemsLoadError(error);
    }
  });

  @Effect()
  saveScheduleitem$ = this.dataPersistence.pessimisticUpdate(ScheduleitemsActionTypes.SaveScheduleitem, {
    run: (action: SaveScheduleitem) => {
      return this.scheduleItemsService.saveScheduleItem(action.payload).pipe(
        mapTo(new ScheduleitemSaved())
      );
    },
    onError: (_: SaveScheduleitem, error) => {
      this.toastService.error('Unable to save schedule item');
      return of(new ScheduleitemSaveError(error));
    }
  });
}