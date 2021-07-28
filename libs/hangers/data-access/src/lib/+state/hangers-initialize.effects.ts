/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as HangersInitializeActions from './hangers-initialize.actions';
import * as HangersPrepareActions from './hangers-prepare.actions';
import { Store } from '@ngrx/store';
import { HangersConfigService } from '../services/hangers-config.service';
import { map, withLatestFrom, concatMap, mergeMap } from 'rxjs/operators';
import { DistributionPreferences } from '../models/distribution-preferences.model';

@Injectable()
export class HangersInitializeEffects {
  constructor(
    private readonly action$: Actions,
    private readonly store$: Store<any>,
    private readonly configService: HangersConfigService,
  ) {}

  initDistribution = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitDistribution),
      withLatestFrom(this.store$.select(store => store.hangers)),
      concatMap(([_, storeState]) => {
        //To be changed to dev later
        return this.configService.getDefaultUrl("local").pipe(
          map(platformUrl => {
            if (storeState.distributionKey === '' || typeof storeState.distributionKey === 'undefined') {
              alert("Initialize succesfully");
              return HangersInitializeActions.InitDistributionSuccess({
                distributionKey: 'CALC-HANGERS',
                platformURL: platformUrl
              });
            }
            return HangersInitializeActions.InitDistributionNoAction();
          })
        );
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
