import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  HubAction,
  createSignalRHub,
  findHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  stopSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { catchError, filter, map, merge, of, switchMap, tap } from 'rxjs';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { Guid } from 'guid-typescript';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as AiDesignationsActions from './ai-designations.actions';
import { AiDesignationsService } from '../../services/ai-designations.service';
import { AiDesignationsOrchestrationRequest } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { TranslocoService } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { AssembliesPartialState } from '../assemblies.reducer';
import {ContentListManagementEvents, ContentListManagementCommands} from '@hcworkspace/shared/content/list-management/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  createSignalRHub,
  stopSignalRHub,
  signalrHubUnstarted,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  findHub,
};

@Injectable()
export class AiDesignationsOrchestratorEffects {
  constructor(
    private actions$: Actions,
    private actionsHub$: Actions<HubAction>,
    private toastService: MepToastService,
    private aiDesignationsService: AiDesignationsService,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi,
    protected store: Store<AssembliesPartialState>,
    @Inject(AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE) private aiDesignationsSagaHub
  ) {}

  orchestrateGetAiDesignations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiDesignationsActions.orchestrateGetAiDesignations),
      switchMap((action) => {
        const aiDesignationsRequest: AiDesignationsOrchestrationRequest = {
          correlationId: Guid.create().toString(),
          snapshotImageUrl: action.aiDesignationsRequest.snapshotImageUrl,
          drawingId: action.aiDesignationsRequest.drawingId,
          estimateId: action.aiDesignationsRequest.estimateId,
        };

        return this.aiDesignationsService.orchestrateGetAiDesignations(aiDesignationsRequest).pipe(
          map((_) => {
            return AiDesignationsActions.getAiDesignationsStarted();
          }),
          catchError((error) => {
              this.toastService.error(`Failed to get designations: ${error.message}`);
            return of(
             AiDesignationsActions.getAiDesignationsFailed({ errorMessage: error.message})
            );
          })
        );
      })
    )
  );

  listenToAiDesignationsEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.aiDesignationsSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onGetAiDesignationsSuccess$ = hub
          .on<{
            schedules;
          }>('GetAIDesignationsSuccess')
          .pipe(
              map((result) => {
                this.toastService.success(
                  this.translocoService.translate('assemblies.designationsAutoCreate.getAiDesignationsSuccess')
                );
                const schedule = result.schedules && result.schedules.length > 0 ? result.schedules[0] : null;
                return AiDesignationsActions.getAiDesignationsReturned({
                  aiSchedule: schedule
              })
          }));
        return merge(
          onGetAiDesignationsSuccess$,
          of(ngrxSignalr.startSignalRHub(hub)) // this dispatches signalrConnected
        );
      })
    )
  );

  getAiDesignationsReturned$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AiDesignationsActions.getAiDesignationsReturned),
      switchMap((action) => {
        return [
          ContentListManagementCommands.checkListExists({
            description: action.aiSchedule.name,
            categories: ['Estimating:Designations_' + this.estimatesApi.selectedEstimateId()],
            parentId: null
          })
        ];
      })
    ));



  checkListExistsSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementEvents.checkListExistsSuccess),
      filter(action => action.categories[0] == 'Estimating:Designations_' + this.estimatesApi.selectedEstimateId()),
      map((action) => {
        const listName = action.exists ? `${action.description}'_' ${this.getDateTimeString()}` : action.description;
        return  AiDesignationsActions.getAiDesignationsSuccess({ listName });
      })
    ));

    private getDateTimeString() {
      const now = new Date();

      const year = now.getFullYear();
      // getMonth() is 0-indexed (0=January), so we add 1
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');

      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');

      const formattedDateTime = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
      return formattedDateTime
    }

}
