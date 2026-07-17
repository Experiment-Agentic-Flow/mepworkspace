import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, switchMap } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { FabuiPanelToolbarLayoutComponent, type ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';
import { ProjectModelsService } from '@hcworkspace/fabui/project-models/data-access';
import { IModel, SearchModelsRequest } from '@hcworkspace/fabui/project-models/models';
import { Viewer3DComponent } from '@hcworkspace/fabui/viewer3D/feature';

//--- one page fetches all project models; the loaded set is small, so a single large
//--- page comfortably covers any id the URL or the models panel reports as loaded.
const PROJECT_MODELS_REQUEST: SearchModelsRequest = {
  pagination: { pageIndex: 0, pageSize: 500 },
};

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  imports: [
    CommonModule,
    TranslocoModule,
    FabuiPanelToolbarLayoutComponent,
    Viewer3DComponent,
    ProjectModelsListComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './viewer-3d-page.component.html',
  styleUrls: ['./viewer-3d-page.component.scss'],
})
export class Viewer3DPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly modelsService = inject(ProjectModelsService);
  readonly projectId = toSignal(this.route.params.pipe(map((p) => p['projectId'] ?? null)), { initialValue: null });
  //--- modelId from URL query params - passed to project-models-list as initial loaded state
  readonly initialLoadedModelIds = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => {
        const raw = params.get('modelId') ?? '';
        return raw ? raw.split(',').filter(Boolean) : [];
      })
    ),
    { initialValue: [] as string[] }
  );

  toolbarTools = computed((): readonly ToolbarToolId[] =>
    //--- add all necessary tools here
    ['project-models', 'assemblies', 'work-packages', 'filter', 'bill-of-materials']
  );
  isPanelOpen = signal<boolean>(false);
  activeTool = signal<ToolbarToolId | null>(null);
  //--- Corsa model ids currently loaded in the viewer. Seeded from the URL (?modelId=)
  //--- so navigating straight to the viewer auto-loads, and updated by the models
  //--- panel's (loadedModelIdsChange) while it is open.
  readonly loadedModelIds = signal<string[]>([]);

  //--- All models for the project, fetched here (independent of the models panel) so the
  //--- viewer can resolve loaded ids to their TC context even when the panel is closed.
  private readonly projectModels = toSignal(
    toObservable(this.projectId).pipe(
      switchMap((id) =>
        id
          ? this.modelsService.searchModelsByProject(id, PROJECT_MODELS_REQUEST, 'viewer-3d-page').pipe(
              map((res) => res.data ?? []),
              catchError(() => of<IModel[]>([]))
            )
          : of<IModel[]>([])
      )
    ),
    { initialValue: [] as IModel[] }
  );

  //--- resolve the loaded Corsa ids to full IModel objects (source of the viewer's TC context)
  private readonly loadedModels = computed(() => {
    const ids = new Set(this.loadedModelIds());
    return this.projectModels().filter((m) => m.id != null && ids.has(m.id));
  });

  //--- TC project context + model ids the viewer needs, derived from the loaded models.
  //--- Every model in a project shares the same trimbleConnect, so the first is representative.
  readonly viewerTcProjectId = computed(() => this.loadedModels()[0]?.trimbleConnect?.projectId ?? null);
  readonly viewerRegion = computed(() => this.loadedModels()[0]?.trimbleConnect?.region ?? null);
  readonly viewerModelIds = computed(() =>
    this.loadedModels()
      .map((m) => m.modelId)
      .filter((id): id is string => id != null)
  );

  constructor() {
    //--- seed the loaded set from the URL (?modelId=) so navigating straight to the
    //--- viewer loads the model(s) without needing to open the models panel.
    effect(() => {
      const seed = this.initialLoadedModelIds();
      if (seed.length) {
        this.loadedModelIds.set(seed);
      }
    });
  }

  togglePanel(): void {
    this.isPanelOpen.set(!this.isPanelOpen());
  }

  openPanel(): void {
    this.isPanelOpen.set(true);
  }

  closePanel(): void {
    this.isPanelOpen.set(false);
    this.activeTool.set(null);
  }

  //--- handle tools behavior here (ex: open/close panel, tc interactions, etc.)
  onToolbarToolSelected(tool: { id: ToolbarToolId } | null): void {
    switch (tool?.id) {
      case 'project-models':
        this.activeTool.set('project-models');
        this.openPanel();
        break;
      case 'assemblies':
        this.activeTool.set('assemblies');
        this.openPanel();
        break;
      case 'work-packages':
        this.activeTool.set('work-packages');
        this.openPanel();
        break;
      case 'filter':
        this.activeTool.set('filter');
        this.openPanel();
        break;
      case 'bill-of-materials':
        this.activeTool.set('bill-of-materials');
        this.openPanel();
        break;
      default:
        this.activeTool.set(null);
        this.closePanel();
    }
  }
}
