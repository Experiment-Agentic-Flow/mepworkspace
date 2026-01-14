import { Component, input, output } from '@angular/core';
import { ModusWcButtonComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-project-details-header',
  standalone: true,
  imports: [ModusWcButtonComponent],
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
