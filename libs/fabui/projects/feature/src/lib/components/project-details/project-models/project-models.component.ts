import { Component, input } from '@angular/core';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';

@Component({
  selector: 'fabui-project-models',
  standalone: true,
  imports: [ProjectModelsListComponent],
  templateUrl: './project-models.component.html',
  styleUrl: './project-models.component.scss',
})
export class ProjectModelsComponent {
  readonly projectId = input<string | null>(null);
}
