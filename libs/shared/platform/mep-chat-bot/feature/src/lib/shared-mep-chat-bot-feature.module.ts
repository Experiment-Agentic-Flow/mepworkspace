import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ChatBotComponent } from './components/chat-bot/chat-bot.component';
import { ChatBotButtonComponent } from './components/chat-bot-button/chat-bot-button.component';
import { DxTooltipModule } from 'devextreme-angular';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    DxTooltipModule
  ],
  declarations: [
    ChatBotComponent,
    ChatBotButtonComponent
  ],
  exports: [
    ChatBotComponent,
    ChatBotButtonComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ]
})
export class SharedMepChatBotFeatureModule {}