import { Component } from '@angular/core';
import { ProjectsComponent } from './projects.component';

//create wizard page component and route when ready...
//import { ProjectWizardComponent } from '../project-wizard/project-wizard.component';

/**
 * Projects page wrapper component for routing
 */
@Component({
  selector: 'fabui-projects-page',
  standalone: true,
  imports: [ProjectsComponent,/*ProjectWizardComponent*/],
  template: `<fabui-projects></fabui-projects>`,
  //template: `<fabui-project-wizard></fabui-project-wizard>`,
})
export class ProjectsPageComponent {}
