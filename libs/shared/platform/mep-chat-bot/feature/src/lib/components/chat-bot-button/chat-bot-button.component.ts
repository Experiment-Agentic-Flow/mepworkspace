import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';

@Component({
  selector: 'mep-chat-bot-button',
  templateUrl: './chat-bot-button.component.html',
  styleUrls: ['./chat-bot-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ChatBotButtonComponent {
  @Input() icon: string = null;
  @Input() tooltipText: string = null;
  @Input() buttonPosition: 'left' | 'right' = 'right'; // default right
  @Input() tooltipPosition: 'top' | 'bottom' | 'left' | 'right' = 'left'; // default left

  constructor(private chatBotApi: ChatBotApi) {}

  onClick(): void {
    this.chatBotApi.openChatBot();
  }
}
