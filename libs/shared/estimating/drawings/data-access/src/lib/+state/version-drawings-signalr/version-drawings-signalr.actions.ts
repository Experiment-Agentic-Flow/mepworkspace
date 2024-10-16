import { VersionDrawingRequest } from "@hcworkspace/shared/estimating/drawings/model";
import { createAction, props } from "@ngrx/store";
import {
    IHttpConnectionOptions,
    IRetryPolicy,
    IHubProtocol,
  } from "@microsoft/signalr";

/**
 * Action to dispatch in order to create a new SignalR hub.
 */
export const versionDrawingsCreateSignalRHub = createAction(
  "[Version Drawings signalR] createHub",
  props<{
    hubName: string;
    url: string;
    options?: IHttpConnectionOptions | undefined;
    automaticReconnect?: boolean | number[] | IRetryPolicy | undefined;
    withHubProtocol?: IHubProtocol;
  }>()
);

/**
 * Action dispatched when a hub is at `unstarted` state.
 */
export const versionDrawingsSignalrHubUnstarted = createAction(
  "[Version Drawings signalR] hubUnstarted",
  props<{ hubName: string; url: string }>()
);

/**
 * Action to dispatch in order to start a SignalR hub.
 */
export const versionDrawingsStartSignalRHub = createAction(
  "[Version Drawings signalR] startHub",
  props<{ hubName: string; url: string }>()
);

/**
 * Action to dispatch in order to stop a SignalR hub.
 */
export const versionDrawingsStopSignalRHub = createAction(
  "[Version Drawings signalR] stopHub",
  props<{ hubName: string; url: string }>()
);

/**
 * @deprecated Use `automaticReconnect` option when creating the SignalR hub.
 * Action to dispatch in order to reconnect to a SignalR hub.
 * It can be automatically dispatched using `createReconnectEffect` effect.
 */
export const versionDrawingsReconnectSignalRHub = createAction(
  "[Version Drawings signalR] reconnectHub",
  props<{ hubName: string; url: string }>()
);

/**
 * Action dispatched when a SignalR failed to start.
 */
export const versionDrawingsSignalrHubFailedToStart = createAction(
  "[Version Drawings signalR] hubFailedToStart",
  props<{ hubName: string; url: string; error: any }>()
);

/**
 * Action dispatched when a hub is at `connected` state.
 */
export const versionDrawingsSignalrConnected = createAction(
  "[Version Drawings signalR] hubConnected",
  props<{ hubName: string; url: string; connectionId: string | undefined }>()
);

/**
 * Action dispatched when a hub is at `reconnecting` state.
 */
export const versionDrawingsSignalrReconnecting = createAction(
  "[Version Drawings signalR] hubReconnecting",
  props<{ hubName: string; url: string }>()
);

/**
 * Action dispatched when a hub is `reconnected`.
 */
export const versionDrawingsSignalrReconnected = createAction(
  "[Version Drawings signalR] hubReconnected",
  props<{ hubName: string; url: string }>()
);

/**
 * Action dispatched when a hub is at `disconnected` state.
 */
export const versionDrawingsSignalrDisconnected = createAction(
  "[Version Drawings signalR] hubDisconnected",
  props<{ hubName: string; url: string }>()
);

/**
 * Action dispatched when an error occured with a SignalR hub.
 */
export const versionDrawingsSignalrError = createAction(
  "[Version Drawings signalR] error",
  props<{ hubName: string; url: string; error: any }>()
);

/**
 * Action dispatched when a SignalR cannot be found, when doing any action.
 */
export const versionDrawingsHubNotFound = createAction(
  "[Version Drawings signalR] hubNotFound",
  props<{ hubName: string; url: string }>()
);


