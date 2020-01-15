import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { tap, mapTo, map } from 'rxjs/operators';
import * as ScheduleItemActions from './schedule-items.actions';
import { DataPersistence } from '@nrwl/nx';
import { ToastService } from '@hcworkspace/utils-common';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { ScheduleItemsService } from '../../services/schedule-items.service';

@Injectable()
export class ScheduleItemsEffects {

  constructor(private actions$: Actions<ScheduleItemActions.ScheduleItemsActionsUnion>, private dataPersistence: DataPersistence<ScheduleItemsPartialState>,
    private scheduleItemsService: ScheduleItemsService, private toastService: ToastService) { }

  @Effect()
  loadScheduleItems$ = this.actions$.pipe(
    ofType(ScheduleItemActions.loadScheduleItems.type),
    mapTo(ScheduleItemActions.scheduleItemsLoadSuccess([])),
  );

  @Effect()
  loadScheduleItemTypes$ = this.actions$.pipe(
    ofType(ScheduleItemActions.loadScheduleItemTypes.type),
    mapTo(ScheduleItemActions.scheduleItemTypesLoadSuccess([])),
  );

  @Effect()
  saveScheduleitem$ = this.dataPersistence.pessimisticUpdate(ScheduleItemActions.saveScheduleItem.type, {
    run: (action: any) => {
      return this.scheduleItemsService.saveScheduleItem(action.payload).pipe(
        mapTo(ScheduleItemActions.saveScheduleItemSuccess(action.payload))
      );
    },
    onError: (action: any, error) => {
      this.toastService.error('Unable to save schedule item');
      return ScheduleItemActions.saveScheduleItemError(error);
    }
  });
}