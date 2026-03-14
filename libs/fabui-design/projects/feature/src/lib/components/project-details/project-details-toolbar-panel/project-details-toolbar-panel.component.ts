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
import { Project } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectDetailsSidebarComponent } from '../../project-details-sidebar/project-details-sidebar.component';

export type ProjectDetailsToolbarView = 'info' | 'settings';

/**
 * ProjectDetailsToolbarPanelComponent - Docked panel with attached toolbar for the Project Details page
 * Similar to ProjectsToolbarPanelComponent, provides a sliding panel with toolbar buttons
 * Displays project information in a collapsible side panel
 */
@Component({
  selector: 'fabui-project-details-toolbar-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    ProjectDetailsSidebarComponent,
  ],
  templateUrl: './project-details-toolbar-panel.component.html',
  styleUrls: ['./project-details-toolbar-panel.component.scss'],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDetailsToolbarPanelComponent implements AfterViewInit, OnDestroy {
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

  // Project data inputs (passed through to sidebar)
  project = input.required<Project>();
  totalModels = input<number>(0);
  totalWorkPackages = input<number>(0);
  completedWorkPackages = input<number>(0);
  activeWorkPackages = input<number>(0);
  progressPercentage = input<number>(0);
  teamMembers = input<number>(0);
  projectManager = input<string>('Unassigned');
  foreman = input<string>('Unassigned');
  priority = input<string>('medium');
  projectTags = input<string[]>([]);
  createdDate = input<string>('Not available');
  lastModifiedDate = input<string>('Not available');

  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);

  // Active view state
  activeView = signal<ProjectDetailsToolbarView>('info');

  // Track panel width for dynamic sliding transform
  panelWidth = signal<number>(320);

  // Computed panel slider style for width animation
  panelSliderStyle = computed(() => {
    const width = this.isOpen() && !this.isClosing() ? this.panelWidth() : 0;
    return { width: width + 'px' };
  });

  // Toolbar dock position for the static toolbar
  toolbarDockPosition = computed<StaticToolbarDockPosition>(() => {
    return this.position() as StaticToolbarDockPosition;
  });

  // Tracks when the open animation has completed so overflow can be set to visible
  panelFullyOpenComputed = computed(() => this.panelFullyOpen());

  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });

  // Output events
  opened = output<void>();
  closing = output<void>();
  closed = output<void>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();

  // Panel title based on active view
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'info':
        return 'Project Info';
      default:
        return 'Panel';
    }
  });

  // Toolbar items - Info button
  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'info',
      icon: 'info',
      label: 'Project Info',
      tooltip: 'Project Info',
      active: this.isOpen() && this.activeView() === 'info',
    },
  ]);

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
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

    // For mobile sheet mode, set isOpen to false immediately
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
    if (item.id === 'info') {
      if (this.isOpen() && this.activeView() === 'info') {
        this.close();
      } else {
        this.activeView.set('info');
        this.open();
      }
    }
  }

  /**
   * Open info panel programmatically
   */
  openInfo(): void {
    this.activeView.set('info');
    this.open();
  }
}
