import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { MepChatBotState } from './mep-chat-bot.reducer';
import { mepChatBotQuery } from './mep-chat-bot.selectors';
import { InitializeSession, MepChatBotActionTypes } from './mep-chat-bot.actions';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class MepChatBotFacade {
  sessionResponse$ = this.store.select(mepChatBotQuery.getSessionResponse);
  isInitializeSessionFailure$ = this.actions$.pipe(ofType(MepChatBotActionTypes.InitializeSessionFailure));

  constructor(private store: Store<{ chatBot: MepChatBotState }>, private actions$: Actions) {}

  initializeSession(agentName: string): void {
    this.store.dispatch(new InitializeSession(agentName));
  }
}