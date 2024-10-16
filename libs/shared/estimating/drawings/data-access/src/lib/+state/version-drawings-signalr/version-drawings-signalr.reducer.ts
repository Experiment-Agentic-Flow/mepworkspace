import { VersionDrawingRequest } from '@hcworkspace/shared/estimating/drawings/model';
import { Action, createReducer, on } from '@ngrx/store';
import { SignalRHubState, SignalRHubStatus, SignalRStates } from 'ngrx-signalr-core';
import { versionDrawingsCreateSignalRHub, versionDrawingsSignalrConnected, versionDrawingsSignalrDisconnected, versionDrawingsSignalrHubUnstarted, versionDrawingsSignalrReconnecting } from './version-drawings-signalr.actions';


export const VERSION_DRAWINGS_SIGNALR_FEATURE_KEY = 'versionDrawingsSignalR';

export interface VersionDrawingsSingalRState {
  hubStatuses: SignalRHubStatus[];
}

export const initialVersionDrawingsSignalRState: VersionDrawingsSingalRState = {
  hubStatuses: [],
};

const reducer = createReducer(
  initialVersionDrawingsSignalRState,
  on(versionDrawingsCreateSignalRHub, (state, action) => ({
    ...state,
    hubStatuses: state.hubStatuses.concat([
      {
        hubName: action.hubName,
        url: action.url,
        state: SignalRStates.unstarted as SignalRHubState,
      },
    ]),
  })),
  on(versionDrawingsSignalrHubUnstarted, (state, action) => {
    return {
      ...state,
      hubStatuses: state.hubStatuses.map((hs) => {
        if (hs.hubName === action.hubName && hs.url === action.url) {
          return {
            ...hs,
            state: SignalRStates.unstarted as SignalRHubState,
          };
        }
        return hs;
      }),
    };
  }),
  on(versionDrawingsSignalrConnected, (state, action) => {
    return {
      ...state,
      hubStatuses: state.hubStatuses.map((hs) => {
        if (hs.hubName === action.hubName && hs.url === action.url) {
          return {
            ...hs,
            state: SignalRStates.connected as SignalRHubState,
          };
        }
        return hs;
      }),
    };
  }),
  on(versionDrawingsSignalrReconnecting, (state, action) => {
    return {
      ...state,
      hubStatuses: state.hubStatuses.map((hs) => {
        if (hs.hubName === action.hubName && hs.url === action.url) {
          return {
            ...hs,
            state: SignalRStates.reconnecting as SignalRHubState,
          };
        }
        return hs;
      }),
    };
  }),
  on(versionDrawingsSignalrDisconnected, (state, action) => {
    return {
      ...state,
      hubStatuses: state.hubStatuses.map((hs) => {
        if (hs.hubName === action.hubName && hs.url === action.url) {
          return {
            ...hs,
            state: SignalRStates.disconnected as SignalRHubState,
          };
        }
        return hs;
      }),
    };
  })
  
);



export function versionDrawingsSignalRReducer(state: VersionDrawingsSingalRState | undefined, action: Action) {
  return reducer(state, action);
}
