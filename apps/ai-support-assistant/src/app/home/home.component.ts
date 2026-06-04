import { Component, signal, WritableSignal } from '@angular/core';
import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [SharedMepChatBotFeatureModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  appAgentName: WritableSignal<string> = signal('');
  isReady: WritableSignal<boolean> = signal(false);
  constructor(private chatBotApi: ChatBotApi) {}

  ngOnInit(): void {
    if (this.chatBotApi.agentName) {
      this.appAgentName.set(this.chatBotApi.agentName);
      this.isReady.set(true);
    }
  }
}
