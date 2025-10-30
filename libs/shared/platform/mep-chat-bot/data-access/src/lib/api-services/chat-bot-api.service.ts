import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { Injectable } from '@angular/core';
import { MepChatBotFacade } from '../+state/mep-chat-bot.facade';
import { Store } from '@ngrx/store';
import { mepChatBotQuery } from '../+state/mep-chat-bot.selectors';

/**
 * Implements the ChatBotApi interface that provides access to chat bot related state and operations
 */
@Injectable({
  providedIn: 'root',
})
export class ChatBotApiService implements ChatBotApi {
  constructor(private mepChatBotFacade: MepChatBotFacade, private store: Store) {}

  sessionResponse$ = this.store.select(mepChatBotQuery.getSessionResponse);

  initializeChatBotSession(agentName: string): void {
    this.mepChatBotFacade.initializeChatBotSession(agentName);
  }
}
