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
import { updateAssemblyFailed, updateAssemblyStarted, updateAssemblySuccess, orchestrateUpdateAssembly, startUpdateAssembly } from "./assemblies-orchestrator.actions";
import { ASSEMBLIES_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/custom-assemblies/tokens";
import { AssembliesFacade } from "./assemblies.facade";
import { AssembliesService } from "../services/assemblies.service";
import { Assembly } from "@hcworkspace/shared/estimating/custom-assemblies/model";
import { ToastService } from "@hcworkspace/shared/legacy/utils-common";
import { AssembliesHelper } from "./assemblies.helper";
import { Guid } from "guid-typescript";
import { UpdateAssemblyRequest } from "../models/update-assembly-request";
import { TranslocoService } from "@ngneat/transloco";
import { MepToastService } from "@hcworkspace/shared/user-interface/mep-toast";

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
    private actionsHub$: Actions<HubAction>,
    private authenticateApi: AuthenticateApi,
    private assembliesFacade: AssembliesFacade,
    private assembliesService: AssembliesService,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    @Inject(ASSEMBLIES_SAGA_HUB_HOST_URI_BASE) private assembliesSagaHub
) { }

  createAssemblyHub$ = createEffect(() =>
    this.actions$.pipe(
      ofType(startUpdateAssembly),
      withLatestFrom(this.authenticateApi.userId$, this.assembliesFacade.selectedAssembly$),
      map(([action,userId, selectAssembly]) => this.createSignalRHubConfig(userId, selectAssembly.id)),
    )
  );

  onHubConnected$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrConnected),
      filter((action) => action.hubName == this.assembliesSagaHub.hubName),
      withLatestFrom(this.assembliesFacade.selectedAssembly$),
      map(([_, selectedAssembly]) => orchestrateUpdateAssembly({assembly: selectedAssembly}))
    )
  );

  orchestrateUpdateAssembly$ = createEffect(() =>
    this.actions$.pipe(
      ofType(orchestrateUpdateAssembly),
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

        return this.assembliesService.orchestrateUpdateAssembly(action.assembly.id, updateAssemblyRequest)
          .pipe(
            map(_ => {
              return updateAssemblyStarted();
            }),
            catchError((error) => {
              return of(updateAssemblyFailed({ errorMessage: error.message || 'Failed to update assembly' }));
            })
          );
      })
    )
  );

  listenToUpdateAssemblyEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.assembliesSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onUpdateAssemblySuccess$ = hub
          .on<{ correlationId, assemblyId, description, assemblyCategory, assemblyType, createdDate, modifiedDate, itemsResponse }>('UpdateAssemblyAndTakeoffStateSuccess')
          .pipe(
            map((result) => {
              result.assemblyCategory === 'Designation'
              ? this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveDesignation')
                )
              : this.toastService.success(
                  this.translocoService.translate('assemblies.assembliesGrid.successSaveAssembly')
                );
              const assembly: Assembly = {
                id: result.assemblyId,
                description: result.description,
                assemblyType: result.assemblyType,
                category: result.assemblyCategory,
                created: result.createdDate,
                modified: result.modifiedDate,
              };
                
              return updateAssemblySuccess({assembly, itemsResponse: result.itemsResponse});
            })
          );
        const onUpdateAssemblyError$ = hub
          .on<{ assembly?: Assembly; errorMessage?: string }>('UpdateAssemblyFailed')
          .pipe(
            map((result) => {
              return updateAssemblyFailed({errorMessage: result.errorMessage || 'Failed to update assembly'});
            })
          );
       
        return merge(
          onUpdateAssemblySuccess$,
          onUpdateAssemblyError$,
          of(ngrxSignalr.startSignalRHub(hub)) // this dispatches signalrConnected
        ); 
      })
    )
  );

  updateAssemblySuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateAssemblySuccess),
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
  

  updateAssemblyFailed$ = createEffect(() =>
    this.actions$.pipe(
      ofType(updateAssemblyFailed),
      withLatestFrom(this.authenticateApi.userId$, this.assembliesFacade.selectedAssembly$),
      mergeMap(([action, userId, selectedAssembly]) => {
        this.toastService.error(`Failed to update assembly: ${action.errorMessage}`);

        const hub = {
          url: `${this.assembliesSagaHub.url}?userId=${userId}&assemblyId=${selectedAssembly.id}`,
          hubName: this.assembliesSagaHub.hubName,
          automaticReconnect: true,
        };

        return [ngrxSignalr.stopSignalRHub(hub)]; // this dispatches signalrDisconnected
        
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
      return ngrxSignalr.signalrHubUnstarted({
        hubName: hub.hubName,
        url: hub.url,
      })
    }
  }
}
