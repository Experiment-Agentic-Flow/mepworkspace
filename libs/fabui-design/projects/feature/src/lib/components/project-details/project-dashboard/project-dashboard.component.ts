import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcIconComponent,
  ModusWcLoaderComponent,
  ModusWcProgressComponent,
  ModusWcCollapseComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ModelClassificationService,
  NewModelScanService,
  NEW_MODEL_SCAN_DURATION_MS,
  Project,
  ProjectStatus,
} from '@hcworkspace/fabui-design/shared/data-access';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { WorkPackage, STATUS_CONFIG, WorkPackageStatus, canOpenWorkPackageFocusView } from '@hcworkspace/fabui-design/work-packages/data-access';
import { findRuntimeModelKeyForWorkPackageId, findSeedForWorkPackageId } from '@hcworkspace/fabui-design/shared/data-access';

interface MetricTile {
  label: string;
  icon: string;
  colorClass: string;
}

export interface DashboardModel {
  id: string;
  name: string;
  fileType: string;
  size: number;
  thumbnailUrl?: string;
}

@Component({
  selector: 'fabui-project-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcIconComponent,
    ModusWcLoaderComponent,
    ModusWcProgressComponent,
    ModusWcCollapseComponent,
  ],
  templateUrl: './project-dashboard.component.html',
  styleUrls: ['./project-dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDashboardComponent {
  private readonly modelClassification = inject(ModelClassificationService);
  private readonly newModelScan = inject(NewModelScanService);
  private readonly featureVisibility = inject(FeatureVisibilityService);

  /** When true, emit {@link noNewModelsFound} after a simplified-ingestion fetch finds no candidates. */
  private pendingToastAfterFetch = false;

  constructor() {
    effect(() => {
      if (!this.simplifiedIngestion()) return;
      if (this.newModelScanState() !== 'scanned') return;
      if (!this.pendingToastAfterFetch) return;

      this.pendingToastAfterFetch = false;
      if (this.newSectionModels().length === 0) {
        this.noNewModelsFound.emit();
      }
    });
  }

  /** CSS var `--scan-duration` for progress bar (matches {@link NEW_MODEL_SCAN_DURATION_MS}). */
  readonly newModelScanDurationMs = NEW_MODEL_SCAN_DURATION_MS;

  project = input.required<Project>();
  progressPercentage = input.required<number>();
  totalWorkPackages = input.required<number>();
  completedWorkPackages = input.required<number>();
  activeWorkPackages = input.required<number>();
  teamMembers = input.required<number>();
  totalModels = input.required<number>();
  recentWorkPackages = input<WorkPackage[]>([]);
  models = input<DashboardModel[]>([]);
  loadingModels = input(false);
  /** Trimble Connect project UUID used to scope classification overrides. */
  tcProjectId = input<string | null>(null);

  openViewer = output<void>();
  openModel = output<DashboardModel>();
  viewAllWorkPackages = output<void>();
  noNewModelsFound = output<void>();
  /** Opens main viewer with soft WP focus (dashboard recent WP row). */
  openWorkPackageInViewer = output<WorkPackage>();

  readonly statusConfig = STATUS_CONFIG;
  readonly showViewer3d = this.featureVisibility.isVisible('viewer3d');
  readonly showDashboardStatusBanner = this.featureVisibility.isVisible('projectDetailsDashboardStatusBanner');
  readonly showProjectDashboardStats = this.featureVisibility.isVisible('projectDetailsDashboardStats');
  readonly showProjectDashboardWorkPackages = this.featureVisibility.isVisible('projectDetailsDashboardWorkPackages');
  readonly showProjectDashboard3dModels = this.featureVisibility.isVisible('projectDetailsDashboard3dModels');
  readonly simplifiedIngestion = this.featureVisibility.isVisible('viewerSimplifiedIngestion');

  readonly newSectionModels = computed(() => {
    void this.modelClassification.stateVersion();
    const pid = this.tcProjectId();
    return this.models().filter(
      (m) => this.modelClassification.getEffectiveClassification(pid, m.id, m.name) === 'new'
    );
  });

  readonly corsaSectionModels = computed(() => {
    void this.modelClassification.stateVersion();
    const pid = this.tcProjectId();
    return this.models().filter((m) => {
      const t = this.modelClassification.getEffectiveClassification(pid, m.id, m.name);
      return t === 'corsa' || (t === 'reference' && !this.simplifiedIngestion());
    });
  });

  readonly otherSectionModels = computed(() => {
    void this.modelClassification.stateVersion();
    const pid = this.tcProjectId();
    return this.models().filter((m) => {
      const t = this.modelClassification.getEffectiveClassification(pid, m.id, m.name);
      if (t === 'new' || t === 'corsa') return false;
      if (t === 'reference') return this.simplifiedIngestion();
      return true;
    });
  });

  readonly outdatedCorsaModels = computed(() => {
    void this.modelClassification.stateVersion();
    const pid = this.tcProjectId();
    return this.corsaSectionModels().filter((m) => this.modelClassification.isModelOutdated(pid, m.id, m.name));
  });

  readonly regularCorsaModels = computed(() => {
    void this.modelClassification.stateVersion();
    const pid = this.tcProjectId();
    return this.corsaSectionModels().filter((m) => !this.modelClassification.isModelOutdated(pid, m.id, m.name));
  });

  readonly outdatedOtherModels = computed(() => {
    void this.modelClassification.stateVersion();
    const pid = this.tcProjectId();
    return this.otherSectionModels().filter((m) => this.modelClassification.isModelOutdated(pid, m.id, m.name));
  });

  readonly otherSectionCollapsed = signal(true);

  readonly hasAnyModels = computed(
    () =>
      this.newSectionModels().length > 0 ||
      this.corsaSectionModels().length > 0 ||
      this.otherSectionModels().length > 0
  );

  /** Simulated Connect scan before showing "New model" rows (session-scoped per TC project). */
  readonly newModelScanState = computed(() => {
    const id = this.tcProjectId();
    return this.newModelScan.getState(id)();
  });

  readonly metricTiles: MetricTile[] = [
    { label: 'Progress', icon: 'bar_graph_line', colorClass: 'progress' },
    { label: 'Work Packages', icon: 'clipboard_actions', colorClass: 'info' },
    { label: 'Completed', icon: 'check_circle', colorClass: 'success' },
    { label: 'Team Members', icon: 'people_group', colorClass: 'team' },
  ];

  projectStatusClass = computed(() => {
    const status = this.project()?.status;
    if (status === ProjectStatus.OnHold) return 'status-on-hold';
    if (status === ProjectStatus.Completed) return 'status-completed';
    return 'status-active';
  });

  projectStatusLabel = computed(() => {
    const status = this.project()?.status;
    switch (status) {
      case ProjectStatus.Active:
        return 'In Progress';
      case ProjectStatus.OnHold:
        return 'On Hold';
      case ProjectStatus.Completed:
        return 'Completed';
      case ProjectStatus.Planning:
        return 'Planning';
      default:
        return 'Active';
    }
  });

  formatFileSize(bytes: number): string {
    if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(1)} GB`;
    if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
    if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
    return `${bytes} B`;
  }

  getFileExtension(name: string): string {
    const dot = name.lastIndexOf('.');
    return dot >= 0 ? name.substring(dot + 1).toUpperCase() : '';
  }

  /** Returns the CORSA / REF pill label for a model, or null for unclassified rows. */
  getClassificationBadge(model: DashboardModel): 'CORSA' | 'REF' | null {
    const t = this.modelClassification.getEffectiveClassification(this.tcProjectId(), model.id, model.name);
    if (t === 'corsa') return 'CORSA';
    if (t === 'reference' && !this.simplifiedIngestion()) return 'REF';
    return null;
  }

  getMetricValue(index: number): string {
    switch (index) {
      case 0:
        return `${this.progressPercentage()}%`;
      case 1:
        return `${this.totalWorkPackages()}`;
      case 2:
        return `${this.completedWorkPackages()}`;
      case 3:
        return `${this.teamMembers()}`;
      default:
        return '0';
    }
  }

  projectColor = computed(() => this.project()?.color ?? '#0063a3');

  isOverdue(wp: WorkPackage): boolean {
    if (!wp.needByDate || wp.status === 'Complete') return false;
    return new Date(wp.needByDate) < new Date();
  }

  onOpenViewer(): void {
    if (!this.showViewer3d()) return;
    this.openViewer.emit();
  }

  onOpenModel(model: DashboardModel): void {
    if (!this.showViewer3d()) return;
    this.openModel.emit(model);
  }

  onViewAllWorkPackages(): void {
    this.viewAllWorkPackages.emit();
  }

  onOpenWorkPackageInViewer(wp: WorkPackage): void {
    if (!this.canOpenFocusView(wp)) {
      return;
    }
    this.openWorkPackageInViewer.emit(wp);
  }

  canOpenFocusView(wp: WorkPackage): boolean {
    return canOpenWorkPackageFocusView(
      wp,
      findRuntimeModelKeyForWorkPackageId(wp.id),
      findSeedForWorkPackageId(wp.id) != null
    );
  }

  onFetchNewModels(): void {
    if (this.simplifiedIngestion()) {
      this.pendingToastAfterFetch = true;
    }
    this.newModelScan.startScan(this.tcProjectId());
  }
}
