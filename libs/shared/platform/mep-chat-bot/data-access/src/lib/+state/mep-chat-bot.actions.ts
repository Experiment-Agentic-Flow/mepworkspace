import { Action } from '@ngrx/store';
import { SessionResponse } from '../models/session-response.model';

export enum MepChatBotActionTypes {
  OpenChatBot = '[ChatBot] Open',
  CloseChatBot = '[ChatBot] Close',
  InitializeSession = '[ChatBot] Initialize Session',
  InitializeSessionSuccess = '[ChatBot] Initialize Session Success',
  InitializeSessionFailure = '[ChatBot] Initialize Session Failure',
  SessionStarted = '[ChatBot] Session Started',
  RefreshSession = '[ChatBot] Refresh Session',
  RefreshSessionSuccess = '[ChatBot] Refresh Session Success',
  RefreshSessionFailure = '[ChatBot] Refresh Session Failure',
}

export class OpenChatBot implements Action {
  readonly type = MepChatBotActionTypes.OpenChatBot;
}

export class CloseChatBot implements Action {
  readonly type = MepChatBotActionTypes.CloseChatBot;
}

export class SessionStarted implements Action {
  readonly type = MepChatBotActionTypes.SessionStarted;
}

export class InitializeSession implements Action {
  readonly type = MepChatBotActionTypes.InitializeSession;
  constructor(public agentName: string) {}
}

export class InitializeSessionSuccess implements Action {
  readonly type = MepChatBotActionTypes.InitializeSessionSuccess;
  constructor(public sessionResponse: SessionResponse) {}
}

export class InitializeSessionFailure implements Action {
  readonly type = MepChatBotActionTypes.InitializeSessionFailure;
  constructor(public error: any) {}
}

export class RefreshSession implements Action {
  readonly type = MepChatBotActionTypes.RefreshSession;
  constructor(public token: string) {}
}

export class RefreshSessionSuccess implements Action {
  readonly type = MepChatBotActionTypes.RefreshSessionSuccess;
  constructor(public sessionResponse: SessionResponse) {}
}

export class RefreshSessionFailure implements Action {
  readonly type = MepChatBotActionTypes.RefreshSessionFailure;
  constructor(public error: any) {}
}

export type MepChatBotActionsUnion =
  | OpenChatBot
  | CloseChatBot
  | SessionStarted
  | InitializeSession
  | InitializeSessionSuccess
  | InitializeSessionFailure
  | RefreshSession
  | RefreshSessionSuccess
  | RefreshSessionFailure;
