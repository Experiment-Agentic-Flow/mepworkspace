import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcTextInputComponent,
  ModusWcSelectComponent,
  ModusWcCheckboxComponent,
  ModusWcSwitchComponent,
  ModusWcRadioComponent,
  ModusWcInputLabelComponent,
  ModusWcIconComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { extractModusValue, extractModusBooleanValue } from '@hcworkspace/fabui-design/shared/util';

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
    ModusWcButtonComponent,
    ModusWcSelectComponent,
    ModusWcTextInputComponent,
    ModusWcCheckboxComponent,
    ModusWcSwitchComponent,
    ModusWcRadioComponent,
    ModusWcInputLabelComponent,
    ModusWcIconComponent,
  ],
  templateUrl: './integrations-section.component.html',
  styleUrl: '../../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  onAutoSyncChange(event: CustomEvent<boolean> | Event): void {
    const checked = extractModusBooleanValue(event);
    this.autoSyncChange.emit(checked);
  }

  onProjectSightToggle(event: CustomEvent<boolean> | Event): void {
    const checked = extractModusBooleanValue(event);
    if (checked) {
      this.projectSightToggle.emit();
    } else {
      this.projectSightToggle.emit();
    }
  }

  onProjectSightPortfolioChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.projectSightPortfolioChange.emit(value);
  }

  onProjectSightSelectChange(event: CustomEvent<string> | Event): void {
    const value = extractModusValue(event);
    this.projectSightPortfolioChange.emit(value);
  }
}
