import {
  ChangeDetectionStrategy,
  Component,
  signal,
  output,
  input,
  computed,
  effect,
  AfterViewInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { Project } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFilterPanelContentComponent } from '../projects-filter-panel/projects-filter-panel-content/projects-filter-panel-content.component';
import { ProjectsFilterState } from '../projects-filter/projects-filter.component';

export type ProjectsToolbarView = 'filters' | 'settings';

/**
 * ProjectsToolbarPanelComponent - Docked panel with attached toolbar for the Projects page
 * Similar to ModelPanelComponent, provides a sliding panel with toolbar buttons
 * Supports Filter and Quick View functionality
 */
@Component({
  selector: 'fabui-projects-toolbar-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcIconComponent,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    ProjectsFilterPanelContentComponent,
  ],
  templateUrl: './projects-toolbar-panel.component.html',
  styleUrls: ['./projects-toolbar-panel.component.scss'],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectsToolbarPanelComponent implements AfterViewInit, OnDestroy {
  private readonly panelAnimationMs = 200;
  private readonly panelOpenBufferMs = 30;

  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);

  // Mobile viewport detection
  isMobileViewport = signal<boolean>(false);

  // Tracks when the open animation has completed so overflow can be set to visible
  panelFullyOpen = signal<boolean>(false);
  private openAnimationTimer: ReturnType<typeof setTimeout> | null = null;

  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  ngAfterViewInit(): void {
    // Enable animations after initial render to prevent slide-in on page load
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });

    // Initialize mobile detection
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

  /**
   * Initialize mobile viewport detection
   */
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

  // Data inputs
  projects = input<Project[]>([]);
  currentFilterState = input<ProjectsFilterState>();
  activeFilterCount = input<number>(0);
  showFilters = input<boolean>(true);
  showSettings = input<boolean>(true);

  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);

  // Active view state
  activeView = signal<ProjectsToolbarView>('filters');

  // Track panel width for dynamic sliding transform
  panelWidth = signal<number>(340);

  // Computed panel slider style for width animation
  panelSliderStyle = computed(() => {
    const width = this.isOpen() && !this.isClosing() ? this.panelWidth() : 0;
    return { width: width + 'px' };
  });

  // Toolbar dock position for the static toolbar
  toolbarDockPosition = computed<StaticToolbarDockPosition>(() => {
    return this.position() as StaticToolbarDockPosition;
  });

  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });

  // Output events
  opened = output<void>();
  closing = output<void>();
  closed = output<void>();
  filterChange = output<ProjectsFilterState>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  // Panel title based on active view
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'filters':
        return 'Filters';
      case 'settings':
        return 'Project Settings Panel';
      default:
        return 'Panel';
    }
  });

  // Toolbar items - Filters and Settings buttons
  toolbarItems = computed<FloatingToolbarItem[]>(() => {
    const items: FloatingToolbarItem[] = [];

    if (this.showFilters()) {
      items.push({
        id: 'filters',
        icon: 'filter',
        label: 'Filters',
        tooltip: this.activeFilterCount() > 0 ? `${this.activeFilterCount()} filter(s) active` : 'Filters',
        active: this.isOpen() && this.activeView() === 'filters',
        badge: this.activeFilterCount() > 0 ? 1 : undefined,
      });
    }

    if (this.showSettings()) {
      items.push({
        id: 'settings',
        icon: 'tune',
        label: 'Project Settings Panel',
        tooltip: 'Project Settings Panel',
        active: this.isOpen() && this.activeView() === 'settings',
      });
    }

    return items;
  });

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [];
  });

  /**
   * Toggle panel open/close
   */
  toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  /**
   * Open the panel
   */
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

  /**
   * Close the panel
   */
  close(): void {
    // Re-enable clipping before starting close animation
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
    this.panelFullyOpen.set(false);

    this.closing.emit();

    if (this.isMobileViewport()) {
      this.isOpen.set(false);
      setTimeout(() => {
        this.closed.emit();
      }, this.panelAnimationMs);
    } else {
      // Desktop mode: use existing animation flow via panel-slider width transition
      this.isClosing.set(true);
      setTimeout(() => {
        this.isOpen.set(false);
        this.isClosing.set(false);
        this.closed.emit();
      }, this.panelAnimationMs);
    }
  }

  /**
   * Handle panel closed event from SidePanel
   */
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

  /**
   * Handle close requested from content component
   */
  onCloseRequested(): void {
    this.close();
  }

  /**
   * Handle resize changed from SidePanel
   */
  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.panelWidth.set(event.width);
    }
    this.resizeChanged.emit(event);
  }

  /**
   * Handle toolbar item click
   * If clicking an already active button, close the panel
   * Otherwise, open panel and switch to that view
   */
  onToolbarItemClick(item: FloatingToolbarItem): void {
    if (item.id === 'filters') {
      if (!this.showFilters()) return;
      if (this.isOpen() && this.activeView() === 'filters') {
        this.close();
      } else {
        this.activeView.set('filters');
        this.open();
      }
    } else if (item.id === 'settings') {
      if (!this.showSettings()) return;
      if (this.isOpen() && this.activeView() === 'settings') {
        this.close();
      } else {
        this.activeView.set('settings');
        this.open();
      }
    }
  }

  /**
   * Open filters panel programmatically
   */
  openFilters(): void {
    if (!this.showFilters()) return;
    this.activeView.set('filters');
    this.open();
  }

  constructor() {
    effect(
      () => {
        const settingsVisible = this.showSettings();
        const filtersVisible = this.showFilters();
        const activeView = this.activeView();

        if (activeView === 'settings' && !settingsVisible) {
          this.activeView.set('filters');
          if (!filtersVisible) {
            this.close();
          }
        }
      },
      { allowSignalWrites: true }
    );
  }
}
