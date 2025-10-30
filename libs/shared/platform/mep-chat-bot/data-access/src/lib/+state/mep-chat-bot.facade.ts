import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { MepChatBotState } from './mep-chat-bot.reducer';
import { mepChatBotQuery } from './mep-chat-bot.selectors';
import { InitializeChatBotSession } from './mep-chat-bot.actions';

@Injectable({
  providedIn: 'root',
})
export class MepChatBotFacade {
  sessionResponse$ = this.store.select(mepChatBotQuery.getSessionResponse);

  constructor(private store: Store<{ chatBot: MepChatBotState }>) {}

  initializeChatBotSession(agentName: string): void {
    this.store.dispatch(new InitializeChatBotSession(agentName));
  }
}