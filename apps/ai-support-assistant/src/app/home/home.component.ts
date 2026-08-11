import { Component, signal, WritableSignal, ChangeDetectionStrategy } from '@angular/core';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { AgentNameService } from '../module-services/agent-name.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [SharedMepChatBotFeatureModule],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  appAgentName: WritableSignal<string> = signal('');
  isReady: WritableSignal<boolean> = signal(false);
  constructor(private agentNameService: AgentNameService) {}

  ngOnInit(): void {
    const agentName = this.agentNameService.agentName();

    if (agentName) {
      this.appAgentName.set(agentName);
      this.isReady.set(true);
    }
  }
}
