import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, computed, effect, inject, input, OnDestroy, output, signal } from '@angular/core';
import {
  FloatingToolbarItem,
  MOBILE_BREAKPOINT,
  ModusWcFloatingToolbarComponent,
  ModusWcSidePanelComponent,
  ModusWcStaticToolbarComponent,
  PanelMode,
  PanelPosition,
  StaticToolbarDockPosition,
} from '@hcworkspace/fabui/shared/feature';
import { SidePanelHeaderAction, SidePanelHeaderComponent } from '@hcworkspace/fabui/shared/side-panel-header';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { Project } from '@hcworkspace/fabui/projects/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { featureScopeFactory, featureScopeName } from '../../../transloco.scope';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';
import { ProjectsFilterPanelContentComponent } from '../projects-filter-panel-content/projects-filter-panel-content.component';

export type ProjectsToolbarView = 'filters' /* | 'settings' */;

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
    TranslocoModule,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    ProjectsFilterPanelContentComponent,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './projects-toolbar-panel.component.html',
  styleUrl: './projects-toolbar-panel.component.scss',
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  },
})
export class ProjectsToolbarPanelComponent implements AfterViewInit, OnDestroy {
  private readonly translocoService = inject(TranslocoService);
  private readonly unsubscribe$ = new Subject<void>();

  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);

  // Mobile viewport detection
  isMobileViewport = signal<boolean>(false);

  // Tracks when the open animation has completed so overflow can be set to visible
  panelFullyOpen = signal<boolean>(false);
  private openAnimationTimer: ReturnType<typeof setTimeout> | null = null;

  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  // Translation signals - initialized after component setup
  private readonly filtersTranslation = signal('');
  private readonly filtersActiveTranslation = signal('');
  private readonly closePanelTranslation = signal('');

  ngAfterViewInit(): void {
    // Enable animations after initial render to prevent slide-in on page load
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });

    // Initialize mobile detection
    this.initMobileDetection();

    // Load translations after component is fully initialized
    this.translocoService
      .selectTranslate('toolbar.filters', {}, featureScopeName)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value) => {
        this.filtersTranslation.set(value || 'Filters');
      });

    this.translocoService
      .selectTranslate('toolbar.filtersActive', {}, featureScopeName)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value) => {
        this.filtersActiveTranslation.set(value || 'active');
      });

    this.translocoService
      .selectTranslate('toolbar.closePanel', {}, featureScopeName)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((value) => {
        this.closePanelTranslation.set(value || 'Close');
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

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
  loading = input<boolean>(false);
  errorMessage = input<string | null>(null);
  currentFilterState = input<ProjectsFilterState>();
  activeFilterCount = input<number>(0);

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
  closed = output<void>();
  filterChange = output<ProjectsFilterState>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();
  retryRequested = output<void>();

  constructor() {
    effect(() => {
      if (!this.isOpen()) {
        return;
      }

      if (this.loading() || this.errorMessage()) {
        return;
      }

      if (this.projects().length === 0) {
        this.retryRequested.emit();
      }
    });
  }

  // Panel title based on active view
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'filters':
        return this.filtersTranslation();
      // case 'settings':
      //   return 'Settings';
      default:
        return 'Panel';
    }
  });

  // Toolbar items - Filters and Settings buttons
  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'filters',
      icon: 'filter',
      label: this.filtersTranslation(),
      tooltip:
        this.activeFilterCount() > 0
          ? `${this.activeFilterCount()} ${this.filtersActiveTranslation()}`
          : this.filtersTranslation(),
      active: this.isOpen() && this.activeView() === 'filters',
      badge: this.activeFilterCount() > 0 ? 1 : undefined,
    },
    // {
    //   id: 'settings',
    //   icon: 'tune',
    //   label: 'Settings',
    //   tooltip: 'Settings',
    //   active: this.isOpen() && this.activeView() === 'settings',
    // },
  ]);

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: this.closePanelTranslation(),
        action: () => this.close(),
      },
    ];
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
    }, 350);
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

    if (this.isMobileViewport()) {
      this.isOpen.set(false);
      setTimeout(() => {
        this.closed.emit();
      }, 300);
    } else {
      // Desktop mode: use existing animation flow via panel-slider width transition
      this.isClosing.set(true);
      setTimeout(() => {
        this.isOpen.set(false);
        this.isClosing.set(false);
        this.closed.emit();
      }, 300);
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

    this.isClosing.set(true);
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300);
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
      if (this.isOpen() && this.activeView() === 'filters') {
        this.close();
      } else {
        this.activeView.set('filters');
        this.open();
      }
      // } else if (item.id === 'settings') {
      //   if (this.isOpen() && this.activeView() === 'settings') {
      //     this.close();
      //   } else {
      //     this.activeView.set('settings');
      //     this.open();
      //   }
    }
  }

  /**
   * Open filters panel programmatically
   */
  openFilters(): void {
    this.activeView.set('filters');
    this.open();
  }
}
