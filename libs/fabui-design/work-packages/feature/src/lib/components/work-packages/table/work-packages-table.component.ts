import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  ViewChild,
  computed,
  NgZone,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxDataGridModule, DxDataGridComponent } from 'devextreme-angular';
import {
  WorkPackage,
  WorkPackageStatus,
  ShopStructureService,
  STATUS_CONFIG,
  canOpenWorkPackageFocusView,
  isReleasedToShopStatus,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project, Workshop, WorkArea } from '@hcworkspace/fabui-design/work-packages/data-access';
import { findRuntimeModelKeyForWorkPackageId } from '@hcworkspace/fabui-design/shared/data-access';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import {
  ModusWcIconComponent,
  ModusWcButtonComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { WorkPackageProjectCellComponent } from './cells/work-package-project-cell.component';
import { WorkPackageMaterialsCellComponent } from './cells/work-package-materials-cell.component';
import { WorkPackageDepartmentStatusComponent } from '../shared/work-package-department-status.component';
import { WorkPackageTagsCellComponent } from './cells/work-package-tags-cell.component';
import { WorkPackageWorkshopsCellComponent } from './cells/work-package-workshops-cell.component';
import { WorkPackageWorkAreasCellComponent } from './cells/work-package-work-areas-cell.component';
import { WorkPackageGroupsCellComponent } from './cells/work-package-groups-cell.component';

@Component({
  selector: 'fabui-work-packages-table',
  standalone: true,
  imports: [
    CommonModule,
    DxDataGridModule,
    ModusWcIconComponent,
    ModusWcButtonComponent,
    WorkPackageProjectCellComponent,
    WorkPackageDepartmentStatusComponent,
    WorkPackageMaterialsCellComponent,
    WorkPackageTagsCellComponent,
    WorkPackageWorkshopsCellComponent,
    WorkPackageWorkAreasCellComponent,
    WorkPackageGroupsCellComponent,
  ],
  templateUrl: './work-packages-table.component.html',
  styleUrls: ['./work-packages-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesTableComponent implements AfterViewInit {
  readonly statusConfig = STATUS_CONFIG;

  private shopStructure = inject(ShopStructureService);
  private featureVisibility = inject(FeatureVisibilityService);
  private elRef = inject(ElementRef);
  private ngZone = inject(NgZone);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  @ViewChild('dataGrid', { static: false }) dataGrid!: DxDataGridComponent;

  // Data inputs
  readonly workPackages = input<WorkPackage[]>([]);
  readonly projects = input<Project[]>([]);
  readonly workshops = input<Workshop[]>([]);
  readonly workAreas = input<WorkArea[]>(this.shopStructure.allWorkAreas());
  readonly selectedIds = input<Set<string>>(new Set());
  readonly currentPage = input(1);
  readonly pageSize = input(25);
  readonly totalCount = input(0);

  // Display inputs
  readonly loading = input<boolean>(false);
  readonly loadingMore = input<boolean>(false);
  readonly hideProjectColumn = input<boolean>(false);
  readonly showCreateAction = input<boolean>(true);
  readonly showEditAction = input<boolean>(true);
  readonly showDeleteAction = input<boolean>(true);

  // Outputs matching the Modus table API
  readonly selectionChange = output<Set<string>>();
  readonly statusChange = output<{ id: string; status: WorkPackageStatus }>();
  readonly priorityChange = output<{ id: string; priority: number }>();
  readonly workshopChange = output<{ id: string; workshopSlug: string }>();
  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();
  readonly rowClick = output<WorkPackage>();
  readonly editClick = output<WorkPackage>();
  readonly deleteClick = output<WorkPackage>();
  readonly addGroupClick = output<WorkPackage>();
  readonly createClick = output<void>();

  readonly pageSizes = [25, 50, 100];
  readonly skeletonRows = Array.from({ length: 10 }, (_, i) => i);

  // Bump version when column defs/layout change or saved state becomes corrupt (e.g. 0-width scroll pane).
  readonly gridStorageKey = computed(() =>
    this.hideProjectColumn() ? 'wp-grid-project-v11' : 'wp-grid-master-v11'
  );

  // Highlighted row for scroll-to animation
  private highlightedWpId: string | null = null;
  private highlightTimer: ReturnType<typeof setTimeout> | null = null;

  // Floating action overlay state (fixed to visible table viewport, not grid scroll width)
  readonly hoveredRow = signal<WorkPackage | null>(null);
  readonly hoveredRowTop = signal(0);
  readonly hoveredRowRight = signal(0);
  readonly hoveredRowHeight = signal(0);
  private hoveredRowElement: HTMLElement | null = null;
  private floatingActionsHovered = false;
  private hideFloatingTimer: ReturnType<typeof setTimeout> | null = null;
  private floatingScrollTargets: HTMLElement[] = [];
  private readonly onFloatingScroll = () => this.updateFloatingOverlayPosition();

  // Project lookup map for fast access
  private projectsMap = computed(() => {
    const map = new Map<string, Project>();
    for (const p of this.projects()) {
      map.set(p.id, p);
    }
    return map;
  });

  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        this.setupHeaderHorizontalScroll();
        this.setupFloatingOverlayScrollSync();
      }, 500);
      this.setupLayoutResizeObserver();
    });
  }

  /** Refresh grid when the scroll container width changes (e.g. side panel open). */
  private setupLayoutResizeObserver(): void {
    const host = this.elRef.nativeElement as HTMLElement;
    const target = host.closest('.table-scroll-container') ?? host.parentElement;
    if (!target || typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver(() => {
      this.dataGrid?.instance?.updateDimensions();
      this.updateFloatingOverlayPosition();
    });
    this.resizeObserver.observe(target);
    this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
  }

  /**
   * Forwards horizontal wheel events from the header area to the grid's
   * scrollable content so users can scroll sideways while hovering the header.
   */
  private setupHeaderHorizontalScroll(): void {
    const host = this.elRef.nativeElement as HTMLElement;
    const header = host.querySelector('.dx-datagrid-headers') as HTMLElement;
    const scrollable = host.querySelector('.dx-datagrid-rowsview .dx-scrollable-container') as HTMLElement;
    if (!header || !scrollable) return;

    const onWheel = (e: WheelEvent) => {
      const delta = e.deltaX || e.deltaY;
      if (delta !== 0) {
        scrollable.scrollLeft += delta;
        e.preventDefault();
      }
    };

    header.addEventListener('wheel', onWheel, { passive: false });
    this.destroyRef.onDestroy(() => header.removeEventListener('wheel', onWheel));
  }

  /** Keep overlay aligned when the grid scrolls vertically or the page layout shifts. */
  private setupFloatingOverlayScrollSync(): void {
    const host = this.elRef.nativeElement as HTMLElement;
    const scrollContainer = host.closest('.table-scroll-container') as HTMLElement | null;
    const dxScrollable = host.querySelector(
      '.dx-datagrid-rowsview .dx-scrollable-container',
    ) as HTMLElement | null;

    this.floatingScrollTargets = [scrollContainer, dxScrollable].filter(
      (el): el is HTMLElement => el != null,
    );

    for (const el of this.floatingScrollTargets) {
      el.addEventListener('scroll', this.onFloatingScroll, { passive: true });
    }

    this.destroyRef.onDestroy(() => {
      for (const el of this.floatingScrollTargets) {
        el.removeEventListener('scroll', this.onFloatingScroll);
      }
      this.floatingScrollTargets = [];
    });
  }

  private getTableScrollContainer(): HTMLElement {
    const host = this.elRef.nativeElement as HTMLElement;
    return (host.closest('.table-scroll-container') ?? host.parentElement ?? host) as HTMLElement;
  }

  private updateFloatingOverlayPosition(): void {
    const rowEl = this.hoveredRowElement;
    if (!rowEl) return;

    const rowRect = rowEl.getBoundingClientRect();
    const containerRect = this.getTableScrollContainer().getBoundingClientRect();

    this.ngZone.run(() => {
      this.hoveredRowTop.set(rowRect.top);
      this.hoveredRowHeight.set(rowRect.height);
      this.hoveredRowRight.set(Math.max(0, window.innerWidth - containerRect.right));
      this.cdr.markForCheck();
    });
  }

  getProject(projectId: string): Project | undefined {
    return this.projectsMap().get(projectId);
  }

  getProjectColor(projectId: string): string {
    return this.getProject(projectId)?.color || '#6b7280';
  }

  getWorkshop(slug: string): Workshop | undefined {
    return this.workshops().find((w) => w.slug === slug);
  }

  canOpenFocusView(wp: WorkPackage): boolean {
    return this.featureVisibility.isVisible('focus')() && canOpenWorkPackageFocusView(wp, findRuntimeModelKeyForWorkPackageId(wp.id));
  }

  // DX event handlers
  onSelectionChanged(e: { selectedRowKeys: string[] }): void {
    this.selectionChange.emit(new Set(e.selectedRowKeys));
  }

  onRowClicked(e: { data?: WorkPackage; event?: Event }): void {
    const target = e.event?.target as HTMLElement | undefined;
    if (target?.closest('.dx-command-select') || target?.closest('.dx-select-checkbox')) {
      return;
    }
    if (e.data) {
      if (!this.canOpenFocusView(e.data)) {
        return;
      }
      this.rowClick.emit(e.data);
    }
  }

  onEditClick(wp: WorkPackage): void {
    this.editClick.emit(wp);
  }

  onDeleteClick(wp: WorkPackage): void {
    this.deleteClick.emit(wp);
  }

  onAddGroupClick(wp: WorkPackage): void {
    this.addGroupClick.emit(wp);
  }

  onCreateClick(): void {
    this.createClick.emit();
  }

  onPageIndexChange(pageIndex: number): void {
    this.pageChange.emit(pageIndex + 1);
  }

  onPageSizeChange(size: number): void {
    this.pageSizeChange.emit(size);
  }

  // Row prepared — attach hover listeners + highlight animation
  onRowPrepared(e: { rowType?: string; data?: WorkPackage; rowElement?: HTMLElement }): void {
    if (e.rowType !== 'data' || !e.data || !e.rowElement) return;

    if (e.data.id === this.highlightedWpId) {
      e.rowElement.classList.add('highlight-new');
    }

    if (!this.canOpenFocusView(e.data)) {
      e.rowElement.classList.add('row-no-focus');
    }

    const wp = e.data;
    const rowEl = e.rowElement;

    this.ngZone.runOutsideAngular(() => {
      rowEl.addEventListener('mouseenter', () => {
        if (this.hideFloatingTimer) {
          clearTimeout(this.hideFloatingTimer);
          this.hideFloatingTimer = null;
        }
        this.hoveredRowElement = rowEl;
        this.ngZone.run(() => {
          this.hoveredRow.set(wp);
          this.updateFloatingOverlayPosition();
        });
      });

      rowEl.addEventListener('mouseleave', () => {
        this.scheduleHideFloating();
      });
    });
  }

  onFloatingActionsEnter(): void {
    this.floatingActionsHovered = true;
    if (this.hideFloatingTimer) {
      clearTimeout(this.hideFloatingTimer);
      this.hideFloatingTimer = null;
    }
  }

  onFloatingActionsLeave(): void {
    this.floatingActionsHovered = false;
    this.scheduleHideFloating();
  }

  private scheduleHideFloating(): void {
    if (this.hideFloatingTimer) clearTimeout(this.hideFloatingTimer);
    this.hideFloatingTimer = setTimeout(() => {
      if (!this.floatingActionsHovered) {
        this.ngZone.run(() => {
          this.hoveredRow.set(null);
          this.hoveredRowElement = null;
          this.cdr.markForCheck();
        });
      }
    }, 80);
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '—';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  isPastDue(dueDate: Date | string | undefined): boolean {
    if (!dueDate) return false;
    const d = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
    return d < new Date();
  }

  showWorkflowStatus(wp: WorkPackage): boolean {
    return isReleasedToShopStatus(wp.status);
  }

  /**
   * Scrolls the grid to a specific work package row and briefly highlights it.
   */
  scrollToWorkPackage(wpId: string): void {
    if (this.highlightTimer) {
      clearTimeout(this.highlightTimer);
    }

    this.highlightedWpId = wpId;

    if (this.dataGrid?.instance) {
      this.dataGrid.instance.navigateToRow(wpId);
    }

    this.highlightTimer = setTimeout(() => {
      this.highlightedWpId = null;
      this.highlightTimer = null;
    }, 2500);
  }

  /**
   * Opens the DX built-in column chooser.
   */
  showColumnChooser(): void {
    this.dataGrid?.instance?.showColumnChooser();
  }

  /** Re-measure grid after the page layout changes (e.g. side panel open/close). */
  refreshLayout(): void {
    this.dataGrid?.instance?.updateDimensions();
  }
}
