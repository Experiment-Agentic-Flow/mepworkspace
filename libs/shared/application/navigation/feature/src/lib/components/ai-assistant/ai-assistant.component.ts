import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { SharedMepChatBotDataAccessModule } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';

@Component({
  selector: 'mep-ai-assistant',
  templateUrl: './ai-assistant.component.html',
  styleUrls: ['./ai-assistant.component.scss'],
  imports: [
    CommonModule,
    SharedMepChatBotDataAccessModule,
    SharedMepChatBotFeatureModule
  ],
  standalone: true,
})
export class AiAssistantComponent {
  visible = input<boolean>(false);
  canDestroyPopup = output();

  closePopUp() {
    this.canDestroyPopup.emit();
  }
}
