import { Inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import {
  HubAction,
  signalrDisconnected,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { filter, map, merge, of } from "rxjs";
import { OrchestrateCopyAnnotationsToNewDrawingSuccess } from './drawings.actions';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";

export const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
};

@Injectable()
export class VersionDrawingsEffects {
  constructor(
    //private actions$: Actions<TakeoffOrchestratorActions.TakeoffOrchestratorActions>,
    private toastService: MepToastService,
    private actionsHub$: Actions<HubAction>,
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingsSagaHub
) { }

  listenToTakeoffEvents$ = createEffect(() =>
    this.actionsHub$.pipe(
      ofType(signalrHubUnstarted),
      filter((action) => action.hubName === this.versionDrawingsSagaHub.hubName),
      ngrxSignalr.switchMapHubToAction(({ hub }) => {
        const onVersionDrawingSuccess$ = hub
          .on<{ }>(
            'VersionDrawingCompleted'
          )
          .pipe(
            map(() => {
              this.toastService.success('Version Drawing Completed');
              return of(new OrchestrateCopyAnnotationsToNewDrawingSuccess());
            })
          );

        return merge(
          onVersionDrawingSuccess$,
          of(ngrxSignalr.startSignalRHub(hub))
        );
      })
    )
  );

};