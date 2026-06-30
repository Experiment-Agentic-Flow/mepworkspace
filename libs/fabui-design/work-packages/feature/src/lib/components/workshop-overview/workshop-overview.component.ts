import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ModusWcIconComponent,
  ModusWcSelectComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  AssemblyFacade,
  finalizeModelWpSeedForPanel,
  findRuntimeModelKeyForWorkPackageId,
  findSeedForWorkPackageId,
  IFabItem,
  MODEL_WP_SEED,
  ModelWpSeed,
  resolveModelWpSeed,
  WpFocusContextService,
  WpFocusParentProjectRef,
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  canOpenWorkPackageFocusView,
  Project,
  ShopStructureService,
  WorkPackage,
  WorkPackagesService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { CheckpointService, StatusRollupService, WorkPackageShopStatus } from '@hcworkspace/fabui-design/shop-floor/data-access';
import { WorkPackageDepartmentStatusComponent } from '../work-packages/shared/work-package-department-status.component';
import { extractModusValue, FeatureVisibilityService, formatDateCompact } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

export type DueUrgency = 'overdue' | 'urgent' | 'normal' | null;

export type WorkshopShopStatusFilter = 'all' | WorkPackageShopStatus;

export interface WorkshopOverviewAssemblyRow {
  id: string;
  name: string;
  checkpointName: string;
  status: string;
}

export interface WorkshopOverviewRow {
  workPackage: WorkPackage;
  bottleneck: boolean;
  projectColor: string;
  projectName: string | null;
  dueDate: Date | string | null;
  dueLabel: string | null;
  dueUrgency: DueUrgency;
}

const DEFAULT_PROJECT_COLOR = '#6a6e79';

