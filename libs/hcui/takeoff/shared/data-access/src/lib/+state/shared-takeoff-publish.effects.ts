import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { filter, map } from 'rxjs/operators';
import {
  takeoffCountUpdated,
  updateTakeoffCount,
  updateTakeoffLength,
  takeoffLengthUpdated,
  broadcastEvents,
} from './shared-takeoff.actions';

@Injectable()
export class SharedTakeoffPublishEffects {
  takeoffCountChanged$ = this.actions$.pipe(
    ofType(updateTakeoffCount, takeoffCountUpdated),
    filter((action) => action.count !== undefined && action.count !== null),
    map((action) => broadcastEvents.takeoffCountChanged({ updatedValue: action.count }))
  );

  takeoffLengthChanged$ = this.actions$.pipe(
    ofType(updateTakeoffLength, takeoffLengthUpdated),
    filter((action) => action.length !== undefined && action.length !== null),
    map((action) => broadcastEvents.takeoffLengthChanged({ updatedValue: action.length }))
  );

  constructor(private actions$: Actions, private store: Store<any>) {}
}
