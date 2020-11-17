import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { Issue } from '../models/issue';
import { IssueDefinition } from '../models/issue-definition';
import { ReturnCodes } from '../models/transfer-status.model';
import { ClientController } from '../services/client-controller';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import * as prepareActions from './hangers-prepare.actions';

@Injectable()
export class HangersPrepareEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected propertiesClient: HangersPropertiesClientService,
    private controller: ClientController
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

  pollUploadModelStatus = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.PollUploadModelStatus),
      map(() => {
        if (!this.controller.isAvailable()) {
          return prepareActions.PollUploadModelStatusSuccess();
        }

        const transferStatus = this.controller.getTransferStatus();
        if (transferStatus.returnCode === ReturnCodes.Succeeded) {
          return prepareActions.PollUploadModelStatusSuccess();
        }

        if (transferStatus.returnCode === ReturnCodes.Failed) {
          const issues: Issue[] = [
            {
              id: 'Error! Model uploading failed!',
              issueType: 'Error',
              affectedEntities: []
            }
          ];

          const issueDefinitions: IssueDefinition[] = [
            {
              definitions: [],
              id: 'Error! Model uploading failed!',
              name: '',
              longName: '',
              description: 'Model uploading failed!',
              tags: []
            }
          ];

          return prepareActions.PrepareDistributionFailure({ issues, issueDefinitions });
        }

        if (transferStatus.returnCode === ReturnCodes.Canceled) {
          return prepareActions.PrepareDistributionIgnore();
        }

        setTimeout(() => {
          return prepareActions.PollUploadModelStatus();
        }, 1000);

        return prepareActions.PollUploadModelStatusProgress({
          status: transferStatus.status
        });
      })
    )
  );
}
