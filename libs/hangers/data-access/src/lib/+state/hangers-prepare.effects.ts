import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { TypedAction } from '@ngrx/store/src/models';
import { createFeatureReducerFactory } from '@ngrx/store/src/utils';
import { Observable } from 'rxjs';
import { catchError, concatMap, map, withLatestFrom } from 'rxjs/operators';
import { IssueDefinition } from '../models/issue-definition.model';
import { Issue } from '../models/issue.model';
import { HangersModelChecksService } from '../services/hangers-model-checks.service';
import { Issue } from '../models/issue';
import { IssueDefinition } from '../models/issue-definition';
import { ReturnCodes } from '../models/transfer-status.model';
import { ClientController } from '../services/client-controller';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import * as prepareActions from './hangers-prepare.actions';

@Injectable()
export class HangersPrepareEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected propertiesClient: HangersPropertiesClientService,
    private modelChecksService: HangersModelChecksService,
    private uiClient: HangersUiClientService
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

  startPreCheck = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.StartPreCheck),
      withLatestFrom(this.store$.select(store => store.hangers)),
      map(([action, storeState]) => {
        const sessionId = storeState.sessionId;
        this.modelChecksService.runChecks(sessionId, ['CHECK-HG-PRECHECK']).subscribe(
          e => {
            this.store$.dispatch(prepareActions.PollCheckStatus());
          },
          error => {
            console.log(error);
          }
        );

        return prepareActions.PrepareDistributionIgnore();
      })
    )
  );

  pollCheckStatus = createEffect(() =>
      this.action$.pipe(
          ofType(prepareActions.PollCheckStatus),
          withLatestFrom(this.store$.select(store => store.hangers)),
          map(([action, storeState]) => {
              this.uiClient
                .getCalculationStatus(storeState.sessionId)
                .subscribe(status => {
                    if (status === 'Succeeded') {
                      this.store$.dispatch(prepareActions.RunCheckFinshed());
                      return;
                    } else if (status === 'Failed') {
                      const issues: Issue[] = [
                        {
                          issueType: 'Error',
                          id: 'Error! PreCheck failed',
                          affectedEntities: []
                        }
                      ];
        
                      const issueDefinitions: IssueDefinition[] = [
                        {
                          definitions: [],
                          id: 'Error! PreCheck failed',
                          name: '',
                          longName: '',
                          description: 'Model validation failed!',
                          tags: []
                        }
                      ];
                      this.store$.dispatch(
                        prepareActions.PrepareFinshedWithIssues({ issues, issueDefinitions })
                      );
                      return;
                    }
        
                    setTimeout(() => {
                      this.store$.dispatch(prepareActions.PollCheckStatus());
                    }, 500);
        
                    prepareActions.PollUploadModelStatusProgress({ status });
                  });
        
                return prepareActions.PrepareDistributionIgnore();
          })
      )
  );
}
