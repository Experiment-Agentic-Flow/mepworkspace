import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { Injectable } from '@angular/core';
import { MepChatBotFacade } from '../+state/mep-chat-bot.facade';
import { Store } from '@ngrx/store';
import { mepChatBotQuery } from '../+state/mep-chat-bot.selectors';
import { Actions, ofType } from '@ngrx/effects';
import { MepChatBotActionTypes } from '../+state/mep-chat-bot.actions';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

/**
 * Implements the ChatBotApi interface that provides access to chat bot related state and operations
 */
@Injectable({
  providedIn: 'root',
})
export class ChatBotApiService implements ChatBotApi {
  constructor(
    private store: Store, 
    private actions$: Actions,
    private mepChatBotFacade: MepChatBotFacade, 
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {}

  userName$ = this.mepAuthenticationFacade.userName$;
  userEmail$ = this.mepAuthenticationFacade.userEmail$;
  sessionResponse$ = this.store.select(mepChatBotQuery.getSessionResponse);
  isInitializeSessionFailure$ = this.actions$.pipe(ofType(MepChatBotActionTypes.InitializeSessionFailure));

  initializeSession(agentName: string): void {
    this.mepChatBotFacade.initializeSession(agentName);
  }
}
