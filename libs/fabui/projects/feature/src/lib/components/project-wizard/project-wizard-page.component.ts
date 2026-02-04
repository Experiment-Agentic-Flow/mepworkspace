import { Component } from '@angular/core';
import { ProjectWizardComponent } from './project-wizard.component';


@Component({
  selector: 'fabui-project-wizard-page',
  standalone: true,
  imports: [ProjectWizardComponent],
  template: `<fabui-project-wizard></fabui-project-wizard>`,
})
export class ProjectWizardPageComponent {}
