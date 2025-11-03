import { Component, Input } from "@angular/core";
import { ChatBotApi } from "@hcworkspace/shared-platform-mep-chat-bot-api";

@Component({
  selector: 'mep-chat-bot-button',
  templateUrl: './chat-bot-button.component.html',
  styleUrls: ['./chat-bot-button.component.scss'],
  standalone: false
})
export class ChatBotButtonComponent {
  @Input() icon: string = null;
  @Input() tooltip: string = null;
  @Input() position: 'left' | 'right' = 'right'; // default right

  constructor(private chatBotApi: ChatBotApi) {}

  onClick(): void {
    this.chatBotApi.openChatBot();
  }
}