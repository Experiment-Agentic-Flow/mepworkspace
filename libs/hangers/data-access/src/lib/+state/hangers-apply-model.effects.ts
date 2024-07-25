/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as HangersApplyModelActions from './hangers-apply-model.actions';
import { Store } from '@ngrx/store';
import { map, withLatestFrom } from 'rxjs/operators';
import { ClientController } from '../services/client-controller';
import { ReturnCodes } from '../models/transfer-status.model';
import { TranslocoService } from '@ngneat/transloco';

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
        return this.store$.dispatch(HangersApplyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true }));
      })
    )
  );

  pollApplyModel = createEffect(() =>
    this.action$.pipe(
      ofType(HangersApplyModelActions.PollApplyModel),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(() => {
        this.clientController.getTransferStatus().subscribe((transferStatus) =>
        {
          switch (transferStatus.returnCode) {
            case ReturnCodes.Succeeded:
              return this.store$.dispatch(HangersApplyModelActions.ApplyModelSuccess());
            case ReturnCodes.Failed:
              return this.store$.dispatch(HangersApplyModelActions.ApplyModelFailed());
            case ReturnCodes.InProgress:
            default:
              setTimeout(
                () =>
                  this.store$.dispatch(
                    HangersApplyModelActions.PollApplyModel({ spinnerLabel: 'footer.updatingModel', spinnerVisible: true })
                  ),
                this.interval
              );
              break;
          }

          return HangersApplyModelActions.ApplyModelIgnore();
        });
      })
    )
  );

  applyModelSuccess = createEffect(() =>
    this.action$.pipe(
      ofType(HangersApplyModelActions.ApplyModelSuccess),
      map(() => {
        return this.store$.dispatch(HangersApplyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false }));
      })
    )
  );

  applyModelFailed = createEffect(() =>
    this.action$.pipe(
      ofType(HangersApplyModelActions.ApplyModelFailed),
      map(() => {
        return this.store$.dispatch(HangersApplyModelActions.ApplyModelFinished({ spinnerLabel: '', spinnerVisible: false }));
      })
    )
  );
}
