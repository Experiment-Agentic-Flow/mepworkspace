import { Component } from '@angular/core';
import { CreateProjectWizardComponent } from './create-project-wizard.component';

/**
 * Create Project Wizard page wrapper component for routing
 */
@Component({
  selector: 'fabui-create-project-wizard-page',
  standalone: true,
  imports: [CreateProjectWizardComponent],
  template: `<fabui-create-project-wizard></fabui-create-project-wizard>`,
})
export class CreateProjectWizardPageComponent {}

