import { Component, signal, output, input, computed, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent, ModusWcFloatingToolbarComponent, ModusWcStaticToolbarComponent, FloatingToolbarItem, PanelMode, MOBILE_BREAKPOINT, PanelPosition, SidePanelHeaderAction, StaticToolbarDockPosition } from '@hcworkspace/fabui-design/shared/feature';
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
    ProjectDetailsSidebarComponent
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
        (itemClick)="onToolbarItemClick($event)">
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
          [panelId]="'project-details-toolbar-panel-mobile'"
          (panelClose)="onPanelClosed()"
          (resizeChanged)="onResizeChanged($event)">
          @if (activeView() === 'info') {
            <fabui-project-details-sidebar
              [project]="project()"
              [totalModels]="totalModels()"
              [totalWorkPackages]="totalWorkPackages()"
              [completedWorkPackages]="completedWorkPackages()"
              [activeWorkPackages]="activeWorkPackages()"
              [progressPercentage]="progressPercentage()"
              [teamMembers]="teamMembers()"
              [projectManager]="projectManager()"
              [foreman]="foreman()"
              [priority]="priority()"
              [projectTags]="projectTags()"
              [createdDate]="createdDate()"
              [lastModifiedDate]="lastModifiedDate()">
            </fabui-project-details-sidebar>
          }
        </modus-wc-side-panel>
      }
    } @else {
      <!-- Desktop: Fixed toolbar + sliding panel -->
      <div class="fixed-toolbar-layout"
           [class]="'position-' + position()"
           [class.panel-open]="shouldShowPanel()">
        <div class="toolbar-wrapper">
          <modus-wc-static-toolbar
            [items]="toolbarItems()"
            [dockPosition]="toolbarDockPosition()"
            [compact]="true"
            [spacious]="true"
            [showLabels]="false"
            [variant]="'blue'"
            (itemClick)="onToolbarItemClick($event)">
          </modus-wc-static-toolbar>
        </div>

        <div class="panel-slider"
             [class.animations-enabled]="animationsEnabled() || isClosing()"
             [class.closing]="isClosing()"
             [class.fully-open]="panelFullyOpen()"
             [ngStyle]="panelSliderStyle()">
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
                [maxWidth]="450"
                [defaultWidth]="320"
                [floatingOffsetX]="0"
                [floatingOffsetY]="0"
                [enableMobileSheet]="false"
                [panelId]="'project-details-toolbar-panel'"
                (panelClose)="onPanelClosed()"
                (resizeChanged)="onResizeChanged($event)">
                @if (activeView() === 'info') {
                  <fabui-project-details-sidebar
                    [project]="project()"
                    [totalModels]="totalModels()"
                    [totalWorkPackages]="totalWorkPackages()"
                    [completedWorkPackages]="completedWorkPackages()"
                    [activeWorkPackages]="activeWorkPackages()"
                    [progressPercentage]="progressPercentage()"
                    [teamMembers]="teamMembers()"
                    [projectManager]="projectManager()"
                    [foreman]="foreman()"
                    [priority]="priority()"
                    [projectTags]="projectTags()"
                    [createdDate]="createdDate()"
                    [lastModifiedDate]="lastModifiedDate()">
                  </fabui-project-details-sidebar>
                }
              </modus-wc-side-panel>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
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
    
    :host(.position-left) { left: 0; right: auto; }
    :host(.position-right) { right: 0; left: auto; }

    .fixed-toolbar-layout {
      display: flex;
      height: 100%;
      pointer-events: none;
      position: relative;
      z-index: 1001;
    }
    .fixed-toolbar-layout.position-right { flex-direction: row-reverse; }
    .fixed-toolbar-layout.position-left { flex-direction: row; }

    .toolbar-wrapper {
      position: relative;
      height: 100%;
      flex-shrink: 0;
      z-index: 1002;
      pointer-events: auto;
      display: flex;
      align-items: stretch;
    }
    .position-right .toolbar-wrapper { box-shadow: -1px 0 4px rgba(0, 0, 0, 0.08); }
    .position-left .toolbar-wrapper { box-shadow: 1px 0 4px rgba(0, 0, 0, 0.08); }
    .panel-open .toolbar-wrapper { box-shadow: none; }

    .panel-slider {
      height: 100%;
      flex-shrink: 0;
      overflow: hidden;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
      display: flex;
    }
    .position-right .panel-slider { justify-content: flex-end; }
    .position-left .panel-slider { justify-content: flex-start; }
    .panel-slider.animations-enabled { transition: width var(--fab-motion-duration-panel, 200ms) var(--fab-motion-ease-standard, ease-out); }
    .panel-slider.closing { transition: width var(--fab-motion-duration-panel, 200ms) var(--fab-motion-ease-exit, ease-in); }
    .panel-slider.fully-open { overflow: visible; }

    .panel-area {
      height: 100%;
      flex-shrink: 0;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
      min-width: inherit;
    }

    .panel-slider modus-wc-side-panel { position: relative !important; height: 100%; }
    .panel-slider ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important;
      z-index: 1001 !important;
      height: 100% !important;
    }
    
    :host ::ng-deep .modus-side-panel.mode-sheet {
      position: fixed !important;
      animation: slideInSheet 0.35s cubic-bezier(0.32, 0.72, 0, 1) both !important;
      &.closing { animation: slideOutSheet 0.25s cubic-bezier(0.32, 0.72, 0, 1) forwards !important; }
      &.sheet-dragging { animation: none !important; }
    }
    
    /* Override sidebar styles when inside the panel - panel has its own header */
    :host ::ng-deep fabui-project-details-sidebar .sidebar {
      padding-top: 0 !important;
      border-left: none !important;
      background: transparent !important;
    }
    
    :host ::ng-deep fabui-project-details-sidebar .sidebar .sidebar-content {
      padding-top: 0 !important;
    }
    
    .mobile-fab-toolbar { z-index: 1040; pointer-events: auto !important; }
    :host ::ng-deep .mobile-fab-toolbar .floating-toolbar { pointer-events: auto !important; }
    :host ::ng-deep .mobile-fab-toolbar .toolbar-item { pointer-events: auto !important; cursor: pointer; }
    :host ::ng-deep modus-wc-side-panel.mode-sheet { z-index: 1050; }
    
    @keyframes slideInSheet {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    @keyframes slideOutSheet {
      from { transform: translateY(0); opacity: 1; }
      to { transform: translateY(100%); opacity: 0; }
    }
  `],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  }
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
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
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
      case 'info': return 'Project Info';
      default: return 'Panel';
    }
  });

  // Toolbar items - Info button
  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'info',
      icon: 'info',
      label: 'Project Info',
      tooltip: 'Project Info',
      active: this.isOpen() && this.activeView() === 'info'
    }
  ]);

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    return [
      {
        icon: 'close',
        title: 'Close panel',
        action: () => this.close()
      }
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
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); }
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
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
    this.panelFullyOpen.set(false);

    this.closing.emit();

    // For mobile sheet mode, set isOpen to false immediately
    if (this.isMobileViewport()) {
      this.isOpen.set(false);
      setTimeout(() => { this.closed.emit(); }, this.panelAnimationMs);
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
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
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
