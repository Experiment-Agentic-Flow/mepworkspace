import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { tap, mapTo } from 'rxjs/operators';
import * as ScheduleItemActions from './schedule-items.actions';

@Injectable()
export class ScheduleItemEffects {

  constructor(private actions$: Actions<ScheduleItemActions.ScheduleItemsActionsUnion>) { }

  @Effect()
  loadScheduleItems$ = this.actions$.pipe(
    ofType(ScheduleItemActions.loadScheduleItems.type),
    mapTo(ScheduleItemActions.scheduleItemsLoadSuccess([])),
  );

  @Effect()
  loadScheduleItemTypes$ = this.actions$.pipe(
    ofType(ScheduleItemActions.loadScheduleItemTypes.type),
    mapTo(ScheduleItemActions.scheduleItemTypesLoadSuccess([{ name: 'Equipment', id: '1' }])),
  );
}