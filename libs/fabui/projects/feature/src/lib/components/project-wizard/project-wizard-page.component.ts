import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ProjectWizardComponent } from './project-wizard/project-wizard.component';

@Component({
  selector: 'fabui-project-wizard-page',
  standalone: true,
  imports: [ProjectWizardComponent],
  templateUrl: './project-wizard-page.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-wizard-page.component.scss'],
})
export class ProjectWizardPageComponent {}
