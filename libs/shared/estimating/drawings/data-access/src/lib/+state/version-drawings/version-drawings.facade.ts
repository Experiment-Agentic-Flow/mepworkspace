import { Inject, Injectable } from "@angular/core";
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { Store } from "@ngrx/store";
import { createSignalRHub, findHub, stopSignalRHub } from "ngrx-signalr-core";
import * as VersionDrawingsQuery from './version-drawings.selectors';
import { TransformMatrix } from "@hcworkspace/shared/estimating/drawings/model";
import { orchestrateCopyAnnotationsToNewDrawing } from "./version-drawings.actions";

export const ngrxSignalr = {
  createSignalRHub,
  stopSignalRHub,
  findHub,
};
  
@Injectable({
  providedIn: 'root',
})
export class VersionDrawingsFacade {
  constructor(
    @Inject(VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE) private versionDrawingSagaHub,
    private store: Store<any>
  ) {}

  completedVersionDrawingRequest$ = this.store.select(VersionDrawingsQuery.getCompletedVersionDrawingRequest);

  createVersionDrawingHubConnection(estimateId: string) {
    const hub = {
      url: `${this.versionDrawingSagaHub.url}?estimateId=${estimateId}`,
      hubName: this.versionDrawingSagaHub.hubName,
      automaticReconnect: true,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectVersionDrawingHub(estimateId: string) {
    const hub = {
      url: `${this.versionDrawingSagaHub.url}?estimateId=${estimateId}`,
      hubName: this.versionDrawingSagaHub.hubName,
    };
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }

  orchestrateCopyAnnotations(originalDrawingId: string, revisedDrawingId: string, matrix: TransformMatrix) {
    this.store.dispatch(orchestrateCopyAnnotationsToNewDrawing({ originalDrawingId, revisedDrawingId, matrix }));
  }
}