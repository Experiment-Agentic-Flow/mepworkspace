import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { mapTo, take, map, concatMap, filter, tap, catchError, withLatestFrom, mergeMap, flatMap } from 'rxjs/operators';
import * as ScheduleItemActions from './schedule-items.actions';
import { DataPersistence } from '@nrwl/nx';
import { ToastService } from '@hcworkspace/utils-common';
import { ScheduleItemsPartialState, OptimisticUpdate } from './schedule-items.reducer';
import { ScheduleItemsService } from '../../services/schedule-items.service';
import { StateService } from '../../application-services/state.service';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { Observable, of, race, scheduled } from 'rxjs';

@Injectable()
export class ScheduleItemsEffects {

  constructor(private actions$: Actions<ScheduleItemActions.ScheduleItemsActionsUnion>, private dataPersistence: DataPersistence<ScheduleItemsPartialState>,
    private scheduleItemsService: ScheduleItemsService, private stateService: StateService, private toastService: ToastService, private scheduleItemsFacade: ScheduleItemsFacade) { }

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

  @Effect({ dispatch: false })
  scheduleItemError$ = this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemError),
    tap((action) => {
      this.toastService.error(action.payload)
    })
  );

  @Effect()
  addScheduleItemOptimistic$ = this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemOptimistic.type),
    withLatestFrom(this.scheduleItemsFacade.scheduleItems$),
    filter(([action, items]) => !items.find(item => item.pending && item.id === action.payload.id)),
    concatMap(([action, _]) => {
      return this.checkOptimisticUpdateSuccess(this.scheduleItemsFacade.scheduleItemTypes$, action.payload.itemTypeId).pipe(
        flatMap(success => success ?
          of(ScheduleItemActions.addScheduleItem(action.payload)) :
          of(ScheduleItemActions.addScheduleItemUndo(action.payload.id), ScheduleItemActions.addScheduleItemError('Unable to save schedule item'))
        )
      )
    })
  );

  @Effect()
  addScheduleItem$ = this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItem.type),
    withLatestFrom(this.stateService.selectedEstimateId$),
    concatMap(([action, estimateId]) => {
      return this.scheduleItemsService.saveScheduleItem({ ...action.payload, estimateId: estimateId }).pipe(
        map(savedScheduleItemId => ScheduleItemActions.addScheduleItemSuccess(savedScheduleItemId)),
        catchError(_ => {
          return of(
            ScheduleItemActions.addScheduleItemUndo(action.payload.id),
            ScheduleItemActions.addScheduleItemError('Unable to save schedule item')
          );
        })
      );
    })
  );

  @Effect()
  addScheduleItemTypeOptimistic$ = this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemTypeOptimistic.type),
    withLatestFrom(this.scheduleItemsFacade.scheduleItemTypes$),
    filter(([action, types]) => !types.find(type => type.pending && type.id === action.payload.id)),
    map(([action, _]) => ScheduleItemActions.addScheduleItemType(action.payload))
  );

  @Effect()
  addScheduleItemType$ = this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemType.type),
    withLatestFrom(this.stateService.selectedEstimateId$),
    concatMap(([action, estimateId]) => {
      return this.scheduleItemsService.saveScheduleItemType({ ...action.payload, estimateId: estimateId }).pipe(
        map(savedScheduleItemId => ScheduleItemActions.addScheduleItemTypeSuccess(savedScheduleItemId)),
        catchError(_ => of(ScheduleItemActions.addScheduleItemTypeUndo(action.payload.id)))
      );
    }),
  );

  private checkOptimisticUpdateSuccess<T extends OptimisticUpdate>(collection$: Observable<T[]>, id: string) {
    const complete$ = collection$.pipe(
      filter(items => {
        const optmisticUpdate = items.find(item => item.id === id)
        return (optmisticUpdate && !optmisticUpdate.pending);
      }),
      take(1),
      mapTo(true)
    );
    const removed$ = collection$.pipe(
      filter(items => !items.find(item => item.id === id)),
      take(1),
      mapTo(false)
    );
    return race(complete$, removed$);
  }
}