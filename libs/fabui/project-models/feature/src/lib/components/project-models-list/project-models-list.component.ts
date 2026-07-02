import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { FabricationModelsStore, OtherModelsStore } from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { ModusWcAccordion, ModusWcCollapse, ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiLayoutComponent } from '@hcworkspace/fabui/shared/common/ui';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectModelsListItemComponent } from './project-models-list-item/project-models-list-item.component';

@Component({
  selector: 'fabui-project-models-list',
  standalone: true,
  imports: [TranslocoModule, ModusWcAccordion, ModusWcCollapse, ModusWcButton, FabuiLayoutComponent, ProjectModelsListItemComponent],
  providers: [FabricationModelsStore, OtherModelsStore, { provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true }],
  templateUrl: './project-models-list.component.html',
  styleUrls: ['./project-models-list.component.scss'],
})
export class ProjectModelsListComponent {
  readonly fabricationStore = inject(FabricationModelsStore);
  readonly otherStore = inject(OtherModelsStore);

  readonly projectId = input<string | null>(null);
  readonly selectedModel = output<IModel>();
  readonly modelActionTriggered = output<{ model: IModel | undefined; action: string }>();
  readonly countsChange = output<{ fabrication: number; other: number; total: number }>();

  readonly fabricationModels = computed(() => this.fabricationStore.models());
  readonly otherModels = computed(() => this.otherStore.models());
  readonly loading = computed(() => this.fabricationStore.loading() || this.otherStore.loading());

  readonly activeGroup = signal<'fabrication' | 'other'>('fabrication');

  readonly groupActions = input<{ groupId: 'fabrication' | 'other'; actions: { id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[] }[]>([]);
  readonly loadedModelIds = input<string[]>([]);

  readonly fabricationGroupActions = computed(() => this.groupActions().find(g => g.groupId === 'fabrication')?.actions ?? []);
  readonly otherGroupActions = computed(() => this.groupActions().find(g => g.groupId === 'other')?.actions ?? []);

  constructor() {
    effect(() => {
      const id = this.projectId();
      if (id) {
        this.fabricationStore.loadPage(id, 0);
        this.otherStore.loadPage(id, 0);
      } else {
        this.fabricationStore.reset();
        this.otherStore.reset();
      }
    });
    effect(() => {
      this.countsChange.emit({
        fabrication: this.fabricationModels().length,
        other: this.otherModels().length,
        total: this.fabricationModels().length + this.otherModels().length,
      });
    });
  }

  expandCollapseChange(groupId: 'fabrication' | 'other', event: CustomEvent<{ expanded: boolean }>): void {
    if (event.detail.expanded) {
      this.activeGroup.set(groupId);
    }
  }

  getItemActions(modelId: string, groupActions: { id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[]): { id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[] {
    if (!this.loadedModelIds().includes(modelId)) {
      return groupActions;
    }
    return groupActions.map(action => {
      if (action.id === 'load') return { ...action, display: false };
      if (action.id === 'unload') return { ...action, display: true };
      return action;
    });
  }
}
