import { Component, input, output } from '@angular/core';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-project-details-header',
  standalone: true,
  imports: [ModusWcButton],
  templateUrl: './project-details-header.component.html',
  styleUrl: '../project-details.component.scss', // Shared stylesheet
})
export class ProjectDetailsHeaderComponent {
  // Inputs from parent
  readonly projectName = input.required<string>();

  // Outputs to parent
  readonly backClicked = output<void>();
  readonly settingsClicked = output<void>();

  // Event handlers
  onBackClick(): void {
    this.backClicked.emit();
  }

  onSettingsClick(): void {
    // Emit the settings clicked event
    this.settingsClicked.emit();
  }
}
