import { HttpClient } from '@angular/common/http';
import { Component, computed, DestroyRef, effect, inject, input, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  FabricationModelsStore,
  ModelSyncState,
  OtherModelsStore,
  ProjectModelsFacade,
} from '@hcworkspace/fabui/project-models/data-access';
import { IModel } from '@hcworkspace/fabui/project-models/models';
import { FabuiLayoutComponent, FabuiModusWcText } from '@hcworkspace/fabui/shared/common/ui';
import { loadThumbnailUrl, withLoadedThumbnail } from '@hcworkspace/fabui/shared/common/util';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import {
  ModusWcAccordion,
  ModusWcBadge,
  ModusWcButton,
  ModusWcCollapse,
  ModusWcIcon,
  ModusWcLoader,
} from '@trimble-oss/moduswebcomponents-angular';
import { featureScopeFactory } from '../../transloco.scope';
import { ProjectModelsListItemComponent } from './project-models-list-item/project-models-list-item.component';

@Component({
  selector: 'fabui-project-models-list',
  standalone: true,
  imports: [
    TranslocoModule,
    ModusWcAccordion,
    ModusWcCollapse,
    ModusWcButton,
    ModusWcBadge,
    ModusWcIcon,
    ModusWcLoader,
    FabuiLayoutComponent,
    FabuiModusWcText,
    ProjectModelsListItemComponent,
  ],
  providers: [
    FabricationModelsStore,
    OtherModelsStore,
    { provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true },
  ],
  templateUrl: './project-models-list.component.html',
  styleUrls: ['./project-models-list.component.scss'],
})
export class ProjectModelsListComponent {
  private readonly router = inject(Router);
  private readonly projectModelsFacade = inject(ProjectModelsFacade);
  private readonly httpClient = inject(HttpClient);
  private readonly connectUri = inject(TRIMBLE_CONNECT_API_URI);
  private readonly destroyRef = inject(DestroyRef);
  readonly fabricationStore = inject(FabricationModelsStore);
  readonly otherStore = inject(OtherModelsStore);

  readonly projectId = input<string | null>(null);
  readonly context = input<'project-dashboard' | 'project-viewer-3d'>();
  //--- initial loaded model IDs passed from the page (e.g. from URL query params in viewer-3d context)
  readonly initialLoadedModelIds = input<string[]>([]);

  readonly selectedModel = output<IModel>();
  readonly modelActionTriggered = output<{ model: IModel | undefined; action: string }>();
  readonly loadedModelIdsChange = output<string[]>();

  readonly fabricationModels = computed(() => this.fabricationStore.models());
  readonly otherModels = computed(() => this.otherStore.models());
  readonly loading = computed(() => this.fabricationStore.loading() || this.otherStore.loading());
  readonly newModelScanState = toSignal(this.projectModelsFacade.modelSyncState$, {
    initialValue: 'idle' as ModelSyncState,
  });

  readonly activeGroup = signal<'fabrication' | 'other'>('fabrication');
  readonly searchQuery = signal('');
  protected readonly loadedModelIds = signal<string[]>([]);
  protected readonly thumbnails = signal<Map<string, string>>(new Map());
  readonly filteredFabricationModels = computed(() =>
    this.filterModelsByName(this.fabricationModels(), this.searchQuery())
  );
  readonly filteredOtherModels = computed(() => this.filterModelsByName(this.otherModels(), this.searchQuery()));

  protected readonly modelCountsLabel = computed(() => {
    const total = this.fabricationModels().length + this.otherModels().length;
    return total > 0 ? `${total}` : '0';
  });

  readonly fabricationGroupActions = computed(
    () => this.groupActions().find((g) => g.groupId === 'fabrication')?.actions ?? []
  );
  readonly otherGroupActions = computed(() => this.groupActions().find((g) => g.groupId === 'other')?.actions ?? []);

