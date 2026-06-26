import { Component, DestroyRef, effect, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProjectModelsFacade } from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';

@Component({
  selector: 'fabui-project-models-list',
  standalone: true,
  imports: [],
  templateUrl: './project-models-list.component.html',
  styleUrl: './project-models-list.component.scss',
})
export class ProjectModelsListComponent {
  private readonly facade = inject(ProjectModelsFacade);

  readonly projectId = input<string | null>(null);

  readonly models = toSignal(this.facade.models$, { initialValue: [] as IModel[] });
  readonly loading = toSignal(this.facade.loading$, { initialValue: false });

  constructor() {
    effect(() => {
      const id = this.projectId();
      if (id) {
        this.facade.searchModelsByProject(id, { pagination: { pageIndex: 0, pageSize: 100 } }, 'project-models-list');
      }
    });
  }
}
