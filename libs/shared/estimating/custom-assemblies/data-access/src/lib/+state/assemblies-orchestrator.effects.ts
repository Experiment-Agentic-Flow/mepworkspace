import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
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
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { catchError, filter, map, merge, mergeMap, of, switchMap, withLatestFrom } from "rxjs";
import { editAssemblyFailed, editAssemblyStarted, editAssemblySuccess, orchestrateEditAssembly, startEditAssembly } from "./assemblies-orchestrator.actions";
import { ASSEMBLIES_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/custom-assemblies/tokens";
import { AssembliesFacade } from "./assemblies.facade";
import { AssembliesService } from "../services/assemblies.service";
import { Assembly } from "@hcworkspace/shared/estimating/custom-assemblies/model";
import { ToastService } from "@hcworkspace/shared/legacy/utils-common";
import { AssembliesHelper } from "./assemblies.helper";
import { Guid } from "guid-typescript";
import { UpdateAssemblyRequest } from "../models/update-assembly-request";
import { TranslocoService } from "@ngneat/transloco";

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
export class AssembliesOrchestratorEffects {
  constructor(
    private actions$: Actions,
    protected actionsHub$: Actions<HubAction>,
    protected authenticateApi: AuthenticateApi,
    private assembliesFacade: AssembliesFacade,
    private assembliesService: AssembliesService,
    protected toastService: ToastService,
    private translocoService: TranslocoService,
    @Inject(ASSEMBLIES_SAGA_HUB_HOST_URI_BASE) private assembliesSagaHub
) { }

  assemblyHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(startEditAssembly),
      withLatestFrom(this.authenticateApi.userId$, this.assembliesFacade.selectedAssembly$),
      map(([action,userId, selectAssembly]) => this.createSignalRHubConfig(userId, selectAssembly.id)),
    )
  );

  onHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.assembliesSagaHub.hubName),
      withLatestFrom(this.assembliesFacade.selectedAssembly$),
      map(([_, selectedAssembly]) => orchestrateEditAssembly({assembly: selectedAssembly}))
    )
  );


  orchestrateEditAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateEditAssembly),
      withLatestFrom(this.assembliesFacade.selectedList$, this.assembliesFacade.assemblyItems$, 
        this.assembliesFacade.updatedAssemblyName$, this.assembliesFacade.updatedAssemblyCategory$, 
        this.assembliesFacade.trackingAssemblyItems$, this.assembliesFacade.updatedAssemblyType$),
      switchMap(([action, selectedList, assemblyItems, updatedAssemblyName, updatedAssemblyCategory, trackingAssemblyItems, updatedAssemblyType]) => {
        let itemRequests = AssembliesHelper.computeItemRequests(assemblyItems, trackingAssemblyItems);

        const updateAssemblyRequest: UpdateAssemblyRequest = {
          description: updatedAssemblyName,
          listId: selectedList.id,
          assemblyCategory: updatedAssemblyCategory,
          items: itemRequests,
          assemblyId: action.assembly.id,
          correlationId: Guid.create().toString(),
          assemblyType: updatedAssemblyType
        };

        return this.assembliesService.orchestrateEditAssembly(action.assembly.id, updateAssemblyRequest)
          .pipe(
            map(_ => {
              return editAssemblyStarted();
            }),
            catchError((error) => {
              return of(editAssemblyFailed({ errorMessage: error.message || 'Failed to edit assembly' }));
            })
          );
      })
    )
  );

  listenToEditAssemblyEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName == this.assembliesSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onEditAssemblySuccess$ = hub
          .on<{ correlationId, assemblyId, assemblyCategory }>('UpdateAssemblyAndTakeoffStateSuccess')
          .pipe(
            map((result) => {
               result.assemblyCategory === 'Designation'
              ? this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveDesignation')
                )
              : this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                );

              return editAssemblySuccess();
            })
          );
        const onEditAssemblyError$ = hub
          .on<{ assembly?: Assembly; errorMessage?: string }>('EditAssemblyFailed')
          .pipe(
            map((editResult) => {
              return editAssemblyFailed({errorMessage: editResult.errorMessage || 'Failed to edit assembly'});
            })
          );
       
        return merge(
          onEditAssemblySuccess$,
          onEditAssemblyError$,
          of(ngrxSignalr.startSignalRHub(hub))
        ); // this dispatches signalrConnected
      })
    )
  );

  editAssemblySuccess$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(editAssemblySuccess),
      withLatestFrom(this.authenticateApi.userId$, this.assembliesFacade.selectedAssembly$),
      mergeMap(([action, userId, selectedAssembly]) => {
        const hub = {
          url: `${this.assembliesSagaHub.url}?userId=${userId}&assemblyId=${selectedAssembly.id}`,
          hubName: this.assembliesSagaHub.hubName,
          automaticReconnect: true,
        };
         return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
        ];
      })
    )
  );
  

  editAssemblyFailed$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(editAssemblyFailed),
      withLatestFrom(this.authenticateApi.userId$, this.assembliesFacade.selectedAssembly$),
      mergeMap(([action, userId, selectedAssembly]) => {
        this.toastService.error(`Failed to edit assembly: ${action.errorMessage}`);

        const hub = {
          url: `${this.assembliesSagaHub.url}?userId=${userId}&assemblyId=${selectedAssembly.id}`,
          hubName: this.assembliesSagaHub.hubName,
          automaticReconnect: true,
        };

        return [
          ngrxSignalr.stopSignalRHub(hub), // this dispatches signalrDisconnected
        ];
      })
    )
  );
 

  private createSignalRHubConfig(userId: string, assemblyId: string): HubAction {
    const hubName = this.assembliesSagaHub.hubName;
    const hubUrl = `${this.assembliesSagaHub.url}?userId=${userId}&assemblyId=${assemblyId}`;

    let hub = ngrxSignalr.findHub({
      hubName: hubName,
      url: hubUrl,
    });

     if(!hub){
      return ngrxSignalr.createSignalRHub({
        url: `${this.assembliesSagaHub.url}?userId=${userId}&assemblyId=${assemblyId}`,
        hubName: this.assembliesSagaHub.hubName,
        automaticReconnect: true,
      });
    }
    else{
      return ngrxSignalr.signalrConnected({
        hubName: hub.hubName,
        url: hub.url,
        connectionId: hub.connectionId,
      })
    }
  }
}
