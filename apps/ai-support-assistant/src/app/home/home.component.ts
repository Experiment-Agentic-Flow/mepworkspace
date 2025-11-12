import { Component, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginOrchestrationStateService } from '../module-services/login-ochestration-state.service';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, SharedMepChatBotFeatureModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
    appAgentName: WritableSignal<string> = signal("");
    isReady: WritableSignal<boolean> = signal(false);
    constructor(
        private stateService: LoginOrchestrationStateService
      ) {}

    ngOnInit(): void {

        if (this.stateService.agentName()) 
        {
            this.appAgentName.set(this.stateService.agentName());
            this.isReady.set(true);
        }
    }
}
