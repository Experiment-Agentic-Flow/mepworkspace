import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { mapTo, take, map, concatMap, filter, tap, catchError, withLatestFrom, distinctUntilChanged, delay } from 'rxjs/operators';
import * as ScheduleItemActions from './schedule-items.actions';
import { DataPersistence } from '@nrwl/nx';
import { ToastService } from '@hcworkspace/utils-common';
import { ScheduleItemsPartialState, OptimisticUpdateStatus } from './schedule-items.reducer';
import { ScheduleItemsService } from '../../services/schedule-items.service';
import { StateService } from '../../application-services/state.service';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { of, race, combineLatest } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class ScheduleItemsEffects {

  constructor(private actions$: Actions<ScheduleItemActions.ScheduleItemsActionsUnion>, private dataPersistence: DataPersistence<ScheduleItemsPartialState>,
    private scheduleItemsService: ScheduleItemsService, private stateService: StateService, private toastService: ToastService,
    private scheduleItemsFacade: ScheduleItemsFacade, private translocoService: TranslocoService) { }

  // *** Load Schedule Items ***

  loadUnassignedScheduleItems$ = createEffect(() =>
    this.dataPersistence.fetch(ScheduleItemActions.loadUnassignedScheduleItems.type, {
      run: (action: any) => {
        return this.stateService.selectedEstimateId$.pipe(
          take(1),
          concatMap(estimateId => this.scheduleItemsService.loadUnassignedScheduleItems(estimateId)),
          map(scheduleItems => ScheduleItemActions.unassignedScheduleItemsLoadSuccess(scheduleItems))
        );
      },
      onError: (_: any, error) => {
        return ScheduleItemActions.unassignedScheduleItemsLoadError(this.translocoService.translateObject('scheduleitems.loadError'));
      }
    })
  )

  loadScheduleItems$ = createEffect(() =>
    this.dataPersistence.fetch(ScheduleItemActions.loadScheduleItems.type, {
      run: (action: any) => {
        return this.stateService.selectedEstimateId$.pipe(
          take(1),
          concatMap(estimateId => this.scheduleItemsService.loadScheduleItems(estimateId)),
          map(scheduleItems => ScheduleItemActions.scheduleItemsLoadSuccess(scheduleItems))
        );
      },
      onError: (_: any, error) => {
        return ScheduleItemActions.scheduleItemsLoadError(this.translocoService.translateObject('scheduleitems.loadError'));
      }
    })
  )

  loadScheduleItemTypes$ = createEffect(() =>
    this.dataPersistence.fetch(ScheduleItemActions.loadScheduleItemTypes.type, {
      run: (action: any) => {
        return this.stateService.selectedEstimateId$.pipe(
          take(1),
          concatMap(estimateId => this.scheduleItemsService.loadScheduleItemTypes(estimateId)),
          map(scheduleItemTypes => ScheduleItemActions.scheduleItemTypesLoadSuccess(scheduleItemTypes))
        );
      },
      onError: (_: any, error) => {
        return ScheduleItemActions.scheduleItemTypesLoadError(this.translocoService.translateObject('scheduleitems.loadError'));
      }
    })
  )

  scheduleItemsError$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemError, ScheduleItemActions.scheduleItemsLoadError, ScheduleItemActions.scheduleItemTypesLoadError),
    tap((action) => {
      this.toastService.error(action.payload)
    })
  ), { dispatch: false });

  // *** Add Schedule Item ***

  addScheduleItemOptimistic$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemOptimistic.type),
    distinctUntilChanged((previous, current) => previous.payload.id === current.payload.id),
    concatMap((action) => {
      return this.checkForPendingCreate(action.payload.itemTypeId).pipe(
        map(completed => completed ?
          ScheduleItemActions.addScheduleItem(action.payload) :
          ScheduleItemActions.addScheduleItemError(this.translocoService.translateObject('scheduleitems.saveError'))
        )
      )
    })
  ))

  addScheduleItem$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItem.type),
    withLatestFrom(this.stateService.selectedEstimateId$),
    concatMap(([action, estimateId]) => {
      return this.scheduleItemsService.addScheduleItem({ ...action.payload, estimateId: estimateId }).pipe(
        map(savedScheduleItem => {
          return ScheduleItemActions.addScheduleItemSuccess(savedScheduleItem)
        }),
        catchError(_ => {
          return of(
            ScheduleItemActions.addScheduleItemUndo(action.payload),
            ScheduleItemActions.addScheduleItemError(this.translocoService.translateObject('scheduleitems.saveError'))
          );
        })
      );
    })
  ))

  // *** Save Schedule Item ***

  saveScheduleItemOptimistic$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.saveScheduleItemOptimistic.type),
    concatMap(action => {
      return combineLatest([this.checkForPendingCreate(action.payload.id), this.checkForPendingCreate(action.payload.itemTypeId)]).pipe(
        map(([itemCreated, itemTypeCreated]) => itemCreated && itemTypeCreated ?
          ScheduleItemActions.saveScheduleItem(action.payload) :
          ScheduleItemActions.saveScheduleItemError(this.translocoService.translateObject('scheduleitems.saveError'))
        )
      )
    })
  ))

  saveScheduleItem$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.saveScheduleItem.type),
    withLatestFrom(this.stateService.selectedEstimateId$),
    concatMap(([action, estimateId]) => {
      return this.scheduleItemsService.saveScheduleItem({ ...action.payload, estimateId: estimateId }).pipe(
        mapTo(ScheduleItemActions.saveScheduleItemSuccess(action.payload.id)),
        catchError(_ => {
          return of(
            ScheduleItemActions.saveScheduleItemUndo(action.payload.id),
            ScheduleItemActions.saveScheduleItemError(this.translocoService.translateObject('scheduleitems.saveError'))
          );
        })
      );
    })
  ))

  // *** Add Schedule Item Type ***

  addScheduleItemTypeOptimistic$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemTypeOptimistic.type),
    distinctUntilChanged((previous, current) => previous.payload.id === current.payload.id),
    map(action => {
      return ScheduleItemActions.addScheduleItemType(action.payload)
    })
  ))

  addScheduleItemType$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemType.type),
    withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.isUkLicense$),
    concatMap(([action, estimateId, isUkLicense]) => {
      return this.scheduleItemsService.saveScheduleItemType({ ...action.payload, estimateId: estimateId, discriminator: isUkLicense ? "UK" : "US" }).pipe(
        map(savedScheduleItem => {
          return ScheduleItemActions.addScheduleItemTypeSuccess(savedScheduleItem)
        }),
        catchError(_ => {
          return of(ScheduleItemActions.addScheduleItemTypeUndo(action.payload))
        })
      );
    }),
  ))

  // *** Delete Schedule Item ***

  deleteScheduleItemOptimistic$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.deleteScheduleItemOptimistic.type),
    distinctUntilChanged((previous, current) => previous.payload.id === current.payload.id),
    concatMap(action => {
      return this.checkForPendingCreate(action.payload.id).pipe(
        map(complete => complete ?
          ScheduleItemActions.deleteScheduleItem(action.payload) :
          ScheduleItemActions.deleteScheduleItemError(this.translocoService.translateObject(''))
        )
      )
    })
  ));

  deleteScheduleItem$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.deleteScheduleItem.type),
    concatMap(action => {
      return this.scheduleItemsService.deleteScheduleItem(action.payload.id, action.payload.itemTypeId).pipe(
        map(_ => {
          return ScheduleItemActions.deleteScheduleItemSuccess(action.payload)
        }),
        catchError(_ => {
          return of(ScheduleItemActions.deleteScheduleItemUndo(action.payload))
        })
      );
    })
  ))

  private checkForPendingCreate(id: string) {
    const complete$ = this.scheduleItemsFacade.optimisticUpdates$.pipe(
      filter(updateMap => {
        const hasPendingSave = updateMap[id] && updateMap[id].find(update => update === OptimisticUpdateStatus.PendingCreate) !== undefined;
        const hasSaveCompleted = hasPendingSave && updateMap[id].find(update => update === OptimisticUpdateStatus.Complete) !== undefined;
        return !hasPendingSave || hasSaveCompleted;
      }),
      mapTo(true)
    )
    const failed$ = this.scheduleItemsFacade.optimisticUpdates$.pipe(
      filter(updateMap => updateMap[id].find(update => update === OptimisticUpdateStatus.Failed) !== undefined),
      mapTo(false)
    );

    return race(complete$, failed$).pipe(take(1));
  }
}
