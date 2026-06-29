import { Component, computed, effect, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProjectModelsFacade } from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'fabui-project-models-list',
  standalone: true,
  imports: [ModusWcButton, ModusWcIcon],
  templateUrl: './project-models-list.component.html',
  styleUrl: './project-models-list.component.scss',
})
export class ProjectModelsListComponent {
  private readonly facade = inject(ProjectModelsFacade);

  readonly projectId = input<string | null>(null);
  readonly selectedModel = output<IModel>();
  readonly countsChange = output<{ ingested: number; total: number }>();

  readonly models = toSignal(this.facade.models$, { initialValue: [] as IModel[] });
  readonly loading = toSignal(this.facade.loading$, { initialValue: false });

  readonly ingestedModels = computed(() => this.models().filter((m) => m.ingested));
  readonly pendingModels = computed(() => this.models().filter((m) => !m.ingested));

  constructor() {
    effect(() => {
      const id = this.projectId();
      if (id) {
        this.facade.searchModelsByProject(id, { pagination: { pageIndex: 0, pageSize: 100 } }, 'project-models-list');
      }
    });
    effect(() => {
      this.countsChange.emit({ ingested: this.ingestedModels().length, total: this.models().length });
    });
  }
}
