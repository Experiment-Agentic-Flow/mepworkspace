import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';
import { ChatBotPanelComponent } from './components/chat-bot-panel.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    SharedUserInterfaceMepSpinnerModule,
    SharedUserInterfaceMepSliderPanelModule
  ],
  declarations: [
    ChatBotPanelComponent
  ],
  exports: [
    ChatBotPanelComponent
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ]
})
export class SharedUserInterfaceMepChatBotModule {}