import { HttpClient } from '@angular/common/http';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FabricationModelsStore,
  ModelSyncState,
  NewModelsStore,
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
import { map } from 'rxjs';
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
    NewModelsStore,
    OtherModelsStore,
    { provide: TRANSLOCO_SCOPE, useFactory: featureScopeFactory, multi: true },
  ],
  templateUrl: './project-models-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./project-models-list.component.scss'],
})
export class ProjectModelsListComponent {
  private static readonly INGESTION_DURATION_MS = 20000;
  private static readonly INGESTION_TICK_MS = 200;

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly hostElement = inject(ElementRef<HTMLElement>);
  private readonly projectModelsFacade = inject(ProjectModelsFacade);
  private readonly httpClient = inject(HttpClient);
  private readonly connectUri = inject(TRIMBLE_CONNECT_API_URI);
  private readonly destroyRef = inject(DestroyRef);
  readonly fabricationStore = inject(FabricationModelsStore);
  readonly newStore = inject(NewModelsStore);
  readonly otherStore = inject(OtherModelsStore);

  readonly projectId = input<string | null>(null);
  readonly context = input<'project-dashboard' | 'project-viewer-3d'>();
  //--- initial loaded model IDs passed from the page (e.g. from URL query params in viewer-3d context)
  readonly initialLoadedModelIds = input<string[]>([]);

  readonly selectedModel = output<IModel>();
  readonly modelActionTriggered = output<{ model: IModel | undefined; action: string }>();
  readonly loadedModelIdsChange = output<string[]>();
  protected readonly openMoreActionsModelId = signal<string | null>(null);

  readonly fabricationModels = computed(() => this.fabricationStore.models());
  readonly newModels = computed(() => this.newStore.models());
  readonly otherModels = computed(() => this.otherStore.models());
  readonly loading = computed(
    () => this.fabricationStore.loading() || this.newStore.loading() || this.otherStore.loading()
  );
  readonly newModelScanState = toSignal(this.projectModelsFacade.modelSyncState$, {
    initialValue: 'idle' as ModelSyncState,
  });

