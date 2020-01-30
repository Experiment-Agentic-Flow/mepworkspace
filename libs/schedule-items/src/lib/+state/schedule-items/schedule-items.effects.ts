import { Injectable } from '@angular/core';
import { Effect, Actions, ofType, createEffect } from '@ngrx/effects';
import { mapTo, take, map, concatMap, filter, tap, catchError, withLatestFrom, flatMap, switchMap } from 'rxjs/operators';
import * as ScheduleItemActions from './schedule-items.actions';
import { DataPersistence } from '@nrwl/nx';
import { ToastService } from '@hcworkspace/utils-common';
import { ScheduleItemsPartialState, OptimisticUpdate, OptimisticUpdateStatus } from './schedule-items.reducer';
import { ScheduleItemsService } from '../../services/schedule-items.service';
import { StateService } from '../../application-services/state.service';
import { ScheduleItemsFacade } from './schedule-items.facade';
import { Observable, of, race } from 'rxjs';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class ScheduleItemsEffects {

  constructor(private actions$: Actions<ScheduleItemActions.ScheduleItemsActionsUnion>, private dataPersistence: DataPersistence<ScheduleItemsPartialState>,
    private scheduleItemsService: ScheduleItemsService, private stateService: StateService, private toastService: ToastService,
    private scheduleItemsFacade: ScheduleItemsFacade, private translocoService: TranslocoService) { }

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

  addScheduleItemOptimistic$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemOptimistic.type),
    withLatestFrom(this.scheduleItemsFacade.scheduleItems$),
    filter(([action, items]) => !!items.find(item => item.id === action.payload.id && item.optimisticStatus === OptimisticUpdateStatus.pendingCreate)),
    concatMap(([action, _]) => {
      return this.optimisticInsertComplete(this.scheduleItemsFacade.scheduleItemTypes$, action.payload.itemTypeId).pipe(
        map(success => success ?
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
      return this.scheduleItemsService.saveScheduleItem({ ...action.payload, estimateId: estimateId }).pipe(
        map(savedScheduleItem => ScheduleItemActions.addScheduleItemSuccess(savedScheduleItem.id)),
        catchError(_ => {
          return of(
            ScheduleItemActions.addScheduleItemUndo(action.payload),
            ScheduleItemActions.addScheduleItemError(this.translocoService.translateObject('scheduleitems.saveError'))
          );
        })
      );
    })
  ))

  addScheduleItemTypeOptimistic$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemTypeOptimistic.type),
    withLatestFrom(this.scheduleItemsFacade.scheduleItemTypes$),
    filter(([action, types]) => !!types.find(type => type.id === action.payload.id && type.optimisticStatus === OptimisticUpdateStatus.pendingCreate)),
    map(([action, _]) => ScheduleItemActions.addScheduleItemType(action.payload))
  ))

  addScheduleItemType$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.addScheduleItemType.type),
    withLatestFrom(this.stateService.selectedEstimateId$, this.stateService.isUkLicense$),
    concatMap(([action, estimateId, isUkLicense]) => {
      return this.scheduleItemsService.saveScheduleItemType({ ...action.payload, estimateId: estimateId, discriminator: isUkLicense ? "UK" : "US" }).pipe(
        map(savedScheduleItem => {
          return ScheduleItemActions.addScheduleItemTypeSuccess(savedScheduleItem.id)
        }),
        catchError(_ => {
          return of(ScheduleItemActions.addScheduleItemTypeUndo(action.payload))
        })
      );
    }),
  ))

  deleteScheduleItemOptimistic$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.deleteScheduleItemOptimistic.type),
    concatMap(action => {
      return this.optimisticInsertComplete(this.scheduleItemsFacade.scheduleItems$, action.payload.id).pipe(
        map(success => {
          if (success) {
            return ScheduleItemActions.deleteScheduleItem(action.payload);
          }
          else {
            return ScheduleItemActions.deleteScheduleItemError(this.translocoService.translateObject('')) // Don't really need to error here as the item was rolled back as part of create?
          }
        })
      )
    })
  ));

  deleteScheduleItem$ = createEffect(() => this.actions$.pipe(
    ofType(ScheduleItemActions.deleteScheduleItem.type),
    concatMap(action => {
      return this.scheduleItemsService.deleteScheduleItem(action.payload.id).pipe(
        map(_ => {
          return ScheduleItemActions.deleteScheduleItemSuccess(action.payload.id)
        }),
        catchError(_ => {
          return of(ScheduleItemActions.deleteScheduleItemUndo(action.payload))
        })
      );
    })
  ))

  private optimisticInsertComplete<T extends OptimisticUpdate>(collection$: Observable<T[]>, id: string) {
    const created$ = collection$.pipe(
      filter(items => {
        const optmisticItem = items.find(item => item.id === id)
        return (optmisticItem && (optmisticItem.optimisticStatus === OptimisticUpdateStatus.Complete
          || optmisticItem.optimisticStatus === undefined) // Exisiting item that has not needed to have an optimistic update applied. Probably should be it's own check outside of this.
        );
      }),
      mapTo(true)
    );
    const removed$ = collection$.pipe(
      filter(items => !items.find(item => item.id === id)),
      mapTo(false)
    );

    return race(created$, removed$).pipe(take(1));
  }
}