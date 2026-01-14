import { Component, input, output, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButton,
  ModusWcSelect,
  ModusWcTextInput,
  ModusWcCheckbox,
  ModusWcSwitch,
} from '@trimble-oss/moduswebcomponents-angular';

interface SelectOption {
  value: string;
  label: string;
}

interface IntegrationData {
  trimbleConnectLinked: boolean;
  trimbleConnectProjectName?: string;
  trimbleConnectProjectId?: string;
  autoSyncAccess?: boolean;
  projectSightLinked: boolean;
  projectSightProjectName?: string;
  projectSightProjectId?: string;
  projectSightPortfolio?: string;
}

@Component({
  selector: 'fabui-integrations-section',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButton,
    ModusWcSelect,
    ModusWcTextInput,
    ModusWcCheckbox,
    ModusWcSwitch,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './integrations-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
})
export class IntegrationsSectionComponent {
  // Inputs from parent
  readonly integrationData = input.required<IntegrationData>();
  readonly showTrimbleConnectWarning = input<boolean>(false);
  readonly showProjectSightConnectOptions = input<boolean>(false);
  readonly showProjectSightDisconnectWarning = input<boolean>(false);
  readonly projectSightConnectionMode = input<'create' | 'link'>('create');
  readonly projectSightPortfolio = input<string>('');
  readonly projectSightOptions = input.required<SelectOption[]>();

  // Outputs to parent
  readonly trimbleConnectProjectChange = output<void>();
  readonly trimbleConnectChangeCancel = output<void>();
  readonly trimbleConnectChangeConfirm = output<void>();
  readonly autoSyncChange = output<boolean>();
  readonly projectSightPortfolioChange = output<string>();
  readonly projectSightToggle = output<void>();
  readonly projectSightModeChange = output<'create' | 'link'>();
  readonly projectSightDisconnectCancel = output<void>();
  readonly projectSightDisconnectConfirm = output<void>();
  readonly projectSightLinkChange = output<void>();
  readonly projectSightCreateProject = output<void>();

  // Event handlers
  onAutoSyncChange(event: any): void {
    const checked = event.detail ?? false;
    this.autoSyncChange.emit(checked);
  }

  onProjectSightPortfolioChange(event: any): void {
    const value = event.detail?.target?.value ?? event.detail?.value ?? event.detail ?? '';
    this.projectSightPortfolioChange.emit(value);
  }

  onProjectSightSelectChange(event: any): void {
    const value = event.detail?.target?.value ?? event.target?.value ?? event.detail ?? event;
    this.projectSightPortfolioChange.emit(value);
  }
}
