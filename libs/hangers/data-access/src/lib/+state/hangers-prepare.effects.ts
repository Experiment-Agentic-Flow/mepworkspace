import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { TypedAction } from '@ngrx/store/src/models';
import { Observable } from 'rxjs';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import * as prepareActions from './hangers-prepare.actions';

@Injectable()
export class HangersPrepareEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected propertiesClient: HangersPropertiesClientService
  ) {}

  loadUserPreferences = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.LoadUserPreferences),
      withLatestFrom(this.store$.select(store => store.hangers)),
      concatMap(([action, storeState]) => {
        return this.propertiesClient.getProperties(storeState.sessionId).pipe(
          map(properties => {
            return prepareActions.LoadUserPreferencesSuccess({
              distributionProperties: properties
            });
          })
        );
      }),
      catchError(async () => prepareActions.LoadUserPreferencesFailure())
    )
  );

  loadUserPreferencesFailure = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.LoadUserPreferencesFailure),
      withLatestFrom(this.store$.select(store => store.hangers)),
      map(() => {
        console.error('Loading property model failed!'); //todo efenech
        return prepareActions.PrepareDistributionIgnore();
      })
    )
  );

  loadUserPreferencesSuccess = createEffect(() =>
      this.action$.pipe(
          ofType(prepareActions.LoadUserPreferencesSuccess),
          withLatestFrom(this.store$.select(store => store.hangers)),
          map(() => {
              return prepareActions.PollUploadModelStatus();
          })
      )
  );
}
