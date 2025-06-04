import { createAction, props, union } from '@ngrx/store';
import 'signalr';
import { SignalRExtendedConnectionOptions } from './models';

/**
 * Action to dispatch in order to create a new SignalR hub.
 */
export const createSignalRHub = createAction(
  '[LC SignalR] createHub',
  props<{ hubName: string; url?: string; useSharedConnection?: boolean }>()
);

export const SIGNALR_HUB_UNSTARTED = '[LC SignalR] hubUnstarted';
/**
 * Action dispatched when a hub is at `unstarted` state.
 */
export const signalrHubUnstarted = createAction(SIGNALR_HUB_UNSTARTED, props<{ hubName: string; url?: string }>());

/**
 * Action to dispatch in order to start a SignalR hub.
 */
export const startSignalRHub = createAction(
  '[LC SignalR] startHub',
  props<{
    hubName: string;
    url?: string;
    options?: SignalR.ConnectionOptions;
    extendedOptions?: SignalRExtendedConnectionOptions;
  }>()
);

/**
 * Action to dispatch in order to stop a SignalR hub.
 */
export const stopSignalRHub = createAction(
  '[LC SignalR] stopHub',
  props<{ hubName: string; url?: string; async?: boolean; notifyServer?: boolean }>()
);

export const SIGNALR_HUB_FAILED_TO_START = '[LC SignalR] hubFailedToStart';
/**
 * Action dispatched when a SignalR failed to start.
 */
export const signalrHubFailedToStart = createAction(
  SIGNALR_HUB_FAILED_TO_START,
  props<{ hubName: string; url?: string; error: any }>()
);

export const SIGNALR_CONNECTING = '[LC SignalR] connecting';
/**
 * Action dispatched when a hub is at `connecting` state.
 */
export const signalrConnecting = createAction(SIGNALR_CONNECTING, props<{ hubName: string; url?: string }>());

export const SIGNALR_CONNECTED = '[LC SignalR] connected';
/**
 * Action dispatched when a hub is at `connected` state.
 */
export const signalrConnected = createAction(SIGNALR_CONNECTED, props<{ hubName: string; url?: string }>());

export const SIGNALR_DISCONNECTED = '[LC SignalR] disconnected';
/**
 * Action dispatched when a hub is at `disconnected` state.
 */
export const signalrDisconnected = createAction(SIGNALR_DISCONNECTED, props<{ hubName: string; url?: string }>());

export const SIGNALR_RECONNECTING = '[LC SignalR] reconnecting';
/**
 * Action dispatched when a hub is at `reconnecting` state.
 */
export const signalrReconnecting = createAction(SIGNALR_RECONNECTING, props<{ hubName: string; url?: string }>());

export const SIGNALR_ERROR = '[LC SignalR] error';
/**
 * Action dispatched when an error occured with a SignalR hub.
 */
export const signalrError = createAction(SIGNALR_ERROR, props<{ hubName: string; url?: string; error: Error }>());

/**
 * Action dispatched when a SignalR cannot be found, when doing any action.
 */
export const hubNotFound = createAction('[LC SignalR] hubNotFound', props<{ hubName: string; url?: string }>());

const signalRAction = union({
  createSignalRHub,
  signalrHubUnstarted,
  startSignalRHub,
  signalrHubFailedToStart,
  signalrConnecting,
  signalrConnected,
  signalrDisconnected,
  signalrReconnecting,
  signalrError,
  hubNotFound,
});
/**
 * Union of all possible actions to use on the ngrx-signalr package.
 */
export type SignalRAction = typeof signalRAction;
