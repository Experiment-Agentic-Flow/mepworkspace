import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, computed, input, OnDestroy, output, signal } from '@angular/core';
import {
  FloatingToolbarItem,
  MOBILE_BREAKPOINT,
  ModusWcFloatingToolbarComponent,
  ModusWcSidePanelComponent,
  ModusWcStaticToolbarComponent,
  PanelMode,
  PanelPosition,
  SidePanelHeaderAction,
  StaticToolbarDockPosition,
} from '@hcworkspace/fabui/shared/feature';
import { ModusWcIconComponent } from '@hcworkspace/fabui/shared/ui-components';
import { Project } from 'libs/fabui/projects/model/src/lib/models/project.model';
import { ProjectDetailsSidebarComponent } from '../project-details-sidebar/project-details-sidebar.component';
import { ProjectsFilterState } from '../project-list-filter/project-list-filter.component';
import { ProjectsFilterPanelContentComponent } from '../projects-filter-panel/projects-filter-panel-content/projects-filter-panel-content.component';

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
    ModusWcIconComponent,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    ProjectsFilterPanelContentComponent,
    ProjectDetailsSidebarComponent,
  ],
  template: `
    <!-- Mobile: Floating FAB toolbar (separate from panel) -->
    @if (isMobileViewport()) {
      <modus-wc-floating-toolbar
        class="mobile-fab-toolbar"
        [items]="toolbarItems()"
        [fabMode]="true"
        [fabPosition]="'bottom-right'"
        [fabOffset]="16"
        [variant]="'blue'"
        (itemClick)="onToolbarItemClick($event)"
      >
      </modus-wc-floating-toolbar>

      <!-- Mobile: Side Panel (will auto-switch to sheet mode) -->
      @if (shouldShowPanel()) {
        <modus-wc-side-panel
          [mode]="mode()"
          [position]="position()"
          [isOpen]="isOpen"
          [title]="panelTitle()"
          [headerActions]="headerActions()"
          [resizable]="false"
          [draggable]="false"
          [collapsible]="false"
          [enableMobileSheet]="true"
          [sheetMaxHeightPercent]="0.85"
          [showSheetBackdrop]="false"
          [panelId]="'projects-toolbar-panel-mobile'"
          (panelClose)="onPanelClosed()"
          (resizeChanged)="onResizeChanged($event)"
        >
          @if (activeView() === 'filters') {
            <fabui-projects-filter-panel-content
              [projects]="projects()"
              [currentFilterState]="currentFilterState()"
              (filterChange)="filterChange.emit($event)"
              (closeRequested)="onCloseRequested()"
            />
            <!-- } @else if (activeView() === 'settings') {
            <div class="coming-soon-content">
              <div class="coming-soon-icon">
                <modus-wc-icon name="tune" decorative size="lg"></modus-wc-icon>
              </div>
              <h3>Coming Soon</h3>
              <p>Project settings and configuration options will be available in a future update.</p>
            </div> -->
          }
        </modus-wc-side-panel>
      }
    } @else {
      <!-- Desktop: Fixed toolbar + sliding panel -->
      <div class="fixed-toolbar-layout" [class]="'position-' + position()" [class.panel-open]="shouldShowPanel()">
        <div class="toolbar-wrapper">
          <modus-wc-static-toolbar
            [items]="toolbarItems()"
            [dockPosition]="toolbarDockPosition()"
            [compact]="true"
            [spacious]="true"
            [showLabels]="false"
            [variant]="'blue'"
            (itemClick)="onToolbarItemClick($event)"
          >
          </modus-wc-static-toolbar>
        </div>

        <div
          class="panel-slider"
          [class.animations-enabled]="animationsEnabled() || isClosing()"
          [class.closing]="isClosing()"
          [class.fully-open]="panelFullyOpen()"
          [ngStyle]="panelSliderStyle()"
        >
          <div class="panel-area" [style.width.px]="panelWidth()">
            @if (shouldShowPanel()) {
              <modus-wc-side-panel
                [mode]="mode()"
                [position]="position()"
                [isOpen]="isOpen"
                [title]="panelTitle()"
                [headerActions]="headerActions()"
                [resizable]="true"
                [draggable]="mode() === 'floating'"
                [collapsible]="false"
                [minWidth]="280"
                [maxWidth]="600"
                [defaultWidth]="340"
                [floatingOffsetX]="0"
                [floatingOffsetY]="0"
                [enableMobileSheet]="false"
                [panelId]="'projects-toolbar-panel'"
                (panelClose)="onPanelClosed()"
                (resizeChanged)="onResizeChanged($event)"
              >
                @if (activeView() === 'filters') {
                  <fabui-projects-filter-panel-content
                    [projects]="projects()"
                    [currentFilterState]="currentFilterState()"
                    (filterChange)="filterChange.emit($event)"
                    (closeRequested)="onCloseRequested()"
                  />
                  <!-- } @else if (activeView() === 'settings') {
                  <div class="coming-soon-content">
                    <div class="coming-soon-icon">
                      <modus-wc-icon name="tune" decorative size="lg"></modus-wc-icon>
                    </div>
                    <h3>Coming Soon</h3>
                    <p>Project settings and configuration options will be available in a future update.</p>
                  </div> -->
                }
              </modus-wc-side-panel>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
        position: absolute;
        top: 0;
        bottom: 0;
        z-index: 1001;
        pointer-events: none;
        overflow: visible;
        width: fit-content;
      }

      :host(.position-left) {
        left: 0;
        right: auto;
      }
      :host(.position-right) {
        right: 0;
        left: auto;
      }

      .fixed-toolbar-layout {
        display: flex;
        height: 100%;
        pointer-events: none;
        position: relative;
        z-index: 1001;
      }
      .fixed-toolbar-layout.position-right {
        flex-direction: row-reverse;
      }
      .fixed-toolbar-layout.position-left {
        flex-direction: row;
      }

      .toolbar-wrapper {
        position: relative;
        height: 100%;
        flex-shrink: 0;
        z-index: 1002;
        pointer-events: auto;
        display: flex;
        align-items: stretch;
      }
      .position-right .toolbar-wrapper {
        box-shadow: -1px 0 4px rgba(0, 0, 0, 0.08);
      }
      .position-left .toolbar-wrapper {
        box-shadow: 1px 0 4px rgba(0, 0, 0, 0.08);
      }
      .panel-open .toolbar-wrapper {
        box-shadow: none;
      }

      .panel-slider {
        height: 100%;
        flex-shrink: 0;
        overflow: hidden;
        position: relative;
        z-index: 1000;
        pointer-events: auto;
        display: flex;
      }
      .position-right .panel-slider {
        justify-content: flex-end;
      }
      .position-left .panel-slider {
        justify-content: flex-start;
      }
      /* Panel shadow handled by modus-wc-side-panel component */
      .panel-slider.animations-enabled {
        transition: width 0.3s ease-in-out;
      }
      .panel-slider.closing {
        transition: width 0.3s ease-in;
      }
      .panel-slider.fully-open {
        overflow: visible;
      }

      .panel-area {
        height: 100%;
        flex-shrink: 0;
        position: relative;
        z-index: 1000;
        pointer-events: auto;
        min-width: inherit;
      }

      .panel-slider modus-wc-side-panel {
        position: relative !important;
        height: 100%;
      }
      .panel-slider ::ng-deep .modus-side-panel {
        position: relative !important;
        animation: none !important;
        z-index: 1001 !important;
        height: 100% !important;
      }

      :host ::ng-deep .modus-side-panel.mode-sheet {
        position: fixed !important;
        animation: slideInSheet 0.35s cubic-bezier(0.32, 0.72, 0, 1) both !important;
        &.closing {
          animation: slideOutSheet 0.25s cubic-bezier(0.32, 0.72, 0, 1) forwards !important;
        }
        &.sheet-dragging {
          animation: none !important;
        }
      }

      :host ::ng-deep fabui-project-details-sidebar .sidebar .sidebar-content {
        padding-top: 1rem !important;
      }

      .coming-soon-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 3rem 2rem;
        text-align: center;
        height: 100%;
        .coming-soon-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: var(--modus-wc-color-primary-light, #dcedf9);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
          modus-wc-icon {
            color: var(--modus-wc-color-primary, #0063a3);
          }
        }
        h3 {
          margin: 0 0 0.75rem 0;
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--modus-wc-color-base-content, #252a2e);
        }
        p {
          margin: 0;
          font-size: 0.875rem;
          color: var(--modus-wc-color-base-content-secondary, #6a6e79);
          line-height: 1.5;
          max-width: 280px;
        }
      }

      .mobile-fab-toolbar {
        z-index: 1040;
        pointer-events: auto !important;
      }
      :host ::ng-deep .mobile-fab-toolbar .floating-toolbar {
        pointer-events: auto !important;
      }
      :host ::ng-deep .mobile-fab-toolbar .toolbar-item {
        pointer-events: auto !important;
        cursor: pointer;
      }
      :host ::ng-deep modus-wc-side-panel.mode-sheet {
        z-index: 1050;
      }

      @keyframes slideInSheet {
        from {
          transform: translateY(100%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
      @keyframes slideOutSheet {
        from {
          transform: translateY(0);
          opacity: 1;
        }
        to {
          transform: translateY(100%);
          opacity: 0;
        }
      }
    `,
  ],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  },
})
export class ProjectsToolbarPanelComponent implements AfterViewInit, OnDestroy {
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

  // Panel title based on active view
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'filters':
        return 'Filters';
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
      label: 'Filters',
      tooltip: this.activeFilterCount() > 0 ? `${this.activeFilterCount()} filter(s) active` : 'Filters',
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
