import {
  ChangeDetectionStrategy,
  Component,
  signal,
  output,
  input,
  ViewChild,
  computed,
  effect,
  AfterViewInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
import {
  AssemblyFacade,
  IFabItem,
  Project,
  ViewerStateMachineService,
  ViewerIntegrationService,
  ViewerState,
  ModeSettingsOverride,
  VIEWER_STATE_CONFIGS,
} from '@hcworkspace/fabui-design/shared/data-access';
import { ModelPanelContentComponent } from './model-panel-content/model-panel-content.component';
import { BomPanelComponent } from '../bom-panel/bom-panel.component';
import { ModeSettingsDropdownComponent } from './mode-settings-dropdown/mode-settings-dropdown.component';
import { ModelFilterState, DEFAULT_FILTER_STATE } from './filters-tab/filter.models';
import { ColorByMode } from './appearance-tab/appearance.models';
import { firstValueFrom, map } from 'rxjs';
import { FeatureVisibilityService } from '@hcworkspace/fabui-design/shared/util';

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
    BomPanelComponent,
    ModeSettingsDropdownComponent,
  ],
  templateUrl: './model-panel.component.html',
  styleUrls: ['./model-panel.component.scss'],
  host: {
    '[class.position-left]': 'position() === "left"',
    '[class.position-right]': 'position() === "right"',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelPanelComponent implements AfterViewInit, OnDestroy {
  private readonly panelAnimationMs = 200;
  private readonly panelOpenBufferMs = 30;
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly viewerStateMachine = inject(ViewerStateMachineService);
  private readonly viewerIntegration = inject(ViewerIntegrationService);
  private readonly featureVisibility = inject(FeatureVisibilityService);

  @ViewChild(ModelPanelContentComponent) contentComponent?: ModelPanelContentComponent;
  @ViewChild('bomPanel') bomComponent?: BomPanelComponent;

  private assemblyCount = toSignal(this.assemblyFacade.allAssemblies$.pipe(map((a) => a.length)), { initialValue: 0 });
  private workPackageCount = toSignal(this.assemblyFacade.allWorkPackages$.pipe(map((wp) => wp.length)), {
    initialValue: 0,
  });

  // Animation flag - disabled on initial load, enabled after first render
  animationsEnabled = signal<boolean>(false);

  // Mobile viewport detection
  isMobileViewport = signal<boolean>(false);
  private mediaQuery: MediaQueryList | null = null;
  private mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;

  // Tracks when the open animation has completed so overflow can be set to visible
  panelFullyOpen = signal<boolean>(false);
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

    let previousView: string | undefined;
    effect(() => {
      const view = this.activeView();
      const wasAssemblyOrWP = previousView === 'assemblies' || previousView === 'workPackages';
      const isAssemblyOrWP = view === 'assemblies' || view === 'workPackages';

      if (wasAssemblyOrWP && !isAssemblyOrWP) {
        this.colorByMode.set('default');
        this.colorByModeChanged.emit('default');
      }
      previousView = view;
    });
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

  /** When true, the project was pre-selected from a dashboard click and the selector is hidden. */
  projectLocked = input<boolean>(false);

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

  // Mode settings dropdown state
  showModeSettings = signal<boolean>(false);

  /** Whether the gear icon should be visible (only for assemblies/WP tabs). */
  private showModeSettingsGear = computed(() => {
    const view = this.activeView();
    return view === 'assemblies' || view === 'workPackages';
  });

  /** Current override values for the active viewer state. */
  currentModeOverride = computed<ModeSettingsOverride>(() => {
    const state = this.viewerStateMachine.currentState();
    return this.viewerStateMachine.getModeOverride(state);
  });

  /** Static defaults for the active viewer state (used by the dropdown for reference). */
  currentStateDefaults = computed(() => {
    return VIEWER_STATE_CONFIGS[this.viewerStateMachine.currentState()];
  });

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
  closing = output<void>(); // Emitted when panel starts closing
  closed = output<void>(); // Emitted when panel closes
  modelVisibilityChanged = output<{ modelId: string; visible: boolean; fileName?: string }>();
  projectSelected = output<Project>();
  layoutChanged = output<PanelPosition>();
  resizeChanged = output<{ width?: number; height?: number; layout: PanelPosition }>();
  bomDetached = output<void>(); // Emitted when BOM panel is detached
  colorByModeChanged = output<ColorByMode>(); // Emitted when color-by mode changes from within the panel
  openInFocusRequested = output<IFabItem>();
  looseComponentsClicked = output<{ workPackageId: string; elementIds: string[] }>();
  /** Forwarded from {@link ModelPanelContentComponent.modelIngestionChanged}. */
  modelIngestionChanged = output<ReadonlySet<string>>();

  // Panel title based on active view, with item counts for assemblies/WPs
  panelTitle = computed(() => {
    switch (this.activeView()) {
      case 'models':
        return 'Project Models';
      case 'assemblies': {
        const count = this.assemblyCount();
        return count > 0 ? `Assemblies (${count})` : 'Assemblies';
      }
      case 'workPackages': {
        const count = this.workPackageCount();
        return count > 0 ? `Work Packages (${count})` : 'Work Packages';
      }
      case 'filters':
        return 'Filters';
      case 'bom':
        return 'Bill of Materials';
      case 'appearance':
        return 'Appearance';
      default:
        return 'Project Models';
    }
  });

  // Toolbar items - Project Models, Assemblies (Spools), Work Packages, Filters, and BOM buttons
  readonly showViewerFiltersTab = this.featureVisibility.isVisible('viewerFiltersTab');
  readonly showViewerBomTab = this.featureVisibility.isVisible('viewerBomTab');
  readonly showViewerAppearanceTab = this.featureVisibility.isVisible('viewerAppearanceTab');
  readonly showViewerProjectDataPanel = this.featureVisibility.isVisible('viewerProjectDataPanel');
  readonly showViewerAssembliesPanel = this.featureVisibility.isVisible('viewerAssembliesPanel');
  readonly showViewerWorkPackagesPanel = this.featureVisibility.isVisible('viewerWorkPackagesPanel');

  toolbarItems = computed<FloatingToolbarItem[]>(() => [
    ...(this.showViewerProjectDataPanel()
      ? [
          {
            id: 'master-data',
            icon: 'master_data',
            label: 'Project Models',
            tooltip: 'Project Models',
            active: this.isOpen() && this.activeView() === 'models',
          } as FloatingToolbarItem,
        ]
      : []),
    ...(this.showViewerAssembliesPanel()
      ? [
          {
            id: 'assemblies',
            icon: 'group_items',
            label: 'Assemblies',
            tooltip: 'Assemblies',
            active: this.isOpen() && this.activeView() === 'assemblies',
          } as FloatingToolbarItem,
        ]
      : []),
    ...(this.showViewerWorkPackagesPanel()
      ? [
          {
            id: 'work-packages',
            icon: 'package',
            label: 'Work Packages',
            tooltip: 'Work Packages',
            active: this.isOpen() && this.activeView() === 'workPackages',
          } as FloatingToolbarItem,
        ]
      : []),
    ...(this.showViewerFiltersTab()
      ? [
          {
            id: 'filters',
            icon: 'filter',
            label: 'Filters',
            tooltip: this.activeFilterCount() > 0 ? 'Filters are active' : 'Filters',
            active: this.isOpen() && this.activeView() === 'filters',
            badge: this.activeFilterCount() > 0 ? 1 : undefined, // Use badge as flag for indicator (1 = active, undefined = inactive)
          } as FloatingToolbarItem,
        ]
      : []),
    ...(this.showViewerBomTab()
      ? [
          {
            id: 'bom',
            icon: 'clipboard_planning',
            label: 'Bill of Materials',
            tooltip: 'Bill of Materials',
            active: this.isOpen() && this.activeView() === 'bom',
          } as FloatingToolbarItem,
        ]
      : []),
  ]);

  // Header actions for SidePanel
  headerActions = computed<SidePanelHeaderAction[]>(() => {
    const actions: SidePanelHeaderAction[] = [];

    // Gear icon for mode settings (assemblies / work packages tabs only)
    if (this.showModeSettingsGear()) {
      actions.push({
        icon: 'settings',
        title: 'Mode Settings',
        action: () => this.showModeSettings.update((v) => !v),
      });
    }

    // For BOM view, add detach and refresh buttons
    if (this.activeView() === 'bom') {
      actions.push({
        icon: 'window_dock_undock',
        title: 'Open in new window',
        action: () => {
          this.bomComponent?.detachPanel();
        },
      });

      actions.push({
        icon: 'refresh',
        title: 'Refresh',
        action: () => {
          this.bomComponent?.loadBOM();
        },
      });
    }

    // Creation mode: X to cancel and return to overview
    if (this.viewerStateMachine.isCreationMode()) {
      actions.push({
        icon: 'close',
        title: 'Cancel',
        action: () => this.exitCurrentMode(),
      });
    }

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
   * Cancel any in-progress assembly or WP creation.
   * Public so the viewer can call it when the breadcrumb exits creation mode.
   */
  cancelCreation(): void {
    this.contentComponent?.cancelActiveCreation();
    this.assemblyShowCreateForm.set(false);
  }

  /**
   * Submit the active creation form (WP or assembly).
   * Called by the checkmark header action.
   */
  submitActiveForm(): void {
    if (this.activeView() === 'workPackages') {
      this.contentComponent?.submitWpForm();
    } else if (this.activeView() === 'assemblies') {
      this.contentComponent?.submitAssemblyForm();
    }
  }

  /**
   * Exit the current creation mode, returning to the parent panel mode.
   * Keeps the panel open. Called by the cancel (X) header action.
   */
  async exitCurrentMode(): Promise<void> {
    const sm = this.viewerStateMachine;

    const current = sm.currentState();
    switch (current) {
      case ViewerState.WorkPackageCreation:
        sm.exitWorkPackageCreation();
        break;
      case ViewerState.AssemblyCreation:
        sm.exitAssemblyCreation();
        break;
      default:
        return;
    }

    this.cancelCreation();

    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await sm.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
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
    this.showModeSettings.set(false);
    this.activeView.set('models');
    this.contentComponent?.resetViewerState();

    // Cancel any pending open-animation timer and re-enable clipping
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
    this.activeView.set('models');
    this.contentComponent?.resetViewerState();

    // Re-enable clipping before starting close animation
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
    this.showModeSettings.set(false);
    if (item.id === 'master-data') {
      if (!this.showViewerProjectDataPanel()) return;
      // Toggle panel and set view to models
      if (this.isOpen() && this.activeView() === 'models') {
        this.close();
      } else {
        this.activeView.set('models');
        this.open();
      }
    } else if (item.id === 'assemblies') {
      if (!this.showViewerAssembliesPanel()) return;
      // If already open and showing assemblies, close it; otherwise open and switch to assemblies
      if (this.isOpen() && this.activeView() === 'assemblies') {
        this.close();
      } else {
        this.activeView.set('assemblies');
        this.open();
      }
    } else if (item.id === 'work-packages') {
      if (!this.showViewerWorkPackagesPanel()) return;
      // If already open and showing work packages, close it; otherwise open and switch to work packages
      if (this.isOpen() && this.activeView() === 'workPackages') {
        this.close();
      } else {
        this.activeView.set('workPackages');
        this.open();
      }
    } else if (item.id === 'filters') {
      if (!this.showViewerFiltersTab()) return;
      // If already open and showing filters, close it; otherwise open and switch to filters
      if (this.isOpen() && this.activeView() === 'filters') {
        this.close();
      } else {
        this.activeView.set('filters');
        this.open();
      }
    } else if (item.id === 'bom') {
      if (!this.showViewerBomTab()) return;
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

  openWorkPackagesTab(): void {
    this.activeView.set('workPackages');
    this.open();
    setTimeout(() => {
      this.contentComponent?.openWorkPackagesTab();
    }, 0);
  }

  openWorkPackageEdit(wpId: string): void {
    this.activeView.set('workPackages');
    this.open();
    setTimeout(() => {
      this.contentComponent?.openWorkPackageEdit(wpId);
    }, 0);
  }

  /**
   * Open the panel on the models tab and ensure the accordion section for the
   * given classification is expanded. Called when navigating in from contexts
   * (e.g. the project dashboard) where a specific model row needs to be visible.
   */
  openModelsTabAndExpand(section: 'new' | 'corsa' | 'other'): void {
    this.activeView.set('models');
    this.open();
    setTimeout(() => {
      this.contentComponent?.expandModelSectionFor(section);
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
   * Handle mode settings override change from the dropdown.
   * Persists the override and re-applies visual rules.
   */
  async onModeSettingsChanged(override: ModeSettingsOverride): Promise<void> {
    const state = this.viewerStateMachine.currentState();
    this.viewerStateMachine.setModeOverride(state, override);

    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(this.viewerIntegration, assemblies, workPackages);
  }

  onModeSettingsClosed(): void {
    this.showModeSettings.set(false);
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

  /** File ids currently in the simulated Fab ingestion window. */
  get modelIngestionInProgress() {
    return this.contentComponent?.modelIngestionInProgress ?? signal<ReadonlySet<string>>(new Set());
  }

  /** Duration (ms) of the simulated Fab ingestion — drives overlay progress timing. */
  get ingestionSimulationMs(): number {
    return this.contentComponent?.ingestionSimulationMs ?? 20000;
  }
}
