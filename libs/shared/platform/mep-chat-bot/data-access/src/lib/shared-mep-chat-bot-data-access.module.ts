import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { MEP_CHAT_BOT_FEATURE_KEY, mepChatBotReducer } from './+state/mep-chat-bot.reducer';
import { MepChatBotEffects } from './+state/mep-chat-bot.effects';
import { MepChatBotDataAccessConfig } from './config/mep-chat-bot-data-access.config';
import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { ChatBotApiService } from './api-services/chat-bot-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(MEP_CHAT_BOT_FEATURE_KEY, mepChatBotReducer),
    EffectsModule.forFeature([MepChatBotEffects]),
  ],
})
export class SharedMepChatBotDataAccessModule {
  static forRoot(config: MepChatBotDataAccessConfig): ModuleWithProviders<SharedMepChatBotDataAccessModule> {
    return {
      ngModule: SharedMepChatBotDataAccessModule,
      providers: [
        { provide: MepChatBotDataAccessConfig, useValue: config },
        { provide: ChatBotApi, useExisting: ChatBotApiService },
      ],
    };
  }
}
