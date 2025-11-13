import { Component } from '@angular/core';
import { ProjectDetailsComponent } from './project-details.component';

/**
 * Project details page wrapper component for routing
 */
@Component({
  selector: 'fabui-project-details-page',
  standalone: true,
  imports: [ProjectDetailsComponent],
  template: `<fabui-project-details></fabui-project-details>`,
})
export class ProjectDetailsPageComponent {}
