import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ChatBotComponent } from './components/chat-bot/chat-bot.component';
import { ChatBotButtonComponent } from './components/chat-bot-button/chat-bot-button.component';
import { DxTooltipModule } from 'devextreme-angular';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    DxTooltipModule,
    SharedUserInterfaceMepSpinnerModule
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
