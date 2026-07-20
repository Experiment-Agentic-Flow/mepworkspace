import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  OnDestroy,
  signal,
  computed,
  inject,
  input,
  output,
  effect,
  DestroyRef,
  ViewChild,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  WorkPackagesService,
  WorkPackageFilter,
  DueDateRange,
  PaginationOptions,
  CreateWorkPackagePayload,
  applyWorkPackageFilters,
  countActiveWorkPackageFilters,
  ShopStructureService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  WorkPackage,
  WorkPackageStatus,
  Material,
  canOpenWorkPackageFocusView,
  BOARD_FILTERABLE_STATUSES,
  DEFAULT_BOARD_STATUS_FILTERS,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { findRuntimeModelKeyForWorkPackageId } from '@hcworkspace/fabui-design/shared/data-access';
import { Project, Workshop } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  NavigationOriginService,
  WpCreationContextService,
  WpFocusContextService,
  WpFocusParentProjectRef,
  WpFocusReturnTarget,
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcSkeletonComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { MOBILE_BREAKPOINT, ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import { extractModusValue, FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { WorkPackagesFilterBarComponent, TimeframeFilterValue } from './filter-bar/work-packages-filter-bar.component';
import { WorkPackagesTableComponent } from './table/work-packages-table.component';
import { WorkPackagesBoardComponent } from './board/work-packages-board.component';
import { ReleaseToShopModalComponent } from './modals/release-to-shop-modal.component';
import { ManagePortionsModalComponent } from './modals/manage-portions-modal.component';
import { WorkPackagesToolbarPanelComponent } from './toolbar-panel/work-packages-toolbar-panel.component';
import {
  CreateWorkPackageFormData,
  CreatedFor3DEvent,
} from './create-panel/work-package-create-panel-content.component';

export type ViewMode = 'table' | 'board';

// Toolbar width constant (same as Projects page - compact static toolbar)
const TOOLBAR_WIDTH = 48;

@Component({
  selector: 'fabui-work-packages',
  standalone: true,
  imports: [
    CommonModule,
    WorkPackagesFilterBarComponent,
    WorkPackagesTableComponent,
    WorkPackagesBoardComponent,
    ReleaseToShopModalComponent,
    ManagePortionsModalComponent,
    WorkPackagesToolbarPanelComponent,
    ModalComponent,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ModusWcSkeletonComponent,
    ModusWcTextInputComponent,
  ],
  templateUrl: './work-packages.component.html',
  styleUrls: ['./work-packages.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesComponent implements OnInit, OnDestroy {
  @ViewChild(WorkPackagesTableComponent) private wpTable?: WorkPackagesTableComponent;
  private toolbarPanel = viewChild(WorkPackagesToolbarPanelComponent);

  private workPackagesService = inject(WorkPackagesService);
  private shopStructure = inject(ShopStructureService);
  private destroyRef = inject(DestroyRef);
  private toastService = inject(MepToastService);
  private router = inject(Router);
  private wpCreationContext = inject(WpCreationContextService);
  private navigationOrigin = inject(NavigationOriginService);
  private wpFocusContext = inject(WpFocusContextService);
  private featureVisibility = inject(FeatureVisibilityService);

  /** When set, filters work packages to this project only */
  readonly projectId = input<string | undefined>();

  /** Optional Trimble Connect project ID for the 3D flow when projectId is an internal ID */
  readonly trimbleConnectProjectId = input<string | undefined>();

  /** Pre-select project in create form when master list has a single project filter */
  readonly createDefaultProjectId = computed(() => {
    const ids = this.tableFilter().projectIds;
    return ids?.length === 1 ? ids[0] : undefined;
  });

  /**
   * When embedded (e.g. project details), pass Corsa project trimble mapping so WP→viewer
   * can use staging TC UUIDs without relying on WP-domain project mocks alone.
   */
  readonly focusParentProject = input<WpFocusParentProjectRef | undefined>();

  /** When true, hides the page header and toolbar panel for embedding in another page */
  readonly embedded = input<boolean>(false);

  /** Initial filter to apply on load (e.g. from dashboard metric card navigation) */
  readonly initialFilter = input<WorkPackageFilter | undefined>();

  /**
   * Live filter controlled by an embedding parent (e.g. project-details).
   * Changes are applied reactively and trigger a data reload.
   */
  readonly externalFilter = input<WorkPackageFilter | undefined>();

  /** Emitted when the embedded WP component wants to create a new WP (parent handles panel) */
  readonly createRequested = output<void>();

  /** Emitted when the embedded WP component wants to edit a WP (parent handles panel) */
  readonly editRequested = output<WorkPackage>();

  /** Emitted when embedded filter/search changes so the parent can keep wpFilter in sync */
  readonly embeddedFilterChange = output<WorkPackageFilter>();

  // Toolbar strip + sliding filter panel state
  toolbarPanelOpen = signal(false);
  toolbarPanelClosing = signal(false);
  toolbarPanelWidth = signal(340);
  toolbarWidth = TOOLBAR_WIDTH;

  /** Tracks whether the toolbar panel's active view is 'create' (for pressed state on header button) */
  createPanelOpen = signal(false);

  editingWorkPackage = signal<WorkPackage | null>(null);

  // Mobile viewport detection (for conditional margin application)
  isMobileViewport = signal(false);
  private mediaQuery?: MediaQueryList;
  private mediaQueryHandler?: (event: MediaQueryListEvent) => void;

  // View state
  viewMode = signal<ViewMode>('table');
  isFilterPanelOpen = signal(false);
  readonly boardFilterableStatuses = BOARD_FILTERABLE_STATUSES;

  // Per-view filter state (global page only; embedded uses externalFilter from parent)
  tableFilter = signal<WorkPackageFilter>({});
  tableSearchTerm = signal('');
  boardFilter = signal<WorkPackageFilter>({ statuses: [...DEFAULT_BOARD_STATUS_FILTERS] });
  boardSearchTerm = signal('');

  /** Status chips on the prioritization board — derived from boardFilter.statuses */
  readonly boardStatusFilters = computed(() => {
    const statuses = this.boardFilter().statuses ?? [];
    return statuses.filter((s): s is WorkPackageStatus =>
      (BOARD_FILTERABLE_STATUSES as readonly WorkPackageStatus[]).includes(s)
    );
  });

  /** True when no status chips are selected (show all board-filterable statuses). */
  readonly isAllBoardStatusFiltersActive = computed(() => this.boardStatusFilters().length === 0);

  /** Current timeframe preset for the board filter bar dropdown. */
  readonly boardTimeframeDueDateRange = computed((): DueDateRange | 'custom' | undefined => {
    const filter = this.boardFilter();
    if (filter.needByDateFrom || filter.needByDateTo) {
      return 'custom';
    }
    return filter.dueDateRange;
  });

  readonly activeFilter = computed(() => {
    if (this.embedded()) {
      return this.externalFilter() ?? {};
    }
    return this.viewMode() === 'board' ? this.boardFilter() : this.tableFilter();
  });

  readonly activeSearchTerm = computed(() => {
    if (this.embedded()) {
      return this.externalFilter()?.searchTerm ?? '';
    }
    return this.viewMode() === 'board' ? this.boardSearchTerm() : this.tableSearchTerm();
  });

  readonly filterScope = computed(() => {
    if (this.embedded()) {
      const pid = this.projectId();
      return pid ? `project-${pid}` : 'project-embedded';
    }
    return this.viewMode() === 'board' ? 'global-board' : 'global-table';
  });

  // Data signals
  workPackages = signal<WorkPackage[]>([]);
  projects = signal<Project[]>([]);
  workshops = signal<Workshop[]>([]);
  isLoading = signal(true); // Start true for skeleton on initial load
  isLoadingMore = signal(false); // For infinite scroll loading

  // Pagination
  currentPage = signal(1);
  pageSize = signal(25);
  totalCount = signal(0);
  totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()));

  // Filter state — tableFilter/boardFilter above; embedded uses externalFilter

  // Selection state
  selectedIds = signal<Set<string>>(new Set());
  isAllSelected = computed(() => {
    const packages = this.workPackages();
    const selected = this.selectedIds();
    return packages.length > 0 && packages.every((p) => selected.has(p.id));
  });
  selectedCount = computed(() => this.selectedIds().size);
  hasSelection = computed(() => this.selectedIds().size > 0);

  // Delete confirmation
  showDeleteModal = signal(false);
  deleteTarget = signal<WorkPackage | null>(null);

  // Bulk action modals
  showReleaseModal = signal(false);
  releaseModalPackages = signal<WorkPackage[]>([]);

  portionsModalWp = signal<WorkPackage | null>(null);
  showPortionsModal = signal(false);
  readonly portionsModalProject = computed(() => {
    const wp = this.portionsModalWp();
    if (!wp) return undefined;
    return this.projects().find((p) => p.id === wp.projectId);
  });

  // Add group modal
  showAddGroupModal = signal(false);
  addGroupTarget = signal<WorkPackage | null>(null);
  addGroupNameDraft = signal('');

  // Stats for bulk actions
  selectedDraftCount = computed(() => {
    const packages = this.workPackages();
    const selected = this.selectedIds();
    return packages.filter((p) => selected.has(p.id) && p.status === 'Draft').length;
  });

  // Count selected packages that can be released (not already released)
  selectedReleasableCount = computed(() => {
    const packages = this.workPackages();
    const selected = this.selectedIds();
    return packages.filter((p) => selected.has(p.id) && !p.isReleasedToShop).length;
  });

  // Count selected packages that are released (can be unreleased)
  selectedReleasedCount = computed(() => {
    const packages = this.workPackages();
    const selected = this.selectedIds();
    return packages.filter((p) => selected.has(p.id) && p.isReleasedToShop).length;
  });

  // Count active filters for the current view context
  activeFilterCount = computed(() => countActiveWorkPackageFilters(this.activeFilter()));

  readonly pageRightMarginPx = computed(() => {
    if (this.isMobileViewport()) return 0;
    if (this.embedded()) return 0;
    if (!this.showWorkPackagesToolbarPanel()) return 0;
    const panelWidth = this.toolbarPanelOpen() && !this.toolbarPanelClosing() ? this.toolbarPanelWidth() : 0;
    return this.toolbarWidth + panelWidth;
  });
  readonly showWorkPackagesBoardView = this.featureVisibility.isVisible('workPackagesBoardView');
  readonly showWorkPackagesReleaseToShop = this.featureVisibility.isVisible('workPackagesReleaseToShop');
  readonly showWorkPackagesToolbarPanel = this.featureVisibility.isVisible('workPackagesToolbarPanel');
  readonly showWorkPackagesCreate = this.featureVisibility.isVisible('workPackagesCreate');
  readonly showWorkPackagesFilterToolbar = this.featureVisibility.isVisible('workPackagesFilterToolbar');
  readonly showWorkPackagesTableView = this.featureVisibility.isVisible('workPackagesTableView');
  readonly showWorkPackagesFilterBar = this.featureVisibility.isVisible('workPackagesFilterBar');
  readonly showWorkPackagesSettingsToolbar = this.featureVisibility.isVisible('workPackagesSettingsToolbar');
  readonly showWorkPackagesEdit = this.featureVisibility.isVisible('workPackagesEdit');
  readonly showWorkPackagesDelete = this.featureVisibility.isVisible('workPackagesDelete');

  readonly isPrioritizeView = computed(() => this.viewMode() === 'board' && this.showWorkPackagesBoardView());

  readonly showCreateInCurrentView = computed(() => this.showWorkPackagesCreate() && !this.isPrioritizeView());

  constructor() {
    // React to externalFilter changes driven by an embedding parent (e.g. project-details filter panel).
    // Skip the first emission so ngOnInit's loadInitialData handles the very first load.
    let externalFilterInitialized = false;
    effect(
      () => {
        const ext = this.externalFilter();
        if (!externalFilterInitialized) {
          externalFilterInitialized = true;
          return;
        }
        if (ext !== undefined) {
          if (this.embedded()) {
            this.tableSearchTerm.set(ext.searchTerm ?? '');
          }
          this.currentPage.set(1);
          this.loadWorkPackages();
        }
      },
      { allowSignalWrites: true }
    );

    effect(
      () => {
        if (!this.showWorkPackagesBoardView() && this.viewMode() === 'board') {
          this.viewMode.set('table');
        }
        if (!this.showWorkPackagesTableView() && this.viewMode() === 'table') {
          if (this.showWorkPackagesBoardView()) {
            this.viewMode.set('board');
          }
        }
      },
      { allowSignalWrites: true }
    );
  }

  ngOnInit(): void {
    this.initMobileDetection();
    const initial = this.initialFilter();
    if (initial) {
      this.tableFilter.set(initial);
      if (initial.searchTerm) {
        this.tableSearchTerm.set(initial.searchTerm);
      }
    }
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    // Clean up media query listener
    if (this.mediaQuery && this.mediaQueryHandler) {
      if (this.mediaQuery.removeEventListener) {
        this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      } else {
        this.mediaQuery.removeListener(this.mediaQueryHandler);
      }
    }
  }

  private initMobileDetection(): void {
    // Check initial state
    this.isMobileViewport.set(window.innerWidth <= MOBILE_BREAKPOINT);

    // Set up media query listener for responsive updates
    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.mediaQueryHandler = (event: MediaQueryListEvent) => {
      this.isMobileViewport.set(event.matches);
    };

    // Use addEventListener for better browser support
    if (this.mediaQuery.addEventListener) {
      this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
    } else {
      this.mediaQuery.addListener(this.mediaQueryHandler);
    }
  }

  private loadInitialData(): void {
    this.isLoading.set(true);

    // Load projects and workshops
    this.workPackagesService
      .getProjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((projects) => this.projects.set(projects));

    this.workPackagesService
      .getWorkshops()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((workshops) => this.workshops.set(workshops));

    // Load work packages
    this.loadWorkPackages();
  }

  private resolveTableFilter(): WorkPackageFilter {
    const base = this.embedded() ? (this.externalFilter() ?? {}) : this.tableFilter();
    const pid = this.projectId();
    return pid ? { ...base, projectId: pid } : base;
  }

  private buildFilter(): WorkPackageFilter {
    return this.resolveTableFilter();
  }

  private boardFilterContext() {
    const projects = this.projects();
    return {
      getProjectById: (id: string) => projects.find((p) => p.id === id),
      getWorkshopName: (slug: string) => this.shopStructure.getWorkshopName(slug),
      getWorkAreaName: (slug: string) => this.shopStructure.getWorkAreaName(slug),
    };
  }

  private filterNonDraftBoardPackages(filter: WorkPackageFilter): WorkPackage[] {
    return applyWorkPackageFilters(
      this.workPackagesService.workPackagesForBoard(),
      filter,
      this.boardFilterContext()
    ).filter((wp) => wp.status !== 'Draft');
  }

  private loadWorkPackages(): void {
    this.isLoading.set(true);

    const pagination: PaginationOptions = {
      page: this.currentPage(),
      pageSize: this.pageSize(),
    };

    this.workPackagesService
      .getWorkPackagesPaginated(this.buildFilter(), pagination)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        this.workPackages.set(response.data);
        this.totalCount.set(response.pagination.totalItems);
        this.isLoading.set(false);
      });
  }

  /**
   * Quick client-side check: does a newly created WP pass the current filter criteria?
   * Only checks the subset of filters that could realistically hide a freshly created WP.
   */
  private passesActiveFilters(wp: WorkPackage): boolean {
    const f = this.resolveTableFilter();
    const hasAnyFilter =
      f.projectIds?.length ||
      f.statuses?.length ||
      f.materials?.length ||
      f.tags?.length ||
      f.workshopSlugs?.length ||
      f.workAreaSlugs?.length ||
      f.searchTerm ||
      f.packageIdSearch ||
      f.dueDateRange ||
      f.needByDateFrom ||
      f.needByDateTo ||
      f.isReleasedToShop !== undefined ||
      f.isAssigned !== undefined;

    if (!hasAnyFilter) return true;

    if (f.projectIds?.length && !f.projectIds.includes(wp.projectId)) return false;
    if (f.statuses?.length && !f.statuses.includes(wp.status)) return false;
    if (f.materials?.length && !wp.materials.some((m) => f.materials!.includes(m))) return false;
    if (f.tags?.length && !wp.tags.some((t) => f.tags!.includes(t))) return false;
    if (f.workshopSlugs?.length && !wp.workshopAssignments.some((a) => f.workshopSlugs!.includes(a.workshopSlug)))
      return false;
    if (f.workAreaSlugs?.length && !wp.workAreaSlugs?.some((s) => f.workAreaSlugs!.includes(s))) return false;
    if (f.isReleasedToShop !== undefined && wp.isReleasedToShop !== f.isReleasedToShop) return false;
    if (f.isOnHold !== undefined && wp.isOnHold !== f.isOnHold) return false;
    if (f.isAtRisk !== undefined && wp.isAtRisk !== f.isAtRisk) return false;
    if (f.isAssigned !== undefined) {
      const assigned = (wp.workAreaSlugs?.length ?? 0) > 0 || wp.workshopAssignments.length > 0;
      if (f.isAssigned !== assigned) return false;
    }

    return true;
  }

  /** Board uses non-Draft WPs filtered by the full boardFilter (status chips + side panel). */
  boardWorkPackages = computed(() => this.filterNonDraftBoardPackages(this.boardFilter()));

  /** Non-Draft WPs matching board filters except status (denominator for "X of Y"). */
  boardWorkPackagesTotal = computed(() => {
    const { statuses: _statuses, ...withoutStatus } = this.boardFilter();
    return this.filterNonDraftBoardPackages(withoutStatus).length;
  });

  // ============================================
  // VIEW MODE
  // ============================================

  onViewModeChange(mode: ViewMode): void {
    if (mode === 'board' && !this.showWorkPackagesBoardView()) return;
    if (mode === 'board') {
      if (this.createPanelOpen()) {
        this.toolbarPanel()?.close();
      }
    }
    this.viewMode.set(mode);
    // Clear selection when switching views
    this.clearSelection();
  }

  selectAllBoardStatusFilters(): void {
    this.boardFilter.update((f) => ({ ...f, statuses: undefined }));
  }

  toggleBoardStatusFilter(status: WorkPackageStatus): void {
    if (!(BOARD_FILTERABLE_STATUSES as readonly WorkPackageStatus[]).includes(status)) {
      return;
    }
    this.boardFilter.update((f) => {
      const current = (f.statuses ?? []).filter((s): s is WorkPackageStatus =>
        (BOARD_FILTERABLE_STATUSES as readonly WorkPackageStatus[]).includes(s)
      );
      const next = current.includes(status) ? current.filter((s) => s !== status) : [...current, status];
      return { ...f, statuses: next.length > 0 ? next : undefined };
    });
  }

  toggleFilterPanel(): void {
    this.isFilterPanelOpen.update((open) => !open);
  }

  // ============================================
  // FILTERING
  // ============================================

  onSearchChange(term: string): void {
    if (this.embedded()) {
      const newFilter: WorkPackageFilter = {
        ...(this.externalFilter() ?? {}),
        searchTerm: term || undefined,
      };
      this.tableSearchTerm.set(term);
      this.embeddedFilterChange.emit(newFilter);
      return;
    }

    if (this.viewMode() === 'board') {
      this.boardSearchTerm.set(term);
      this.boardFilter.update((f) => ({ ...f, searchTerm: term || undefined }));
      return;
    }

    this.tableSearchTerm.set(term);
    this.tableFilter.update((f) => ({ ...f, searchTerm: term || undefined }));
    this.currentPage.set(1);
    this.loadWorkPackages();
  }

  onFilterChange(newFilter: WorkPackageFilter): void {
    if (this.viewMode() === 'board') {
      this.boardFilter.set(newFilter);
      if (newFilter.searchTerm !== undefined) {
        this.boardSearchTerm.set(newFilter.searchTerm ?? '');
      }
      return;
    }

    this.tableFilter.set(newFilter);
    if (newFilter.searchTerm !== undefined) {
      this.tableSearchTerm.set(newFilter.searchTerm ?? '');
    }
    this.currentPage.set(1);
    this.loadWorkPackages();
  }

  onTimeframeChange(range: TimeframeFilterValue): void {
    if (range === 'custom') {
      this.toolbarPanel()?.openFiltersAtDueDate();
      return;
    }

    this.boardFilter.update((filter) => ({
      ...filter,
      dueDateRange: range ?? undefined,
      needByDateFrom: range ? null : undefined,
      needByDateTo: range ? null : undefined,
    }));
  }

  clearFilters(): void {
    if (this.viewMode() === 'board') {
      this.boardFilter.set({});
      this.boardSearchTerm.set('');
      return;
    }

    this.tableFilter.set({});
    this.tableSearchTerm.set('');
    this.currentPage.set(1);
    this.loadWorkPackages();
  }

  // ============================================
  // TOOLBAR PANEL
  // ============================================

  onToolbarPanelOpened(): void {
    this.toolbarPanelClosing.set(false);
    this.toolbarPanelOpen.set(true);
    this.createPanelOpen.set(this.toolbarPanel()?.activeView() === 'create');
    this.scheduleTableLayoutRefresh();
  }

  onToolbarPanelClosing(): void {
    // Start page shift immediately when panel begins closing.
    this.toolbarPanelClosing.set(true);
    this.toolbarPanelOpen.set(false);
  }

  onToolbarPanelClosed(): void {
    this.toolbarPanelClosing.set(false);
    this.toolbarPanelOpen.set(false);
    this.createPanelOpen.set(false);
    this.scheduleTableLayoutRefresh();
  }

  onToolbarPanelResizeChanged(event: { width?: number; height?: number; layout: string }): void {
    if (event.width) {
      this.toolbarPanelWidth.set(event.width);
    }
    this.scheduleTableLayoutRefresh();
  }

  private scheduleTableLayoutRefresh(): void {
    // Run after margin transition so DX measures the scroll container, not squeezed columns
    setTimeout(() => this.wpTable?.refreshLayout(), 220);
  }

  // ============================================
  // WORK PACKAGE CREATE (via toolbar panel)
  // ============================================

  onWpCreateCancelled(): void {
    this.editingWorkPackage.set(null);
    this.createPanelOpen.set(false);
  }

  // ============================================
  // PAGINATION
  // ============================================

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadWorkPackages();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
    this.loadWorkPackages();
  }

  onLoadMore(): void {
    if (this.isLoading() || this.isLoadingMore()) return;

    // Check if there are more items to load
    if (this.workPackages().length >= this.totalCount()) return;

    // Load next page and append to existing data
    this.currentPage.update((p) => p + 1);
    this.loadMoreWorkPackages();
  }

  private loadMoreWorkPackages(): void {
    this.isLoadingMore.set(true);

    const pagination = {
      page: this.currentPage(),
      pageSize: this.pageSize(),
    };

    this.workPackagesService
      .getWorkPackagesPaginated(this.buildFilter(), pagination)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => {
        this.workPackages.update((existing) => [...existing, ...response.data]);
        this.totalCount.set(response.pagination.totalItems);
        this.isLoadingMore.set(false);
      });
  }

  // ============================================
  // SELECTION
  // ============================================

  onSelectionChange(ids: Set<string>): void {
    this.selectedIds.set(ids);
  }

  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      this.clearSelection();
    } else {
      const allIds = new Set(this.workPackages().map((p) => p.id));
      this.selectedIds.set(allIds);
    }
  }

  clearSelection(): void {
    this.selectedIds.set(new Set());
  }

  // ============================================
  // BULK ACTIONS
  // ============================================

  onReleaseToShop(): void {
    if (!this.showWorkPackagesReleaseToShop()) return;
    const packages = this.workPackages();
    const selected = this.selectedIds();
    const selectedPackages = packages.filter((p) => selected.has(p.id));

    this.releaseModalPackages.set(selectedPackages);
    this.showReleaseModal.set(true);
  }

  onConfirmRelease(ids: string[]): void {
    if (!this.showWorkPackagesReleaseToShop()) return;
    this.workPackagesService
      .releaseToShopAndAutoAssign(ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.showReleaseModal.set(false);
        this.clearSelection();
        this.loadWorkPackages();

        if (result.successCount > 0) {
          const parts: string[] = [
            `Released ${result.successCount} package(s) to shop`,
            `${result.autoAssignedCount} auto-assigned`,
          ];
          if (result.unassignedCount > 0) {
            parts.push(`${result.unassignedCount} to Unassigned`);
          }
          if (result.skippedCount > 0) {
            parts.push(`${result.skippedCount} skipped`);
          }
          this.toastService.success(parts.join(' · '));
        } else if (result.skippedCount > 0) {
          this.toastService.warning(`No packages released. ${result.skippedCount} package(s) skipped.`);
        }
      });
  }

  onCancelRelease(): void {
    this.showReleaseModal.set(false);
  }

  onPutOnHold(): void {
    const ids = Array.from(this.selectedIds());

    this.workPackagesService
      .putOnHold(ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.clearSelection();
        this.loadWorkPackages();

        if (result.successCount > 0) {
          this.toastService.success(`Put ${result.successCount} package(s) on hold`);
        }
      });
  }

  onUnreleaseFromShop(): void {
    if (!this.showWorkPackagesReleaseToShop()) return;
    const ids = Array.from(this.selectedIds());

    this.workPackagesService
      .unreleaseFromShop(ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        this.clearSelection();
        this.loadWorkPackages();

        if (result.successCount > 0) {
          this.toastService.success(`Unreleased ${result.successCount} package(s) from shop`);
        }
      });
  }

  // ============================================
  // INDIVIDUAL ACTIONS
  // ============================================

  onStatusChange(event: { id: string; status: WorkPackageStatus }): void {
    this.workPackagesService
      .updateStatus(event.id, event.status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadWorkPackages();
      });
  }

  onPriorityChange(event: { workAreaSlug: string; orderedIds: string[] } | { id: string; priority: number }): void {
    if ('orderedIds' in event) {
      this.workPackagesService
        .reorderPrioritiesInWorkArea(event.workAreaSlug, event.orderedIds)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe();
      return;
    }

    this.workPackagesService
      .updatePriority(event.id, event.priority)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadWorkPackages();
      });
  }

  onWorkshopChange(event: { id: string; workshopSlug: string }): void {
    this.workPackagesService
      .assignToWorkshop(event.id, [event.workshopSlug])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadWorkPackages();
      });
  }

  onWorkAreaChange(event: { id: string; workAreaSlug?: string }): void {
    const slugs = event.workAreaSlug ? [event.workAreaSlug] : [];
    this.workPackagesService
      .assignToWorkArea(event.id, slugs)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.loadWorkPackages();
      });
  }

  onEstimatedHoursChange(event: { id: string; workAreaSlug?: string; hours: number }): void {
    this.workPackagesService
      .updateEstimatedHours(event.id, event.workAreaSlug, event.hours)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  onShowColumnChooser(): void {
    this.wpTable?.showColumnChooser();
  }

  onCreateWorkPackage(): void {
    if (!this.showWorkPackagesCreate()) return;
    if (this.embedded()) {
      this.editingWorkPackage.set(null);
      this.createRequested.emit();
      return;
    }

    const panel = this.toolbarPanel();
    if (!panel) return;

    if (panel.isOpen() && panel.activeView() === 'create' && !this.editingWorkPackage()) {
      panel.close();
      this.createPanelOpen.set(false);
      return;
    }

    this.editingWorkPackage.set(null);
    this.createPanelOpen.set(true);
    panel.reopenCreate();
  }

  onEditWorkPackage(wp: WorkPackage): void {
    this.editingWorkPackage.set(wp);

    if (this.embedded()) {
      this.editRequested.emit(wp);
      return;
    }

    const panel = this.toolbarPanel();
    if (!panel) return;
    this.createPanelOpen.set(true);
    panel.reopenCreate();
  }

  onAddGroupToWorkPackage(wp: WorkPackage): void {
    this.addGroupTarget.set(wp);
    this.addGroupNameDraft.set('');
    this.showAddGroupModal.set(true);
  }

  onAddGroupNameInput(event: CustomEvent<string> | Event): void {
    this.addGroupNameDraft.set(extractModusValue(event));
  }

  onAddGroupConfirm(): void {
    const wp = this.addGroupTarget();
    const name = this.addGroupNameDraft().trim();
    if (!wp || !name) return;

    this.showAddGroupModal.set(false);
    this.workPackagesService
      .createWorkPackageGroup(wp.id, { name })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.addGroupTarget.set(null);
        this.loadWorkPackages();
        this.toastService.success(`Group "${name}" added to ${wp.packageId}`);
      });
  }

  onAddGroupCancel(): void {
    this.showAddGroupModal.set(false);
    this.addGroupTarget.set(null);
    this.addGroupNameDraft.set('');
  }

  onWorkPackageUpdated(event: { id: string; data: CreateWorkPackageFormData }): void {
    this.workPackagesService
      .updateWorkPackage(event.id, {
        name: event.data.name,
        status: event.data.status,
        dueDate: event.data.dueDate,
        vdcDueDate: event.data.vdcDueDate || undefined,
        fabricationStartDate: event.data.fabricationStartDate || undefined,
        description: event.data.description,
        tags: event.data.tags,
        workshopSlug: event.data.workshopSlug,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updated) => {
        this.toolbarPanel()?.close();
        this.editingWorkPackage.set(null);
        this.loadWorkPackages();

        if (updated) {
          this.toastService.success(`Work package "${updated.name}" updated`);
        }
      });
  }

  readonly deleteHasRestrictions = computed(() => {
    const wp = this.deleteTarget();
    if (!wp) return false;
    return wp.assemblyCount > 0 || wp.isReleasedToShop;
  });

  readonly deleteRestrictionMessage = computed(() => {
    const wp = this.deleteTarget();
    if (!wp) return '';
    const reasons: string[] = [];
    if (wp.assemblyCount > 0) {
      reasons.push(`has ${wp.assemblyCount} assembly${wp.assemblyCount > 1 ? 'ies' : ''}`);
    }
    if (wp.isReleasedToShop) {
      reasons.push('has been released to shop');
    }
    return reasons.length > 0
      ? `This work package ${reasons.join(' and ')}. Deleting it may cause data inconsistencies.`
      : '';
  });

  onDeleteWorkPackage(wp: WorkPackage): void {
    this.deleteTarget.set(wp);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete(): void {
    const wp = this.deleteTarget();
    if (!wp) return;

    this.workPackagesService
      .deleteWorkPackage(wp.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((success) => {
        this.showDeleteModal.set(false);
        this.deleteTarget.set(null);

        if (success) {
          this.workPackages.update((existing) => existing.filter((p) => p.id !== wp.id));
          this.totalCount.update((n) => n - 1);
          this.toastService.success(`Work package "${wp.name}" deleted`);
        }
      });
  }

  onCancelDelete(): void {
    this.showDeleteModal.set(false);
    this.deleteTarget.set(null);
  }

  onWorkPackageCreated(formData: CreateWorkPackageFormData): void {
    const payload: CreateWorkPackagePayload = {
      projectId: formData.projectId,
      name: formData.name,
      status: formData.status,
      dueDate: formData.dueDate,
      vdcDueDate: formData.vdcDueDate || undefined,
      fabricationStartDate: formData.fabricationStartDate || undefined,
      description: formData.description || undefined,
      tags: formData.tags.length > 0 ? formData.tags : undefined,
      workshopSlug: formData.workshopSlug || undefined,
    };

    this.workPackagesService
      .createWorkPackage(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created) => {
        this.toolbarPanel()?.close();

        if (this.passesActiveFilters(created)) {
          this.toastService.success(`Work package "${created.name}" created`);
          this.workPackages.update((existing) => [created, ...existing]);
          this.totalCount.update((n) => n + 1);

          requestAnimationFrame(() => {
            setTimeout(() => this.wpTable?.scrollToWorkPackage(created.id));
          });
        } else {
          this.toastService.success(`Work package "${created.name}" created but hidden by active filters`);
          this.totalCount.update((n) => n + 1);
        }
      });
  }

  onWorkPackageCreatedFor3D(event: CreatedFor3DEvent): void {
    const payload: CreateWorkPackagePayload = {
      projectId: event.formData.projectId,
      name: event.formData.name,
      status: event.formData.status,
      dueDate: event.formData.dueDate,
      vdcDueDate: event.formData.vdcDueDate || undefined,
      fabricationStartDate: event.formData.fabricationStartDate || undefined,
      description: event.formData.description || undefined,
      tags: event.formData.tags.length > 0 ? event.formData.tags : undefined,
      workshopSlug: event.formData.workshopSlug || undefined,
    };

    this.workPackagesService
      .createWorkPackage(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created) => {
        this.toolbarPanel()?.close();

        this.wpCreationContext.setContext({
          wpId: created.id,
          wpName: created.name,
          trimbleConnectProjectId: event.trimbleConnectProjectId,
          modelId: event.modelId,
          modelName: event.modelName,
          dueDate: event.formData.dueDate,
          description: event.formData.description,
          status: event.formData.status,
          tags: event.formData.tags,
        });

        this.navigationOrigin.setReturnTarget(['/work-packages']);

        this.router.navigate(['/viewer-3d'], {
          queryParams: { wpContext: 'true' },
        });
      });
  }

  onEditPortions(wpId: string): void {
    const wp = this.workPackagesService.workPackages().find((p) => p.id === wpId);
    if (wp) {
      this.portionsModalWp.set(wp);
      this.showPortionsModal.set(true);
    }
  }

  onPortionsConfirm(): void {
    this.loadWorkPackages();
    this.showPortionsModal.set(false);
    this.portionsModalWp.set(null);
    this.toastService.success('Work package split updated');
  }

  onPortionsCancel(): void {
    this.showPortionsModal.set(false);
    this.portionsModalWp.set(null);
  }

  private resolveFocusParent(wp: WorkPackage): WpFocusParentProjectRef | undefined {
    const explicit = this.focusParentProject();
    if (explicit) return explicit;
    const proj = this.projects().find((p) => p.id === wp.projectId);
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

  private resolveFocusReturnTarget(): WpFocusReturnTarget {
    const projId = this.projectId();
    if (this.embedded() && projId) {
      return {
        commands: ['/projects', projId],
        queryParams: { tab: 'work-packages' },
      };
    }
    return { commands: ['/work-packages'] };
  }

  /** Row primary action: open Focus when the WP has model scope. */
  onWorkPackagePrimaryActivate(wp: WorkPackage): void {
    if (!canOpenWorkPackageFocusView(wp, findRuntimeModelKeyForWorkPackageId(wp.id))) {
      return;
    }
    // Split portions have ids like `<originalId>-S1`. The assembly store and seed data
    // only know the original id, so resolve to it for focus navigation.
    const focusWp = wp.isSplit && wp.splitFromId ? { ...wp, id: wp.splitFromId } : wp;
    this.wpFocusContext.navigateWorkPackageToFocusPage(
      focusWp,
      this.resolveFocusParent(wp),
      this.router,
      this.toastService,
      this.resolveFocusReturnTarget()
    );
  }
}
