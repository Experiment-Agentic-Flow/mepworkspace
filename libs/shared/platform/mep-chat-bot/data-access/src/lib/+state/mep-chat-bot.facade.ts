import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { MepChatBotState } from './mep-chat-bot.reducer';
import { mepChatBotQuery } from './mep-chat-bot.selectors';
import {
  CloseChatBot,
  InitializeSession,
  MepChatBotActionTypes,
  OpenChatBot,
  SessionStarted,
} from './mep-chat-bot.actions';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class MepChatBotFacade {
  isChatBotOpen$ = this.store.select(mepChatBotQuery.getIsChatBotOpen);
  sessionResponse$ = this.store.select(mepChatBotQuery.getSessionResponse);
  isSessionStarted$ = this.actions$.pipe(ofType(MepChatBotActionTypes.SessionStarted));
  isInitializeSessionFailure$ = this.actions$.pipe(ofType(MepChatBotActionTypes.InitializeSessionFailure));

  constructor(
    private store: Store<{ chatBot: MepChatBotState }>,
    private actions$: Actions
  ) {}

  openChatBot(): void {
    this.store.dispatch(new OpenChatBot());
  }

  closeChatBot(): void {
    this.store.dispatch(new CloseChatBot());
  }

  initializeSession(agentName: string): void {
    this.store.dispatch(new InitializeSession(agentName));
  }

  sessionStarted(): void {
    this.store.dispatch(new SessionStarted());
  }
}
