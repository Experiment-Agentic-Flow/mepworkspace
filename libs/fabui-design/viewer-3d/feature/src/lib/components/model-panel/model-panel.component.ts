import { Component, signal, output, input, ViewChild, computed, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent, ModusWcFloatingToolbarComponent, ModusWcStaticToolbarComponent, FloatingToolbarItem, PanelMode, MOBILE_BREAKPOINT, PanelPosition, SidePanelHeaderAction, StaticToolbarDockPosition } from '@hcworkspace/fabui-design/shared/feature';
import { ModelPanelContentComponent } from './model-panel-content/model-panel-content.component';
import { BomPanelComponent } from '../bom-panel/bom-panel.component';
import { ModelFilterState, DEFAULT_FILTER_STATE } from './filters-tab/filter.models';
import { ColorByMode } from './appearance-tab/appearance.models';

/**
 * ModelPanelComponent - Thin wrapper around SidePanel + ModelPanelContentComponent
 * Maintains backward compatibility while using the new SidePanel architecture
 * Supports both floating and docked modes
 *
 * Desktop: Uses a fixed static toolbar anchored to the container edge.
 * Only the panel slides in/out; the toolbar never moves.
 *
 * Mobile: Uses a floating FAB toolbar with sheet-style panel.
 */
@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModusWcStaticToolbarComponent,
    ModelPanelContentComponent,
    BomPanelComponent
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
        [variant]="'light-gray'"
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
          [panelId]="panelId() + '-mobile'"
          (panelClose)="onPanelClosed()"
          (layoutChanged)="onLayoutChanged($event)"
          (resizeChanged)="onResizeChanged($event)">
          @if (activeView() !== 'bom') {
            <fabui-model-panel-content
              #content
              [activeView]="activeView()"
              [modelVisibility]="modelVisibilityState()"
              [modelLoading]="modelLoadingState()"
              [filterStateInput]="filterState()"
              [assemblyShowCreateFormInput]="assemblyShowCreateForm()"
              [assemblyBatchModeEnabledInput]="assemblyBatchModeEnabled()"
              (closeRequested)="onCloseRequested()"
              (modelVisibilityChanged)="modelVisibilityChanged.emit($event)"
              (modelVisibilityStateChanged)="modelVisibilityState.set($event)"
              (modelLoadingStateChanged)="modelLoadingState.set($event)"
              (projectSelected)="projectSelected.emit($event)"
              (activeFilterCountChanged)="activeFilterCount.set($event)"
              (filterStateChanged)="filterState.set($event)"
              (assemblyShowCreateFormChanged)="assemblyShowCreateForm.set($event)"
              (assemblyBatchModeEnabledChanged)="assemblyBatchModeEnabled.set($event)"
              (colorByModeOutput)="onColorByModeChanged($event)" />
          } @else {
            <fabui-bom-panel
              #bomPanel
              [panelLayout]="'side'"
              [showHeader]="false"
              (panelDetached)="onBomDetached()"
              (closeRequested)="onCloseRequested()" />
          }
        </modus-wc-side-panel>
      }
    } @else {
      <!-- Desktop: Fixed toolbar + sliding panel -->
      <div class="fixed-toolbar-layout"
           [class]="'position-' + position()"
           [class.panel-open]="shouldShowPanel()">
        <!-- Static Toolbar — anchored, never moves -->
        <div class="toolbar-wrapper">
          <modus-wc-static-toolbar
            [items]="toolbarItems()"
            [dockPosition]="toolbarDockPosition()"
            [compact]="true"
            [spacious]="true"
            [showLabels]="false"
            [variant]="'light-gray'"
            (itemClick)="onToolbarItemClick($event)">
          </modus-wc-static-toolbar>
        </div>

        <!-- Panel slider — animates width to reveal/hide panel -->
        <div class="panel-slider"
             [class.animations-enabled]="(animationsEnabled() || isClosing()) && !isResizing()"
             [class.closing]="isClosing()"
             [class.fully-open]="panelFullyOpen()"
             [class.resizing]="isResizing()"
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
                [maxWidth]="maxWidth70vw()"
                [defaultWidth]="374"
                [floatingOffsetX]="0"
                [floatingOffsetY]="0"
                [enableMobileSheet]="false"
                [panelId]="panelId()"
                (panelClose)="onPanelClosed()"
                (layoutChanged)="onLayoutChanged($event)"
                (resizeChanged)="onResizeChanged($event)">
                @if (activeView() !== 'bom') {
                  <fabui-model-panel-content
                    #content
                    [activeView]="activeView()"
                    [modelVisibility]="modelVisibilityState()"
                    [modelLoading]="modelLoadingState()"
                    [filterStateInput]="filterState()"
                    [assemblyShowCreateFormInput]="assemblyShowCreateForm()"
                    [assemblyBatchModeEnabledInput]="assemblyBatchModeEnabled()"
                    (closeRequested)="onCloseRequested()"
                    (modelVisibilityChanged)="modelVisibilityChanged.emit($event)"
                    (modelVisibilityStateChanged)="modelVisibilityState.set($event)"
                    (modelLoadingStateChanged)="modelLoadingState.set($event)"
                    (projectSelected)="projectSelected.emit($event)"
                    (activeFilterCountChanged)="activeFilterCount.set($event)"
                    (filterStateChanged)="filterState.set($event)"
                    (assemblyShowCreateFormChanged)="assemblyShowCreateForm.set($event)"
                    (assemblyBatchModeEnabledChanged)="assemblyBatchModeEnabled.set($event)"
                    (colorByModeOutput)="onColorByModeChanged($event)" />
                } @else {
                  <fabui-bom-panel
                    #bomPanel
                    [panelLayout]="'side'"
                    [showHeader]="false"
                    (panelDetached)="onBomDetached()"
                    (closeRequested)="onCloseRequested()" />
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
    
    /* Position-specific host positioning */
    :host(.position-left) {
      left: 0;
      right: auto;
    }
    
    :host(.position-right) {
      right: 0;
      left: auto;
    }

    /* ── Fixed-toolbar layout ───────────────────────────── */
    .fixed-toolbar-layout {
      display: flex;
      height: 100%;
      pointer-events: none;
      position: relative;
      z-index: 1001;
    }

    /* Right: toolbar at right edge, panel opens leftward
       DOM: [toolbar][panel-slider] → row-reverse so panel sits left of toolbar */
    .fixed-toolbar-layout.position-right {
      flex-direction: row-reverse;
    }

    /* Left: toolbar at left edge, panel opens rightward
       DOM: [toolbar][panel-slider] → row (natural order) */
    .fixed-toolbar-layout.position-left {
      flex-direction: row;
    }

    /* Toolbar wrapper — stays put, never translates */
    .toolbar-wrapper {
      position: relative;
      height: 100%;
      flex-shrink: 0;
      z-index: 1002;
      pointer-events: auto;
      display: flex;
      align-items: stretch;
    }

    /* Toolbar shadow when panel is collapsed (matches sidenav) */
    .position-right .toolbar-wrapper { box-shadow: -1px 0 4px rgba(0, 0, 0, 0.08); }
    .position-left .toolbar-wrapper { box-shadow: 1px 0 4px rgba(0, 0, 0, 0.08); }
    /* Hide toolbar shadow when panel is open (panel takes over) */
    .panel-open .toolbar-wrapper { box-shadow: none; }

    /* Panel slider — animates width between 0 and panelWidth */
    .panel-slider {
      height: 100%;
      flex-shrink: 0;
      overflow: hidden;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
      display: flex;
    }

    /* Right-docked: panel content anchored to right edge (toolbar side),
       reveal expands leftward */
    .position-right .panel-slider {
      justify-content: flex-end;
    }

    /* Left-docked: panel content anchored to left edge (toolbar side),
       reveal expands rightward (default) */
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

    /* After open animation completes, allow overflow so resize handle is accessible */
    .panel-slider.fully-open {
      overflow: visible;
    }

    /* During active resize drag, disable transitions and allow overflow
       so the slider width stays in perfect sync with the side-panel */
    .panel-slider.resizing {
      transition: none !important;
      overflow: visible;
    }

    .panel-area {
      height: 100%;
      flex-shrink: 0;
      position: relative;
      z-index: 1000;
      pointer-events: auto;
      /* Fixed min-width prevents content reflow during the reveal animation */
      min-width: inherit;
    }

    /* Desktop panel styles — host element (no ::ng-deep needed) */
    .panel-slider modus-wc-side-panel {
      position: relative !important;
      height: 100%;
    }

    .panel-slider ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important; /* Panel-slider handles animation */
      z-index: 1001 !important;
      height: 100% !important;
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
    
    /* Mobile FAB toolbar positioning */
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
    
    /* Sheet animation keyframes */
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
export class ModelPanelComponent implements AfterViewInit, OnDestroy {
  @ViewChild(ModelPanelContentComponent) contentComponent?: ModelPanelContentComponent;
  @ViewChild('bomPanel') bomComponent?: BomPanelComponent;
  
  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);
  
  // Mobile viewport detection
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;
  
  // Tracks when the open animation has completed so overflow can be set to visible
  panelFullyOpen = signal<boolean>(false);
  isResizing = signal<boolean>(false);
  private resizeEndTimer: ReturnType<typeof setTimeout> | null = null;
  private openAnimationTimer: ReturnType<typeof setTimeout> | null = null;
  
  // Window resize listener for responsive max width
  private resizeListener?: () => void;
  
  constructor() {
    // Initialize viewport width
    if (typeof window !== 'undefined') {
      this.viewportWidth.set(window.innerWidth);
      
      // Set up resize listener
      this.resizeListener = () => {
        this.viewportWidth.set(window.innerWidth);
      };
      window.addEventListener('resize', this.resizeListener);
    }
  }
  
  ngAfterViewInit(): void {
    // Enable animations after initial render to prevent slide-in on page load
    // Use requestAnimationFrame to ensure DOM has painted first
    requestAnimationFrame(() => {
      this.animationsEnabled.set(true);
    });
    
    // Initialize mobile detection
    this.initMobileDetection();
  }
  
  ngOnDestroy(): void {
    // Clean up animation timer
    if (this.openAnimationTimer) {
      clearTimeout(this.openAnimationTimer);
      this.openAnimationTimer = null;
    }
    
    // Clean up resize listener
    if (this.resizeListener && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.resizeListener);
    }
    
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
  mode = input<PanelMode>('floating');
  position = input<PanelPosition>('right');
  panelId = input<string>('model-panel');
  
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  
  // Active view state
  activeView = signal<'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom' | 'appearance'>('models');
  
  // Track panel width for dynamic sliding transform
  panelWidth = signal<number>(374);
  
  // Track viewport width for responsive max width calculation
  viewportWidth = signal<number>(typeof window !== 'undefined' ? window.innerWidth : 1920);
  
  // Computed max width as 70vw
  maxWidth70vw = computed(() => Math.floor(this.viewportWidth() * 0.7));
  
  // Model visibility states - lifted to panel level to persist across view switches
  // (modelId -> visible)
  modelVisibilityState = signal<Map<string, boolean>>(new Map());
  
  // Loading states for each model - lifted to panel level to persist across view switches
  // (modelId -> isLoading)
  modelLoadingState = signal<Map<string, boolean>>(new Map());
  
  // Active filter count from content component
  activeFilterCount = signal<number>(0);
  
  // Filter state - persisted at parent level to survive component recreation
  filterState = signal<ModelFilterState>(DEFAULT_FILTER_STATE);
  
  // Assembly UI state - persisted at parent level to survive component recreation
  assemblyShowCreateForm = signal<boolean>(false);
  assemblyBatchModeEnabled = signal<boolean>(false);
  
  // Color-by mode - exposed so the viewer overlay button can read/write it
  colorByMode = signal<ColorByMode>('default');
  
  /**
   * Style object for the panel-slider element.
   * Animates width between 0 and panelWidth for the "reveal" effect.
   */
  panelSliderStyle = computed(() => {
    const open = this.isOpen() && !this.isClosing();
    return { width: open ? `${this.panelWidth()}px` : '0px' };
  });
  
  /** Maps panel position to the static toolbar's dockPosition input. */
  toolbarDockPosition = computed<StaticToolbarDockPosition>(() => {
    return this.position(); // PanelPosition ('left'|'right') is a subset of StaticToolbarDockPosition
  });
  
  // Show panel if open OR closing (to allow closing animation)
  shouldShowPanel = computed(() => {
    return this.isOpen() || this.isClosing();
  });
  
  // Output events
  opened = output<void>(); // Emitted when panel opens
  closed = output<void>(); // Emitted when panel closes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean; fileName?: string }>();
  projectSelected = output<any>();
  layoutChanged = output<PanelPosition>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();
  bomDetached = output<void>(); // Emitted when BOM panel is detached
  colorByModeChanged = output<ColorByMode>(); // Emitted when color-by mode changes from within the panel

  // Panel title based on active view
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'models': return 'Project Data';
      case 'assemblies': return 'Assemblies';
      case 'workPackages': return 'Work Packages';
      case 'filters': return 'Filters';
      case 'bom': return 'Bill of Materials';
      case 'appearance': return 'Appearance';
      default: return 'Project Data';
    }
  });

  // Toolbar items - Project Data, Assemblies (Spools), Work Packages, Filters, and BOM buttons
  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'master-data',
      icon: 'master_data',
      label: 'Project Data',
      tooltip: 'Project Data',
      active: this.isOpen() && this.activeView() === 'models'
    },
    {
      id: 'assemblies',
      icon: 'bolt',
      label: 'Assemblies',
      tooltip: 'Assemblies',
      active: this.isOpen() && this.activeView() === 'assemblies'
    },
    {
      id: 'work-packages',
      icon: 'package',
      label: 'Work Packages',
      tooltip: 'Work Packages',
      active: this.isOpen() && this.activeView() === 'workPackages'
    },
    {
      id: 'filters',
      icon: 'filter',
      label: 'Filters',
      tooltip: this.activeFilterCount() > 0 ? 'Filters are active' : 'Filters',
      active: this.isOpen() && this.activeView() === 'filters',
      badge: this.activeFilterCount() > 0 ? 1 : undefined // Use badge as flag for indicator (1 = active, undefined = inactive)
    },
    {
      id: 'bom',
      icon: 'clipboard_planning',
      label: 'Bill of Materials',
      tooltip: 'Bill of Materials',
      active: this.isOpen() && this.activeView() === 'bom'
    },
    {
      id: 'appearance',
      icon: 'brush',
      label: 'Appearance',
      tooltip: 'Appearance',
      active: this.isOpen() && this.activeView() === 'appearance'
    }
  ]);

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    const actions: SidePanelHeaderAction[] = [];
    
    // For BOM view, add detach and refresh buttons
    // Note: bomComponent may not be available during initial computed run,
    // but will be available when user clicks the action
    if (this.activeView() === 'bom') {
      actions.push({
        icon: 'window_dock_undock',
        title: 'Open in new window',
        action: () => {
          this.bomComponent?.detachPanel();
        }
      });
      
      actions.push({
        icon: 'refresh',
        title: 'Refresh',
        action: () => {
          this.bomComponent?.loadBOM();
        }
      });
    }
    
    // Always add close button
    actions.push({
      icon: 'close',
      title: 'Close panel',
      action: () => this.close()
    });
    
    return actions;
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
    // Initialize content when opening
    setTimeout(() => {
      this.contentComponent?.initialize();
    }, 0);
    // After open animation completes, allow overflow for resize handle
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); }
    this.openAnimationTimer = setTimeout(() => {
      this.panelFullyOpen.set(true);
      this.openAnimationTimer = null;
    }, 350);
  }

  /**
   * Close the panel
   */
  close(): void {
    // Cancel any pending open-animation timer and re-enable clipping
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
    this.panelFullyOpen.set(false);

    if (this.isMobileViewport()) {
      this.isOpen.set(false);
      setTimeout(() => { this.closed.emit(); }, 300);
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
    // Re-enable clipping before starting close animation
    if (this.openAnimationTimer) { clearTimeout(this.openAnimationTimer); this.openAnimationTimer = null; }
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
   * Handle BOM panel detach
   */
  onBomDetached(): void {
    this.bomDetached.emit();
    // Close the panel when BOM is detached
    this.close();
  }

  /**
   * Handle layout changed from SidePanel
   */
  onLayoutChanged(layout: PanelPosition): void {
    this.layoutChanged.emit(layout);
  }

  /**
   * Handle resize changed from SidePanel
   */
  onResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.panelWidth.set(event.width);
    }

    // Mark as resizing and debounce the end so the slider width stays
    // in lock-step with the side-panel (no CSS transition lag).
    this.isResizing.set(true);
    if (this.resizeEndTimer) { clearTimeout(this.resizeEndTimer); }
    this.resizeEndTimer = setTimeout(() => {
      this.isResizing.set(false);
      this.resizeEndTimer = null;
    }, 150);

    this.resizeChanged.emit(event);
  }

  /**
   * Handle toolbar item click
   * If clicking an already active button, close the panel
   * Otherwise, open panel and switch to that view
   */
  onToolbarItemClick(item: FloatingToolbarItem): void {
    if (item.id === 'master-data') {
      // Toggle panel and set view to models
      if (this.isOpen() && this.activeView() === 'models') {
        this.close();
      } else {
        this.activeView.set('models');
        this.open();
      }
    } else if (item.id === 'assemblies') {
      // If already open and showing assemblies, close it; otherwise open and switch to assemblies
      if (this.isOpen() && this.activeView() === 'assemblies') {
        this.close();
      } else {
        this.activeView.set('assemblies');
        this.open();
      }
    } else if (item.id === 'work-packages') {
      // If already open and showing work packages, close it; otherwise open and switch to work packages
      if (this.isOpen() && this.activeView() === 'workPackages') {
        this.close();
      } else {
        this.activeView.set('workPackages');
        this.open();
      }
    } else if (item.id === 'filters') {
      // If already open and showing filters, close it; otherwise open and switch to filters
      if (this.isOpen() && this.activeView() === 'filters') {
        this.close();
      } else {
        this.activeView.set('filters');
        this.open();
      }
    } else if (item.id === 'bom') {
      // If already open and showing BOM, close it; otherwise open and switch to BOM
      if (this.isOpen() && this.activeView() === 'bom') {
        this.close();
      } else {
        this.activeView.set('bom');
        this.open();
      }
    } else if (item.id === 'appearance') {
      // If already open and showing appearance, close it; otherwise open and switch to appearance
      if (this.isOpen() && this.activeView() === 'appearance') {
        this.close();
      } else {
        this.activeView.set('appearance');
        this.open();
      }
    }
  }

  // Model visibility and loading state - now managed at panel level for persistence
  get modelVisibility() {
    return this.modelVisibilityState;
  }

  setModelLoading(modelId: string, isLoading: boolean): void {
    const newLoadingMap = new Map(this.modelLoadingState());
    newLoadingMap.set(modelId, isLoading);
    this.modelLoadingState.set(newLoadingMap);
  }

  openAssembliesTab(): void {
    this.activeView.set('assemblies');
    this.open();
    setTimeout(() => {
      this.contentComponent?.openAssembliesTab();
    }, 0);
  }

  openAssembliesCreate(): void {
    this.activeView.set('assemblies');
    this.open();
    setTimeout(() => {
      this.contentComponent?.openAssembliesCreate();
    }, 0);
  }

  /**
   * Handle color-by mode change from content component
   */
  onColorByModeChanged(mode: ColorByMode): void {
    this.colorByMode.set(mode);
    // Emit so viewer-3d can apply the actual colorization
    this.colorByModeChanged.emit(mode);
  }

  /**
   * Set the color-by mode from outside (e.g., the viewer overlay button).
   * Pushes the change down to the content component which applies the actual colorization.
   */
  setColorByMode(mode: ColorByMode): void {
    this.colorByMode.set(mode);
    if (this.contentComponent) {
      this.contentComponent.colorByMode.set(mode);
    }
  }

  // Expose content component properties for backward compatibility
  get selectedProject() {
    return this.contentComponent?.selectedProject ?? signal(null);
  }

  get tcFiles() {
    return this.contentComponent?.tcFiles ?? signal([]);
  }
}