  protected readonly groupActions = computed(() => {
    switch (this.context()) {
      case 'project-viewer-3d':
        return [
          {
            groupId: 'fabrication' as const,
            actions: [
              { id: 'link', display: false },
              { id: 'load', display: true },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
          {
            groupId: 'other' as const,
            actions: [
              { id: 'link', display: false },
              { id: 'load', display: true },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: true, menuItems: [{ id: 'ingest', display: true }] },
            ],
          },
        ];
      case 'project-dashboard':
      default:
        return [
          {
            groupId: 'fabrication' as const,
            actions: [
              { id: 'link', display: true },
              { id: 'load', display: false },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
          {
            groupId: 'other' as const,
            actions: [
              { id: 'link', display: true },
              { id: 'load', display: false },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
        ];
    }
  });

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
      //--- seed loadedModelIds from page-level input (e.g. URL query param resolved by parent page)
      this.loadedModelIds.set(this.initialLoadedModelIds());
    });
    effect(() => {
      this.loadedModelIdsChange.emit(this.loadedModelIds());
    });
    effect((onCleanup) => {
      const id = this.projectId();
      if (!id) return;

      this.projectModelsFacade.createModelSyncSignalR(id);
      onCleanup(() => this.projectModelsFacade.disconnectModelSyncSignalR(id));
    });
    effect(() => {
      const allModels = [...this.fabricationModels(), ...this.otherModels()];
      const current = this.thumbnails();
      for (const model of allModels) {
        if (model.modelId && !current.has(model.modelId)) {
          void this.loadThumbnail(model.modelId);
        }
      }
    });
    this.destroyRef.onDestroy(() => {
      for (const url of this.thumbnails().values()) {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      }
    });
  }

  expandCollapseChange(groupId: 'fabrication' | 'other', event: CustomEvent<{ expanded: boolean }>): void {
    if (event.detail.expanded) {
      this.activeGroup.set(groupId);
    }
  }

  getItemActions(
    modelId: string,
    groupActions: { id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[]
  ): { id: string; display: boolean; menuItems?: { id: string; display: boolean }[] }[] {
    if (!this.loadedModelIds().includes(modelId)) {
      return groupActions;
    }
    return groupActions.map((action) => {
      if (action.id === 'load') return { ...action, display: false };
      if (action.id === 'unload') return { ...action, display: true };
      return action;
    });
  }

  onModelAction(event: { model: IModel | undefined; action: string }): void {
    this.modelActionTriggered.emit(event);
    const modelId = event.model?.id;
    if (event.action === 'load' && modelId) {
      if (this.context() === 'project-viewer-3d') {
        this.loadedModelIds.set([...new Set([...this.loadedModelIds(), modelId])]);
      }
    }
    if (event.action === 'unload' && modelId) {
      if (this.context() === 'project-viewer-3d') {
        this.loadedModelIds.set(this.loadedModelIds().filter((id) => id !== modelId));
      }
    }
  }

  onModelSelected(model: IModel): void {
    this.selectedModel.emit(model);
    const projectId = this.projectId();
    if (!projectId) return;
    if (this.context() === 'project-dashboard') {
      this.router.navigate(['/projects', projectId, 'viewer-3d'], {
        queryParams: { modelId: model.id, returnUrl: '/projects/' + projectId },
        queryParamsHandling: 'replace',
      });
    }
  }

  navigate3DViewer(): void {
    const projectId = this.projectId();
    if (!projectId) return;
    if (this.context() === 'project-dashboard') {
      this.router.navigate(['/projects', projectId, 'viewer-3d'], {
        queryParams: { returnUrl: '/projects/' + projectId },
        queryParamsHandling: 'replace',
      });
    }
  }

  fetchNewModels(): void {
    const projectId = this.projectId();
    if (!projectId) return;

    this.projectModelsFacade.startModelSync(projectId);
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  getThumbnailUrl(modelId: string | null): string | null {
    if (!modelId) return null;
    return this.thumbnails().get(modelId) ?? null;
  }

  private async loadThumbnail(modelId: string): Promise<void> {
    const thumbnailUrl = await loadThumbnailUrl(this.httpClient, this.connectUri, modelId);
    const nextThumbnails = withLoadedThumbnail(this.thumbnails(), modelId, thumbnailUrl);
    if (nextThumbnails) {
      const existing = this.thumbnails().get(modelId);
      if (existing?.startsWith('blob:') && existing !== thumbnailUrl) {
        URL.revokeObjectURL(existing);
      }
      this.thumbnails.set(nextThumbnails);
    }
  }

  private filterModelsByName(models: IModel[], searchQuery: string): IModel[] {
    const search = searchQuery.toLowerCase();
    if (!search) {
      return models;
    }

    return models.filter((model) => (model.name ?? '').toLowerCase().includes(search));
  }
}