  readonly activeGroup = signal<'new' | 'fabrication' | 'other' | null>('fabrication');
  readonly searchQuery = signal('');
  protected readonly loadedModelIds = signal<string[]>([]);
  protected readonly ingestingModelIds = signal<Set<string>>(new Set());
  protected readonly ingestionPercentByModelId = signal<Map<string, number>>(new Map());
  protected readonly thumbnails = signal<Map<string, string>>(new Map());
  private readonly ingestionIntervals = new Map<string, ReturnType<typeof setInterval>>();
  private readonly rowModelIdByExternalModelId = new Map<string, string>();
  private readonly hasHandledRouteModelFocus = signal(false);
  private readonly routeSelectedModelId = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => {
        const raw = params.get('modelId') ?? '';
        return (
          raw
            .split(',')
            .map((id) => id.trim())
            .find((id) => id.length > 0) ?? null
        );
      })
    ),
    { initialValue: null as string | null }
  );
  private readonly selectedModelIdToFocus = computed(() => {
    const routeModelId = this.routeSelectedModelId();
    if (routeModelId) {
      return routeModelId;
    }
    return this.initialLoadedModelIds().find((id) => id.length > 0) ?? null;
  });
  readonly filteredFabricationModels = computed(() =>
    this.filterModelsByName(this.fabricationModels(), this.searchQuery())
  );
  readonly filteredNewModels = computed(() => this.filterModelsByName(this.newModels(), this.searchQuery()));
  readonly filteredOtherModels = computed(() => this.filterModelsByName(this.otherModels(), this.searchQuery()));

  // TODO: temporary dev simulation — remove when real version-check API is available
  readonly fabricationModelsWithUpdate = computed(() =>
    this.filteredFabricationModels().filter((m) => this.hasNewVersion(m))
  );
  readonly fabricationModelsWithoutUpdate = computed(() =>
    this.filteredFabricationModels().filter((m) => !this.hasNewVersion(m))
  );

  protected readonly modelCountsLabel = computed(() => {
    const total = this.fabricationModels().length + this.newModels().length + this.otherModels().length;
    return total > 0 ? `${total}` : '0';
  });

  readonly fabricationGroupActions = computed(
    () => this.groupActions().find((g) => g.groupId === 'fabrication')?.actions ?? []
  );
  readonly fabricationGroupActionsWithUpdate = computed(() => [
    ...this.fabricationGroupActions(),
    { id: 'update', display: this.context() === 'project-viewer-3d' },
  ]);
  readonly newGroupActions = computed(() => this.groupActions().find((g) => g.groupId === 'new')?.actions ?? []);
  readonly otherGroupActions = computed(() => this.groupActions().find((g) => g.groupId === 'other')?.actions ?? []);

  protected readonly groupActions = computed(() => {
    switch (this.context()) {
      case 'project-viewer-3d':
        return [
          {
            groupId: 'new' as const,
            actions: [
              { id: 'link', display: false },
              { id: 'load', display: true },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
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
            groupId: 'new' as const,
            actions: [
              { id: 'link', display: true },
              { id: 'load', display: false },
              { id: 'unload', display: false },
              { id: 'ingest', display: false },
              { id: 'menu', display: false, menuItems: [{ id: 'ingest', display: false }] },
            ],
          },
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
        this.newStore.loadPage(id, 0);
        this.otherStore.loadPage(id, 0);
      } else {
        this.fabricationStore.reset();
        this.newStore.reset();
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
      if (this.hasHandledRouteModelFocus()) {
        return;
      }
      if (this.context() !== 'project-viewer-3d') {
        return;
      }

      const modelId = this.selectedModelIdToFocus();
      if (!modelId) {
        return;
      }

      const modelGroup = this.findModelGroup(modelId);
      if (modelGroup) {
        this.activeGroup.set(modelGroup);
        this.hasHandledRouteModelFocus.set(true);
        this.scheduleScrollToModel(modelId);
        return;
      }

      if (!this.loading()) {
        this.hasHandledRouteModelFocus.set(true);
      }
    });
    effect(() => {
      const focusedModelId = this.selectedModelIdToFocus();
      if (this.context() === 'project-viewer-3d' && focusedModelId) {
        return;
      }
      if (this.newModels().length > 0) {
        this.activeGroup.set('new');
      }
    });
    effect(() => {
      const allModels = [...this.fabricationModels(), ...this.newModels(), ...this.otherModels()];
      const current = this.thumbnails();
      for (const model of allModels) {
        if (model.modelId && !current.has(model.modelId)) {
          void this.loadThumbnail(model.modelId);
        }
      }
    });
    this.destroyRef.onDestroy(() => {
      for (const interval of this.ingestionIntervals.values()) {
        clearInterval(interval);
      }
      this.ingestionIntervals.clear();

      for (const url of this.thumbnails().values()) {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      }
    });

    this.projectModelsFacade.ingestModelSuccess$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(({ response }) => {
      const responseModelId = response.modelId;
      if (!responseModelId) {
        return;
      }

      const modelId = this.rowModelIdByExternalModelId.get(responseModelId) ?? responseModelId;
      this.rowModelIdByExternalModelId.delete(responseModelId);

      // Keep the 20-second simulation visible even if backend ingest returns quickly.
      if (!this.isIngesting(modelId)) {
        return;
      }
    });

    this.projectModelsFacade.ingestModelFailure$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      // Keep simulation timing stable; failures should not collapse the progress UI instantly.
      this.rowModelIdByExternalModelId.clear();
    });
  }

  expandCollapseChange(groupId: 'new' | 'fabrication' | 'other', event: CustomEvent<{ expanded: boolean }>): void {
    if (event.detail.expanded) {
      this.activeGroup.set(groupId);
      return;
    }

    // Clear active group when the currently active section is collapsed.
    if (this.activeGroup() === groupId) {
      this.activeGroup.set(null);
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
    this.openMoreActionsModelId.set(null);
    this.modelActionTriggered.emit(event);
    const model = event.model;
    const modelId = model?.id;
    if (event.action === 'ingest' && modelId) {
      this.startIngestionSimulation(modelId);

      const projectId = this.projectId();
      if (projectId && model.modelId && model.versionId) {
        this.rowModelIdByExternalModelId.set(model.modelId, modelId);
        this.projectModelsFacade.ingestModel({
          projectId,
          modelId: model.modelId,
          versionId: model.versionId,
        });
      }
    }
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

  onMoreActionsMenuVisibilityChange(modelId: string | null | undefined, isVisible: boolean): void {
    if (!modelId) {
      return;
    }

    if (isVisible) {
      this.openMoreActionsModelId.set(modelId);
      return;
    }

    if (this.openMoreActionsModelId() === modelId) {
      this.openMoreActionsModelId.set(null);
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

  // TODO: temporary dev simulation — remove when real version-check API is available
  private hasNewVersion(model: IModel): boolean {
    return (model.name ?? '').startsWith('L');
  }

  private findModelGroup(modelId: string): 'new' | 'fabrication' | 'other' | null {
    if (this.newModels().some((model) => model.id === modelId)) {
      return 'new';
    }
    if (this.fabricationModels().some((model) => model.id === modelId)) {
      return 'fabrication';
    }
    if (this.otherModels().some((model) => model.id === modelId)) {
      return 'other';
    }
    return null;
  }

  private scheduleScrollToModel(modelId: string): void {
    setTimeout(() => {
      this.scrollModelRowIntoView(modelId);
    }, 0);
  }

  protected isIngesting(modelId: string | null | undefined): boolean {
    if (!modelId) {
      return false;
    }
    return this.ingestingModelIds().has(modelId);
  }

  protected getIngestionPercent(modelId: string | null | undefined): number {
    if (!modelId) {
      return 0;
    }
    return this.ingestionPercentByModelId().get(modelId) ?? 0;
  }

  private startIngestionSimulation(modelId: string): void {
    this.clearIngestionInterval(modelId);
    this.setIngestingState(modelId, true);
    this.setIngestionPercent(modelId, 0);

    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const nextPercent = Math.min(100, Math.round((elapsed / ProjectModelsListComponent.INGESTION_DURATION_MS) * 100));
      this.setIngestionPercent(modelId, nextPercent);

      if (elapsed >= ProjectModelsListComponent.INGESTION_DURATION_MS) {
        this.finishIngestionSimulation(modelId);
      }
    }, ProjectModelsListComponent.INGESTION_TICK_MS);

    this.ingestionIntervals.set(modelId, interval);
  }

  private finishIngestionSimulation(modelId: string): void {
    this.clearIngestionInterval(modelId);
    this.setIngestionPercent(modelId, 100);
    this.setIngestingState(modelId, false);

    const next = new Map(this.ingestionPercentByModelId());
    next.delete(modelId);
    this.ingestionPercentByModelId.set(next);
  }

  private clearIngestionInterval(modelId: string): void {
    const existing = this.ingestionIntervals.get(modelId);
    if (!existing) {
      return;
    }

    clearInterval(existing);
    this.ingestionIntervals.delete(modelId);
  }

  private setIngestingState(modelId: string, ingesting: boolean): void {
    const next = new Set(this.ingestingModelIds());
    if (ingesting) {
      next.add(modelId);
    } else {
      next.delete(modelId);
    }
    this.ingestingModelIds.set(next);
  }

  private setIngestionPercent(modelId: string, percent: number): void {
    const next = new Map(this.ingestionPercentByModelId());
    next.set(modelId, Math.max(0, Math.min(100, percent)));
    this.ingestionPercentByModelId.set(next);
  }

  private scrollModelRowIntoView(modelId: string): void {
    const modelRow = this.hostElement.nativeElement.querySelector(
      this.getModelRowSelector(modelId)
    ) as HTMLElement | null;
    modelRow?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  private getModelRowSelector(modelId: string): string {
    const escapedModelId = modelId.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return `[data-model-row-id="${escapedModelId}"]`;
  }
}
