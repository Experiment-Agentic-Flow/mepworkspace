import {
  ChangeDetectionStrategy,
  Component,
  signal,
  output,
  input,
  computed,
  AfterViewInit,
  OnDestroy,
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
import { WorkPackageFilter } from '@hcworkspace/fabui-design/work-packages/data-access';
import { WorkPackagesFilterPanelContentComponent } from './filter-panel-content/work-packages-filter-panel-content.component';

export type WorkPackagesToolbarView = 'filters' | 'settings';

/**
 * WorkPackagesToolbarPanelComponent - Docked panel with attached toolbar for the Work Packages page
 * Provides a sliding panel with toolbar buttons for Filter functionality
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
  activeFilterCount = input<number>(0);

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

  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'filters':
        return 'Filters';
      case 'settings':
        return 'Settings';
      default:
        return 'Panel';
    }
  });

  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'filters',
      icon: 'filter',
      label: 'Filters',
      tooltip: this.activeFilterCount() > 0 ? `${this.activeFilterCount()} filter(s) active` : 'Filters',
      active: this.isOpen() && this.activeView() === 'filters',
      badge: this.activeFilterCount() > 0 ? 1 : undefined,
    },
    {
      id: 'settings',
      icon: 'tune',
      label: 'Settings',
      tooltip: 'Settings',
      active: this.isOpen() && this.activeView() === 'settings',
    },
  ]);

  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
        action: () => this.close(),
      },
    ];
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
    // After open animation completes, allow overflow for resize handle
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
    }
    this.openAnimationTimer = setTimeout(() => {
      this.panelFullyOpen.set(true);
      this.openAnimationTimer = null;
    }, this.panelAnimationMs + this.panelOpenBufferMs);
  }

  close(): void {
    // Re-enable clipping before starting close animation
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
    if (item.id === 'filters') {
      if (this.isOpen() && this.activeView() === 'filters') {
        this.close();
      } else {
        this.activeView.set('filters');
        this.open();
      }
    } else if (item.id === 'settings') {
      if (this.isOpen() && this.activeView() === 'settings') {
        this.close();
      } else {
        this.activeView.set('settings');
        this.open();
      }
    }
  }

  openFilters(): void {
    this.activeView.set('filters');
    this.open();
  }
}
