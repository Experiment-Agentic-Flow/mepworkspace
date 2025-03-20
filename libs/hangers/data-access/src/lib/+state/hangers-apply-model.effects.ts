/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as HangersApplyModelActions from './hangers-apply-model.actions';
import { Store } from '@ngrx/store';
import { map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { ClientController } from '../services/client-controller';
import { ReturnCodes } from '../models/transfer-status.model';
import { of, timer } from 'rxjs';

@Injectable()
export class HangersApplyModelEffects {
  constructor(
    private readonly action$: Actions,
    private readonly store$: Store<any>,
    protected clientController: ClientController
  ) {}

  private interval = 500;

  startApplyModel = createEffect(() =>
    this.action$.pipe(
      ofType(HangersApplyModelActions.StartApplyModel),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(() => {
        this.clientController.applyModel();
        return HangersApplyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true });
      })
    )
  );

  pollApplyModel = createEffect(() =>
    this.action$.pipe(
      ofType(HangersApplyModelActions.PollApplyModel),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      switchMap(() =>
        this.clientController.getTransferStatus().pipe(
          mergeMap((transferStatus) => {
            switch (transferStatus.returnCode) {
              case ReturnCodes.Succeeded:
                return of(HangersApplyModelActions.ApplyModelSuccess());
              case ReturnCodes.Failed:
                return of(HangersApplyModelActions.ApplyModelFailed());
              case ReturnCodes.InProgress:
              default:
                timer(this.interval).subscribe(() =>
                  this.store$.dispatch(
                    HangersApplyModelActions.PollApplyModel({
                      spinnerLabel: 'footer.updatingModel',
                      spinnerVisible: true,
                    })
                  )
                );
                return of(HangersApplyModelActions.ApplyModelIgnore());
            }
          })
        )
      )
    )
  );

  applyModelSuccess = createEffect(() =>
    this.action$.pipe(
      ofType(HangersApplyModelActions.ApplyModelSuccess),
      map(() => {
        return HangersApplyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false });
      })
    )
  );

  applyModelFailed = createEffect(() =>
    this.action$.pipe(
      ofType(HangersApplyModelActions.ApplyModelFailed),
      map(() => {
        return HangersApplyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false });
      })
    )
  );
}
