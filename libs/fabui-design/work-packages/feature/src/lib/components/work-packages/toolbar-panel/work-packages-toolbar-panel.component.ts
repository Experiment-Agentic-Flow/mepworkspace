import {
  ChangeDetectionStrategy,
  Component,
  signal,
  output,
  input,
  computed,
  AfterViewInit,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import {
  ModusWcSidePanelComponent,
  ModusWcFloatingToolbarComponent,
  ModusWcStaticToolbarComponent,
  FloatingToolbarItem,
  PanelMode,
  MOBILE_BREAKPOINT,
  PanelPosition,
  SidePanelHeaderAction,
  StaticToolbarDockPosition,
} from '@hcworkspace/fabui-design/shared/feature';
import { WorkPackage, WorkPackageFilter } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackagesFilterPanelContentComponent } from './filter-panel-content/work-packages-filter-panel-content.component';
import {
  WorkPackageCreatePanelContentComponent,
  CreateWorkPackageFormData,
  CreatedFor3DEvent,
} from '../create-panel/work-package-create-panel-content.component';

export type WorkPackagesToolbarView = 'filters' | 'settings' | 'create';

/**
 * WorkPackagesToolbarPanelComponent - Docked panel with attached toolbar for the Work Packages page.
 * Hosts filters, settings, and the create/edit work package form as panel views.
 */
