import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ProjectModelsFacade } from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ModusWcAccordion, ModusWcCollapse } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { ProjectModelsListItemComponent } from './project-models-list-item/project-models-list-item.component';

@Component({
  selector: 'fabui-project-models-list',
  standalone: true,
  imports: [ModusWcAccordion, ModusWcCollapse, FabuiLayoutComponent, ProjectModelsListItemComponent],
  templateUrl: './project-models-list.component.html',
  styleUrls: ['./project-models-list.component.scss'],
})
export class ProjectModelsListComponent {
  private readonly projectModelsFacade = inject(ProjectModelsFacade);

  readonly projectId = input<string | null>(null);
  readonly selectedModel = output<IModel>();
  readonly countsChange = output<{ fabrication: number; other: number; total: number }>();

  readonly models = toSignal(this.projectModelsFacade.models$, { initialValue: [] as IModel[] });
  readonly loading = toSignal(this.projectModelsFacade.loading$, { initialValue: false });

  readonly fabricationModels = computed(() => this.models());
  readonly otherModels = computed(() => this.models());

  readonly activeGroup = signal<'fabrication' | 'other'>('fabrication');

  readonly groupActions = input<{ groupId: 'fabrication' | 'other'; actions: { id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[] }[]>([]);

  readonly fabricationGroupActions = computed(() => this.groupActions().find(g => g.groupId === 'fabrication')?.actions ?? []);
  readonly otherGroupActions = computed(() => this.groupActions().find(g => g.groupId === 'other')?.actions ?? []);

  constructor() {
    effect(() => {
      const id = this.projectId();
      if (id) {
        this.projectModelsFacade.searchModelsByProject(id, { pagination: { pageIndex: 0, pageSize: 100 } }, 'project-models-list');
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
