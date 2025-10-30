import { Action } from '@ngrx/store';
import { SessionResponse } from '../models/session-response.model';

export enum MepChatBotActionTypes {
  InitializeChatBotSession  = '[ChatBot] Initialize ChatBot Session',
  InitializeChatBotSessionSuccess  = '[ChatBot] Initialize ChatBot Session Success',
  InitializeChatBotSessionFailure  = '[ChatBot] Initialize ChatBot Session Failure'
}

export class InitializeChatBotSession implements Action {
  readonly type = MepChatBotActionTypes.InitializeChatBotSession;
  constructor(public agentName: string) {}
}

export class InitializeChatBotSessionSuccess implements Action {
  readonly type = MepChatBotActionTypes.InitializeChatBotSessionSuccess;
  constructor(public sessionResponse: SessionResponse ) {}
}

export class InitializeChatBotSessionFailure implements Action {
  readonly type = MepChatBotActionTypes.InitializeChatBotSessionFailure;
  constructor(public error: any) {}
}

export type MepChatBotActionsUnion =
  | InitializeChatBotSession
  | InitializeChatBotSessionSuccess
  | InitializeChatBotSessionFailure;