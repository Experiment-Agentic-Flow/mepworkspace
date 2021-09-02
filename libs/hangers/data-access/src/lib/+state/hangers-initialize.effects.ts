/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as HangersInitializeActions from './hangers-initialize.actions';
import { Store } from '@ngrx/store';
import { map, withLatestFrom, concatMap, mergeMap } from 'rxjs/operators';

@Injectable()
export class HangersInitializeEffects {
  constructor(
    private readonly action$: Actions,
    private readonly store$: Store<any>,
  ) {}

  initDistribution = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitDistribution),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(([_, storeState]) => {
          if ( storeState.distributionKey === '' || typeof storeState.distributionKey === 'undefined') {
            return HangersInitializeActions.InitDistributionSuccess({
              distributionKey: 'CALC-HANGERS',
            });
          }
          return HangersInitializeActions.InitDistributionNoAction();
        })
    )
  );

  initDistributionFailure = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitDistributionFailure),
      map(() => HangersInitializeActions.InitDistributionNoAction())
    )
  );
}
