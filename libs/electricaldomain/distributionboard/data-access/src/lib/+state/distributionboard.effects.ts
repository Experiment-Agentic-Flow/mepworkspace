import { Injectable, inject } from '@angular/core';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { getClientApplicationName } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { ApplyResponse } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ApplyStateService } from 'libs/electricaldomain/common/data-access/src/lib/services/apply-service';
import { WebViewService } from 'libs/electricaldomain/common/data-access/src/lib/web-view-service';
import { UiConfigReaderService } from 'libs/electricaldomain/common/directives/src/lib/services/uiconfigreader.services';
import { catchError, filter, map, of, switchMap, withLatestFrom } from 'rxjs';
import { DistributionBoardService } from '../services/distributionboard.services';
import * as DistributionBoardActions from './distributionboard.actions';
import { DistributionBoardFacade } from './distributionboard.facade';
import { DistributionBoardEntity } from './distributionboard.models';
import { EVENT_ED_DISTRIBUTION_BOARD_CHANGES_APPLIED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

@Injectable()
export class DistributionBoardEffects {
  private actions$ = inject(Actions);
  private service$ = inject(DistributionBoardService);
  private facade$ = inject(DistributionBoardFacade);
  private webViewService = inject(WebViewService);
  private applyService = inject(ApplyStateService);
  private uiConfigReaderService = inject(UiConfigReaderService);
  private aptrinsicService = inject(AptrinsicService);

  getDbOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributionBoardActions.getDbOptions),
      switchMap(
        action => {
          return this.service$.getDbOptions(action.projectId, action.dbId).pipe(
            map(
              (response: DistributionBoardEntity) => {
                return DistributionBoardActions.getDbOptionsSuccess({
                  projectId: action.projectId, dbId: action.dbId, distributionBoard: response
                });
              }
            ),
            catchError((error) => of(DistributionBoardActions.getDbOptionsFailure({ error })))
          )
        }
      )
    )
  );

  getDbOptionsWithCurrentState$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributionBoardActions.updateDbOptions),
      switchMap(
        action => {
          return this.service$.getDbOptionsWithCurrentState(action.projectId, action.dbId, action.distributionBoard).pipe(
            map(
              (response: DistributionBoardEntity) => DistributionBoardActions.updateDbOptionsSuccess({ distributionBoard: response })
            ),
            catchError((error) => of(DistributionBoardActions.updateDbOptionsFailure({ error }))
            )
          )
        }
      )
    )
  );

  applyDbChanges$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributionBoardActions.applyDbChanges),
      switchMap(
        action => {
          return this.service$.applyDbChanges(action.projectId, action.dbId, action.distributionBoard).pipe(
            map(
              (response: ApplyResponse) => {
                const aptrinsicParams = {
                  AppName: getClientApplicationName(this.uiConfigReaderService.getClientConfiguration()),
                  Activity: "Apply command has been called for distribution board",
                  Level: "Item",
                  ProjectId: action.projectId,
                  ComponentId: action.dbId,
                  Type: "Distribution Board"
                };
                this.aptrinsicService.aptrinsicTrack(EVENT_ED_DISTRIBUTION_BOARD_CHANGES_APPLIED, aptrinsicParams);
                return DistributionBoardActions.applyDbChangesSuccess({ applyResponse: response })}
            ),
            catchError((error) => {
              console.log(error);

              return of(DistributionBoardActions.applyDbChangesFailure({ error }));
            }
            )
          )
        }
      )
    )
  );

  applyDbChangesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributionBoardActions.applyDbChangesSuccess),
      switchMap(
        action => {
          return of(DistributionBoardActions.emitDbTriggeredEvents({ eventIds: action.applyResponse.eventIds }));
        }
      )
    )
  );

  emitDbTriggeredEvents$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributionBoardActions.emitDbTriggeredEvents),
      switchMap(
        action => {
          this.webViewService.postMessage({
            type: 'eventsTriggered',
            data: {
              eventIds: action.eventIds
            }
          });
          return of(DistributionBoardActions.emitDbTriggeredEventsSuccess());
        }
      )
    )
  );

  callDbActionsUpdateDbOptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        DistributionBoardActions.setDiversityMode,
        DistributionBoardActions.setConnectionType,
        DistributionBoardActions.setNoOfWays
      ),
      withLatestFrom(
        this.facade$.projectId$,
        this.facade$.dbId$,
        this.facade$.distributionBoard$
      ),
      switchMap(([action, projectId, dbId, distributionBoard]) => [
        DistributionBoardActions.updateDbOptions({
          projectId: projectId!,
          dbId: dbId!,
          distributionBoard: distributionBoard!
        }),
      ])
    )
  );

  applyAfterUpdateDbOptionsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(DistributionBoardActions.updateDbOptionsSuccess),
      withLatestFrom(
        this.facade$.projectId$,
        this.facade$.dbId$,
        this.facade$.distributionBoard$
      ),
      filter(() => this.applyService.applyAfterChangeState),
      switchMap(([, projectId, dbId, distributionBoard]) => {
        this.applyService.applyAfterChangeState = false;
        return [
          DistributionBoardActions.applyDbChanges({
            projectId: projectId!,
            dbId: dbId!,
            distributionBoard: distributionBoard!
          })
        ];
      })
    )
  );
}
