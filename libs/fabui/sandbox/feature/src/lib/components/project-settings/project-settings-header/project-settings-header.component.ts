import { Component, input, output } from '@angular/core';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-project-settings-header',
  standalone: true,
  imports: [ModusWcButton],
  templateUrl: './project-settings-header.component.html',
  styleUrl: '../project-settings.component.scss', // Shared stylesheet
})
export class ProjectSettingsHeaderComponent {
  // Inputs from parent
  readonly isStandalone = input.required<boolean>();

  // Outputs to parent
  readonly backClicked = output<void>();

  // Event handlers
  onBackClick(): void {
    this.backClicked.emit();
  }
}
