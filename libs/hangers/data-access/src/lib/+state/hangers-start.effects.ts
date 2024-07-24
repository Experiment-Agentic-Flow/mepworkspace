/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import * as startActions from './hangers-start.actions';

@Injectable()
export class HangersStartEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected clientService: HangersUiClientService
  ) {}

  startDistribution = createEffect(() =>
    this.action$.pipe(
      ofType(startActions.StartDistribution),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      concatMap(([_, storeState]) => {
        return this.clientService
          .startDistribution(storeState.sessionId, {
            key: 'CALC-HANGERS',
            properties: new Map<string, any>(),
          })
          .pipe(
            map((_) => {
              console.log('A intrat pe start distribution');
              console.log(storeState.progressStatus);
              return storeState.progressStatus === 'Cancel'
                ? startActions.StartDistributionCanceled()
                : startActions.StartDistributionSuccess();
            }),
            catchError(() => of(startActions.StartDistributionCanceled()))
          );
      })
    )
  );
}