@Component({
  selector: 'fabui-work-packages-toolbar-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcIconComponent,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    WorkPackagesFilterPanelContentComponent,
    WorkPackageCreatePanelContentComponent,
  ],
  templateUrl: './work-packages-toolbar-panel.component.html',
  styleUrls: ['./work-packages-toolbar-panel.component.scss'],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkPackagesToolbarPanelComponent implements AfterViewInit, OnDestroy {
  private readonly panelAnimationMs = 200;
  private readonly panelOpenBufferMs = 30;
  animationsEnabled = signal<boolean>(false);
  isMobileViewport = signal<boolean>(false);
  panelFullyOpen = signal<boolean>(false);
  private openAnimationTimer: ReturnType<typeof setTimeout> | null = null;
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  ngAfterViewInit(): void {
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
    this.initMobileDetection();
  }

  ngOnDestroy(): void {
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
    if (this.mediaQuery && this.mediaQueryHandler) {
      this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      this.mediaQuery = null;
      this.mediaQueryHandler = null;
    }
  }

  private initMobileDetection(): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.isMobileViewport.set(this.mediaQuery.matches);

    this.mediaQueryHandler = (e: MediaQueryListEvent) => {
      this.isMobileViewport.set(e.matches);
    };

    this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
  }

  // Inputs
  mode = input<PanelMode>('docked');
  position = input<PanelPosition>('right');
  currentFilter = input<WorkPackageFilter>({});
  filterScope = input<string>('default');
  activeFilterCount = input<number>(0);

  // Create/edit form inputs
  readonly projectId = input<string | undefined>();
  readonly trimbleConnectProjectId = input<string | undefined>();
  readonly defaultProjectId = input<string | undefined>();
  readonly createMode = input<'create' | 'edit'>('create');
  readonly editWorkPackage = input<WorkPackage | null>(null);
  readonly allowCreate = input<boolean>(true);
  readonly showAdvancedFilters = input<boolean>(true);
  readonly showSettingsToolbar = input<boolean>(true);

  // State
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  activeView = signal<WorkPackagesToolbarView>('filters');
  panelWidth = signal<number>(340);

  // Computed
  panelSliderStyle = computed(() => {
    const width = this.isOpen() && !this.isClosing() ? this.panelWidth() : 0;
    return { width: width + 'px' };
  });

  toolbarDockPosition = computed<StaticToolbarDockPosition>(() => {
    return this.position() as StaticToolbarDockPosition;
  });

  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });

  // Outputs
  opened = output<void>();
  closing = output<void>();
  closed = output<void>();
  filterChange = output<WorkPackageFilter>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  readonly wpCreated = output<CreateWorkPackageFormData>();
  readonly wpUpdated = output<{ id: string; data: CreateWorkPackageFormData }>();
  readonly wpCreatedFor3D = output<CreatedFor3DEvent>();
  readonly wpCancelled = output<void>();
  readonly createRequested = output<void>();

  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'filters':
        return 'Filters';
      case 'settings':
        return 'Settings';
      case 'create':
        return this.createMode() === 'edit' ? 'Edit Work Package' : 'New Work Package';
      default:
        return 'Panel';
    }
  });

  toolbarItems = computed<FloatingToolbarItem[]>(() => {
    const isCreateViewActive = this.isOpen() && this.activeView() === 'create';
    const isEditingInCreateView = isCreateViewActive && this.createMode() === 'edit';

    return [
      {
        id: 'filters',
        icon: 'filter',
        label: 'Filters',
        tooltip: this.activeFilterCount() > 0 ? `${this.activeFilterCount()} filter(s) active` : 'Filters',
        active: this.isOpen() && this.activeView() === 'filters',
        badge: this.activeFilterCount() > 0 ? 1 : undefined,
      },
      ...(this.showSettingsToolbar()
        ? [
            {
              id: 'settings',
              icon: 'tune',
              label: 'Settings',
              tooltip: 'Settings',
              active: this.isOpen() && this.activeView() === 'settings',
            } as FloatingToolbarItem,
          ]
        : []),
      ...(this.allowCreate()
        ? [
            {
              id: 'create',
              icon: isEditingInCreateView ? 'pencil' : 'add',
              label: isEditingInCreateView ? 'Edit' : 'New',
              tooltip: isEditingInCreateView ? 'Edit Work Package' : 'New Work Package',
              active: isCreateViewActive,
            } as FloatingToolbarItem,
          ]
        : []),
    ];
  });

  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [];
  });

  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    this.isOpen.set(true);
    this.opened.emit();
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
    }
    this.openAnimationTimer = setTimeout(() => {
      this.panelFullyOpen.set(true);
      this.openAnimationTimer = null;
    }, this.panelAnimationMs + this.panelOpenBufferMs);
  }

  close(): void {
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
    this.panelFullyOpen.set(false);

    if (this.isMobileViewport()) {
      this.closing.emit();
      this.isOpen.set(false);
      setTimeout(() => {
        this.closed.emit();
      }, this.panelAnimationMs);
    } else {
      this.closing.emit();
      this.isClosing.set(true);
      setTimeout(() => {
        this.isOpen.set(false);
        this.isClosing.set(false);
        this.closed.emit();
      }, this.panelAnimationMs);
    }
  }

  onPanelClosed(): void {
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
    this.panelFullyOpen.set(false);

    this.closing.emit();
    this.isClosing.set(true);
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, this.panelAnimationMs);
  }

  onCloseRequested(): void {
    this.close();
  }

  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.panelWidth.set(event.width);
    }
    this.resizeChanged.emit(event);
  }

  onToolbarItemClick(item: FloatingToolbarItem): void {
    const view = item.id as WorkPackagesToolbarView;
    if (view === 'create') {
      if (!this.allowCreate()) return;
      if (this.isOpen() && this.activeView() === 'create' && this.createMode() === 'edit') {
        this.wpCancelled.emit();
        this.close();
        return;
      }

      this.createRequested.emit();
      return;
    }

    if (this.isOpen() && this.activeView() === view) {
      this.close();
    } else {
      this.activeView.set(view);
      this.open();
    }
  }

  openFilters(): void {
    this.activeView.set('filters');
    this.open();
  }

  openFiltersAtDueDate(): void {
    this.activeView.set('filters');
    this.open();
    setTimeout(() => {
      this.filterContent?.scrollToDueDate();
    }, this.panelAnimationMs + this.panelOpenBufferMs);
  }

  @ViewChild('filterContent')
  private filterContent?: WorkPackagesFilterPanelContentComponent;

  openCreate(): void {
    this.activeView.set('create');
    this.open();
  }

  /** Convenience: close + reopen create after animation (to remount form for context switch) */
  reopenCreate(): void {
    if (this.isOpen()) {
      this.close();
      setTimeout(() => this.openCreate(), this.panelAnimationMs + 30);
    } else {
      this.openCreate();
    }
  }

  onCreateCancelled(): void {
    this.wpCancelled.emit();
    this.close();
  }
}
