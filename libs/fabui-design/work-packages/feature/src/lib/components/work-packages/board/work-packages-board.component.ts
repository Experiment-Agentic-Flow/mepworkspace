import {
  AfterViewInit,
  ChangeDetectionStrategy,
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
  private zone = inject(NgZone);
  private destroyRef = inject(DestroyRef);

  @ViewChild('boardContainer') boardContainerRef!: ElementRef<HTMLElement>;

  workPackages = input<WorkPackage[]>([]);
  projects = input<Project[]>([]);
  selectedIds = input<Set<string>>(new Set());
  hideScrollButtons = input(false);

  selectionChange = output<Set<string>>();
  /** Plain click (no modifier) on a card — row activate / open intent */
  primaryActivate = output<WorkPackage>();
  statusChange = output<{ id: string; status: WorkPackageStatus }>();
  priorityChange = output<{ workAreaSlug: string; orderedIds: string[] }>();
  workAreaChange = output<{ id: string; workAreaSlug: string }>();
  splitPackage = output<string>();
  mergePackages = output<string[]>();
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

  private lastClickedId: string | null = null;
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

  isSelected(id: string): boolean {
    return this.selectedIds().has(id);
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

  onCardSelect(workPackage: WorkPackage): void {
    const newSet = new Set(this.selectedIds());
    if (newSet.has(workPackage.id)) {
      newSet.delete(workPackage.id);
    } else {
      newSet.add(workPackage.id);
    }
    this.selectionChange.emit(newSet);
  }

  onCardClick(workPackage: WorkPackage, event: { shiftKey: boolean; ctrlKey: boolean }): void {
    const allWps = this.getAllWorkPackagesInOrder();
    const wpIndex = allWps.findIndex((wp) => wp.id === workPackage.id);

    if (event.shiftKey && this.lastClickedId) {
      const lastIndex = allWps.findIndex((wp) => wp.id === this.lastClickedId);
      if (lastIndex !== -1 && wpIndex !== -1) {
        const startIndex = Math.min(lastIndex, wpIndex);
        const endIndex = Math.max(lastIndex, wpIndex);
        const rangeIds = allWps.slice(startIndex, endIndex + 1).map((wp) => wp.id);

        const newSet = new Set(this.selectedIds());
        rangeIds.forEach((id) => newSet.add(id));
        this.selectionChange.emit(newSet);
      }
    } else if (event.ctrlKey) {
      const newSet = new Set(this.selectedIds());
      if (newSet.has(workPackage.id)) {
        newSet.delete(workPackage.id);
      } else {
        newSet.add(workPackage.id);
      }
      this.selectionChange.emit(newSet);
      this.lastClickedId = workPackage.id;
    } else {
      const newSet = new Set<string>();
      newSet.add(workPackage.id);
      this.selectionChange.emit(newSet);
      this.lastClickedId = workPackage.id;
    }
  }

  private getAllWorkPackagesInOrder(): WorkPackage[] {
    const result: WorkPackage[] = [];
    result.push(...this.unassignedPackages());
    for (const column of this.columns()) {
      result.push(...column.workPackages);
    }
    return result;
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
      return `Total estimated hours in ${workAreaName}. Sum of estimates on cards in this column.`;
    }
    return 'Total estimated hours for unassigned work packages. Sum of estimates on cards in this column.';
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
    }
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

  /** Clears sibling highlight when clicking outside badge triggers (deferred so badge toggle runs first). */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const isTrigger = this.isSiblingHighlightTriggerClick(event);
    if (isTrigger) {
      return;
    }
    queueMicrotask(() => {
      this.boardHighlight.clear();
    });
  }

  private isSiblingHighlightTriggerClick(event: Event): boolean {
    return event.composedPath().some((node) => {
      if (!(node instanceof Element)) {
        return false;
      }
      return (
        node.classList.contains('split-badge') ||
        node.classList.contains('multi-workshop-badge') ||
        node.hasAttribute('data-sibling-highlight-trigger')
      );
    });
  }

  canMergeWP(wp: WorkPackage): boolean {
    if (!wp.isSplit || !wp.splitFromId) return false;

    const siblings = this.unassignedPackages().filter(
      (other) => other.id !== wp.id && other.splitFromId === wp.splitFromId
    );

    return siblings.length > 0;
  }

  onSplitRequested(wpId: string): void {
    this.splitPackage.emit(wpId);
  }

  onMergeRequested(wpId: string): void {
    const wp = this.unassignedPackages().find((p) => p.id === wpId);
    if (!wp?.splitFromId) return;

    const idsToMerge = this.unassignedPackages()
      .filter((p) => p.splitFromId === wp.splitFromId)
      .map((p) => p.id);

    if (idsToMerge.length > 1) {
      this.mergePackages.emit(idsToMerge);
    }
  }
}
