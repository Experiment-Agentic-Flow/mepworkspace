import { Inject, Injectable } from "@angular/core";
import { VERSION_DRAWINGS_SAGA_HUB_HOST_URI_BASE } from "@hcworkspace/shared/estimating/drawings/tokens";
import { Store } from "@ngrx/store";
import { createSignalRHub, findHub, stopSignalRHub } from "ngrx-signalr-core";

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

  createVersionDrawingHubConnection(drawingId: string, userId: string) {
    const hub = {
      url: `${this.versionDrawingSagaHub.url}?drawingId=${drawingId}&userId=${userId}`,
      hubName: this.versionDrawingSagaHub.hubName,
      automaticReconnect: true,
    };
    this.store.dispatch(ngrxSignalr.createSignalRHub(hub));
  }

  disconnectVersionDrawingHub(drawingId: string, userId: string) {
    const hub = {
      url: `${this.versionDrawingSagaHub.url}?drawingId=${drawingId}&userId=${userId}`,
      hubName: this.versionDrawingSagaHub.hubName,
    };
    this.store.dispatch(ngrxSignalr.stopSignalRHub(hub));
  }
}