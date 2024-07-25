/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, concatMap, map, tap, withLatestFrom } from 'rxjs/operators';
import { Issue } from '../models/issue.model';
import { IssueDefinition } from '../models/issue-definition.model';
import { ReturnCodes } from '../models/transfer-status.model';

import { ClientController } from '../services/client-controller';
import { HangersModelChecksService } from '../services/hangers-model-checks.service';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import { HangersUiClientService } from '../services/hangers-ui-client.service';

import * as prepareActions from './hangers-prepare.actions';
import * as startActions from './hangers-start.actions';
import * as statusActions from './hangers-status.actions';
import { IssueTypes } from '../models/issue-types.model';
import { of } from 'rxjs';

@Injectable()
export class HangersPrepareEffects {
  constructor(
    protected readonly action$: Actions,
    protected readonly store$: Store<any>,
    protected propertiesClient: HangersPropertiesClientService,
    private modelChecksService: HangersModelChecksService,
    private uiClient: HangersUiClientService,
    private controller: ClientController
  ) {}

  loadUserPreferences = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.LoadUserPreferences),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      concatMap(([_, storeState]) => {
        return this.propertiesClient.getProperties(storeState.sessionId).pipe(
          map((properties) => {
            return this.store$.dispatch(prepareActions.LoadUserPreferencesSuccess({
              distributionProperties: properties,
            }));
          }),
          catchError(() => of(prepareActions.LoadUserPreferencesFailure()))
        );
      })
    )
  );

  loadUserPreferencesFailure = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.LoadUserPreferencesFailure),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(() => {
        console.error('Loading property model failed!');
        return this.store$.dispatch(prepareActions.PrepareDistributionIgnore());
      })
    )
  );

  pollUploadModelStatus = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.PollUploadModelStatus),
      map(() => {
        if (!this.controller.isAvailable()) {
          return this.store$.dispatch(prepareActions.PollUploadModelStatusSuccess());
        }

        this.controller.getTransferStatus().subscribe((transferStatus) =>
        {
          console.log(transferStatus);
          if (transferStatus.returnCode === ReturnCodes.Failed) {
            const issues: Issue[] = [
              {
                id: 'Error! Model uploading failed!',
                issueType: 'Error',
                affectedEntities: [],
              },
            ];
  
            const issueDefinitions: IssueDefinition[] = [
              {
                definitions: [],
                id: 'Error! Model uploading failed!',
                name: '',
                longName: '',
                description: 'Model uploading failed!',
                tags: [],
              },
            ];
  
            return this.store$.dispatch(prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }));
          }
  
          if (transferStatus.returnCode === ReturnCodes.Canceled) {
            return this.store$.dispatch(prepareActions.PrepareDistributionIgnore());
          }
  
          if (transferStatus.returnCode === ReturnCodes.Succeeded) {
            return this.store$.dispatch(prepareActions.PollUploadModelStatusSuccess());
          }
  
          setTimeout(() => {
            console.log('Timeout');
            this.store$.dispatch(prepareActions.PollUploadModelStatus());
          }, 500);
  
          return this.store$.dispatch(prepareActions.PollUploadModelStatusProgress({
            status: transferStatus.status,
          }));
        });
      
        return statusActions.NoAction();
      })
    )
  );

  pollUploadModelStatusSuccess = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.PollUploadModelStatusSuccess),
      map(() => {
        this.controller.getSessionId().subscribe((sessionId) => {
          return this.store$.dispatch(startActions.StartDistribution({ sessionId }));
        });

        return statusActions.NoAction();
      })
    )
  );

  prepareDistributionFailure = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.PrepareDistributionFailure),
      map(() => {
        return this.store$.dispatch(prepareActions.PrepareDistributionIgnore()); //todo - navigate errors?
      })
    )
  );

  startPreCheck = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.StartPreCheck),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(([_, storeState]) => {
        const sessionId = storeState.sessionId;
        this.modelChecksService.runChecks(sessionId, ['CHECK-HG-PRECHECK']).subscribe(
          () => {
            this.store$.dispatch(prepareActions.PollCheckStatus());
          },
          (error) => {
            console.log(error);
          }
        );

        return this.store$.dispatch(prepareActions.PrepareDistributionIgnore());
      })
    )
  );

  pollCheckStatus = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.PollCheckStatus),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(([_, storeState]) => {
        this.uiClient.getDistributionStatus(storeState.sessionId).subscribe((status) => {
          if (status === 'Succeeded') {
            this.store$.dispatch(prepareActions.RunCheckFinished());
            return;
          } else if (status === 'Failed') {
            const issues: Issue[] = [
              {
                issueType: 'Error',
                id: 'Error! PreCheck failed',
                affectedEntities: [],
              },
            ];

            const issueDefinitions: IssueDefinition[] = [
              {
                definitions: [],
                id: 'Error! PreCheck failed',
                name: '',
                longName: '',
                description: 'Model validation failed!',
                tags: [],
              },
            ];
            this.store$.dispatch(prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }));
            return;
          }

          setTimeout(() => {
            this.store$.dispatch(prepareActions.PollCheckStatus());
          }, 500);

          this.store$.dispatch(prepareActions.PollUploadModelStatusProgress({ status }));
        });

        return this.store$.dispatch(prepareActions.PrepareDistributionIgnore());
      })
    )
  );

  runCheckFinished = createEffect(() =>
    this.action$.pipe(
      ofType(prepareActions.RunCheckFinished),
      withLatestFrom(this.store$.select((store) => store.hangers)),
      map(([_, storeState]) => {
        this.uiClient.getTicketFromSession(storeState.sessionId).subscribe((ticket) => {
          this.modelChecksService.getCheckIssues(ticket.id, 0).subscribe((issues) => {
            this.modelChecksService.getCheckIssueDefinitions(ticket.id, 0).subscribe((issueDefinition) => {
              const issueDefinitionsResponse: IssueDefinition[] = issueDefinition;
              const issueDefinitions: IssueDefinition[] = issueDefinitionsResponse;

              if (issues == null) {
                this.store$.dispatch(prepareActions.CheckFinished());
              } else {
                const resultedIssues = issues.filter(
                  (e) => e.issueType === IssueTypes.Error || e.issueType === IssueTypes.Warning
                );
                if (resultedIssues.length > 0) {
                  this.store$.dispatch(prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }));
                } else {
                  this.store$.dispatch(prepareActions.CheckFinished());
                }
              }
            });
          });
        });

        return this.store$.dispatch(prepareActions.PrepareDistributionIgnore());
      })
    )
  );
}
