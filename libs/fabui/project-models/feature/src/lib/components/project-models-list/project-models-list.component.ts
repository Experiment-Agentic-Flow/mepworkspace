import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ProjectModelsFacade } from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ModusWcButton, ModusWcIcon, ModusWcAccordion, ModusWcCollapse } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-project-models-list',
  standalone: true,
  imports: [ModusWcButton, ModusWcIcon, ModusWcAccordion, ModusWcCollapse, FabuiLayoutComponent, RouterLink],
  templateUrl: './project-models-list.component.html',
  styleUrl: './project-models-list.component.scss',
})
export class ProjectModelsListComponent {
  private readonly facade = inject(ProjectModelsFacade);

  readonly projectId = input<string | null>(null);
  readonly selectedModel = output<IModel>();
  readonly countsChange = output<{ fabrication: number; other: number; total: number }>();

  readonly models = toSignal(this.facade.models$, { initialValue: [] as IModel[] });
  readonly loading = toSignal(this.facade.loading$, { initialValue: false });

  // TODO: fetch fabrication and other models separately so we can handle pagination and filtering for each group (when api is ready)
  readonly fabricationModels = computed(() => this.models());
  readonly otherModels = computed(() => this.models());

  readonly activeGroup = signal<'fabrication' | 'other'>('fabrication');

  constructor() {
    effect(() => {
      const id = this.projectId();
      if (id) {
        this.facade.searchModelsByProject(id, { pagination: { pageIndex: 0, pageSize: 100 } }, 'project-models-list');
      }
    });
    effect(() => {
      this.countsChange.emit({ fabrication: this.fabricationModels().length, other: this.otherModels().length, total: this.models().length });
    });
  }

  expandCollapseChange(groupId: 'fabrication' | 'other', event: CustomEvent<{ expanded: boolean }>): void {
    if (event.detail.expanded) {
      this.activeGroup.set(groupId);
    }
  }
}
