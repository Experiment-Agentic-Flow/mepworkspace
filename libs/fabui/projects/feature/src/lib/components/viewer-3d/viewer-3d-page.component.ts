import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { featureScopeFactory } from '../../transloco.scope';
import {
  FabuiPanelToolbarLayoutComponent,
  FabuiModusWcModal,
  type ToolbarToolId,
} from '@hcworkspace/fabui/shared/common/ui';
import { ModusWcButton, ModusWcIcon, ModusWcSwitch } from '@trimble-oss/moduswebcomponents-angular';
import { AssemblyCreationFormComponent } from '@hcworkspace/fabui/assemblies/feature';
import {
  type IAssembly,
  type IAssemblyCreationDefaults,
  type ICreateAssemblyRequest,
  type IPatchAssemblyRequest,
  type ISearchAssembliesRequest,
} from '@hcworkspace/fabui/assemblies/models';
import { AssembliesFacade } from '@hcworkspace/fabui/assemblies/data-access';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';
import { Project } from '@hcworkspace/fabui/projects/models';
import { ProjectModelsListComponent } from '@hcworkspace/fabui/project-models/feature';
import { ProjectModelsService } from '@hcworkspace/fabui/project-models/data-access';
import { IModel, SearchModelsRequest } from '@hcworkspace/fabui/project-models/models';
import { Viewer3DComponent } from '@hcworkspace/fabui/bill-of-materials/feature';
import { BillOfMaterialsFacade, Fab3DSelectionRef } from '@hcworkspace/fabui/bill-of-materials/data-access';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { CommonModule } from '@angular/common';
// eslint-disable-next-line @nx/enforce-module-boundaries
import { BillOfMaterialsPanelComponent } from '../../../../../../bill-of-materials/feature/src/lib/components/bill-of-materials-panel/bill-of-materials-panel.component';
import { WorkPackageListPanelComponent } from './work-package-list-panel/work-package-list-panel.component';

interface SelectedPartItem {
  modelId: string;
  guid: string;
  entityId: number | null;
  partId: string | null;
  title: string;
  partTypeLabel: string;
  partIdLabel: string;
  rawMaterial: string | null;
  sizeLabel: string | null;
  lengthLabel: string | null;
  weightKg: number | null;
  bounds: Bounds3D | null;
}

interface Bounds3D {
  min: { x: number; y: number; z: number };
  max: { x: number; y: number; z: number };
}

//--- one page fetches all project models; the loaded set is small, so a single large
//--- page comfortably covers any id the URL or the models panel reports as loaded.
const PROJECT_MODELS_REQUEST: SearchModelsRequest = {
  pagination: { pageIndex: 0, pageSize: 500 },
};

