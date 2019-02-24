import { Action } from '@ngrx/store';
import { Entity } from './sockets.reducer';

export enum SocketsActionTypes {
  LoadSockets = '[Sockets] Load Sockets',
  SocketsLoaded = '[Sockets] Sockets Loaded',
  SocketsLoadError = '[Sockets] Sockets Load Error',

  SocketConnected = '[Sockets] Connected',
  SocketDisconnected = '[Sockets] Disconnected'
}

export class LoadSockets implements Action {
  readonly type = SocketsActionTypes.LoadSockets;
}

export class SocketsLoadError implements Action {
  readonly type = SocketsActionTypes.SocketsLoadError;
  constructor(public payload: any) {}
}

export class SocketsLoaded implements Action {
  readonly type = SocketsActionTypes.SocketsLoaded;
  constructor(public payload: Entity[]) {}
}

export class SocketConnected implements Action {
  readonly type = SocketsActionTypes.SocketConnected;
}

export class SocketDisconnected implements Action {
  readonly type = SocketsActionTypes.SocketDisconnected;
}

export type SocketsAction = LoadSockets | SocketsLoaded | SocketsLoadError | SocketConnected | SocketDisconnected;

export const fromSocketsActions = {
  LoadSockets,
  SocketsLoaded,
  SocketsLoadError,
  SocketConnected,
  SocketDisconnected
};
