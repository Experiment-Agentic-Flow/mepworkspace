import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import {
  ShopKanbanService,
  ShopSessionService,
  CheckpointService,
} from '@hcworkspace/fabui-design/shop-floor/data-access';
import { WpFocusContextService } from '@hcworkspace/fabui-design/shared/data-access';
import { WorkPackage, WorkPackagesService } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  ModusWcButtonComponent,
  ModusWcIconComponent,
  ModusWcSelectComponent,
  ModusWcTextInputComponent,
} from '@hcworkspace/fabui-design/ui-components';
import { ModalComponent } from '@hcworkspace/fabui-design/shared/feature';
import { extractModusValue, FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';
import { ShopKanbanTile, ShopKanbanColumn } from '@hcworkspace/fabui-design/shop-floor/data-access';

@Component({
  selector: 'fabui-shop-floor',
  standalone: true,
  providers: [DatePipe],
  imports: [
    CommonModule,
    ModusWcIconComponent,
    ModusWcButtonComponent,
    ModusWcSelectComponent,
    ModusWcTextInputComponent,
    ModalComponent,
  ],
  templateUrl: './shop-floor.component.html',
  styleUrl: './shop-floor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShopFloorComponent implements OnInit, OnDestroy {
  readonly session = inject(ShopSessionService);
  readonly kanban = inject(ShopKanbanService);
  readonly checkpointService = inject(CheckpointService);
  private readonly wpFocusContext = inject(WpFocusContextService);
  private readonly workPackagesService = inject(WorkPackagesService);
  private readonly router = inject(Router);
  private readonly toast = inject(MepToastService);
  private readonly featureVisibility = inject(FeatureVisibilityService);
  readonly showShopFloorKanban = this.featureVisibility.isVisible('shopFloorKanban');
  readonly showShopFloorFocusView = this.featureVisibility.isVisible('shopFloorFocusView');
  readonly showShopFloorFiltersPanel = this.featureVisibility.isVisible('shopFloorFiltersPanel');

  readonly checkpoints = computed(() => this.kanban.checkpointOptions());

  readonly departmentOptions = computed(() => this.kanban.departmentOptions());

  readonly doneWindowOptions = [
    { value: 'today', label: 'Today' },
    { value: '3d', label: 'Last 3 days' },
    { value: '7d', label: 'Last 7 days' },
    { value: 'all', label: 'All' },
  ];

  readonly workerOptions = computed(() =>
    this.session.workers().map((worker) => ({ value: worker.id, label: worker.name }))
  );

  readonly workerSwitcherEntries = computed(() => {
    const activeWorkerId = this.session.activeSession()?.workerId ?? '';
    return [...this.session.workers()]
      .sort((a, b) => {
        if (a.id === activeWorkerId) return -1;
        if (b.id === activeWorkerId) return 1;
        return a.name.localeCompare(b.name);
      })
      .map((worker) => ({
        id: worker.id,
        name: worker.name,
        initials: worker.initials,
        avatarColor: worker.avatarColor ?? '#0063a3',
        isActive: worker.id === activeWorkerId,
      }));
  });

  @ViewChild('boardRef') boardRef!: ElementRef<HTMLDivElement>;

  readonly showMoreFilters = signal(false);
  readonly activeColumnIndex = signal(1);

  private readonly singleColumnBreakpoint = 900;
  private readonly mediaQuery = window.matchMedia(`(max-width: ${this.singleColumnBreakpoint}px)`);
  readonly isSingleColumnMode = signal(this.mediaQuery.matches);
  private readonly mediaQueryListener = (event: MediaQueryListEvent): void => {
    this.isSingleColumnMode.set(event.matches);
    if (event.matches) {
      // Snap to active column when entering carousel mode
      setTimeout(() => this.scrollToColumn(this.activeColumnIndex()), 0);
    }
  };

  readonly activeCheckpointLabel = computed(() => {
    const checkpointId = this.session.currentFilters().checkpointId;
    if (checkpointId === 'all') return 'All checkpoints';
    return this.checkpoints().find((entry) => entry.value === checkpointId)?.label ?? checkpointId;
  });

  readonly activeWorkAreaLabel = computed(() => {
    const workAreaSlug = this.session.currentFilters().workAreaSlug;
    if (workAreaSlug === 'all') return 'All work areas';
    return this.kanban.workAreaOptions().find((entry) => entry.value === workAreaSlug)?.label ?? workAreaSlug;
  });

  readonly activeWorkshopLabel = computed(() => {
    const workshopSlug = this.session.currentFilters().workshopSlug;
    if (workshopSlug === 'all') return null;
    return this.kanban.workshopOptions().find((entry) => entry.value === workshopSlug)?.label ?? workshopSlug;
  });

  readonly boardContextTitle = computed(() => {
    const parts: string[] = [];
    const workshop = this.activeWorkshopLabel();
    if (workshop) {
      parts.push(workshop);
    }
    parts.push(this.activeWorkAreaLabel());
    const checkpoint = this.activeCheckpointLabel();
    if (checkpoint !== 'All checkpoints') {
      parts.push(checkpoint);
    }
    return parts.join(' · ');
  });

  toggleMoreFilters(): void {
    this.showMoreFilters.update((value) => !value);
  }

  ngOnInit(): void {
    this.mediaQuery.addEventListener('change', this.mediaQueryListener);
  }

  ngOnDestroy(): void {
    this.mediaQuery.removeEventListener('change', this.mediaQueryListener);
  }

  scrollToColumn(index: number): void {
    const maxIndex = Math.max(this.kanban.columns().length - 1, 0);
    const safeIndex = Math.max(0, Math.min(index, maxIndex));
    const board = this.boardRef?.nativeElement;
    if (board) {
      board.scrollTo({ left: safeIndex * board.clientWidth, behavior: 'smooth' });
    }
    this.activeColumnIndex.set(safeIndex);
  }

  navigateColumn(direction: -1 | 1): void {
    this.scrollToColumn(this.activeColumnIndex() + direction);
  }

  selectColumn(index: number): void {
    this.scrollToColumn(index);
  }

  onBoardScroll(event: Event): void {
    if (!this.isSingleColumnMode()) return;
    const board = event.target as HTMLDivElement;
    if (board.clientWidth === 0) return;
    const index = Math.round(board.scrollLeft / board.clientWidth);
    this.activeColumnIndex.set(index);
  }

  onDirectFilterChange(
    field: 'workshopSlug' | 'workAreaSlug' | 'checkpointId' | 'doneWindow' | 'department',
    value: string
  ): void {
    this.session.updateFilters({ [field]: value });
  }

  onSwitchUser(workerId: string): void {
    this.session.switchWorker(workerId);
  }

  onFiltersChanged(
    event: CustomEvent<string> | Event,
    field: 'workshopSlug' | 'workAreaSlug' | 'checkpointId' | 'doneWindow' | 'department'
  ): void {
    const value = extractModusValue(event);
    this.session.updateFilters({ [field]: value });
  }

  onSearchChanged(event: CustomEvent<string> | Event): void {
    this.session.updateFilters({ searchTerm: extractModusValue(event) });
  }

  onOpenWorkPackage(workPackage: WorkPackage): void {
    if (!this.showShopFloorFocusView()) return;
    const project = this.workPackagesService.getProjectById(workPackage.projectId);
    this.wpFocusContext.navigateWorkPackageToFocusPage(
      workPackage,
      {
        id: workPackage.projectId,
        name: project?.name,
        trimbleConnect: project?.trimbleConnectProjectId
          ? { projectId: project.trimbleConnectProjectId, projectName: project.trimbleConnectProjectName }
          : undefined,
        trimbleConnectProjectName: project?.trimbleConnectProjectName,
      },
      this.router,
      this.toast,
      { commands: ['/shop'], focusPath: '/shop-focus' }
    );
  }

  onSwitchToOffice(): void {
    this.session.leaveShopMode();
    void this.router.navigate(['/work-packages']);
  }

  columnCount(tile: ShopKanbanTile, columnId: string): number {
    if (columnId === 'Queue') return tile.queuedAssemblies;
    if (columnId === 'InProgress') return tile.inProgressAssemblies;
    if (columnId === 'Done') return tile.doneAssemblies;
    return tile.queuedAssemblies + tile.inProgressAssemblies + tile.doneAssemblies;
  }

  columnDisplayLabel(column: ShopKanbanColumn): string {
    const workAreaSlug = this.session.currentFilters().workAreaSlug;
    if (workAreaSlug === 'all') {
      return column.label;
    }
    return `${this.activeWorkAreaLabel()} — ${column.label}`;
  }

  isDateUrgent(date: Date | undefined): boolean {
    if (!date) return false;
    const diffMs = date.getTime() - Date.now();
    return diffMs < 3 * 24 * 60 * 60 * 1000;
  }
}
