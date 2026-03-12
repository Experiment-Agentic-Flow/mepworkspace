import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';

@Component({
  selector: 'fabui-project-settings-header',
  standalone: true,
  imports: [ModusWcButtonComponent, ModusWcIconComponent],
  templateUrl: './project-settings-header.component.html',
  styleUrl: '../project-settings.component.scss', // Shared stylesheet
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectSettingsHeaderComponent {
  // Inputs from parent
  readonly isStandalone = input.required<boolean>();
  readonly projectName = input<string>('');

  // Outputs to parent
  readonly backClicked = output<void>();

  // Event handlers
  onBackClick(): void {
    this.backClicked.emit();
  }
}
