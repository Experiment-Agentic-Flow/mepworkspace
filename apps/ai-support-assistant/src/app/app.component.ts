import { Component, signal, WritableSignal } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { filter, Subject, takeUntil } from 'rxjs';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';


@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'ai-support-assistant-app';
  appAgentName: WritableSignal<string> = signal("");
  isReady: WritableSignal<boolean> = signal(false);

  private readonly unsubscribe$ = new Subject<void>();
  constructor(
    private stateService: LoginOrchestrationStateService
  ) {
  }

  ngOnInit(): void {
    if (this.stateService.agentName()) 
      {
        this.appAgentName.set(this.stateService.agentName());
        this.isReady.set(true);
      }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
