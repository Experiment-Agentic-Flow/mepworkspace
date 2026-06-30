import {
  ChangeDetectionStrategy,
  Component,
  output,
  signal,
  computed,
  effect,
  HostListener,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcCheckboxComponent,
  ModusWcIconComponent,
  ModusWcLoaderComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { formatDate as formatDateHelper, isPastDue as isPastDueHelper } from '@hcworkspace/fabui-design/shared/util';
import {
  WorkPackage,
  WorkPackageStatus,
  STATUS_CONFIG,
  MATERIAL_COLORS,
  Material,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project, Workshop, WorkArea, ShopStructureService } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackageDepartmentStatusComponent } from '../shared/work-package-department-status.component';

@Component({
  selector: 'fabui-work-packages-modus-table',
  standalone: true,
  imports: [CommonModule, ModusWcCheckboxComponent, ModusWcIconComponent, ModusWcLoaderComponent, WorkPackageDepartmentStatusComponent],
  templateUrl: './work-packages-modus-table.component.html',
  styleUrls: ['./work-packages-modus-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesModusTableComponent {
  private elementRef = inject(ElementRef);
  private shopStructure = inject(ShopStructureService);

  /** Whether the table is in loading state (shows skeleton rows) */
  readonly loading = input<boolean>(false);

  /** Whether more items are being loaded (shows loader at bottom) */
  readonly loadingMore = input<boolean>(false);

  /** Number of skeleton rows to display when loading */
  readonly skeletonRowCount = input<number>(10);

  /** Hides the project name column (useful when embedded in a project details page) */
  readonly hideProjectColumn = input<boolean>(false);

  readonly workPackages = input<WorkPackage[]>([]);
  readonly projects = input<Project[]>([]);
  readonly workshops = input<Workshop[]>([]);
  readonly selectedIds = input<Set<string>>(new Set());
  readonly currentPage = input(1);
  readonly pageSize = input(25);
  readonly totalCount = input(0);

  selectionChange = output<Set<string>>();
  statusChange = output<{ id: string; status: WorkPackageStatus }>();
  priorityChange = output<{ id: string; priority: number }>();
  workshopChange = output<{ id: string; workshopSlug: string }>();
  pageChange = output<number>();
  pageSizeChange = output<number>();
  rowClick = output<WorkPackage>();
  loadMore = output<void>();
  editClick = output<WorkPackage>();
  deleteClick = output<WorkPackage>();

  // Maps for quick lookup
  projectsMap = signal<Map<string, Project>>(new Map());
  workshopsMap = signal<Map<string, Workshop>>(new Map());

  // Internal signals for reactive tracking
  private workPackagesSignal = signal<WorkPackage[]>([]);
  private selectedIdsSignal = signal<Set<string>>(new Set());

  // Sorting
  sortColumn = signal<string | null>(null);
  sortDirection = signal<'asc' | 'desc'>('asc');

  // Status dropdown
  activeStatusDropdown = signal<string | null>(null);

  // Highlighted row (briefly flashes after creation)
  highlightedWpId = signal<string | null>(null);
  private highlightTimer: ReturnType<typeof setTimeout> | null = null;

  // All selected - now uses internal signals
  isAllSelected = computed(() => {
    const packages = this.workPackagesSignal();
    const selected = this.selectedIdsSignal();
    return packages.length > 0 && packages.every((wp) => selected.has(wp.id));
  });

  isSomeSelected = computed(() => {
    const packages = this.workPackagesSignal();
    const selected = this.selectedIdsSignal();
    const someSelected = packages.some((wp) => selected.has(wp.id));
    return someSelected && !this.isAllSelected();
  });

  // Sorted work packages
  sortedWorkPackages = computed(() => {
    const packages = [...this.workPackagesSignal()];
    const column = this.sortColumn();
    const direction = this.sortDirection();

    if (!column) return packages;

    return packages.sort((a, b) => {
      let aVal: unknown;
      let bVal: unknown;

      switch (column) {
        case 'id':
          aVal = a.id;
          bVal = b.id;
          break;
        case 'projectId':
          aVal = a.name?.toLowerCase() || '';
          bVal = b.name?.toLowerCase() || '';
          break;
        case 'status':
          aVal = a.status;
          bVal = b.status;
          break;
        case 'workshop':
          aVal = a.workshopAssignments?.[0]?.workshopSlug || '';
          bVal = b.workshopAssignments?.[0]?.workshopSlug || '';
          break;
        case 'dueDate':
          aVal = a.dueDate ? new Date(a.dueDate).getTime() : 0;
          bVal = b.dueDate ? new Date(b.dueDate).getTime() : 0;
          break;
        case 'progress':
          aVal = a.totalItems ? a.completedItems / a.totalItems : 0;
          bVal = b.totalItems ? b.completedItems / b.totalItems : 0;
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  });

  constructor() {
    effect(() => {
      const projects = this.projects();
      const map = new Map<string, Project>();
      projects.forEach((p) => map.set(p.id, p));
      this.projectsMap.set(map);
    });
    effect(() => {
      const workshops = this.workshops();
      const map = new Map<string, Workshop>();
      workshops.forEach((w) => map.set(w.slug, w));
      this.workshopsMap.set(map);
    });
    effect(() => {
      this.workPackagesSignal.set(this.workPackages());
    });
    effect(() => {
      this.selectedIdsSignal.set(this.selectedIds());
    });
  }

  // Scroll handler for infinite loading
  @HostListener('scroll', ['$event'])
  onScroll(event: Event): void {
    const element = event.target as HTMLElement;
    const threshold = 100;
    const position = element.scrollTop + element.clientHeight;
    const height = element.scrollHeight;

    if (position > height - threshold && this.workPackages().length < this.totalCount()) {
      this.loadMore.emit();
    }
  }

  // Selection
  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      this.selectionChange.emit(new Set());
    } else {
      const allIds = new Set(this.workPackages().map((wp) => wp.id));
      this.selectionChange.emit(allIds);
    }
  }

  toggleSelect(wp: WorkPackage, event: Event): void {
    event.stopPropagation();
    const newSelection = new Set(this.selectedIds());
    if (newSelection.has(wp.id)) {
      newSelection.delete(wp.id);
    } else {
      newSelection.add(wp.id);
    }
    this.selectionChange.emit(newSelection);
  }

  isSelected(wp: WorkPackage): boolean {
    return this.selectedIds().has(wp.id);
  }

  // Sorting
  onSort(column: string): void {
    if (this.sortColumn() === column) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
  }

  getSortIcon(column: string): string {
    if (this.sortColumn() !== column) return 'unfold_more';
    return this.sortDirection() === 'asc' ? 'expand_less' : 'expand_more';
  }

  // Row click
  onRowClick(wp: WorkPackage): void {
    this.rowClick.emit(wp);
  }

  onEditClick(wp: WorkPackage): void {
    this.editClick.emit(wp);
  }

  onDeleteClick(wp: WorkPackage): void {
    this.deleteClick.emit(wp);
  }

  // Status dropdown
  toggleStatusDropdown(wpId: string, event: Event): void {
    event.stopPropagation();
    if (this.activeStatusDropdown() === wpId) {
      this.activeStatusDropdown.set(null);
    } else {
      this.activeStatusDropdown.set(wpId);
    }
  }

  selectStatus(wp: WorkPackage, status: WorkPackageStatus, event: Event): void {
    event.stopPropagation();
    this.activeStatusDropdown.set(null);
    if (wp.status !== status) {
      this.statusChange.emit({ id: wp.id, status });
    }
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.activeStatusDropdown.set(null);
  }

  // Helpers
  getProject(projectId: string): Project | undefined {
    return this.projectsMap().get(projectId);
  }

  getWorkshop(slug: string): Workshop | undefined {
    return this.workshopsMap().get(slug);
  }

  getWorkArea(slug: string): WorkArea | undefined {
    return this.shopStructure.getWorkAreaBySlug(slug);
  }

  getStatusConfig(status: WorkPackageStatus) {
    return STATUS_CONFIG[status] || STATUS_CONFIG['Draft'];
  }

  getMaterialColor(material: string): string {
    return MATERIAL_COLORS[material as Material] || '#6b7280';
  }

  getProgress(wp: WorkPackage): number {
    if (!wp.totalItems) return 0;
    return Math.round((wp.completedItems / wp.totalItems) * 100);
  }

  formatDate = formatDateHelper;

  isPastDue = isPastDueHelper;

  get statusOptions() {
    return Object.entries(STATUS_CONFIG).map(([value, config]) => ({
      value: value as WorkPackageStatus,
      ...config,
    }));
  }

  trackByWpId(_index: number, wp: WorkPackage): string {
    return wp.id;
  }

  /** Array of indices for skeleton rows */
  skeletonRows = computed(() => Array.from({ length: this.skeletonRowCount() }, (_, i) => i));

  trackByIndex(index: number): number {
    return index;
  }

  /**
   * Scrolls the table to a specific work package row and briefly highlights it.
   */
  scrollToWorkPackage(wpId: string): void {
    if (this.highlightTimer) {
      clearTimeout(this.highlightTimer);
    }

    const wrapper = this.elementRef.nativeElement.querySelector('.table-wrapper');
    const row = this.elementRef.nativeElement.querySelector(`tr[data-wp-id="${wpId}"]`);
    if (!wrapper || !row) return;

    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    this.highlightedWpId.set(wpId);

    this.highlightTimer = setTimeout(() => {
      this.highlightedWpId.set(null);
      this.highlightTimer = null;
    }, 2500);
  }
}
