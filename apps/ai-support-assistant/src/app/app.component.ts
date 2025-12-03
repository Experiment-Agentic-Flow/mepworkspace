import { Component, signal, WritableSignal } from '@angular/core';
import { MepAuthenticateFacade, SharedMepAuthenticateDataAccessModule } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

import { ChatBotApi } from '@hcworkspace/shared-platform-mep-chat-bot-api';
import { filter, Subject, takeUntil } from 'rxjs';
import { LoginOrchestrationStateService } from './module-services/login-ochestration-state.service';
import { SharedMepChatBotFeatureModule } from '@hcworkspace/shared-platform-mep-chat-bot-feature';
import { CommonModule } from '@angular/common';
import { SharedMepChatBotDataAccessModule } from '@hcworkspace/shared-platform-mep-chat-bot-data-access';
import { mepAuthenticateDataAccessConfig } from './module-configs/mep-authenticate-data-access.config';
import { mepChatBotDataAccessConfig } from "./module-configs/mep-chat-bot-data-access.config";
import { Router, RouterModule } from '@angular/router';
import { validateDevExtremeLicense } from 'devextreme-validator';

validateDevExtremeLicense();

@Component({
  standalone: true,
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  imports: [RouterModule, CommonModule]
})
export class AppComponent {
  title = 'ai-support-assistant-app';
}
