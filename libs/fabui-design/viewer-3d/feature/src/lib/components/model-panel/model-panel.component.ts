import { Component, signal, output, input, ViewChild, computed, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSidePanelComponent, ModusWcFloatingToolbarComponent, FloatingToolbarItem, PanelMode } from '@hcworkspace/fabui-design/ui-components';
import { PanelPosition, SidePanelHeaderAction } from '@hcworkspace/fabui-design/shared/feature';
import { ModelPanelContentComponent } from './model-panel-content/model-panel-content.component';
import { BomPanelComponent } from '../bom-panel/bom-panel.component';
import { ModelFilterState, DEFAULT_FILTER_STATE } from './filters-tab/filter.models';

/**
 * ModelPanelComponent - Thin wrapper around SidePanel + ModelPanelContentComponent
 * Maintains backward compatibility while using the new SidePanel architecture
 * Supports both floating and docked modes
 * Includes an attached floating toolbar that slides with the panel
 */
@Component({
  selector: 'fabui-model-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSidePanelComponent,
    ModusWcFloatingToolbarComponent,
    ModelPanelContentComponent,
    BomPanelComponent
  ],
  template: `
    <!-- Sliding unit - toolbar and panel slide together -->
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
          [variant]="'light-gray'"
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
            [maxWidth]="maxWidth70vw()"
            [defaultWidth]="374"
            [floatingOffsetX]="0"
            [floatingOffsetY]="0"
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
                (closeRequested)="onCloseRequested()"
                (modelVisibilityChanged)="modelVisibilityChanged.emit($event)"
                (modelVisibilityStateChanged)="modelVisibilityState.set($event)"
                (modelLoadingStateChanged)="modelLoadingState.set($event)"
                (projectSelected)="projectSelected.emit($event)"
                (activeFilterCountChanged)="activeFilterCount.set($event)"
                (filterStateChanged)="filterState.set($event)" />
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

    .sliding-unit {
      display: flex;
      flex-direction: row;
      align-items: center;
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
      height: 100%;
      flex-shrink: 0;
      z-index: 1002;
      pointer-events: auto;
      display: flex;
      align-items: center;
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

    :host ::ng-deep modus-wc-side-panel {
      position: relative !important;
      height: 100%;
    }

    :host ::ng-deep .modus-side-panel {
      position: relative !important;
      animation: none !important;
      z-index: 1001 !important; // Ensure panel is in front
      background: var(--modus-wc-color-base-page, #f9fafb) !important; // Gray background to match toolbar
      
      // Update panel content background
      .panel-content {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
      
      // Update panel header background
      .panel-header {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
    }
    
    // Update side panel header component within the panel
    :host ::ng-deep fabui-side-panel-header {
      .side-panel-header {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
    }
    
    :host ::ng-deep .modus-side-panel {
    }
    
    // Update project selector and other child components
    :host ::ng-deep fabui-model-panel-content {
      background: var(--modus-wc-color-base-page, #f9fafb) !important;
      
      .project-selector-container {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
      
      // Update content headers in all tabs
      .content-header {
        background: var(--modus-wc-color-base-page, #f9fafb) !important;
      }
    }
    
    // Target content headers directly in tab components
    :host ::ng-deep fabui-models-tab .content-header,
    :host ::ng-deep fabui-assemblies-tab .content-header,
    :host ::ng-deep fabui-work-packages-tab .content-header,
    :host ::ng-deep fabui-filters-tab .content-header {
      background: var(--modus-wc-color-base-page, #f9fafb) !important;
    }
    
    :host ::ng-deep fabui-model-panel-content {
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
  }
  
  ngOnDestroy(): void {
    // Clean up resize listener
    if (this.resizeListener && typeof window !== 'undefined') {
      window.removeEventListener('resize', this.resizeListener);
    }
  }
  
  // Inputs
  mode = input<PanelMode>('floating');
  position = input<PanelPosition>('right');
  panelId = input<string>('model-panel');
  
  // Signal to control panel visibility
  isOpen = signal<boolean>(false);
  isClosing = signal<boolean>(false);
  
  // Active view state
  activeView = signal<'models' | 'assemblies' | 'workPackages' | 'filters' | 'bom'>('models');
  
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
  opened = output<void>(); // Emitted when panel opens
  closed = output<void>(); // Emitted when panel closes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean; fileName?: string }>();
  projectSelected = output<any>();
  layoutChanged = output<PanelPosition>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();
  bomDetached = output<void>(); // Emitted when BOM panel is detached

  // Panel title based on active view
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'models': return 'Project Data';
      case 'assemblies': return 'Assemblies';
      case 'workPackages': return 'Work Packages';
      case 'filters': return 'Filters';
      case 'bom': return 'Bill of Materials';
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
  }

  /**
   * Close the panel
   */
  close(): void {
    // Start closing animation
    this.isClosing.set(true);
    
    // Wait for animation to complete before actually closing
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300); // Match animation duration
  }

  /**
   * Handle panel closed event from SidePanel
   */
  onPanelClosed(): void {
    // Start closing animation
    this.isClosing.set(true);
    
    // Wait for animation to complete before actually closing
    setTimeout(() => {
      this.isOpen.set(false);
      this.isClosing.set(false);
      this.closed.emit();
    }, 300); // Match animation duration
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

  // Expose content component properties for backward compatibility
  get selectedProject() {
    return this.contentComponent?.selectedProject ?? signal(null);
  }

  get tcFiles() {
    return this.contentComponent?.tcFiles ?? signal([]);
  }
}
