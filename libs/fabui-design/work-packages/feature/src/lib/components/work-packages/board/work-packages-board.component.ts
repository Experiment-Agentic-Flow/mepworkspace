import {
  Component,
  Input,
  Output,
  EventEmitter,
  computed,
  signal,
} from '@angular/core';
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
  WorkshopAssignment,
} from '@hcworkspace/fabui-design/work-packages/data-access';
import { Project, Workshop } from '@hcworkspace/fabui-design/work-packages/data-access';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { WorkPackageCardComponent } from '../card/work-package-card.component';

interface BoardColumn {
  workshop: Workshop;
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
    ModusWcButtonComponent,
    ModusWcIconComponent,
    WorkPackageCardComponent,
  ],
  templateUrl: './work-packages-board.component.html',
  styleUrls: ['./work-packages-board.component.scss'],
})
export class WorkPackagesBoardComponent {
  @Input() set workPackages(value: WorkPackage[]) {
    this._workPackages = value;
    this.buildColumns();
  }

  @Input() projects: Project[] = [];

  @Input() set workshops(value: Workshop[]) {
    this.allWorkshops = value;
    this.buildColumns();
  }

  @Input() selectedIds: Set<string> = new Set();

  @Output() selectionChange = new EventEmitter<Set<string>>();
  @Output() statusChange = new EventEmitter<{ id: string; status: WorkPackageStatus }>();
  @Output() priorityChange = new EventEmitter<{ id: string; priority: number }>();
  @Output() workshopChange = new EventEmitter<{ id: string; workshopSlug: string }>();
  @Output() autoAssignAll = new EventEmitter<void>();
  @Output() splitPackage = new EventEmitter<string>(); // Emits WP ID to split
  @Output() mergePackages = new EventEmitter<string[]>(); // Emits WP IDs to merge

  private _workPackages: WorkPackage[] = [];
  allWorkshops: Workshop[] = [];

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

  private buildColumns(): void {
    if (!this.allWorkshops.length) {
      this.columns.set([]);
      this.wpInstanceCounts.clear();
      return;
    }

    const columnMap = new Map<string, WorkPackage[]>();
    const unassigned: WorkPackage[] = [];

    // Initialize columns for each workshop
    this.allWorkshops.forEach((w) => columnMap.set(w.slug, []));

    // Track how many workshop assignments each WP has (for multi-workshop badge)
    this.wpInstanceCounts.clear();

    // Distribute work packages to columns
    // A work package can appear in multiple columns if assigned to multiple workshops
    this._workPackages.forEach((wp) => {
      if (!wp.workshopAssignments || wp.workshopAssignments.length === 0) {
        unassigned.push(wp);
        this.wpInstanceCounts.set(wp.id, 1);
      } else {
        // Count how many workshops this WP is assigned to
        const assignedWorkshops = wp.workshopAssignments.filter(
          a => this.allWorkshops.some(w => w.slug === a.workshopSlug)
        );
        this.wpInstanceCounts.set(wp.id, assignedWorkshops.length);
        
        wp.workshopAssignments.forEach((assignment) => {
          const column = columnMap.get(assignment.workshopSlug);
          if (column) {
            // Add package with priority-based sorting
            column.push(wp);
          }
        });
      }
    });

    // Sort each column by priority
    columnMap.forEach((packages) => {
      packages.sort((a, b) => a.priority - b.priority);
    });

    const builtColumns: BoardColumn[] = this.allWorkshops.map((w) => ({
      workshop: w,
      workPackages: columnMap.get(w.slug) || [],
    }));

    this.columns.set(builtColumns);
    this.unassignedPackages.set(unassigned.sort((a, b) => a.priority - b.priority));
  }

  getProject(projectId: string): Project | undefined {
    return this.projects.find((p) => p.id === projectId);
  }

  isSelected(id: string): boolean {
    return this.selectedIds.has(id);
  }

  onCardSelect(workPackage: WorkPackage): void {
    const newSet = new Set(this.selectedIds);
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
    const wpIndex = allWps.findIndex(wp => wp.id === workPackage.id);

    if (event.shiftKey && this.lastClickedId) {
      // Shift+click: select range from last clicked to this one
      const lastIndex = allWps.findIndex(wp => wp.id === this.lastClickedId);
      if (lastIndex !== -1 && wpIndex !== -1) {
        const startIndex = Math.min(lastIndex, wpIndex);
        const endIndex = Math.max(lastIndex, wpIndex);
        const rangeIds = allWps.slice(startIndex, endIndex + 1).map(wp => wp.id);
        
        const newSet = new Set(this.selectedIds);
        rangeIds.forEach(id => newSet.add(id));
        this.selectionChange.emit(newSet);
      }
    } else if (event.ctrlKey) {
      // Ctrl/Cmd+click: toggle this card's selection
      const newSet = new Set(this.selectedIds);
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

  onDrop(event: CdkDragDrop<WorkPackage[]>, targetWorkshopSlug: string): void {
    const workPackage = event.item.data as WorkPackage;

    if (event.previousContainer === event.container) {
      // Reorder within same column
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      // Emit priority change based on new position
      this.priorityChange.emit({ id: workPackage.id, priority: event.currentIndex + 1 });
    } else {
      // Move to different column = change workshop assignment
      this.workshopChange.emit({ id: workPackage.id, workshopSlug: targetWorkshopSlug });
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
    return column.workshop.slug;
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
  getInstanceIndex(wp: WorkPackage, workshopSlug: string): number {
    if (!wp.workshopAssignments || wp.workshopAssignments.length <= 1) {
      return 0;
    }
    
    // Get all workshop slugs this WP is assigned to (that exist in allWorkshops)
    const assignedSlugs = wp.workshopAssignments
      .filter(a => this.allWorkshops.some(w => w.slug === a.workshopSlug))
      .map(a => a.workshopSlug)
      .sort(); // Sort for consistent ordering
    
    return assignedSlugs.indexOf(workshopSlug);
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
      other => other.id !== wp.id && other.splitFromId === wp.splitFromId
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
    const wp = this.unassignedPackages().find(p => p.id === wpId);
    if (!wp?.splitFromId) return;
    
    // Find all WPs with the same splitFromId
    const idsToMerge = this.unassignedPackages()
      .filter(p => p.splitFromId === wp.splitFromId)
      .map(p => p.id);
    
    if (idsToMerge.length > 1) {
      this.mergePackages.emit(idsToMerge);
    }
  }
}