@Component({
  selector: 'fabui-workshop-overview',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcIconComponent,
    ModusWcSelectComponent,
    ModusWcTextInputComponent,
    WorkPackageDepartmentStatusComponent,
  ],
  templateUrl: './workshop-overview.component.html',
  styleUrl: './workshop-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkshopOverviewComponent {
  private readonly wpService = inject(WorkPackagesService);
  private readonly shopStructure = inject(ShopStructureService);
  private readonly rollup = inject(StatusRollupService);
  private readonly checkpointService = inject(CheckpointService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly wpFocusContext = inject(WpFocusContextService);
  private readonly router = inject(Router);
  private readonly toast = inject(MepToastService);
  private readonly featureVisibility = inject(FeatureVisibilityService);

  private readonly allAssemblies = toSignal(this.assemblyFacade.allAssemblies$, { initialValue: [] });
  private readonly modelItems = toSignal(this.assemblyFacade.modelItems$, { initialValue: [] as IFabItem[] });
  private readonly fabricationInitialized = toSignal(this.assemblyFacade.fabricationDataInitialized$, {
    initialValue: false,
  });

  readonly showFilters = this.featureVisibility.isVisible('workshopOverviewFilters');
  readonly showBottlenecks = this.featureVisibility.isVisible('workshopOverviewBottlenecks');
  readonly showDetailPanel = this.featureVisibility.isVisible('workshopOverviewDetailPanel');

  workshopSlug = signal('all');
  searchTerm = signal('');
  shopStatusFilter = signal<WorkshopShopStatusFilter>('all');
  expandedId = signal<string | null>(null);

  readonly shopStatusOptions: { value: WorkshopShopStatusFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'queued', label: 'Queued' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'on-hold', label: 'On Hold' },
  ];

  readonly workshopOptions = computed(() => [
    { value: 'all', label: 'All workshops' },
    ...this.shopStructure.workshops().map((ws) => ({ value: ws.slug, label: ws.name })),
  ]);

  readonly rows = computed<WorkshopOverviewRow[]>(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const slug = this.workshopSlug();
    const statusFilter = this.shopStatusFilter();
    return this.wpService
      .workPackages()
      .filter((wp) => wp.isReleasedToShop)
      .filter((wp) => (slug === 'all' ? true : wp.workshopAssignments.some((a) => a.workshopSlug === slug)))
      .filter((wp) =>
        statusFilter === 'all' ? true : this.rollup.getWorkPackageShopStatus(wp) === statusFilter
      )
      .filter((wp) =>
        term.length === 0
          ? true
          : wp.name.toLowerCase().includes(term) || wp.packageId.toLowerCase().includes(term)
      )
      .map((wp) => {
        const project = this.wpService.getProjectById(wp.projectId);
        const dueInfo = this.computeDueInfo(wp);
        return {
          workPackage: wp,
          bottleneck: this.rollup.isBottleneck(wp),
          projectColor: project?.color ?? DEFAULT_PROJECT_COLOR,
          projectName: project?.name ?? null,
          dueDate: dueInfo.dueDate,
          dueLabel: dueInfo.label,
          dueUrgency: dueInfo.urgency,
        };
      });
  });

  onWorkshopChange(event: CustomEvent<string> | Event): void {
    this.workshopSlug.set(extractModusValue(event) || 'all');
  }

  onSearchChange(event: CustomEvent<string> | Event): void {
    this.searchTerm.set(extractModusValue(event));
  }

  onShopStatusChange(value: WorkshopShopStatusFilter): void {
    this.shopStatusFilter.set(value);
  }

  toggleExpanded(workPackage: WorkPackage): void {
    this.expandedId.update((current) => (current === workPackage.id ? null : workPackage.id));
  }

  onCardClick(workPackage: WorkPackage): void {
    if (!this.showDetailPanel()) return;
    this.toggleExpanded(workPackage);
  }

  onCardEnterKey(workPackage: WorkPackage): void {
    if (!this.showDetailPanel()) return;
    this.toggleExpanded(workPackage);
  }

  onCardSpaceKey(event: KeyboardEvent, workPackage: WorkPackage): void {
    if (!this.showDetailPanel()) return;
    event.preventDefault();
    this.toggleExpanded(workPackage);
  }

  isExpanded(workPackageId: string): boolean {
    return this.expandedId() === workPackageId;
  }

  wpSecondaryLabel(wp: WorkPackage): string | null {
    const name = wp.name?.trim();
    if (!name || name === wp.packageId) return null;
    return name;
  }

  workAreaSlugs(wp: WorkPackage): string[] {
    return wp.workAreaSlugs ?? [];
  }

  getWorkAreaName(slug: string): string {
    return this.shopStructure.getWorkAreaName(slug);
  }

  getWorkAreaColor(slug: string): string {
    return this.shopStructure.getWorkAreaBySlug(slug)?.color ?? DEFAULT_PROJECT_COLOR;
  }

  getAssemblies(wp: WorkPackage): WorkshopOverviewAssemblyRow[] {
    const workAreaSlug = wp.workAreaSlugs?.[0];
    const workArea = workAreaSlug ? this.shopStructure.getWorkAreaBySlug(workAreaSlug) : undefined;

    return this.resolveAssemblyItemsForWp(wp).map((assembly) => {
      let checkpointName = '—';
      let status = 'Queued';

      if (workArea) {
        const checkpointId = this.checkpointService.getCurrentCheckpointForAssembly(assembly.id, workArea.id);
        if (checkpointId) {
          const checkpoint = this.checkpointService.checkpoints().find((cp) => cp.id === checkpointId);
          checkpointName = checkpoint?.name ?? checkpointId;
          status = this.checkpointService.getAssemblyStatus(assembly.id, checkpointId).status;
        }
      }

      return {
        id: assembly.id,
        name: assembly.name,
        checkpointName,
        status,
      };
    });
  }

  assemblyCountFor(wp: WorkPackage): number {
    const resolved = this.getAssemblies(wp).length;
    if (resolved > 0 || this.fabricationInitialized()) {
      return resolved;
    }
    return wp.assemblyCount;
  }

  private resolveAssemblyItemsForWp(wp: WorkPackage): IFabItem[] {
    const project = this.wpService.getProjectById(wp.projectId);
    const panelModelId = this.resolvePanelModelId(wp, project);
    const fromStore = this.filterStoreAssembliesForWp(wp, panelModelId);

    // Once the viewer has hydrated fabrication data, the NgRx store matches the WP panel.
    if (this.fabricationInitialized()) {
      return this.sortAssemblies(fromStore);
    }

    if (fromStore.length > 0) {
      return this.sortAssemblies(fromStore);
    }

    return this.sortAssemblies(this.hydratedSeedAssembliesForWp(wp, project, panelModelId));
  }

  private filterStoreAssembliesForWp(wp: WorkPackage, panelModelId?: string): IFabItem[] {
    return this.allAssemblies().filter((assembly) => {
      if (assembly.workPackageId !== wp.id) {
        return false;
      }
      if (!panelModelId || !assembly.modelInfo?.modelId) {
        return true;
      }
      return assembly.modelInfo.modelId === panelModelId;
    });
  }

  private sortAssemblies(assemblies: IFabItem[]): IFabItem[] {
    return [...assemblies].sort((a, b) => a.name.localeCompare(b.name));
  }

  private hydratedSeedAssembliesForWp(
    wp: WorkPackage,
    project: Project | undefined,
    panelModelId?: string
  ): IFabItem[] {
    const seed = this.findSeedForCorsaWorkPackage(wp, project);
    if (!seed) {
      return [];
    }

    const panelId = panelModelId ?? seed.trimbleFileId ?? seed.modelId;
    const resolved =
      resolveModelWpSeed(panelId, seed.modelFileName, project?.trimbleConnectProjectId) ?? seed;
    const hydrated = finalizeModelWpSeedForPanel(resolved, panelId);
    return hydrated.assemblies.filter((assembly) => assembly.workPackageId === wp.id);
  }

  private findSeedForCorsaWorkPackage(wp: WorkPackage, project?: Project): ModelWpSeed | undefined {
    const byProject = MODEL_WP_SEED.find(
      (seed) => seed.projectId === wp.projectId && seed.workPackages.some((row) => row.id === wp.id)
    );
    if (byProject) {
      return byProject;
    }
    return findSeedForWorkPackageId(wp.id, project?.trimbleConnectProjectId);
  }

  private resolvePanelModelId(wp: WorkPackage, project?: Project): string | undefined {
    const runtime = findRuntimeModelKeyForWorkPackageId(wp.id);
    if (runtime) {
      return runtime;
    }

    const tcId = project?.trimbleConnectProjectId;
    for (const model of this.modelItems()) {
      const modelId = model.modelInfo?.modelId ?? model.id;
      const seed = resolveModelWpSeed(modelId, model.name, tcId);
      if (seed?.projectId === wp.projectId) {
        return modelId;
      }
      if (seed?.workPackages.some((row) => row.id === wp.id)) {
        return modelId;
      }
    }

    const seed = this.findSeedForCorsaWorkPackage(wp, project);
    return seed?.trimbleFileId ?? seed?.modelId;
  }

  canOpenFocus(wp: WorkPackage): boolean {
    if (!this.featureVisibility.isVisible('focus')()) {
      return false;
    }
    return canOpenWorkPackageFocusView(
      wp,
      findRuntimeModelKeyForWorkPackageId(wp.id),
      !!this.findSeedForCorsaWorkPackage(wp, this.wpService.getProjectById(wp.projectId))
    );
  }

  openInFocus(wp: WorkPackage, event: Event): void {
    event.stopPropagation();
    if (!this.canOpenFocus(wp)) {
      return;
    }
    this.wpFocusContext.navigateWorkPackageToFocusPage(
      wp,
      this.resolveFocusParent(wp),
      this.router,
      this.toast,
      { commands: ['/workshop-overview'] }
    );
  }

  openAssemblyInFocus(wp: WorkPackage, assemblyId: string, event: Event): void {
    event.stopPropagation();
    if (!this.canOpenFocus(wp)) {
      return;
    }

    const assembly = this.resolveAssemblyItemsForWp(wp).find((item) => item.id === assemblyId);
    if (!assembly) {
      this.toast.warning('Assembly not found for this work package.');
      return;
    }

    this.wpFocusContext.navigateAssemblyToFocusPage(
      assembly,
      wp,
      this.resolveFocusParent(wp),
      this.router,
      this.toast,
      { commands: ['/workshop-overview'] }
    );
  }

  private resolveFocusParent(wp: WorkPackage): WpFocusParentProjectRef | undefined {
    const proj = this.wpService.getProjectById(wp.projectId);
    if (!proj) return undefined;
    return {
      id: proj.id,
      name: proj.name,
      trimbleConnectProjectName: proj.trimbleConnectProjectName,
      trimbleConnect: proj.trimbleConnectProjectId
        ? { projectId: proj.trimbleConnectProjectId, projectName: proj.trimbleConnectProjectName }
        : undefined,
    };
  }

  private computeDueInfo(wp: WorkPackage): {
    dueDate: Date | string | null;
    label: string | null;
    urgency: DueUrgency;
  } {
    const raw = wp.dueDate ?? wp.needByDate;
    if (!raw) {
      return { dueDate: null, label: null, urgency: null };
    }

    const due = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(due.getTime())) {
      return { dueDate: null, label: null, urgency: null };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDay = new Date(due);
    dueDay.setHours(0, 0, 0, 0);
    const diffDays = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);

    if (diffDays < 0) {
      return {
        dueDate: raw,
        label: `${Math.abs(diffDays)}d overdue`,
        urgency: 'overdue',
      };
    }
    if (diffDays === 0) {
      return { dueDate: raw, label: 'Due today', urgency: 'urgent' };
    }
    if (diffDays === 1) {
      return { dueDate: raw, label: 'Due tomorrow', urgency: 'urgent' };
    }
    if (diffDays <= 7) {
      return { dueDate: raw, label: formatDateCompact(raw), urgency: 'urgent' };
    }
    return { dueDate: raw, label: formatDateCompact(raw), urgency: 'normal' };
  }
}
