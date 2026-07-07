import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  HostListener,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CdkDragDrop,
  CdkDrag,
  CdkDropList,
  CdkDropListGroup,
  moveItemInArray,
} from '@angular/cdk/drag-drop';
import {
  WorkPackage,
  WorkPackageStatus,
  WorkArea,
  ShopStructureService,
  STATUS_CONFIG,
  sumEstimatedHoursForColumn,
  formatEstimatedHoursLabel,
  WorkPackageBoardHighlightService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  ModusWcIconComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { WorkPackageCardComponent } from '../card/work-package-card.component';
import { KanbanPanelComponent } from '../shared/kanban-panel/kanban-panel.component';

interface BoardColumn {
  workArea: WorkArea;
  workPackages: WorkPackage[];
}

@Component({
  selector: 'fabui-work-packages-board',
  standalone: true,
  imports: [
    CommonModule,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    WorkPackageCardComponent,
    KanbanPanelComponent,
  ],
  templateUrl: './work-packages-board.component.html',
  styleUrls: ['./work-packages-board.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesBoardComponent {
  private shopStructure = inject(ShopStructureService);
  private readonly boardHighlight = inject(WorkPackageBoardHighlightService);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly kanbanPanelRef = viewChild(KanbanPanelComponent);

  readonly statusConfig = STATUS_CONFIG;

  workPackages = input<WorkPackage[]>([]);
  projects = input<Project[]>([]);
  boardStatusFilters = input<WorkPackageStatus[]>([]);
  boardFilterableStatuses = input<readonly WorkPackageStatus[]>([]);
  boardStatusShowAll = input(false);

  /** Plain click (no modifier) on a card — row activate / open intent */
  primaryActivate = output<WorkPackage>();
  statusChange = output<{ id: string; status: WorkPackageStatus }>();
  priorityChange = output<{ workAreaSlug: string; orderedIds: string[] }>();
  workAreaChange = output<{ id: string; workAreaSlug?: string }>();
  editPortions = output<string>();
  estimatedHoursChange = output<{ id: string; workAreaSlug?: string; hours: number }>();
  boardStatusFilterToggle = output<WorkPackageStatus>();
  boardStatusFilterAll = output<void>();

  /** Currently selected workshop */
  readonly selectedWorkshop = this.shopStructure.selectedWorkshop;

  /** Work areas for the selected workshop (drives the board columns) */
  readonly activeWorkAreas = this.shopStructure.selectedWorkAreas;

  private _workPackages = signal<WorkPackage[]>([]);

  columns = signal<BoardColumn[]>([]);
  unassignedPackages = signal<WorkPackage[]>([]);

  private wpInstanceCounts = new Map<string, number>();
  /** splitFromId → ordered list of sibling WP ids */
  private splitSiblingMap = new Map<string, string[]>();

  readonly highlightedWpId = this.boardHighlight.highlightedWpId;

  readonly UNASSIGNED_KEY = '__unassigned__';
  collapsedColumns = signal(new Set<string>());

  constructor() {
    effect(() => {
      this._workPackages.set(this.workPackages());
      const _areas = this.activeWorkAreas();
      this.buildColumns();
    });
    effect(() => {
      this.boardHighlight.highlightedWpId();
      this.boardHighlight.focusedWpId();
      this.cdr.markForCheck();
    });
  }

  onBoardStatusChipClick(status: WorkPackageStatus): void {
    this.boardStatusFilterToggle.emit(status);
  }

  onBoardStatusAllClick(): void {
    this.boardStatusFilterAll.emit();
  }

  toggleColumnCollapse(slug: string): void {
    const current = new Set(this.collapsedColumns());
    if (current.has(slug)) {
      current.delete(slug);
    } else {
      current.add(slug);
    }
    this.collapsedColumns.set(current);
    setTimeout(() => this.kanbanPanelRef()?.refreshScrollButtons(), 0);
  }

  isColumnCollapsed(slug: string): boolean {
    return this.collapsedColumns().has(slug);
  }

  /** Unassigned is always collapsed when empty; otherwise follows manual collapse state. */
  isUnassignedCollapsed(): boolean {
    return this.unassignedPackages().length === 0 || this.collapsedColumns().has(this.UNASSIGNED_KEY);
  }

  onUnassignedCollapsedStripClick(): void {
    if (this.unassignedPackages().length > 0) {
      this.toggleColumnCollapse(this.UNASSIGNED_KEY);
    }
  }

  private buildColumns(): void {
    const workAreas = this.activeWorkAreas();
    const columnMap = new Map<string, WorkPackage[]>();
    const unassigned: WorkPackage[] = [];

    workAreas.forEach((wa) => columnMap.set(wa.slug, []));

    this.wpInstanceCounts.clear();
    this.splitSiblingMap.clear();

    const workPackages = this._workPackages();
    const validSlugs = new Set(workAreas.map((wa) => wa.slug));

    workPackages.forEach((wp) => {
      if (wp.isSplit && wp.splitFromId) {
        const siblings = this.splitSiblingMap.get(wp.splitFromId) ?? [];
        siblings.push(wp.id);
        this.splitSiblingMap.set(wp.splitFromId, siblings);
      }
    });

    workPackages.forEach((wp) => {
      const areas = wp.workAreaSlugs?.filter((slug) => validSlugs.has(slug)) ?? [];

      if (areas.length === 0) {
        unassigned.push(wp);
        this.wpInstanceCounts.set(wp.id, 1);
      } else {
        this.wpInstanceCounts.set(wp.id, areas.length);
        areas.forEach((slug) => {
          columnMap.get(slug)?.push(wp);
        });
      }
    });

    columnMap.forEach((packages) => packages.sort((a, b) => a.priority - b.priority));

    const builtColumns: BoardColumn[] = workAreas.map((wa) => ({
      workArea: wa,
      workPackages: columnMap.get(wa.slug) || [],
    }));

    this.columns.set(builtColumns);
    this.unassignedPackages.set(unassigned.sort((a, b) => a.priority - b.priority));
    queueMicrotask(() => this.kanbanPanelRef()?.refreshScrollButtons());
  }

  getProject(projectId: string): Project | undefined {
    return this.projects().find((p) => p.id === projectId);
  }

  onStatusChange(workPackage: WorkPackage, status: WorkPackageStatus): void {
    this.statusChange.emit({ id: workPackage.id, status });
  }

  onEstimatedHoursChange(id: string, workAreaSlug: string | undefined, hours: number): void {
    this.estimatedHoursChange.emit({ id, workAreaSlug, hours });
  }

  columnHoursTotal(workPackages: WorkPackage[], workAreaSlug?: string, compact = false): string {
    return formatEstimatedHoursLabel(sumEstimatedHoursForColumn(workPackages, workAreaSlug), compact);
  }

  columnHoursTooltip(workAreaName?: string): string {
    if (workAreaName) {
      return `Total estimated hours required in ${workAreaName}.`;
    }
    return 'Total estimated hours for unassigned work packages.';
  }

  onDrop(event: CdkDragDrop<WorkPackage[]>, targetWorkAreaSlug: string): void {
    const workPackage = event.item.data as WorkPackage;

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      this.priorityChange.emit({
        workAreaSlug: targetWorkAreaSlug,
        orderedIds: event.container.data.map((wp) => wp.id),
      });
    } else {
      this.workAreaChange.emit({ id: workPackage.id, workAreaSlug: targetWorkAreaSlug });
    }
  }

  onDropUnassigned(event: CdkDragDrop<WorkPackage[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    const workPackage = event.item.data as WorkPackage;
    this.workAreaChange.emit({ id: workPackage.id });
  }

  trackByWorkshop(index: number, column: BoardColumn): string {
    return column.workArea.slug;
  }

  trackByPackage(index: number, wp: WorkPackage): string {
    return wp.id;
  }

  getTotalInstances(wpId: string): number {
    return this.wpInstanceCounts.get(wpId) || 1;
  }

  getInstanceIndex(wp: WorkPackage, workAreaSlug: string): number {
    const areas = wp.workAreaSlugs ?? [];
    if (areas.length <= 1) return 0;
    return [...areas].sort().indexOf(workAreaSlug);
  }

  isSiblingHighlighted(wp: WorkPackage): boolean {
    return this.boardHighlight.isHighlighted(wp);
  }

  onHighlightSiblings(wpId: string): void {
    this.boardHighlight.toggle(wpId);
  }

  /** Clears sibling highlight when clicking outside highlight triggers. */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isSiblingHighlightTriggerClick(event)) {
      return;
    }
    this.boardHighlight.clear();
  }

  private isSiblingHighlightTriggerClick(event: Event): boolean {
    const path =
      typeof event.composedPath === 'function' ? event.composedPath() : [event.target];

    return path.some((node) => {
      if (!(node instanceof Element)) {
        return false;
      }
      if (
        node.classList.contains('split-badge') ||
        node.classList.contains('multi-workshop-badge') ||
        node.classList.contains('portion-btn')
      ) {
        return true;
      }
      return (
        node.hasAttribute('data-sibling-highlight-trigger') ||
        !!node.closest?.('[data-sibling-highlight-trigger]')
      );
    });
  }

  onEditPortionsRequested(wpId: string): void {
    this.editPortions.emit(wpId);
  }
}
