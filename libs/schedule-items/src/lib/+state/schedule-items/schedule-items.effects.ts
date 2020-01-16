import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { mapTo, take, map, concatMap } from 'rxjs/operators';
import * as ScheduleItemActions from './schedule-items.actions';
import { DataPersistence } from '@nrwl/nx';
import { ToastService } from '@hcworkspace/utils-common';
import { ScheduleItemsPartialState } from './schedule-items.reducer';
import { ScheduleItemsService } from '../../services/schedule-items.service';
import { StateService } from '../../application-services/state.service';

@Injectable()
export class ScheduleItemsEffects {

  constructor(private actions$: Actions<ScheduleItemActions.ScheduleItemsActionsUnion>, private dataPersistence: DataPersistence<ScheduleItemsPartialState>,
    private scheduleItemsService: ScheduleItemsService, private stateService: StateService, private toastService: ToastService) { }

  @Effect()
  loadScheduleItems$ = this.dataPersistence.fetch(ScheduleItemActions.loadScheduleItems.type, {
    run: (action: any) => {
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap(estimateId => this.scheduleItemsService.loadScheduleItems(estimateId)),
        map(scheduleItems => ScheduleItemActions.scheduleItemsLoadSuccess(scheduleItems))
      );
    },
    onError: (_: any, error) => {
      this.toastService.error('Error loading schedule items');
      return ScheduleItemActions.scheduleItemsLoadError(error);
    }
  });

  @Effect()
  loadScheduleItemTypes$ = this.dataPersistence.fetch(ScheduleItemActions.loadScheduleItemTypes.type, {
    run: (action: any) => {
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap(estimateId => this.scheduleItemsService.loadScheduleItemTypes(estimateId)),
        map(scheduleItemTypes => ScheduleItemActions.scheduleItemTypesLoadSuccess(scheduleItemTypes))
      );
    },
    onError: (_: any, error) => {
      this.toastService.error('Error loading schedule item types');
      return ScheduleItemActions.scheduleItemTypesLoadError(error);
    }
  });

  @Effect()
  saveScheduleItem$ = this.dataPersistence.pessimisticUpdate(ScheduleItemActions.saveScheduleItem.type, {
    run: (action: any) => {
      return this.stateService.selectedEstimateId$.pipe(
        take(1),
        concatMap(estimateId => {
          const newScheduleItem = { estimateId: estimateId, ...action.payload };
          return this.scheduleItemsService.saveScheduleItem(newScheduleItem);
        }),
        map(savedScheduleItem => ScheduleItemActions.saveScheduleItemSuccess(savedScheduleItem))
      );
    },
    onError: (action: any, error) => {
      this.toastService.error('Unable to save schedule item');
      return ScheduleItemActions.saveScheduleItemError(error);
    }
  });
}