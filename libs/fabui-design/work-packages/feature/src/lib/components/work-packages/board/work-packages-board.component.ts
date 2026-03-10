import { ChangeDetectionStrategy, Component, input, output, effect, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CdkDragDrop,
  CdkDrag,
  CdkDropList,
  CdkDropListGroup,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import {
  WorkPackage,
  WorkPackageStatus,
  WorkArea,
  DEFAULT_WORK_AREAS,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project } from '@hcworkspace/fabui-design/work-packages/data-access';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { WorkPackageCardComponent } from '../card/work-package-card.component';

interface BoardColumn {
  workArea: WorkArea;
  workPackages: WorkPackage[];
}

@Component({
  selector: 'fabui-work-packages-board',
  standalone: true,
  imports: [CommonModule, CdkDropListGroup, CdkDropList, CdkDrag, ModusWcIconComponent, WorkPackageCardComponent],
  templateUrl: './work-packages-board.component.html',
  styleUrls: ['./work-packages-board.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesBoardComponent {
  workPackages = input<WorkPackage[]>([]);
  projects = input<Project[]>([]);
  selectedIds = input<Set<string>>(new Set());

  selectionChange = output<Set<string>>();
  statusChange = output<{ id: string; status: WorkPackageStatus }>();
  priorityChange = output<{ id: string; priority: number }>();
  workAreaChange = output<{ id: string; workAreaSlug: string }>();
  autoAssignAll = output<void>();
  splitPackage = output<string>(); // Emits WP ID to split
  mergePackages = output<string[]>(); // Emits WP IDs to merge

  private _workPackages = signal<WorkPackage[]>([]);
  readonly allWorkAreas = DEFAULT_WORK_AREAS;

  columns = signal<BoardColumn[]>([]);

  // Unassigned column for packages without workshop assignment
  unassignedPackages = signal<WorkPackage[]>([]);

  // Track last clicked card for shift+click range selection
  private lastClickedId: string | null = null;

  // Track how many times each WP appears (for multi-workshop cards)
  private wpInstanceCounts = new Map<string, number>();

  // Track currently highlighted WP ID (for sibling highlighting)
  highlightedWpId = signal<string | null>(null);

  // Timeout for auto-clearing highlight
  private highlightTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      this._workPackages.set(this.workPackages());
      this.buildColumns();
    });
  }

  private buildColumns(): void {
    const workAreas = this.allWorkAreas;
    const columnMap = new Map<string, WorkPackage[]>();
    const unassigned: WorkPackage[] = [];

    // Initialize columns for each work area
    workAreas.forEach((wa) => columnMap.set(wa.slug, []));

    // Track how many work area assignments each WP has (for multi-column badge)
    this.wpInstanceCounts.clear();

    const workPackages = this._workPackages();
    workPackages.forEach((wp) => {
      const areas = wp.workAreaSlugs?.filter((slug) => workAreas.some((wa) => wa.slug === slug)) ?? [];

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

    // Sort each column by priority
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

  onCardSelect(workPackage: WorkPackage): void {
    const newSet = new Set(this.selectedIds());
    if (newSet.has(workPackage.id)) {
      newSet.delete(workPackage.id);
    } else {
      newSet.add(workPackage.id);
    }
    this.selectionChange.emit(newSet);
  }

  /**
   * Handle card click with modifier key support:
   * - Single click: select only this card (clear others)
   * - Ctrl/Cmd click: toggle selection (add/remove this card)
   * - Shift click: select range from last clicked to this card
   */
  onCardClick(workPackage: WorkPackage, event: { shiftKey: boolean; ctrlKey: boolean }): void {
    const allWps = this.getAllWorkPackagesInOrder();
    const wpIndex = allWps.findIndex((wp) => wp.id === workPackage.id);

    if (event.shiftKey && this.lastClickedId) {
      // Shift+click: select range from last clicked to this one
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
      // Ctrl/Cmd+click: toggle this card's selection
      const newSet = new Set(this.selectedIds());
      if (newSet.has(workPackage.id)) {
        newSet.delete(workPackage.id);
      } else {
        newSet.add(workPackage.id);
      }
      this.selectionChange.emit(newSet);
      this.lastClickedId = workPackage.id;
    } else {
      // Single click: select only this card
      const newSet = new Set<string>();
      newSet.add(workPackage.id);
      this.selectionChange.emit(newSet);
      this.lastClickedId = workPackage.id;
    }
  }

  /**
   * Get all work packages in display order (unassigned first, then by column)
   */
  private getAllWorkPackagesInOrder(): WorkPackage[] {
    const result: WorkPackage[] = [];

    // Add unassigned packages first
    result.push(...this.unassignedPackages());

    // Add packages from each column
    for (const column of this.columns()) {
      result.push(...column.workPackages);
    }

    return result;
  }

  onStatusChange(workPackage: WorkPackage, status: WorkPackageStatus): void {
    this.statusChange.emit({ id: workPackage.id, status });
  }

  onDrop(event: CdkDragDrop<WorkPackage[]>, targetWorkAreaSlug: string): void {
    const workPackage = event.item.data as WorkPackage;

    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      this.priorityChange.emit({ id: workPackage.id, priority: event.currentIndex + 1 });
    } else {
      this.workAreaChange.emit({ id: workPackage.id, workAreaSlug: targetWorkAreaSlug });
    }
  }

  onDropUnassigned(event: CdkDragDrop<WorkPackage[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    }
    // Moving to unassigned would require removing workshop assignments
    // This is handled differently - for now just reorder
  }

  trackByWorkshop(index: number, column: BoardColumn): string {
    return column.workArea.slug;
  }

  trackByPackage(index: number, wp: WorkPackage): string {
    return wp.id;
  }

  /**
   * Auto-assign all unassigned packages based on their workshop tags
   */
  onAutoAssignAll(): void {
    this.autoAssignAll.emit();
  }

  /**
   * Get the total number of workshop instances for a work package
   */
  getTotalInstances(wpId: string): number {
    return this.wpInstanceCounts.get(wpId) || 1;
  }

  /**
   * Get the instance index for a work package in a specific workshop
   * Returns a 0-based index within the sorted list of workshop assignments
   */
  getInstanceIndex(wp: WorkPackage, workAreaSlug: string): number {
    const areas = wp.workAreaSlugs ?? [];
    if (areas.length <= 1) return 0;
    return [...areas].sort().indexOf(workAreaSlug);
  }

  /**
   * Check if a work package should be highlighted as a sibling
   */
  isSiblingHighlighted(wpId: string): boolean {
    return this.highlightedWpId() === wpId;
  }

  /**
   * Handle sibling highlight request - highlights all cards with the same WP ID
   */
  onHighlightSiblings(wpId: string): void {
    // Clear any existing timeout
    if (this.highlightTimeout) {
      clearTimeout(this.highlightTimeout);
    }

    // Toggle highlight - if already highlighted, turn off
    if (this.highlightedWpId() === wpId) {
      this.highlightedWpId.set(null);
    } else {
      // Set highlight
      this.highlightedWpId.set(wpId);

      // Auto-clear after 3 seconds
      this.highlightTimeout = setTimeout(() => {
        this.highlightedWpId.set(null);
      }, 3000);
    }
  }

  /**
   * Check if a work package can be merged (is a split WP with siblings)
   */
  canMergeWP(wp: WorkPackage): boolean {
    if (!wp.isSplit || !wp.splitFromId) return false;

    // Check if there are other split WPs from the same original
    const siblings = this.unassignedPackages().filter(
      (other) => other.id !== wp.id && other.splitFromId === wp.splitFromId
    );

    return siblings.length > 0;
  }

  /**
   * Handle split request for a work package
   */
  onSplitRequested(wpId: string): void {
    this.splitPackage.emit(wpId);
  }

  /**
   * Handle merge request - find all siblings and emit them for merging
   */
  onMergeRequested(wpId: string): void {
    const wp = this.unassignedPackages().find((p) => p.id === wpId);
    if (!wp?.splitFromId) return;

    // Find all WPs with the same splitFromId
    const idsToMerge = this.unassignedPackages()
      .filter((p) => p.splitFromId === wp.splitFromId)
      .map((p) => p.id);

    if (idsToMerge.length > 1) {
      this.mergePackages.emit(idsToMerge);
    }
  }
}
