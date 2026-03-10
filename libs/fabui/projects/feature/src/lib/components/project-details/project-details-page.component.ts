import { Component } from '@angular/core';
import { ProjectDetailsComponent } from './project-details/project-details.component';

@Component({
  selector: 'fabui-project-details-page',
  standalone: true,
  imports: [ProjectDetailsComponent],
  templateUrl: './project-details-page.component.html',
  styleUrls: ['./project-details-page.component.scss'],
})
export class ProjectDetailsPageComponent {}