import { Component, signal, output, input, computed, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent, ModusWcFloatingToolbarComponent, FloatingToolbarItem, PanelMode, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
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
      <!-- Desktop: Sliding unit - toolbar and panel slide together -->
      <div class="sliding-unit"
           [class]="'position-' + position()"
           [class.panel-open]="isOpen()"
           [class.animations-enabled]="animationsEnabled() || isClosing()"
           [class.closing]="isClosing()"
           [style.transform]="slideTransform()">
        <!-- Floating Toolbar - slides with panel -->
        <div class="toolbar-wrapper">
          <modus-wc-floating-toolbar
            class="attached-toolbar"
            [items]="toolbarItems()"
            [position]="toolbarPosition()"
            orientation="vertical"
            [compact]="true"
            [showLabels]="false"
            [draggable]="false"
            [docked]="true"
            [variant]="'blue'"
            (itemClick)="onToolbarItemClick($event)">
          </modus-wc-floating-toolbar>
        </div>

        <!-- Side Panel -->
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
    }
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
      z-index: 1001;
      pointer-events: none;
      overflow: visible;
      width: fit-content;
    }

    .sliding-unit {
      display: flex;
      flex-direction: row;
      align-items: center; /* Center toolbar vertically */
      height: 100%;
      pointer-events: none;
      position: relative;
      z-index: 1001;
    }
    
    /* Right position: toolbar on left, panel on right */
    .sliding-unit.position-right {
      flex-direction: row; /* [toolbar] [panel] */
    }
    
    /* Left position: panel on left, toolbar on right */
    .sliding-unit.position-left {
      flex-direction: row-reverse; /* [panel] [toolbar] (reversed) */
    }
    
    .sliding-unit.animations-enabled {
      transition: transform 0.3s ease-in-out;
    }
    
    .sliding-unit.closing {
      transition: transform 0.3s ease-in;
    }

    .toolbar-wrapper {
      position: relative;
      flex-shrink: 0;
      z-index: 1002;
      pointer-events: auto;
      display: flex;
      align-items: center; /* Center toolbar vertically */
    }

    .panel-area {
      height: 100%;
      flex-shrink: 0;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
    }
    
    /* Override floating-toolbar absolute positioning to use flex layout */
    .attached-toolbar {
      position: relative !important;
    }
    
    /* Right position: toolbar connects to panel on its right */
    :host(.position-right) ::ng-deep .attached-toolbar .floating-toolbar {
      position: relative !important;
      top: auto !important;
      right: auto !important;
      transform: none !important;
      border-top-right-radius: 0 !important;
      border-bottom-right-radius: 0 !important;
      border-right: none !important;
    }
    
    /* Left position: toolbar connects to panel on its left */
    :host(.position-left) ::ng-deep .attached-toolbar .floating-toolbar {
      position: relative !important;
      top: auto !important;
      left: auto !important;
      transform: none !important;
      border-top-left-radius: 0 !important;
      border-bottom-left-radius: 0 !important;
      border-left: none !important;
    }

    /* Desktop panel styles - inside sliding-unit */
    .sliding-unit ::ng-deep modus-wc-side-panel {
      position: relative !important;
      height: 100%;
    }

    .sliding-unit ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important; /* Desktop: sliding-unit handles animation */
      z-index: 1001 !important;
      background: var(--modus-wc-color-base-page, #f9fafb) !important;
      height: 100% !important;
      
      .panel-content {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
      
      .panel-header {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
    }
    
    /* Mobile sheet mode - allow animations */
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
    
    /* Override sidebar styles when inside the panel - panel has its own header */
    :host ::ng-deep fabui-project-details-sidebar .sidebar {
      padding-top: 0 !important;
      border-left: none !important;
      background: transparent !important;
    }
    
    :host ::ng-deep fabui-project-details-sidebar .sidebar .sidebar-content {
      padding-top: 0 !important;
    }
    
    /* Mobile FAB toolbar positioning */
    .mobile-fab-toolbar {
      z-index: 1040;
      pointer-events: auto !important;
    }
    
    /* Ensure FAB toolbar items are clickable */
    :host ::ng-deep .mobile-fab-toolbar .floating-toolbar {
      pointer-events: auto !important;
    }
    
    :host ::ng-deep .mobile-fab-toolbar .toolbar-item {
      pointer-events: auto !important;
      cursor: pointer;
    }
    
    /* Ensure mobile side panel uses full viewport */
    :host ::ng-deep modus-wc-side-panel.mode-sheet {
      z-index: 1050;
    }
    
    /* Sheet animation keyframes - must be defined at component level */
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
  `],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  }
})
export class ProjectDetailsToolbarPanelComponent implements AfterViewInit, OnDestroy {
  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);
  
  // Mobile viewport detection
  isMobileViewport = signal<boolean>(false);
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
    // Clean up media query listener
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
  
  // Computed transform based on panel state, width, and position
  slideTransform = computed(() => {
    if (this.isOpen() && !this.isClosing()) {
      return 'translateX(0)';
    }
    
    const width = this.panelWidth();
    const pos = this.position();
    
    // Slide direction depends on position
    if (pos === 'right') {
      // Right position: slide right (positive X) to hide panel
      return `translateX(${width}px)`;
    } else {
      // Left position: slide left (negative X) to hide panel
      return `translateX(-${width}px)`;
    }
  });
  
  // Toolbar position for correct styling (rounded corners facing outward)
  toolbarPosition = computed(() => {
    return this.position() === 'right' ? 'right-center' : 'left-center';
  });
  
  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });
  
  // Output events
  opened = output<void>();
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
  }

  /**
   * Close the panel
   */
  close(): void {
    // For mobile sheet mode, set isOpen to false immediately
    // The side-panel's internal effect will handle the closing animation
    // and keep the panel visible during the animation via panelVisible signal
    if (this.isMobileViewport()) {
      this.isOpen.set(false);
      // Delay emitting closed until animation completes
      setTimeout(() => {
        this.closed.emit();
      }, 300);
    } else {
      // Desktop mode: use existing animation flow via sliding-unit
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
    this.isClosing.set(true);
    
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300);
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
