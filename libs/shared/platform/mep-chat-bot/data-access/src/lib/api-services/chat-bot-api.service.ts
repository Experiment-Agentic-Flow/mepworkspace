import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { Injectable } from '@angular/core';
import { MepChatBotFacade } from '../+state/mep-chat-bot.facade';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CmsAuthService } from '../services/cms-auth.service';

/**
 * Implements the ChatBotApi interface that provides access to chat bot related state and operations
 */
@Injectable({
  providedIn: 'root',
})
export class ChatBotApiService implements ChatBotApi {
  constructor(
    private cmsAuthService: CmsAuthService,
    private mepChatBotFacade: MepChatBotFacade, 
    private mepAuthenticationFacade: MepAuthenticateFacade
  ) {}
  agentName = this.cmsAuthService.agentName;
  userName$ = this.mepAuthenticationFacade.userName$;
  userEmail$ = this.mepAuthenticationFacade.userEmail$;
  isChatBotOpen$ = this.mepChatBotFacade.isChatBotOpen$;
  sessionResponse$ = this.mepChatBotFacade.sessionResponse$;
  isSessionStarted$ = this.mepChatBotFacade.isSessionStarted$;
  isInitializeSessionFailure$ = this.mepChatBotFacade.isInitializeSessionFailure$;

  openChatBot(): void {
    this.mepChatBotFacade.openChatBot();
  }

  closeChatBot(): void {
    this.mepChatBotFacade.closeChatBot();
  }

  sessionStarted(): void {
    this.mepChatBotFacade.sessionStarted();
  }

  initializeSession(agentName: string): void {
    this.mepChatBotFacade.initializeSession(agentName);
  }
}