@Component({
  selector: 'fabui-viewer-3d-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    TranslocoModule,
    FabuiPanelToolbarLayoutComponent,
    Viewer3DComponent,
    ProjectModelsListComponent,
    AssemblyCreationFormComponent,
    FabuiModusWcModal,
    ModusWcButton,
    ModusWcIcon,
    ModusWcSwitch,
    BillOfMaterialsPanelComponent,
    WorkPackageListPanelComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './viewer-3d-page.component.html',
  styleUrl: './viewer-3d-page.component.scss',
})
export class Viewer3DPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly modelsService = inject(ProjectModelsService);
  private readonly projectsFacade = inject(ProjectsFacade);
  private readonly assembliesFacade = inject(AssembliesFacade);
  private readonly viewer3DFacade = inject(BillOfMaterialsFacade);
  private readonly workPackagesFacade = inject(WorkPackagesFacade);
  private readonly toastService = inject(MepToastService);
  private readonly translocoService = inject(TranslocoService);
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

  readonly toolbarTools = computed((): readonly ToolbarToolId[] =>
    //--- add all necessary tools here
    ['project-models', 'assemblies', 'work-packages', 'filter', 'bill-of-materials']
  );
  readonly isPanelOpen = signal<boolean>(false);
  readonly activeTool = signal<ToolbarToolId | null>(null);
  /** True while the BOM grid is open in a detached popup window. */
  readonly isBomPanelDetached = signal<boolean>(false);
  readonly isAssembliesCreateFormVisible = signal<boolean>(false);
  readonly assemblyEditTarget = signal<IAssembly | null>(null);
  readonly showBoundingBox = signal<boolean>(false);
  readonly assembliesCreationDefaults = toSignal(this.assembliesFacade.creationDefaults$, {
    initialValue: null as IAssemblyCreationDefaults | null,
  });
  readonly assemblies = toSignal(this.assembliesFacade.assemblies$, {
    initialValue: [] as IAssembly[],
  });
  readonly assembliesLoading = toSignal(this.assembliesFacade.loading$, {
    initialValue: false,
  });
  readonly activeAssembly = toSignal(this.assembliesFacade.activeAssembly$, {
    initialValue: undefined as IAssembly | undefined,
  });
  readonly project = toSignal(this.projectsFacade.selectedProject$, {
    initialValue: null as Project | null,
  });
  readonly createAssemblyError = signal<string | null>(null);
  readonly selectionLoading = signal(false);
  readonly selectedParts = signal<SelectedPartItem[]>([]);
  private selectionRefreshRun = 0;
  /** GUIDs removed from the form without deselecting them in the viewer. */
  readonly excludedPartGuids = signal<ReadonlySet<string>>(new Set());
  /** Parts passed to the creation form — viewer selection minus locally-excluded items. */
  readonly formSelectedParts = computed(() => {
    const excluded = this.excludedPartGuids();
    return this.selectedParts().filter((part) => !excluded.has(part.guid));
  });
  //--- Corsa model ids currently loaded in the viewer. Seeded from the URL (?modelId=)
  //--- so navigating straight to the viewer auto-loads, and updated by the models
  //--- panel's (loadedModelIdsChange) while it is open.
  readonly loadedModelIds = signal<string[]>([]);

  private readonly selectionRefs = toSignal(this.viewer3DFacade.selection$, {
    initialValue: [] as Fab3DSelectionRef[],
  });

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

  readonly selectedCount = computed(() =>
    this.selectionRefs().reduce((count, selectionRef) => count + selectionRef.entities.length, 0)
  );

  //--- Use raw viewer count while parts are still loading (selectedParts is empty);
  //--- once loaded, use the form-filtered count so exclusions are reflected correctly.
  readonly formSelectedCount = computed(() => {
    if (this.selectedParts().length === 0) {
      return this.selectedCount();
    }
    return this.formSelectedParts().length;
  });

  readonly isFormVisible = computed(() => this.isAssembliesCreateFormVisible() || this.assemblyEditTarget() !== null);
  readonly showAssembliesList = computed(() => !this.isFormVisible());

  constructor() {
    //--- seed the loaded set from the URL (?modelId=) so navigating straight to the
    //--- viewer loads the model(s) without needing to open the models panel.
    effect(() => {
      const seed = this.initialLoadedModelIds();
      if (seed.length) {
        this.loadedModelIds.set(seed);
      }
    });

    effect(() => {
      void this.refreshSelectedParts(this.selectionRefs());
    });

    //--- reset form exclusions whenever the viewer selection changes so a fresh
    //--- selection starts with all parts visible in the form.
    effect(() => {
      this.selectionRefs();
      this.excludedPartGuids.set(new Set());
    });

    effect(() => {
      const selectedParts = this.formSelectedParts();
      const partIds = selectedParts.map((part) => part.partId).filter((partId): partId is string => !!partId);

      this.assembliesFacade.setSelectedParts(partIds);
    });

    effect(() => {
      const projectId = this.projectId();
      const selectedCount = this.selectedCount();

      if (!projectId || selectedCount === 0) {
        //--- don't hide when the edit form is open (no selection needed for editing)
        if (this.assemblyEditTarget() === null) {
          this.isAssembliesCreateFormVisible.set(false);
          this.assembliesFacade.exitCreationMode();
        }
      }
    });

    effect(() => {
      const projectId = this.projectId();
      if (!projectId) {
        return;
      }

      this.loadProjectData(projectId);
    });

    this.assembliesFacade.createAssemblyFailure$
      .pipe(takeUntilDestroyed())
      .subscribe(({ error }) => this.createAssemblyError.set(error));

    this.assembliesFacade.createAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(({ assembly }) => {
      this.hideAssembliesCreateForm();
      this.toastService.success(
        this.translocoService.translate('projects.viewer3d.toast.assemblyCreated', { name: assembly.name }),
        'toastSuccess-assemblyCreated'
      );
    });

    this.assembliesFacade.updateAssemblySuccess$.pipe(takeUntilDestroyed()).subscribe(({ assembly }) => {
      this.hideAssembliesCreateForm();
      this.toastService.success(
        this.translocoService.translate('projects.viewer3d.toast.assemblyUpdated', { name: assembly.name }),
        'toastSuccess-assemblyUpdated'
      );
    });

    this.assembliesFacade.updateAssemblyFailure$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.createAssemblyError.set(this.translocoService.translate('projects.viewer3d.errorModal.updateFailed'));
    });
  }

  dismissCreateAssemblyError(): void {
    this.createAssemblyError.set(null);
  }

  loadProjectData(projectId: string): void {
    const assembliesRequest: ISearchAssembliesRequest = {
      projectId,
      pagination: { pageIndex: 0, pageSize: 100 },
    };

    this.assembliesFacade.loadAssemblies(assembliesRequest, 'viewer-3d-page');
    this.workPackagesFacade.getWorkPackagesByProject(
      projectId,
      { pagination: { pageIndex: 0, pageSize: 500 } },
      'viewer-3d-page'
    );
    this.projectsFacade.getProjectById(projectId, 'viewer-3d-page');
  }

  openPanel(): void {
    this.isPanelOpen.set(true);
  }

  closePanel(): void {
    this.isPanelOpen.set(false);
    this.activeTool.set(null);
  }

  /**
   * Called when the BOM grid is detached to a popup window.
   * Deactivates the toolbar button and collapses the panel, but keeps the
   * BillOfMaterialsPanelComponent alive (via isBomPanelDetached) so the
   * BroadcastChannel can receive the PANEL_ATTACHED / PANEL_CLOSED message.
   */
  onBomPanelDetached(): void {
    this.isBomPanelDetached.set(true);
    this.activeTool.set(null);
    this.isPanelOpen.set(false);
  }

  /**
   * Called when the detached BOM window is closed or the user clicks Attach.
   * Re-opens the side panel with the BOM tool active.
   */
  onBomPanelAttached(): void {
    this.isBomPanelDetached.set(false);
    this.activeTool.set('bill-of-materials');
    this.isPanelOpen.set(true);
  }

  showAssembliesCreateForm(): void {
    this.isAssembliesCreateFormVisible.set(true);
    const projectId = this.projectId();
    if (projectId) {
      this.assembliesFacade.enterCreationMode();
      this.assembliesFacade.getCreationDefaults(projectId);
    }
  }

  hideAssembliesCreateForm(): void {
    this.isAssembliesCreateFormVisible.set(false);
    this.assemblyEditTarget.set(null);
    this.assembliesFacade.exitCreationMode();
    this.assembliesFacade.exitEditMode();
  }

  onAssembliesPanelClose(): void {
    if (this.isFormVisible()) {
      this.hideAssembliesCreateForm();
    } else {
      this.closePanel();
    }
  }

  onBoundingBoxToggle(event: Event | CustomEvent): void {
    const checked = (event as CustomEvent<{ checked?: boolean }>).detail?.checked ?? false;
    this.showBoundingBox.set(checked);
  }

  onRemoveSelectedPart(part: { modelId: string; guid: string }): void {
    this.excludedPartGuids.update((prev) => {
      const next = new Set(prev);
      next.add(part.guid);
      return next;
    });
  }

  onAssemblyFormSubmitted(request: ICreateAssemblyRequest | IPatchAssemblyRequest): void {
    if ('operations' in request) {
      const target = this.assemblyEditTarget();
      if (target) {
        this.assembliesFacade.updateAssembly(target.id, request, 'viewer-3d-page');
      }
      return;
    }

    this.assembliesFacade.createAssembly(request, 'viewer-3d-page');
  }

  onAssemblyPrefixChanged(prefix: string): void {
    const projectId = this.projectId();
    if (!projectId) {
      return;
    }

    this.assembliesFacade.getCreationDefaults(projectId, prefix || undefined, 'viewer-3d-page');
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

  onAssemblySelected(assembly: IAssembly): void {
    this.assemblyEditTarget.set(assembly);
    this.assembliesFacade.setActiveAssembly(assembly.id);
    this.assembliesFacade.enterEditMode(assembly.id);
  }

  private async refreshSelectedParts(selection: Fab3DSelectionRef[]): Promise<void> {
    const runId = ++this.selectionRefreshRun;

    if (selection.length === 0) {
      this.selectionLoading.set(false);
      this.selectedParts.set([]);
      return;
    }

    this.selectionLoading.set(true);

    const selectedEntities = selection.flatMap((selectionRef) =>
      selectionRef.entities.map((entity) => ({
        modelId: selectionRef.modelId,
        entityId: entity.entityId,
        guid: entity.guid,
      }))
    );

    try {
      const resolved = await Promise.all(
        selectedEntities.map(async (entity) => {
          const properties = await this.viewer3DFacade.getProperties(entity.modelId, entity.guid);
          const parts = this.flattenPropertyValues(properties);

          return {
            modelId: entity.modelId,
            guid: entity.guid,
            entityId: entity.entityId,
            partId: this.pickString(parts, ['partId', 'PartId', 'partid']) ?? null,
            title:
              this.pickString(parts, ['productName', 'name', 'description', 'productDescription']) ??
              this.pickString(parts, ['partType', 'category', 'familyName']) ??
              this.shortGuid(entity.guid),
            partTypeLabel:
              this.pickString(parts, ['partType', 'category', 'familyName']) ??
              this.translocoService.translate('projects.viewer3d.partTypeDefault'),
            partIdLabel:
              this.pickString(parts, ['partId', 'PartId', 'itemNumber', 'id']) ?? this.shortGuid(entity.guid),
            rawMaterial:
              this.pickString(parts, [
                'material',
                'Material',
                'materialName',
                'MaterialName',
                'materialSpecification',
                'MaterialSpecification',
                'structuralMaterial',
                'StructuralMaterial',
                'Structural Material',
                'corsaMaterial',
                'CorsaMaterial',
              ]) ?? null,
            sizeLabel: this.pickString(parts, ['size', 'nominalSize', 'diameter']) ?? null,
            lengthLabel: this.normalizeLengthLabel(this.pickString(parts, ['length', 'cutLength', 'Length'])),
            weightKg: this.pickNumber(parts, ['weight', 'Weight', 'unitWeight', 'mass']),
            bounds: this.extractBounds(properties),
          } satisfies SelectedPartItem;
        })
      );

      if (runId !== this.selectionRefreshRun) {
        return;
      }

      this.selectedParts.set(resolved);
      this.selectionLoading.set(false);
    } catch {
      if (runId === this.selectionRefreshRun) {
        this.selectionLoading.set(false);
      }
    }
  }

  private flattenPropertyValues(source: unknown): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    const stack: unknown[] = [source];
    const visited = new Set<object>();

    while (stack.length > 0) {
      const current = stack.pop();
      if (!current || typeof current !== 'object') {
        continue;
      }

      if (visited.has(current)) {
        continue;
      }
      visited.add(current);

      if (Array.isArray(current)) {
        for (const item of current) stack.push(item);
        continue;
      }

      const obj = current as Record<string, unknown>;

      // Handle IFC/Revit-style { name, value } or { name, displayValue } pairs.
      // These appear when property sets are serialised as arrays of descriptors
      // rather than plain key→value maps.
      const nameRaw = obj['name'] ?? obj['Name'];
      const valueRaw = obj['value'] ?? obj['displayValue'] ?? obj['Value'];
      if (typeof nameRaw === 'string' && nameRaw.trim() && this.isScalar(valueRaw)) {
        const name = nameRaw.trim();
        if (!(name in result)) {
          result[name] = valueRaw;
        }
      }

      for (const [key, value] of Object.entries(obj)) {
        if (!(key in result) && this.isScalar(value)) {
          result[key] = value;
          continue;
        }

        if (value && typeof value === 'object') {
          stack.push(value);
        }
      }
    }

    return result;
  }

  private pickString(source: Record<string, unknown>, keys: readonly string[]): string | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }

    return null;
  }

  private pickNumber(source: Record<string, unknown>, keys: readonly string[]): number | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }

      if (typeof value === 'string') {
        const parsed = Number.parseFloat(value.trim());
        if (Number.isFinite(parsed)) {
          return parsed;
        }
      }
    }

    return null;
  }

  private normalizeLengthLabel(value: string | null): string | null {
    if (!value) {
      return null;
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    if (/mm|cm|m|in|ft/i.test(trimmed)) {
      return trimmed;
    }

    const numeric = Number.parseFloat(trimmed);
    if (Number.isFinite(numeric)) {
      return `${numeric} mm`;
    }

    return trimmed;
  }

  private extractBounds(source: unknown): Bounds3D | null {
    const objects = this.flattenObjects(source);

    for (const obj of objects) {
      const minObj = obj['min'];
      const maxObj = obj['max'];

      if (this.isPoint3(minObj) && this.isPoint3(maxObj)) {
        return { min: minObj, max: maxObj };
      }

      const minX = this.getNumber(obj, ['minX', 'MinX']);
      const minY = this.getNumber(obj, ['minY', 'MinY']);
      const minZ = this.getNumber(obj, ['minZ', 'MinZ']);
      const maxX = this.getNumber(obj, ['maxX', 'MaxX']);
      const maxY = this.getNumber(obj, ['maxY', 'MaxY']);
      const maxZ = this.getNumber(obj, ['maxZ', 'MaxZ']);

      if (minX !== null && minY !== null && minZ !== null && maxX !== null && maxY !== null && maxZ !== null) {
        return {
          min: { x: minX, y: minY, z: minZ },
          max: { x: maxX, y: maxY, z: maxZ },
        };
      }
    }

    return null;
  }

  private flattenObjects(source: unknown): Record<string, unknown>[] {
    const result: Record<string, unknown>[] = [];
    const stack: unknown[] = [source];
    const visited = new Set<object>();

    while (stack.length > 0) {
      const current = stack.pop();
      if (!current || typeof current !== 'object') {
        continue;
      }

      if (visited.has(current)) {
        continue;
      }
      visited.add(current);

      if (Array.isArray(current)) {
        for (const item of current) {
          stack.push(item);
        }
        continue;
      }

      const objectValue = current as Record<string, unknown>;
      result.push(objectValue);

      for (const value of Object.values(objectValue)) {
        if (value && typeof value === 'object') {
          stack.push(value);
        }
      }
    }

    return result;
  }

  private getNumber(source: Record<string, unknown>, keys: readonly string[]): number | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        return value;
      }
    }

    return null;
  }

  private isPoint3(value: unknown): value is { x: number; y: number; z: number } {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const point = value as Record<string, unknown>;
    return typeof point['x'] === 'number' && typeof point['y'] === 'number' && typeof point['z'] === 'number';
  }

  private shortGuid(guid: string): string {
    const trimmed = guid.trim();
    if (trimmed.length <= 10) {
      return trimmed;
    }

    return `…${trimmed.slice(-8)}`;
  }

  private isScalar(value: unknown): value is string | number | boolean {
    return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
  }
}
