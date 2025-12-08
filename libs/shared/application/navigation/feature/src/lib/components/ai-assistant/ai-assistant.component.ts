import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';

@Component({
  selector: 'mep-ai-assistant',
  templateUrl: './ai-assistant.component.html',
  styleUrls: ['./ai-assistant.component.scss'],
  imports: [
    CommonModule,
    SharedMepChatBotFeatureModule
  ],
  standalone: true,
})
export class AiAssistantComponent {
  visible = input<boolean>(false);
  applicationName = input<string>('');
  canDestroyPopup = output();

  closePopUp() {
    this.canDestroyPopup.emit();
  }
}
