import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { MepChatBotState } from './mep-chat-bot.reducer';
import { mepChatBotQuery } from './mep-chat-bot.selectors';
import { InitializeSession, RefreshSession } from './mep-chat-bot.actions';

@Injectable({
  providedIn: 'root',
})
export class MepChatBotFacade {
  sessionResponse$ = this.store.select(mepChatBotQuery.getSessionResponse);

  constructor(private store: Store<{ chatBot: MepChatBotState }>) {}

  initializeSession(agentName: string): void {
    this.store.dispatch(new InitializeSession(agentName));
  }
}