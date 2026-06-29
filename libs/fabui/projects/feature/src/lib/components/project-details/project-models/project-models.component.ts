import { Component, input, output } from '@angular/core';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';
import { IModel } from '@hcworkspace/fabui/project-models/models';

@Component({
  selector: 'fabui-project-models',
  standalone: true,
  imports: [ProjectModelsListComponent],
  templateUrl: './project-models.component.html',
  styleUrl: './project-models.component.scss',
})
export class ProjectModelsComponent {
  readonly projectId = input<string | null>(null);
  readonly selectedModel = output<IModel>();
  readonly countsChange = output<{ ingested: number; total: number }>();
}
