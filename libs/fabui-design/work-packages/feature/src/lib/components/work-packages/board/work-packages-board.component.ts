import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  NgZone,
  ViewChild,
  effect,
  inject,
  input,
  output,
  signal,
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
  Workshop,
  ShopStructureService,
  sumEstimatedHoursForColumn,
  formatEstimatedHoursLabel,
  WorkPackageBoardHighlightService,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project } from '@hcworkspace/fabui-design/work-packages/data-access';
import { ModusWcIconComponent, ModusWcTooltipComponent } from '@hcworkspace/fabui-design/ui-components';
import { WorkPackageCardComponent } from '../card/work-package-card.component';

interface BoardColumn {
  workArea: WorkArea;
  workPackages: WorkPackage[];
}

@Component({
  selector: 'fabui-work-packages-board',
  standalone: true,
  imports: [CommonModule, CdkDropListGroup, CdkDropList, CdkDrag, ModusWcIconComponent, ModusWcTooltipComponent, WorkPackageCardComponent],
  templateUrl: './work-packages-board.component.html',
  styleUrls: ['./work-packages-board.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesBoardComponent implements AfterViewInit {
  private shopStructure = inject(ShopStructureService);
  private readonly boardHighlight = inject(WorkPackageBoardHighlightService);
  private readonly cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);
  private destroyRef = inject(DestroyRef);

  @ViewChild('boardContainer') boardContainerRef!: ElementRef<HTMLElement>;

  workPackages = input<WorkPackage[]>([]);
  projects = input<Project[]>([]);
  hideScrollButtons = input(false);

  /** Plain click (no modifier) on a card — row activate / open intent */
  primaryActivate = output<WorkPackage>();
  statusChange = output<{ id: string; status: WorkPackageStatus }>();
  priorityChange = output<{ workAreaSlug: string; orderedIds: string[] }>();
  workAreaChange = output<{ id: string; workAreaSlug?: string }>();
  editPortions = output<string>();
  estimatedHoursChange = output<{ id: string; workAreaSlug?: string; hours: number }>();

  /** Active workshops available for selection on the board */
  readonly workshops = this.shopStructure.activeWorkshops;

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

  canScrollLeft = signal(false);
  canScrollRight = signal(false);
  private resizeObserver: ResizeObserver | null = null;

  readonly UNASSIGNED_KEY = '__unassigned__';
  collapsedColumns = signal(new Set<string>());

  constructor() {
    effect(() => {
      this._workPackages.set(this.workPackages());
      // Also react to changes in the selected workshop's work areas
      const _areas = this.activeWorkAreas();
      this.buildColumns();
    });
    effect(() => {
      this.boardHighlight.highlightedWpId();
      this.boardHighlight.focusedWpId();
      this.cdr.markForCheck();
    });
  }

  ngAfterViewInit(): void {
    this.updateScrollButtons();

    this.zone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(() => {
        this.zone.run(() => this.updateScrollButtons());
      });

      if (this.boardContainerRef?.nativeElement) {
        this.resizeObserver.observe(this.boardContainerRef.nativeElement);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.resizeObserver?.disconnect();
    });
  }

  scrollBoard(direction: 'left' | 'right'): void {
    const el = this.boardContainerRef?.nativeElement;
    if (!el) return;
    const scrollAmount = 320;
    el.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
  }

  onBoardScroll(): void {
    this.updateScrollButtons();
  }

  private updateScrollButtons(): void {
    const el = this.boardContainerRef?.nativeElement;
    if (!el) {
      this.canScrollLeft.set(false);
      this.canScrollRight.set(false);
      return;
    }
    this.canScrollLeft.set(el.scrollLeft > 0);
    this.canScrollRight.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }

  toggleColumnCollapse(slug: string): void {
    const current = new Set(this.collapsedColumns());
    if (current.has(slug)) {
      current.delete(slug);
    } else {
      current.add(slug);
    }
    this.collapsedColumns.set(current);
    setTimeout(() => this.updateScrollButtons(), 0);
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

  selectWorkshop(workshop: Workshop): void {
    this.boardHighlight.clear();
    this.shopStructure.selectWorkshop(workshop.id);
  }

  isWorkshopSelected(workshop: Workshop): boolean {
    return this.shopStructure.selectedWorkshopId() === workshop.id;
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

    // Build split sibling groups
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
  }

  getProject(projectId: string): Project | undefined {
    return this.projects().find((p) => p.id === projectId);
  }

  getSplitIndex(wp: WorkPackage): number {
    if (!wp.isSplit || !wp.splitFromId) return 0;
    const siblings = this.splitSiblingMap.get(wp.splitFromId);
    return siblings ? siblings.indexOf(wp.id) : 0;
  }

  getTotalSplitSiblings(wp: WorkPackage): number {
    if (!wp.isSplit || !wp.splitFromId) return 0;
    return this.splitSiblingMap.get(wp.splitFromId)?.length ?? 0;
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
