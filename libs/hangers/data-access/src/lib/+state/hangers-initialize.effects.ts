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
import { DistributionTableService } from '../services/distribution-table.service';
import { DistributionPreferences } from '../models/distribution-preferences.model';

@Injectable()
export class HangersInitializeEffects {
  constructor(
    private readonly action$: Actions,
    private readonly store$: Store<any>,
    private readonly configService: HangersConfigService,
    private readonly distributionTableService: DistributionTableService
  ) {}

  initPreferences = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitPreferences),
      mergeMap(() =>
        this.distributionTableService
        //TODO : Get Distribution Preferences of current`s user
          .getDistributionPreferences('5fb65376720105907390542x')
          .pipe(
            map((result: DistributionPreferences) =>
              HangersInitializeActions.InitPreferencesSuccess({ distributionPreferences: result })
            )
          )
      )
    )
  );

  initTable = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitTable),
      mergeMap(result =>
        this.distributionTableService
          .getHardcodedTable()
          .pipe(map(tableResult => HangersInitializeActions.InitTableSuccess({ table: tableResult })))
      )
    )
  );

  initTables = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitTables),
      mergeMap(() =>
        this.distributionTableService
          .getAllTablesHardcoded()
          .pipe(map(tablesResult => HangersInitializeActions.InitTablesSuccess({ tables: tablesResult })))
      )
    )
  );

  initDistribution = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitDistribution),
      withLatestFrom(this.store$.select(store => store.hangers)),
      concatMap(([_, storeState]) => {
        return this.configService.getDefaultUrl(this.configService.getParamsFromUrl('platform')).pipe(
          map(platformUrl => {
            if (storeState.accessToken === '' || storeState.sessionId === '' || storeState.calculationKey === '') {
              const params = new Map<string, any>([
                [
                  'accessToken',
                  {
                    required: true,
                    value: this.configService.getParamsFromUrl('access_token')
                  }
                ],
                [
                  'sessionId',
                  {
                    required: true,
                    value: this.configService.getParamsFromUrl('session_id')
                  }
                ],
                ['distributionKey', { required: true, value: 'CALC-HANGERS-EN12056' }]
              ]);

              const nullParams = Array.from(params)
                .filter(e => e[1].required && e[1].value === null)
                .map(e => e[0]);
              if (nullParams.length > 0) {
                return HangersInitializeActions.InitDistributionFailure({ nullParams });
              }

              return HangersInitializeActions.InitDistributionSuccess({
                accessToken: params.get('accessToken').value,
                sessionId: params.get('sessionId').value,
                distributionKey: params.get('distributionKey').value,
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

  initDistributionSuccess = createEffect(() =>
    this.action$.pipe(
      ofType(HangersInitializeActions.InitDistributionSuccess),
      withLatestFrom(this.store$.select(store => store.hangers)),
      map(([_, storeState]) => {
        if (storeState.hangersOptionsLoaded) {
          return HangersPrepareActions.LoadUserPreferences();
        } else {
          return HangersPrepareActions.PollUploadModelStatus();
        }
      })
    )
  );
}
