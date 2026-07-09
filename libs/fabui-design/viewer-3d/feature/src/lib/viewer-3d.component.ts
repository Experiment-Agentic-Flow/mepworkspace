import {
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  signal,
  computed,
  AfterViewInit,
  ElementRef,
  ViewChild,
  OnInit,
  OnDestroy,
  inject,
  DestroyRef,
  input,
  HostListener,
  effect,
  untracked,
  isDevMode,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom, take } from 'rxjs';
import { ModelPanelComponent } from './components/model-panel/model-panel.component';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { FabViewerIframeComponent } from './components/fab-viewer-iframe/fab-viewer-iframe.component';
import { FederatedViewerHostComponent } from './components/federated-viewer-host/federated-viewer-host.component';
import { ElementSuggestionOverlayComponent } from './components/element-suggestion-overlay/element-suggestion-overlay.component';
import { ViewerShortcutsOverlayComponent } from './components/viewer-shortcuts-overlay/viewer-shortcuts-overlay.component';
import { AssemblyTagsOverlayComponent } from './components/overlays/assembly-tags-overlay/assembly-tags-overlay.component';
import { AssemblyBoundingBoxOverlayComponent } from './components/overlays/assembly-bounding-box-overlay/assembly-bounding-box-overlay.component';
import { ColorByMode } from './components/model-panel/appearance-tab/appearance.models';
import { PanelPosition, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/shared/feature';
import { STORAGE_KEYS, ViewerMode } from '@hcworkspace/fabui-design/shared/util';
import {
  FabUi3DViewerService,
  AssemblyFacade,
  AssemblyCreateRequest,
  ViewerIntegrationService,
  ViewerStateMachineService,
  ConnectedElementSelectionService,
  ConnectedElementResolverService,
  ConnectivityIndexService,
  IFabItem,
  getNextWorkPackageColor,
  ModelCacheService,
  WpCreationContextService,
  WpCreationContext,
  DashboardModelContextService,
  NavigationOriginService,
  BomViewerBridgeService,
  ModelClassificationService,
  FocusNavigationContext,
  WpFocusContextService,
} from '@hcworkspace/fabui-design/shared/data-access';
import {
  FederatedViewerPortService,
  ViewerThemeService,
  ViewerKeyboardService,
  ViewerModelLoadingService,
  ViewerFocusNavigationService,
} from './services';
import { AssemblyBboxSceneService } from './services/assembly-bbox-scene.service';
import {
  ErrorLike,
  TcFabViewerElement,
  ToolbarButtonClickDetail,
  ViewerInstanceLike,
  ViewerModelLike,
} from './viewer-3d.types';
import { setViewerModelVisibility } from './viewer-3d-model-visibility.utils';
import { BomDataService } from './components/bom-panel/bom-data.service';
import { WESTMINSTER_PIPE_DEMO_MODEL_ID } from './components/bom-panel/bom-westminster.constants';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { FSObject } from 'trimble-connect-sdk';

@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [
    CommonModule,
    ModelPanelComponent,
    FabViewerIframeComponent,
    FederatedViewerHostComponent,
    ModusWcButtonComponent,
    ModusWcIconComponent,
    ElementSuggestionOverlayComponent,
    ViewerShortcutsOverlayComponent,
    AssemblyTagsOverlayComponent,
    AssemblyBoundingBoxOverlayComponent,
  ],
  // CUSTOM_ELEMENTS_SCHEMA required: <tc-fab-viewer-3d> is a native web component with no Angular wrapper
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss', './viewer-3d-formatting-fix.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Viewer3dComponent implements OnInit, AfterViewInit, OnDestroy {
  private fabUi3DViewerService = inject(FabUi3DViewerService);
  private modelCache = inject(ModelCacheService);
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  protected viewerStateMachine = inject(ViewerStateMachineService);
  private destroyRef = inject(DestroyRef);
  private toastService = inject(MepToastService);
  private connectedElementSelection = inject(ConnectedElementSelectionService);
  private connectedElementResolver = inject(ConnectedElementResolverService);
  private connectivityIndex = inject(ConnectivityIndexService);
  private route = inject(ActivatedRoute);
  private wpCreationContext = inject(WpCreationContextService);
  private dashboardModelContext = inject(DashboardModelContextService);
  private navigationOrigin = inject(NavigationOriginService);
  private router = inject(Router);
  private projectsFacade = inject(ProjectsFacade);
  private ngrxStore = inject(Store);
  private wpFocusContext = inject(WpFocusContextService);

  protected viewerTheme = inject(ViewerThemeService);
  private viewerKeyboard = inject(ViewerKeyboardService);
  private modelLoading = inject(ViewerModelLoadingService);
  private federatedViewerPort = inject(FederatedViewerPortService);
  private focusNav = inject(ViewerFocusNavigationService);
  // Instantiating this service here ensures its effect() runs while the viewer is alive
  private _assemblyBboxScene = inject(AssemblyBboxSceneService);
  private bomDataPrefetch = inject(BomDataService);
  private bomViewerBridge = inject(BomViewerBridgeService);
  private modelClassification = inject(ModelClassificationService);

  /** When true, renders only the 3D canvas without model panel, breadcrumb, or empty state chrome. */
  embedded = input<boolean>(false);

  /**
   * Set by {@link FocusComponent} when this viewer hosts the Assembly/WP Focus experience.
   * Prefer this over URL query params so nested viewers do not miss `focusContext` on `ActivatedRoute`.
   */
  focusPage = input<boolean>(false);

  @ViewChild('viewer', { read: ElementRef }) viewerElement?: ElementRef;
  @ViewChild('viewerMainArea', { read: ElementRef }) viewerMainAreaRef?: ElementRef<HTMLElement>;
  @ViewChild(ModelPanelComponent) modelPanel?: ModelPanelComponent;
  @ViewChild(FabViewerIframeComponent) fabViewerIframe?: FabViewerIframeComponent;

  /** Which viewer implementation renders: bundled tarball, iframe bridge, or module federation. */
  viewerMode = signal<ViewerMode>(this.getViewerModePreference());
  /** True when the 3D viewer runs in a separate iframe via fab-viewer-host. */
  useIframeMode = computed(() => this.viewerMode() === 'iframe');
  /** True when the module-federation `<trb-fab-3d-viewer>` renders (integration plan §8.2). */
  useFederatedMode = computed(() => this.viewerMode() === 'federated');

  viewerInstance: ViewerInstanceLike | null = null; // Will hold the Web3D viewer instance
  private themeObserver?: MutationObserver;
  private toolbarIconPatchObserver?: MutationObserver;
  private toolbarIconPatchInterval?: ReturnType<typeof setInterval>;

  private readonly boundToolbarClickHandler = (event: Event) => {
    const buttonId = (event as CustomEvent<ToolbarButtonClickDetail>).detail?.buttonId ?? '';
    const rootId = buttonId.includes('.') ? buttonId.slice(0, buttonId.indexOf('.')) : buttonId;
    if (buttonId === 'assembly' || rootId === 'assembly') {
      this.onAssembliesButtonClick();
    } else if (buttonId === 'properties' || rootId === 'properties') {
      this.onPropertiesButtonClick();
    } else if (rootId === 'fit-to-view' || rootId === 'fit' || rootId === 'zoom') {
      void this.onToolbarFitOrZoomClicked();
    }
  };

  /** Resolves once the viewer back-end (web component or iframe) is operational. */
  private viewerReadyPromise: Promise<void>;
  private resolveViewerReady!: () => void;

  // Timer ID for disabling continuous rendering after model loading
  private continuousRenderingTimer: ReturnType<typeof setTimeout> | null = null;
  // Track if toolbar should be shown
  // The toolbar needs to be initialized, but we load models via API instead of model-url attribute
  showToolbar = signal<boolean>(true);

  // Track current project unit for viewer formatting
  // TODO: In future, get this from Corsa project settings when available
  // For now, defaults to Imperial (US standard for fabrication industry)
  // User can change units in the viewer settings panel, which will persist in localStorage
  currentProjectUnit = signal<string>('Imperial');

  // Track model panel width and open state for layout purposes
  modelPanelWidth = signal<number>(374); // Default width matches panel defaultWidth
  modelPanelOpen = signal<boolean>(false);
  modelPanelClosing = signal<boolean>(false);

  /** True when the viewer was opened from a specific project context (e.g. dashboard model click). */
  projectLocked = signal<boolean>(false);

  // Delegate to model loading service
  readonly hasLoadedModel = this.modelLoading.hasLoadedModel;
  readonly isModelLoading = this.modelLoading.isModelLoading;
  readonly loadingModelName = this.modelLoading.loadingModelName;
  readonly downloadProgress = this.modelLoading.downloadProgress;

  viewerAnimationsEnabled = signal<boolean>(false); // Disabled on load, enabled after first render

  // Mobile viewport detection (for overlay vs push behavior)
  isMobileViewport = signal<boolean>(false);
  private mediaQuery?: MediaQueryList;
  private mediaQueryHandler?: (event: MediaQueryListEvent) => void;

  // Track currently selected elements (for keyboard shortcuts)
  selectedElements = signal<string[]>([]);

  // Path selection mode (mobile only: tap Path button to toggle mode, then tap end element)
  pathSelectionMode = signal<boolean>(false);
  private pathSelectionStart = signal<string | null>(null);

  readonly shiftHeld = this.viewerKeyboard.shiftHeld;
  readonly ctrlCmdHeld = this.viewerKeyboard.ctrlCmdHeld;

  // Inline status for the auto-select overlay (replaces toasts for selection feedback)
  overlayStatusMessage = signal<string>('');
  overlayStatusType = signal<'info' | 'success' | 'error'>('info');
  private overlayStatusTimer: ReturnType<typeof setTimeout> | null = null;

  // Track if we're currently selecting connected elements (loading state)
  isSelectingConnected = signal<boolean>(false);

  // Track selection chain order for grow selection feature
  // This preserves the order in which elements were added via Tab/Shift+Tab keys
  private selectionChain: string[] = [];
  private growthStack: Array<{ direction: 'forward' | 'backward'; elements: string[] }> = [];

  /** Avoid duplicate console dumps when `?debugGrow=1` and Westminster model loads more than once. */
  private westminsterGrowDiagnosticsLogged = new Set<string>();

  // Stable reference to the last non-empty selection.
  private lastNonEmptySelection: string[] = [];

  // "Create + Add 3D" deferred context — set on navigation, consumed after
  // assemblies are loaded through the normal model-load lifecycle.
  private pendingWpContext: WpCreationContext | null = null;

  /**
   * True only during {@link initFromDashboardModelContext} when context requests skipping post-load fit.
   * Avoids relying on `ActivatedRoute.snapshot` (can lag behind the dashboard navigation URL).
   */
  private pendingDashboardSkipPostLoadFit = false;

  /** Prefer `Router.url` over `ActivatedRoute.snapshot` so first paint matches the browser URL (tc-fab reads `fit-to-view` at connect). */
  private currentUrlQueryParam(name: string): string | undefined {
    try {
      return this.router.parseUrl(this.router.url).queryParams[name];
    } catch {
      return undefined;
    }
  }

  // Width of the static toolbar (compact mode) — always visible on desktop
  private static readonly TOOLBAR_WIDTH = 48;

  // Computed margin for viewer when toolbar/panel are visible (desktop only)
  // The static toolbar is always visible, so we always reserve space for it.
  // When the panel is open it pushes the viewer content aside.
  viewerRightMargin = computed(() => {
    if (this.embedded() || this.isMobileViewport()) {
      return 0;
    }
    let margin = Viewer3dComponent.TOOLBAR_WIDTH;
    if (this.modelPanelOpen()) {
      margin += this.modelPanelWidth();
    }
    return margin;
  });

  // Actual pixel width of the viewer-main-area container, kept up-to-date
  // by a ResizeObserver. This is the single source of truth for whether the
  // color-by overlay fits next to the floating toolbar.
  private viewerAreaWidth = signal<number>(window.innerWidth);
  private viewerAreaResizeObserver?: ResizeObserver;

  // Whether the overlay should use compact/mobile positioning
  isOverlayCompact = computed(() => {
    if (this.isMobileViewport()) return true;
    return this.viewerAreaWidth() < 500;
  });

  readonly currentTheme = this.viewerTheme.currentTheme;

  /**
   * Models that are both loaded in the viewer AND currently being "ingested"
   * as Fab. The in-canvas overlay uses this to let the user hide them so they
   * can load other models while ingestion finishes in the background.
   *
   * Computed off the model panel's view-child signals; safely empty until
   * `ngAfterViewInit` wires up the content component.
   */
  /**
   * Mirrors {@link ModelPanelContentComponent.modelIngestionInProgress}. Populated
   * through an event emitter because Angular's `@ViewChild` is not a reactive
   * dependency of `computed`, so we can't read the child signal directly from
   * a computed here. Cleared whenever the ingestion set becomes empty.
   */
  readonly ingestingFileIds = signal<ReadonlySet<string>>(new Set());

  readonly ingestingLoadedModels = computed<Array<{ modelId: string; fileName: string }>>(() => {
    const ingesting = this.ingestingFileIds();
    if (ingesting.size === 0) return [];
    const panel = this.modelPanel;
    if (!panel) return [];
    const visibility = panel.modelVisibility();
    const files = panel.tcFiles();
    const result: Array<{ modelId: string; fileName: string }> = [];
    for (const modelId of ingesting) {
      if (visibility.get(modelId) !== true) continue;
      const file = files.find((f) => f.id === modelId);
      result.push({ modelId, fileName: file?.nm || 'Model' });
    }
    return result;
  });

  readonly ingestionOverlayDurationMs = computed<number>(() => {
    return this.modelPanel?.ingestionSimulationMs ?? 20000;
  });

  onModelIngestionChanged(ids: ReadonlySet<string>): void {
    this.ingestingFileIds.set(new Set(ids));
  }

  constructor() {
    this.viewerReadyPromise = new Promise<void>((resolve) => {
      this.resolveViewerReady = resolve;
    });

    // Warm Westminster BOM in memory while the user works in 3D so opening the BOM panel is instant.
    effect(() => {
      if (this.modelLoading.hasLoadedModel()) {
        untracked(() => {
          this.bomDataPrefetch.prefetchWestminsterBomIfNeeded(this.modelLoading.getLoadedModels());
        });
      }
    });
  }

  /**
   * Read the viewer mode preference from localStorage.
   * Falls back to tarball (bundled) mode if no (or an unknown) preference is saved.
   */
  private getViewerModePreference(): ViewerMode {
    const saved = localStorage.getItem(STORAGE_KEYS.viewerMode);
    return saved === 'iframe' || saved === 'federated' ? saved : 'tarball';
  }

  ngOnInit(): void {
    // Reset model loading state from any previous viewer instance so this
    // instance can load models cleanly (e.g. focus page → 3D viewer page).
    this.modelLoading.resetForNewSession();

    this.initMobileDetection();

    this.viewerKeyboard.setContext({
      selectedElements: () => this.selectedElements(),
      hasLoadedModel: () => this.modelLoading.hasLoadedModel(),
      pathSelectionMode: () => this.pathSelectionMode(),
      isAutoSelectionAllowed: () => this.viewerStateMachine.isAutoSelectionAllowed(),
      getViewerInstance: () => this.viewerInstance,
      onGrowSelection: (dir) => this.growSelection(dir),
      onCancelPathSelectionMode: () => this.cancelPathSelectionMode(),
      onDebugSelectedElements: () => this.debugSelectedElements(),
    });
    this.viewerKeyboard.registerListeners();

    this.focusNav.setCollectLoadedModels(() => this.modelLoading.getLoadedModels());
    this.focusNav.setModelPanel(() => this.modelPanel ?? null);
    this.focusNav.setLoadProjects(() => this.projectsFacade.loadCustomerProjects());

    this.modelLoading.setAssembliesReadyCallback(() => this.finishWpCreationFlow());
    this.modelLoading.setHasPendingFocusContext(() => this.focusNav.hasPendingFocusContext());
    this.modelLoading.setFinishFocusFlow(() => this.focusNav.finishFocusFlow());

    // Subscribe to selected elements from the facade
    this.assemblyFacade.selectedElementIds$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((elements) => {
      this.selectedElements.set(elements);

      // Skip transient empty emissions (e.g. viewer clear+add cycle).
      // Keep lastNonEmptySelection intact so the next real emission
      // still has a valid "previous" reference.
      if (elements.length === 0) return;

      // Use the stable previous selection that survives intermediate empties
      const previous = this.lastNonEmptySelection;
      this.lastNonEmptySelection = elements;

      if (this.viewerStateMachine.isAutoSelectionAllowed()) {
        if (this.viewerKeyboard.shiftHeld() && previous.length > 0) {
          const newElements = elements.filter((e) => !previous.includes(e));
          if (newElements.length > 0) {
            this.viewerKeyboard.shiftHeld.set(false);
            this.selectPathBetween(previous[0], newElements[0]);
            return;
          }
        }

        if (this.viewerKeyboard.ctrlCmdHeld() && previous.length > 0) {
          const merged = this.applyAdditiveSelection(previous, elements);
          if (merged.length !== elements.length || !merged.every((id, i) => id === elements[i])) {
            this.selectedElements.set(merged);
            this.lastNonEmptySelection = merged;
            this.assemblyFacade.setSelectedElements(merged);
            this.viewerIntegration.selectElementsInViewer(merged);
          }
          return;
        }
      }

      // Mobile: path mode button toggles mode, then next tap selects end element
      if (this.pathSelectionMode()) {
        const isNewSelection = elements.some((e) => !previous.includes(e));
        if (isNewSelection) {
          this.handleMobilePathSelection(elements);
        }
      }
    });

    this.modelClassification.visualRefreshRequested.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(({ modelId, fileName }) => {
      const isLoaded = this.modelLoading.iframeLoadedModels.has(modelId) || this.modelLoading.loadedTCModels.has(modelId);
      if (isLoaded) {
        this.applyModelClassificationVisuals(modelId, fileName);
      }
    });

    this.modelClassification.referenceOpacityChanged.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.reapplyAllReferenceModelVisuals();
    });

    this.viewerStateMachine.visualRulesApplied.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.reapplyAllReferenceModelVisuals();
    });

    // Lazy legacy-id migration (§8.3): whenever the federated viewer reports an
    // entity for the first time, its {entityId, guid} pair re-keys any
    // numeric-era assembly/work-package record holding that entity, so
    // membership joins (creation-mode interception, highlight ownership)
    // converge on GUID composites. Only ever emits in federated mode.
    this.federatedViewerPort.newAliases$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((aliases) => {
      this.assemblyFacade.remapElementIds([...aliases]);
      // The state machine's interception structures are snapshots taken at
      // mode entry - remap them too, or an active creation/focus mode keeps
      // comparing GUID clicks against numeric ids.
      this.viewerStateMachine.remapElementIds([...aliases]);
    });
  }

  ngOnDestroy(): void {
    this.bomViewerBridge.deactivate();

    this.viewerKeyboard.unregisterListeners();
    this.viewerKeyboard.clearContext();

    // Clean up media query listener
    if (this.mediaQuery && this.mediaQueryHandler) {
      if (this.mediaQuery.removeEventListener) {
        this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      } else {
        this.mediaQuery.removeListener(this.mediaQueryHandler);
      }
    }

    // Disconnect iframe color bridge and federated selection bridge
    this.viewerIntegration.setIframeBridge(null);
    this.viewerIntegration.setFederatedBridge(null);

    // Clean up viewer area resize observer
    this.viewerAreaResizeObserver?.disconnect();

    // Clean up toolbar button click listener
    window.removeEventListener('toolbar-button-click', this.boundToolbarClickHandler);

    // Clean up theme mutation observer
    this.themeObserver?.disconnect();
    this.toolbarIconPatchObserver?.disconnect();
    if (this.toolbarIconPatchInterval) clearInterval(this.toolbarIconPatchInterval);
  }

  /**
   * Patch missing icon names in the native tc-fab-viewer-3d toolbar.
   * The package uses `box_select` which isn't in the current Modus Icons set;
   * replace with the accepted alternative `polygon_drag_rectangle`.
   *
   * The toolbar is rendered by SolidJS and re-renders on state changes
   * (e.g. selecting a tool). A one-shot patch gets reverted on re-render,
   * so once the icons are found we attach a MutationObserver to re-patch
   * whenever the subtree changes.
   */
  private patchToolbarIcons(viewer: HTMLElement): void {
    const ICON_REPLACEMENTS: Record<string, string> = {
      box_select: 'polygon_drag_rectangle',
    };

    const patchIcons = (root: ParentNode): boolean => {
      let patched = false;
      const icons = root.querySelectorAll('modus-wc-icon');
      icons.forEach((icon) => {
        const name = (icon as HTMLElement & { name?: string }).name;
        if (name && ICON_REPLACEMENTS[name]) {
          (icon as HTMLElement & { name?: string }).name = ICON_REPLACEMENTS[name];
          patched = true;
        }
      });
      return patched;
    };

    const startObserving = (root: ParentNode & Node): void => {
      this.toolbarIconPatchObserver?.disconnect();
      this.toolbarIconPatchObserver = new MutationObserver(() => patchIcons(root));
      this.toolbarIconPatchObserver.observe(root, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['name'],
      });
    };

    // Poll until patched (toolbar renders asynchronously via SolidJS),
    // then attach a MutationObserver so re-renders are caught.
    let attempts = 0;
    this.toolbarIconPatchInterval = setInterval(() => {
      attempts++;
      const root = viewer.shadowRoot ?? viewer;
      const patched = patchIcons(root);
      if (patched) {
        clearInterval(this.toolbarIconPatchInterval!);
        this.toolbarIconPatchInterval = undefined;
        startObserving(root);
      } else if (attempts > 50) {
        clearInterval(this.toolbarIconPatchInterval!);
        this.toolbarIconPatchInterval = undefined;
        // Toolbar never appeared — observe anyway so late renders are caught
        startObserving(root);
      }
    }, 200);
  }

  /**
   * Observe the viewer-main-area element and update `viewerAreaWidth` whenever
   * it resizes.  This fires for panel open/close, panel drag-resize, and
   * window resize — all in real-time with no formula or threshold guessing.
   */
  private initViewerAreaResizeObserver(): void {
    const el = this.viewerMainAreaRef?.nativeElement;
    if (!el) return;

    this.viewerAreaWidth.set(el.clientWidth);

    this.viewerAreaResizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        this.viewerAreaWidth.set(entry.contentRect.width);
      }
    });
    this.viewerAreaResizeObserver.observe(el);
  }

  /**
   * Phase 1 of "Create + Add 3D": store the context and kick off the model
   * load.  The rest happens in {@link finishWpCreationFlow} which is called
   * by {@link requestSpoolIndexAndLoadAssemblies} after the model's
   * assemblies are ready — i.e. the *exact same* point in the lifecycle
   * as the normal manual flow.
   */
  private async initFromWpCreationContext(): Promise<void> {
    const ctx = this.wpCreationContext.getAndClear();
    if (!ctx) return;

    // Stash the context; it will be consumed by finishWpCreationFlow.
    this.pendingWpContext = ctx;

    this.toastService.info(`Loading "${ctx.modelName}" for work package "${ctx.wpName}"...`);

    // Open the panel on the models tab so the side-panel is visible and the
    // 3D viewport has its final dimensions before the model auto-zooms.
    if (this.modelPanel) {
      this.modelPanel.activeView.set('models');
      this.modelPanel.open();
    }

    // Select the TC project so the model panel reflects it.
    this.ngrxStore.dispatch(ProjectsActions.selectProject(ctx.trimbleConnectProjectId));
    this.projectsFacade.loadCustomerProjects();

    await this.viewerReadyPromise;

    // Load the model through the normal path — onModelVisibilityChanged →
    // iframe loadModel → onIframeModelLoaded → requestSpoolIndexAndLoadAssemblies
    // → finishWpCreationFlow.
    this.onModelVisibilityChanged({
      modelId: ctx.modelId,
      visible: true,
      fileName: ctx.modelName,
    }).catch(() => {
      this.pendingWpContext = null;
      this.toastService.error(`Failed to load model "${ctx.modelName}". You can load it manually from Project Models.`);
    });
  }

  /**
   * Phase 2 of "Create + Add 3D": called at the end of
   * {@link requestSpoolIndexAndLoadAssemblies} when assemblies are ready.
   *
   * Imports the new work package into the assembly store but leaves the panel
   * on the Models tab so the user continues in the loaded model (edit WP from
   * the Work Packages tab when ready).
   */
  private finishWpCreationFlow(): void {
    const ctx = this.pendingWpContext;
    if (!ctx) return;
    this.pendingWpContext = null;

    // Import the WP into the store using the ID from the backend creation
    const wpId = ctx.wpId;
    const wpItem: IFabItem = {
      fabItemType: 'wp',
      id: wpId,
      name: ctx.wpName,
      workPackageColor: ctx.color || getNextWorkPackageColor([]),
      description: ctx.description || '',
      startDate: new Date(),
      deliveryDate: ctx.dueDate ? new Date(ctx.dueDate) : new Date(),
      fabDataWorkPackage: { status: ctx.status || 'Draft' },
      children: [],
      createdDate: new Date(),
    };
    this.assemblyFacade.importExternalWorkPackage(wpItem);

    // Keep the user on the Models tab with the loaded model; they can open the Work Packages
    // tab when they want to assign elements or edit metadata.
    if (this.modelPanel) {
      this.modelPanel.activeView.set('models');
    }

    this.toastService.success(`"${ctx.modelName}" loaded. Work package "${ctx.wpName}" is available under Work Packages when you need it.`);
  }

  /** Reads {@link WpFocusContextService} and runs the same load phase as Focus navigation; completion via {@link ViewerFocusNavigationService.finishFocusFlow}. */
  private async initFromWpFocusContext(): Promise<void> {
    const wpCtx = this.wpFocusContext.getAndClear();
    if (!wpCtx) return;

    const ctx: FocusNavigationContext = {
      focusType: 'workPackage',
      trimbleConnectProjectId: wpCtx.trimbleConnectProjectId,
      models: wpCtx.models,
      workPackageId: wpCtx.workPackageId,
      workPackageName: wpCtx.workPackageName,
      softFocusStyle: true,
    };

    await this.focusNav.initEmbeddedWorkPackageFocus(ctx, this.viewerReadyPromise, (e) =>
      this.onModelVisibilityChanged(e)
    );
  }

  private subscribeToQueryParams(): void {
    this.route.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      if (params['wpContext'] === 'true') {
        void this.initFromWpCreationContext();
      }
      if (params['focusContext'] === 'true') {
        void this.focusNav.initFromFocusContext(this.viewerReadyPromise, (e) => this.onModelVisibilityChanged(e));
      }
      if (params['wpFocus'] === 'true') {
        void this.initFromWpFocusContext();
      }
      if (params['dashboardModel'] === 'true') {
        this.projectLocked.set(true);
        this.initFromDashboardModelContext();
      }
      if (params['restoreFromFocus'] === 'true') {
        this.restoreModelsFromFocusReturn();
      }
    });
  }

  /**
   * Initialise from a dashboard model click: select the TC project,
   * wait for the viewer to be ready, then auto-load the clicked model.
   */
  private async initFromDashboardModelContext(): Promise<void> {
    if (this.focusPage() || this.embedded()) return;

    const ctx = this.dashboardModelContext.getAndClear();
    if (!ctx) return;

    this.toastService.info(`Loading "${ctx.modelName}"...`);

    // Expand the accordion section that contains the clicked model so the row
    // is visible when the panel opens — the "New model" section is collapsed by
    // default, which otherwise hides freshly-added files.
    const section = this.resolveDashboardModelSection(
      ctx.trimbleConnectProjectId,
      ctx.modelId,
      ctx.modelName,
    );
    if (this.modelPanel) {
      this.modelPanel.openModelsTabAndExpand(section);
    }

    this.ngrxStore.dispatch(ProjectsActions.selectProject(ctx.trimbleConnectProjectId));
    this.projectsFacade.loadCustomerProjects();

    await this.viewerReadyPromise;

    this.pendingDashboardSkipPostLoadFit = ctx.skipPostLoadFit === true;
    try {
      await this.onModelVisibilityChanged({
        modelId: ctx.modelId,
        visible: true,
        fileName: ctx.modelName,
      });
    } finally {
      this.pendingDashboardSkipPostLoadFit = false;
    }
  }

  /**
   * Map a clicked dashboard model to the matching models-tab accordion section.
   * The Models tab groups rows as: `new` (awaiting triage), `corsa` (Fab and
   * reference models), and `other` (everything else) — mirroring the groupings
   * on the Project Dashboard.
   */
  private resolveDashboardModelSection(
    projectId: string,
    modelId: string,
    modelName: string,
  ): 'new' | 'corsa' | 'other' {
    const classification = this.modelClassification.getEffectiveClassification(
      projectId,
      modelId,
      modelName,
    );
    if (classification === 'new') return 'new';
    if (classification === 'corsa' || classification === 'reference') return 'corsa';
    return 'other';
  }

  /**
   * Restore models that were loaded before navigating to the focus page.
   * Triggered by the `restoreFromFocus=true` query param on return navigation.
   */
  private async restoreModelsFromFocusReturn(): Promise<void> {
    const models = this.focusNav.getAndClearReturnModels();
    if (models.length === 0) return;

    this.toastService.info('Restoring model...');

    if (this.modelPanel) {
      this.modelPanel.activeView.set('models');
      this.modelPanel.open();
    }

    this.projectsFacade.loadCustomerProjects();

    await this.viewerReadyPromise;

    for (const model of models) {
      await this.onModelVisibilityChanged({
        modelId: model.modelId,
        visible: true,
        fileName: model.modelName,
      }).catch(() => {
        this.toastService.warning(`Failed to restore model "${model.modelName}".`);
      });
    }
  }

  async onOpenInFocusPage(item: IFabItem): Promise<void> {
    await this.focusNav.onOpenInFocusPage(item);
  }

  async onLooseComponentsInPanel(event: { workPackageId: string; elementIds: string[] }): Promise<void> {
    if (event.elementIds.length === 0) return;
    await this.viewerIntegration.selectAndZoomToElements(event.elementIds);
    this.assemblyFacade.setSelectedElements(event.elementIds);
  }

  private initMobileDetection(): void {
    // Check initial state
    this.isMobileViewport.set(window.innerWidth <= MOBILE_BREAKPOINT);

    // Set up media query listener for responsive updates
    this.mediaQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    this.mediaQueryHandler = (event: MediaQueryListEvent) => {
      this.isMobileViewport.set(event.matches);
    };

    // Use addEventListener for better browser support
    if (this.mediaQuery.addEventListener) {
      this.mediaQuery.addEventListener('change', this.mediaQueryHandler);
    } else {
      this.mediaQuery.addListener(this.mediaQueryHandler);
    }
  }

  ngAfterViewInit(): void {
    // Enable animations after initial render to prevent animation on page load
    requestAnimationFrame(() => {
      this.viewerAnimationsEnabled.set(true);
    });

    // Handle "Create + Add 3D" navigation context.
    // Must be in ngAfterViewInit so @ViewChild modelPanel is resolved.
    this.subscribeToQueryParams();

    // Observe the viewer-main-area so isOverlayCompact reacts to real width
    this.initViewerAreaResizeObserver();

    this.viewerTheme.updateBackgroundColorFromTheme(this.viewerInstance);
    this.themeObserver = new MutationObserver(() => {
      this.viewerTheme.updateBackgroundColorFromTheme(this.viewerInstance);
      if (this.useFederatedMode()) {
        this.pushFederatedDisplayOptions();
      }
    });
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    // Watch for dynamically created panels in the viewer
    // Only update styles when theme changes - avoid constant polling that breaks form controls
    // The Modus WC components handle their own theming via CSS variables

    // Listen for toolbar button clicks from the web component
    window.addEventListener('toolbar-button-click', this.boundToolbarClickHandler);

    // Listen for viewer events
    if (this.viewerElement) {
      const viewer = this.viewerElement.nativeElement;

      // Poll for the web3d-viewer element in the light DOM
      let attempts = 0;
      const maxAttempts = 300; // 30 seconds max
      const pollInterval = setInterval(() => {
        attempts++;

        // Look for web3d-viewer element in light DOM (regular children)
        const web3dElement = viewer.querySelector('web3d-viewer');

        if (web3dElement && !this.viewerInstance) {
          // The web3d-viewer element itself should be the API
          const viewerApi = web3dElement as Element & ViewerInstanceLike;
          if (typeof viewerApi.getModels === 'function') {
            this.viewerInstance = viewerApi;

            this.viewerTheme.updateBackgroundColorFromTheme(this.viewerInstance);

            // Force tc-fab-viewer-3d into "loaded" state to show toolbar
            const tcFabViewer = viewer as TcFabViewerElement;
            try {
              if ('state' in tcFabViewer) {
                tcFabViewer.state = 'loaded';
              }
              tcFabViewer.showToolbar = true;
              this.patchToolbarIcons(viewer);

              // Set default formatting settings for measurements
              const defaultFormattingSettings = {
                unitSystem: 'imperial',
                lengthUnit: 'in',
                lengthDecimals: 1,
                lengthMeasurementUnit: 'in',
                lengthMeasurementDecimals: 1,
                lengthFormatting: 'decimal',
                lengthFractions: 4,
                lengthMeasurementFormatting: 'decimal',
                lengthMeasurementFractions: 4,
                areaUnit: 'ft2',
                areaDecimals: 2,
                volumeUnit: 'yd3',
                volumeDecimals: 3,
                massUnit: 'ton',
                massDecimals: 3,
                angleUnit: 'deg',
                angleDecimals: 3,
                genericDecimals: 3,
              };
              tcFabViewer.formattingSettings = defaultFormattingSettings;

              // Dispatch a custom event to trigger re-render
              tcFabViewer.dispatchEvent(new CustomEvent('model-loaded', { detail: { loaded: true } }));
            } catch {
              // Ignore errors - toolbar visibility not critical
            }

            clearInterval(pollInterval);
            this.resolveViewerReady();

            this.modelLoading.setViewerInstance(this.viewerInstance);
            this.setupViewerIntegration();

            // NOTE: Gradient removal and DOM manipulation disabled - fab-3d-viewer now handles its own theming
            // this.removeToolbarGradients();
            // this.setupGradientRemovalObserver();

            // Check for existing models
            try {
              const models = this.viewerInstance.getModels();
              if (models && Array.isArray(models)) {
                const nonMarkupModels = models.filter((m) => !String(m.modelId ?? '').includes('markup'));
                if (nonMarkupModels.length > 0) {
                  this.modelLoading.hasLoadedModel.set(true);
                }
              }
            } catch {
              // Ignore - models not available yet
            }
          }
        }

        if (attempts >= maxAttempts) {
          clearInterval(pollInterval);
        }
      }, 100);
    }
  }

  onLayersButtonClick(): void {
    this.modelPanel?.toggle();
  }

  /**
   * Hide an ingesting model from the 3D view so the user can load others
   * while the simulated ingestion continues in the background. The ingestion
   * timer on the side panel is unaffected; when it completes, the file is
   * promoted to a Fab (corsa) model regardless of whether it's still loaded.
   */
  onHideIngestingModel(modelId: string, fileName: string): void {
    if (!modelId) return;
    void this.onModelVisibilityChanged({ modelId, visible: false, fileName });
  }

  onModelPanelOpened(): void {
    this.modelPanelClosing.set(false);
    this.modelPanelOpen.set(true);
  }

  onModelPanelClosing(): void {
    this.modelPanelClosing.set(true);
    this.modelPanelOpen.set(false);
  }

  onModelPanelClosed(): void {
    this.modelPanelClosing.set(false);
    this.modelPanelOpen.set(false);
  }

  /** BOM was opened in a separate window; keep viewer ↔ BOM sync via `BomViewerBridgeService`. */
  onBomDetached(): void {
    this.bomViewerBridge.activate();
  }

  /**
   * Opens the Project Models panel from the empty state
   */
  /** Returns to Projects or Work Packages (whichever opened this viewer). */
  onNavigateBackToOrigin(): void {
    this.navigationOrigin.navigateBack(this.router);
  }

  openProjectDataPanel(): void {
    this.modelPanel?.open();
  }

  onModelPanelResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.modelPanelWidth.set(event.width);
    }
  }

  /**
   * Show a transient status message in the auto-select overlay.
   * The message auto-clears after the given duration.
   */
  private setOverlayStatus(message: string, type: 'info' | 'success' | 'error' = 'info', durationMs = 3000): void {
    if (this.overlayStatusTimer) {
      clearTimeout(this.overlayStatusTimer);
    }
    this.overlayStatusMessage.set(message);
    this.overlayStatusType.set(type);
    this.overlayStatusTimer = setTimeout(() => {
      this.overlayStatusMessage.set('');
      this.overlayStatusTimer = null;
    }, durationMs);
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    if (typeof error === 'object' && error !== null && 'message' in error) {
      const maybeMessage = (error as ErrorLike).message;
      if (typeof maybeMessage === 'string' && maybeMessage.length > 0) {
        return maybeMessage;
      }
    }
    return fallback;
  }

  @HostListener('window:focus')
  onWindowFocus(): void {
    this.viewerKeyboard.onWindowFocus();
  }

  /**
   * Grow the current selection by adding the next connected element, with
   * undo-before-reverse behaviour: when the user presses the opposite direction
   * key, previously grown elements are removed one step at a time before the
   * selection starts expanding in the new direction.
   *
   * @param direction 'forward' expands from the end of the chain, 'backward' from the start
   */
  async growSelection(direction: 'forward' | 'backward'): Promise<void> {
    const selected = this.selectedElements();
    if (selected.length === 0) {
      return;
    }

    const selectedSet = new Set(selected);
    const chainsMatch =
      this.selectionChain.length === selected.length && this.selectionChain.every((id) => selectedSet.has(id));

    if (!chainsMatch) {
      this.selectionChain = [...selected];
      this.growthStack = [];
    }

    try {
      const lastGrowth = this.growthStack.at(-1);

      if (lastGrowth && lastGrowth.direction !== direction) {
        // Undo: remove the most recent growth step in the opposite direction
        this.growthStack.pop();
        const toRemove = new Set(lastGrowth.elements);

        if (lastGrowth.direction === 'forward') {
          this.selectionChain = this.selectionChain.filter(
            (id, i) => !(toRemove.has(id) && i >= this.selectionChain.length - lastGrowth.elements.length)
          );
        } else {
          this.selectionChain = this.selectionChain.filter(
            (id, i) => !(toRemove.has(id) && i < lastGrowth.elements.length)
          );
        }

        this.assemblyFacade.setSelectedElements([...this.selectionChain]);
        await this.viewerIntegration.selectElementsInViewer(this.selectionChain);

        this.setOverlayStatus(`-${lastGrowth.elements.length} element (${this.selectionChain.length} total)`, 'info', 2000);
        return;
      }

      // Dev-mode one-shot: dump raw properties of the tip element so we can see the
      // exact Westminster property format (pset names, property names, values).
      if (isDevMode()) {
        const tipId = direction === 'forward'
          ? this.selectionChain[this.selectionChain.length - 1]
          : this.selectionChain[0];
        const tipParsed = this.connectivityIndex.parseElementId(tipId ?? '');
        if (tipParsed) {
          const cachedProps = this.connectivityIndex.propertyCache.get(tipId ?? '');
          if (cachedProps) {
            // eslint-disable-next-line no-console -- intentional dev diagnostic: show raw Westminster psets
            console.debug('[grow:props] tip entity cached psets:', JSON.parse(JSON.stringify(cachedProps)));
          } else {
            // eslint-disable-next-line no-console -- intentional dev diagnostic
            console.debug('[grow:props] tip entity', tipParsed.entityId, 'NOT in propertyCache — index may be missing or model.getProperties returned null');
          }
          const graphEntry = this.connectivityIndex.connectionGraph.get(tipParsed.entityId);
          // eslint-disable-next-line no-console -- intentional dev diagnostic
          console.debug('[grow:graph] connectionGraph entry:', graphEntry, '| uniqueIdMap size:', this.connectivityIndex.uniqueIdToEntityId.size, '| indexBuilt:', this.connectivityIndex.indexBuilt);
        }
      }

      const { elements: nextElements, tier } = await this.connectedElementResolver.getNextConnectedElements(
        this.selectionChain,
        direction,
        this.selectionChain
      );

      if (nextElements.length === 0) {
        this.setOverlayStatus(`End of run (${direction})`, 'info', 2000);
        return;
      }

      if (direction === 'forward') {
        this.selectionChain.push(...nextElements);
      } else {
        this.selectionChain.unshift(...nextElements);
      }

      this.growthStack.push({ direction, elements: [...nextElements] });

      this.assemblyFacade.setSelectedElements([...this.selectionChain]);
      await this.viewerIntegration.selectElementsInViewer(this.selectionChain);

      const tierSuffix =
        tier !== undefined && (isDevMode() || this.isDebugGrowUrlEnabled()) ? ` (tier ${tier})` : '';
      this.setOverlayStatus(
        `+${nextElements.length} element${tierSuffix} (${this.selectionChain.length} total)`,
        'success',
        2000
      );
    } catch (error) {
      this.setOverlayStatus(this.getErrorMessage(error, 'Error growing selection'), 'error', 2000);
    }
  }

  // ============================================
  // MULTI-SELECT (Cmd/Ctrl + Click)
  // ============================================

  /**
   * Toggle an element in/out of the selection.
   * If the viewer sent just the clicked element, we merge it with (or remove
   * it from) the previous selection. If the viewer already accumulated, we
   * detect that and pass through without duplicates.
   */
  private applyAdditiveSelection(previous: string[], incoming: string[]): string[] {
    const newElements = incoming.filter((e) => !previous.includes(e));

    if (newElements.length > 0) {
      // Viewer sent new element(s) — add them to the existing selection
      return [...previous, ...newElements];
    }

    // No new elements: the clicked element was already selected → toggle it off.
    // The "clicked" element is the one in incoming that we want to remove.
    // If the viewer replaced the selection with just the clicked element,
    // incoming.length === 1 and it's in previous → remove it.
    if (incoming.length === 1 && previous.includes(incoming[0]) && previous.length > 1) {
      return previous.filter((e) => e !== incoming[0]);
    }

    // Viewer already handled multi-select (incoming ⊆ previous) — pass through
    return incoming;
  }

  // ============================================
  // PATH SELECTION
  // Desktop: Shift+Click selects path between first selected element and shift-clicked element
  // Mobile:  Tap "Path" button to toggle mode, then tap end element
  // ============================================

  /**
   * Select the path between two elements using BFS connectivity.
   * Used by both shift+click (desktop) and path mode button (mobile).
   */
  private async selectPathBetween(startElementId: string, endElementId: string): Promise<void> {
    if (startElementId === endElementId) {
      this.setOverlayStatus('Start and end are the same element', 'error', 2000);
      return;
    }

    this.setOverlayStatus('Finding path...', 'info', 3000);

    try {
      const result = await this.connectedElementSelection.selectPath(startElementId, endElementId);

      if (!result.success) {
        this.setOverlayStatus(result.message, 'error', 3000);
        return;
      }

      const pathChain = this.connectedElementSelection.getChain();

      await this.viewerIntegration.selectElementsInViewer(pathChain);
      await new Promise((resolve) => setTimeout(resolve, 100));
      this.assemblyFacade.setSelectedElements([...pathChain]);
      this.selectedElements.set([...pathChain]);

      this.selectionChain = [...pathChain];
      this.setOverlayStatus(result.message, 'success', 3000);
    } catch (error) {
      this.setOverlayStatus('Error finding path', 'error', 2000);
    }
  }

  /** Mobile only: toggle path selection mode via the touch button */
  togglePathSelectionMode(): void {
    const selected = this.selectedElements();

    if (this.pathSelectionMode()) {
      this.cancelPathSelectionMode();
      return;
    }

    if (selected.length === 0) {
      this.setOverlayStatus('Select an element first', 'error', 2000);
      return;
    }

    this.pathSelectionMode.set(true);
    this.pathSelectionStart.set(selected[0]);
    this.setOverlayStatus('Tap end element (Esc to cancel)', 'info', 5000);
  }

  cancelPathSelectionMode(): void {
    this.pathSelectionMode.set(false);
    this.pathSelectionStart.set(null);
    this.setOverlayStatus('Path mode cancelled', 'info', 1500);
  }

  /** Mobile path mode: handle selection of the end element */
  private async handleMobilePathSelection(newSelection: string[]): Promise<void> {
    if (!this.pathSelectionMode() || newSelection.length === 0) {
      return;
    }

    const startElement = this.pathSelectionStart();
    if (!startElement) {
      this.cancelPathSelectionMode();
      return;
    }

    const endElement = newSelection[0];
    this.pathSelectionMode.set(false);
    this.pathSelectionStart.set(null);

    await this.selectPathBetween(startElement, endElement);
  }

  /**
   * Debug: Query and log properties of currently selected elements
   * This helps understand what data is available for connectivity detection
   */
  async debugSelectedElements(): Promise<void> {
    const selected = this.selectedElements();
    if (selected.length === 0) {
      return;
    }

    // Get the viewer and model
    const viewer = this.viewerInstance;
    const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as TcFabViewerElement | null;
    const models = viewer?.getModels?.() || [];

    // Find the actual model (not markup)
    const actualModel = models.find((m: ViewerModelLike) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });

    // Query properties for each selected element
    for (const elementId of selected) {
      // Parse element ID
      const match = elementId.match(/^(.+)-(\d+)$/);
      if (match) {
        const modelId = match[1];
        const entityId = parseInt(match[2], 10);

        // Try to get properties from various sources
        await this.queryElementPropertiesDebug(viewer, actualModel, tcFabViewer, modelId, entityId);
      }
    }
  }

  /**
   * Query element properties from all available sources
   */
  private async queryElementPropertiesDebug(
    viewer: ViewerInstanceLike | null,
    model: ViewerModelLike | undefined,
    tcFabViewer: TcFabViewerElement | null,
    modelId: string,
    entityId: number
  ): Promise<void> {
    const fullId = `${modelId}-${entityId}`;

    // Try viewer.getObjectProperties
    if (viewer?.getObjectProperties) {
      try {
        await viewer.getObjectProperties(fullId);
      } catch {
        // silently ignored
      }
    }

    // Try viewer.getProperties
    if (viewer?.getProperties) {
      try {
        await viewer.getProperties(fullId);
      } catch {
        // silently ignored
      }
    }

    // Try model.getObjectProperties
    if (model?.getObjectProperties) {
      try {
        await model.getObjectProperties(entityId);
      } catch {
        // silently ignored
      }
    }

    // Try model.getProperties
    if (model?.getProperties) {
      try {
        await model.getProperties(entityId);
      } catch {
        // silently ignored
      }
    }

    // Try model.getEntity
    if (model?.getEntity) {
      try {
        await model.getEntity(entityId);
      } catch {
        // silently ignored
      }
    }

    // Try tc-fab-viewer-3d methods
    if (tcFabViewer?.getObjectProperties) {
      try {
        await tcFabViewer.getObjectProperties(modelId, entityId);
      } catch {
        // silently ignored
      }
    }

    // Try getting bounding box
    if (viewer?.getObjectBounds) {
      try {
        await viewer.getObjectBounds(fullId);
      } catch {
        // silently ignored
      }
    }

    if (model?.getObjectBounds) {
      try {
        await model.getObjectBounds(entityId);
      } catch {
        // silently ignored
      }
    }
  }

  /**
   * Select all elements connected to the currently selected element(s)
   * This is the "pipe system selector" feature - press 'R' to select the entire pipe run
   */
  async selectConnectedElements(): Promise<void> {
    const selected = this.selectedElements();
    if (selected.length === 0) {
      return;
    }

    // Set loading state
    this.isSelectingConnected.set(true);
    this.toastService.info('Finding connected elements...', 'select-connected-searching', 2000);

    try {
      // Get connected elements from the integration service
      const connectedIds = await this.viewerIntegration.getConnectedElements(selected[0]);

      if (connectedIds.length <= 1) {
        // Only the original element found - no connected elements
        this.toastService.info('No connected elements found', 'select-connected-none', 3000);
        return;
      }

      // Update the facade with the new selection first
      this.assemblyFacade.setSelectedElements(connectedIds);

      // Try to select/highlight in the viewer
      await this.viewerIntegration.selectElementsInViewer(connectedIds);

      // Show success message
      this.toastService.success(`Found ${connectedIds.length} connected elements`, 'select-connected-success', 3000);

      // Also try to highlight as additional visual feedback
      try {
        await this.viewerIntegration.highlightConnectedElements(connectedIds);
      } catch {
        // silently ignored
      }
    } catch (error) {
      this.toastService.error('Failed to select connected elements', 'select-connected-error', 5000);
    } finally {
      this.isSelectingConnected.set(false);
    }
  }

  onAssembliesButtonClick(): void {
    this.modelPanel?.openAssembliesTab();
  }

  onPropertiesButtonClick(): void {
    // The fab-3d-viewer handles showing the floating properties panel internally.
    // No additional action needed on the Angular side for now.
  }

  /**
   * The fab viewer's Fit / Zoom toolbar actions call `camera.fitToView()` with no models,
   * which frames the whole scene — including geometry hidden by the Focus silent filter.
   * After that runs, re-frame to the focused WP/assembly element set when appropriate.
   */
  private async onToolbarFitOrZoomClicked(): Promise<void> {
    if (!this.viewerStateMachine.silentFilterActive() || !this.viewerStateMachine.autoZoom()) {
      return;
    }
    try {
      const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
      const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
      const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, workPackages);
      if (focusedIds && focusedIds.length > 0) {
        await this.viewerIntegration.zoomToElements(focusedIds);
      }
    } catch {
      /* best-effort */
    }
  }

  /**
   * Handle color-by mode change from the overlay button.
   * Applies the colorization directly via ViewerIntegrationService (works
   * even when the side panel is closed) and syncs the panel signal for UI consistency.
   */
  async onColorByModeChanged(mode: ColorByMode): Promise<void> {
    // 1. Keep the panel signal in sync so the Appearance tab shows the correct state
    this.modelPanel?.setColorByMode(mode);

    // 2. Apply the actual colorization regardless of panel state
    try {
      const allElementIds = await this.viewerIntegration.getAvailableElementIds();
      const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
      const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);

      switch (mode) {
        case 'default':
          await this.viewerIntegration.clearAllColors();
          break;
        case 'assemblies':
          await this.viewerIntegration.colorizeByAssemblies(assemblies, allElementIds);
          break;
        case 'workPackages':
          await this.viewerIntegration.colorizeByWorkPackages(workPackages, assemblies, allElementIds);
          break;
        case 'status':
          await this.viewerIntegration.colorizeByStatus(assemblies, allElementIds);
          break;
      }
    } catch (error) {
      this.toastService.warning(this.getErrorMessage(error, 'Failed to apply color-by mode'));
    }
  }

  // ============================================
  // VIEWER INTEGRATION SETUP
  // ============================================

  /**
   * Set up the viewer integration for assembly management
   */
  private setupViewerIntegration(): void {
    if (!this.viewerInstance) return;

    try {
      // Connect the viewer to the integration service.
      // Model ID is initially empty; it gets updated when a model loads
      // via updateCurrentModelId() in setModelVisibility().
      const initialModelId = this.resolveInitialModelId();
      this.viewerIntegration.setViewerInstance(this.viewerInstance, initialModelId);
    } catch {
      // Ignore - viewer integration not critical
    }
  }

  private resolveInitialModelId(): string {
    if (!this.viewerInstance) return '';
    try {
      const models = this.viewerInstance.getModels?.() || [];
      const nonMarkup = models.filter((m) => !String(m.modelId || '').includes('markup'));
      if (nonMarkup.length > 0) {
        return nonMarkup[0].modelId || nonMarkup[0].id || '';
      }
    } catch {
      // Models may not be loaded yet
    }
    return '';
  }

  /**
   * Add custom assembly button to the Connect toolbar
   */
  private addAssemblyButtonToToolbar(): void {
    if (!this.viewerElement) return;

    try {
      const viewer = this.viewerElement.nativeElement;

      // Find the Connect toolbar
      const toolbar = viewer.querySelector('.connect-toolbar');

      if (toolbar) {
        // Create the assembly button using Connect icon font
        const assemblyButton = document.createElement('button');
        assemblyButton.className = 'connect-icon';
        assemblyButton.setAttribute('data-icon', 'group_items');
        assemblyButton.title = 'Assembly Manager';
        assemblyButton.style.cssText = `
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 0.25rem;
          transition: background-color 0.2s;
        `;

        // Use Material Icons font (already loaded via Connect)
        const icon = document.createElement('i');
        icon.className = 'modus-icons';
        icon.textContent = 'group_items';
        icon.style.fontSize = '1.25rem';
        icon.style.color = '#474655';

        assemblyButton.appendChild(icon);

        // Add hover effect
        assemblyButton.addEventListener('mouseenter', () => {
          assemblyButton.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
        });
        assemblyButton.addEventListener('mouseleave', () => {
          assemblyButton.style.backgroundColor = 'transparent';
        });

        // Add click handler
        assemblyButton.addEventListener('click', () => {
          this.onAssembliesButtonClick();
        });

        // Find a good insertion point - after the settings button or at the end
        const settingsButton = toolbar.querySelector('[data-icon="settings"]');
        if (settingsButton && settingsButton.parentElement) {
          settingsButton.parentElement.insertBefore(assemblyButton, settingsButton);
        } else {
          toolbar.appendChild(assemblyButton);
        }
      }
    } catch {
      // Ignore - assembly button not critical
    }
  }

  // ============================================
  // ASSEMBLY PANEL EVENT HANDLERS
  // ============================================

  async onAssemblySelected(_assemblyId: string): Promise<void> {
    // Zoom to the assembly when selected
    // TODO: In production, get assembly from state and zoom to it
    // const assembly = await this.getAssembly(assemblyId);
    // if (assembly) {
    //   await this.viewerIntegration.zoomToAssembly(assembly);
    // }
  }

  async onHighlightAssembly(_event: { assemblyId: string; color?: string }): Promise<void> {
    // Highlight the assembly elements in the viewer
    // TODO: In production:
    // const assembly = await this.getAssembly(event.assemblyId);
    // if (assembly) {
    //   await this.viewerIntegration.highlightAssembly(assembly);
    // }
  }

  async onIsolateAssembly(_assemblyId: string): Promise<void> {
    // Isolate the assembly elements (hide everything else)
    // TODO: In production:
    // const assembly = await this.getAssembly(assemblyId);
    // if (assembly) {
    //   await this.viewerIntegration.isolateAssembly(assembly);
    // }
  }

  async onCreateAssemblyFromSelection(_request: AssemblyCreateRequest): Promise<void> {
    // When an assembly is created, we can provide visual feedback
    // Clear selection in viewer
    if (this.viewerInstance?.clearSelection) {
      await this.viewerInstance.clearSelection();
    }

    // TODO: In production, show success animation or highlight the new assembly
    // once we get the assemblyId back from NgRx
  }

  // -------------------------------------------------------------------------
  // Iframe mode event handlers
  // -------------------------------------------------------------------------

  /** Called when the fab-viewer-host iframe signals it's ready. */
  onIframeViewerReady(): void {
    this.resolveViewerReady();
    // Send initial settings (theme, units)
    this.fabViewerIframe?.updateSettings({
      theme: this.currentTheme(),
      projectUnit: this.currentProjectUnit(),
    });

    // Wire the iframe as the colorization bridge for ViewerIntegrationService
    if (this.fabViewerIframe) {
      this.viewerIntegration.setIframeBridge(this.fabViewerIframe);
    }
  }

  /**
   * Re-focus the parent viewer area after an iframe selection event.
   * When the user clicks in the 3D viewer iframe, the iframe captures keyboard
   * focus. Without re-focusing, subsequent Shift / Cmd presses go to the iframe
   * and our HostListener never fires. By returning focus to the viewer area,
   * the next modifier keypress is captured so shift+click path selection and
   * Cmd/Ctrl multi-select work reliably.
   */
  private refocusViewerArea(): void {
    setTimeout(() => {
      this.viewerMainAreaRef?.nativeElement?.focus({ preventScroll: true });
    }, 100);
  }

  /** Handle selection changes forwarded from the iframe. */
  onIframeSelectionChanged(elements: string[]): void {
    // Skip if a programmatic selection (e.g. assembly highlight) is in progress.
    if (this.viewerIntegration.isProgrammaticSelection()) return;

    const intercepted = this.viewerStateMachine.interceptSelection(elements);
    const previousElements = this.selectedElements();

    if (this.viewerStateMachine.isAutoSelectionAllowed()) {
      // Shift+click: select path between first selected element and shift-clicked element
      if (this.shiftHeld() && previousElements.length > 0 && intercepted.length > 0) {
        const newElements = intercepted.filter((e) => !previousElements.includes(e));
        if (newElements.length > 0) {
          this.shiftHeld.set(false);
          this.selectPathBetween(previousElements[0], newElements[0]);
          this.refocusViewerArea();
          return;
        }
      }

      // Cmd/Ctrl+click: additive toggle multi-select
      if (this.ctrlCmdHeld() && previousElements.length > 0 && intercepted.length > 0) {
        const merged = this.applyAdditiveSelection(previousElements, intercepted);
        this.selectedElements.set(merged);
        this.assemblyFacade.setSelectedElements(merged);
        if (merged.length === 0) {
          this.fabViewerIframe?.clearSelection();
        } else {
          this.viewerIntegration.selectElementsInViewer(merged);
        }
        this.refocusViewerArea();
        return;
      }
    }

    // Mobile: path mode handles end-element tap
    if (this.pathSelectionMode() && intercepted.length > 0) {
      const isNewSelection = intercepted.some((e) => !previousElements.includes(e));
      if (isNewSelection) {
        this.handleMobilePathSelection(intercepted);
        this.refocusViewerArea();
        return;
      }
    }

    // Normal selection update (single click replaces selection)
    if (intercepted.length !== elements.length || !intercepted.every((id, i) => id === elements[i])) {
      if (intercepted.length === 0) {
        this.fabViewerIframe?.clearSelection();
      } else {
        this.viewerIntegration.selectElementsInViewer(intercepted);
      }
    }

    this.selectedElements.set(intercepted);
    this.assemblyFacade.setSelectedElements(intercepted);

    // Re-focus so next modifier keypress is captured by the parent
    this.refocusViewerArea();
  }

  /** Handle a model-loaded event from the iframe. */
  onIframeModelLoaded(modelId: string): void {
    this.modelLoading.finishModelLoad(modelId);
    this.modelLoading.addToIframeLoadedModels(modelId);
    this.modelLoading.hasLoadedModel.set(true);
    this.modelLoading.isModelLoading.set(false);
    this.modelLoading.loadingModelName.set('');
    this.modelLoading.downloadProgress.set(0);

    if (this.modelPanel) {
      const currentVisibility = this.modelPanel.modelVisibility();
      const newVisibility = new Map(currentVisibility);
      newVisibility.set(modelId, true);
      this.modelPanel.modelVisibility.set(newVisibility);
      this.modelPanel.setModelLoading(modelId, false);
    }

    this.modelLoading.setFabViewerIframe(this.fabViewerIframe);
    this.applyModelClassificationVisuals(modelId);
    void this.modelLoading.requestSpoolIndexAndLoadAssemblies(modelId, this.resolveTrimbleFileName(modelId)).then(() => {
      void this.maybeRunWestminsterGrowDiagnostics(modelId);
    });
  }

  /**
   * Reference models: reduced opacity + non-selectable; Corsa/Other: full opacity + selectable.
   * Works in both iframe and direct (tarball) viewer modes.
   *
   * - Iframe: `fab3d:applyModelConfig` (model-level opacity + selectability).
   * - Direct: `ViewerIntegrationService.applyModelOpacity` via `setCustomMaterial(null, { opacity })` (one call).
   */
  private applyModelClassificationVisuals(modelId: string, fileName?: string): void {
    const projectId = this.modelPanel?.selectedProject?.()?.id ?? null;
    const name = fileName ?? this.resolveTrimbleFileName(modelId);
    const t = this.modelClassification.getViewerClassification(projectId, modelId, name);

    const refOpacity = this.modelClassification.referenceOpacity();

    if (this.useIframeMode()) {
      if (!this.fabViewerIframe) return;
      if (t === 'reference') {
        this.fabViewerIframe.applyModelConfig(modelId, {
          opacity: refOpacity,
          selectable: false,
        });
        this.modelLoading.addNonSelectableModel(modelId, this.viewerIntegration);
      } else {
        this.fabViewerIframe.applyModelConfig(modelId, { opacity: 1, selectable: true });
        this.modelLoading.removeNonSelectableModel(modelId, this.viewerIntegration);
      }
    } else {
      if (t === 'reference') {
        this.modelLoading.addNonSelectableModel(modelId, this.viewerIntegration);
        void this.viewerIntegration.applyModelOpacity(modelId, refOpacity).catch(() => undefined);
      } else {
        this.modelLoading.removeNonSelectableModel(modelId, this.viewerIntegration);
        void this.viewerIntegration.applyModelOpacity(modelId, 1).catch(() => undefined);
      }
    }
  }

  /**
   * Re-apply reference visuals for all currently loaded models.
   * Called when the user adjusts the reference opacity slider or after
   * `applyVisualRules` resets colors.
   *
   * Only reference models are touched — Fab/other models keep whatever
   * colorization was just applied (e.g. color-by-assemblies). Calling
   * `applyModelClassificationVisuals` on non-reference models here would
   * reset opacity / selection rules on the fab model and break Corsa tab rendering.
   */
  private reapplyAllReferenceModelVisuals(): void {
    const projectId = this.modelPanel?.selectedProject?.()?.id ?? null;
    const allModelIds = new Set([
      ...this.modelLoading.iframeLoadedModels,
      ...this.modelLoading.loadedTCModels.keys(),
    ]);
    for (const modelId of allModelIds) {
      const name = this.resolveTrimbleFileName(modelId);
      const classification = this.modelClassification.getViewerClassification(projectId, modelId, name);
      if (classification !== 'reference') continue;
      this.applyModelClassificationVisuals(modelId, name);
    }
  }

  private resolveTrimbleFileName(modelId: string): string {
    const files = this.modelPanel?.tcFiles?.() as FSObject[] | undefined;
    return files?.find((f) => f.id === modelId)?.nm ?? '';
  }

  // ---------------------------------------------------------------------------
  // Federated (module federation) viewer handlers — integration plan §8.2.
  // Kept deliberately narrower than the iframe handlers: advanced selection
  // modes (shift-path, Cmd multi-select, path mode) and per-entity visuals need
  // the §8.3 identity migration / remaining contract APIs.
  // ---------------------------------------------------------------------------

  onFederatedViewerReady(): void {
    this.resolveViewerReady();
    this.pushFederatedDisplayOptions();
    // Wire the port as the selection/camera bridge so programmatic selection
    // (assembly click, BOM select, focus flows) reaches the federated viewer.
    this.viewerIntegration.setFederatedBridge(this.federatedViewerPort);
  }

  /**
   * Push the current theme to the federated viewer. Units/formatting are not
   * part of the contract's display options (no measurement UI remote-side).
   */
  private pushFederatedDisplayOptions(): void {
    this.federatedViewerPort.setDisplayOptions({
      theme: this.currentTheme() === 'dark' ? 'dark' : 'light',
    });
  }

  /** Basic click-selection round trip: viewer -> app state. */
  onFederatedSelectionChanged(elements: string[]): void {
    if (this.viewerIntegration.isProgrammaticSelection()) return;
    const intercepted = this.viewerStateMachine.interceptSelection(elements);

    // Interception changed the set (assigned-element filter in creation modes,
    // focus filter, assembly/WP expansion): rewrite the ENGINE selection to the
    // accepted set, or the viewer keeps the rejected object highlighted even
    // though the app never selected it (parity with onIframeSelectionChanged).
    // The rewrite echoes one more selection-changed with the clean set, which
    // passes interception unchanged and terminates the loop.
    if (intercepted.length !== elements.length || !intercepted.every((id, i) => id === elements[i])) {
      if (intercepted.length === 0) {
        this.viewerIntegration.clearViewerSelection();
      } else {
        void this.viewerIntegration.selectElementsInViewer(intercepted);
      }
    }

    this.selectedElements.set(intercepted);
    this.assemblyFacade.setSelectedElements(intercepted);
  }

  onFederatedModelLoaded(modelId: string): void {
    this.modelLoading.finishModelLoad(modelId);
    // Federated loads share the iframe "bridge-loaded" bookkeeping set.
    this.modelLoading.addToIframeLoadedModels(modelId);
    this.modelLoading.hasLoadedModel.set(true);
    this.modelLoading.isModelLoading.set(false);
    this.modelLoading.loadingModelName.set('');
    this.modelLoading.downloadProgress.set(0);

    if (this.modelPanel) {
      const currentVisibility = this.modelPanel.modelVisibility();
      const newVisibility = new Map(currentVisibility);
      newVisibility.set(modelId, true);
      this.modelPanel.modelVisibility.set(newVisibility);
      this.modelPanel.setModelLoading(modelId, false);
    }

    // Reference-model visuals: reduced opacity + selection-excluded (the
    // remote prunes selections on selectable:false models).
    const projectId = this.modelPanel?.selectedProject?.()?.id ?? null;
    const name = this.resolveTrimbleFileName(modelId);
    const classification = this.modelClassification.getViewerClassification(projectId, modelId, name);
    if (classification === 'reference') {
      this.modelLoading.addNonSelectableModel(modelId, this.viewerIntegration);
      this.federatedViewerPort.setModelConfig(modelId, {
        opacity: this.modelClassification.referenceOpacity(),
        selectable: false,
      });
    } else {
      this.modelLoading.removeNonSelectableModel(modelId, this.viewerIntegration);
      this.federatedViewerPort.setModelConfig(modelId, { opacity: 1, selectable: true });
    }

    // No iframe requester in federated mode: the spool/connectivity scan is
    // skipped inside, but assemblies/work packages + seed data still load.
    // After the seed merges, EAGERLY re-key its numeric-era ids to GUID
    // composites via the model's full {entityId, guid} map (§8.3): the seed on
    // disk stays numeric while tarball/iframe modes exist, so this re-runs on
    // every load - which also makes migrations survive page reloads. The lazy
    // selection-report path remains as fallback for anything not yet indexed.
    void this.modelLoading.requestSpoolIndexAndLoadAssemblies(modelId, name).then(async () => {
      const aliases = await this.federatedViewerPort.getLegacyAliases(modelId);
      if (aliases.length === 0) return;
      this.assemblyFacade.remapElementIds(aliases);
      this.viewerStateMachine.remapElementIds(aliases);
    });
  }

  /** Handle a model-error event from the iframe (also wired to federated mode). */
  onIframeModelError(event: { modelId: string; error: string }): void {
    this.modelLoading.finishModelLoad(event.modelId);
    this.toastService.error(`Model "${event.modelId}" failed to load: ${event.error}`);
    this.modelLoading.isModelLoading.set(false);
    this.modelLoading.loadingModelName.set('');
    this.modelLoading.downloadProgress.set(0);

    if (this.modelPanel) {
      this.modelPanel.setModelLoading(event.modelId, false);
    }
  }

  /** Handle loading progress updates from the iframe. */
  onIframeLoadingProgress(event: { modelId: string; progress: number }): void {
    this.modelLoading.downloadProgress.set(event.progress);
  }

  /**
   * Handle model visibility change event from panel
   */
  async onModelVisibilityChanged(event: { modelId: string; visible: boolean; fileName?: string }): Promise<void> {
    // Set loading state in the panel
    if (this.modelPanel) {
      this.modelPanel.setModelLoading(event.modelId, true);
    }

    // Add a small delay to allow Angular change detection to render the loader
    await new Promise((resolve) => setTimeout(resolve, 50));

    try {
      await this.setModelVisibility(event.modelId, event.visible, event.fileName);

      // Update visibility state in the panel after successful load/unload
      if (this.modelPanel) {
        const currentVisibility = this.modelPanel.modelVisibility();
        const newVisibility = new Map(currentVisibility);
        newVisibility.set(event.modelId, event.visible);
        this.modelPanel.modelVisibility.set(newVisibility);
      }
    } catch {
      // Error handled in setModelVisibility
    } finally {
      // Clear loading state
      if (this.modelPanel) {
        this.modelPanel.setModelLoading(event.modelId, false);
      }
    }
  }

  /**
   * Skip framing the entire model after load when:
   * - Focus page embed (`focusPage` / `focusContext`), or pending focus context, or
   * - **Dashboard → viewer** with `skipPostLoadFit=true` (runtime evidence: default post-load fit
   *   here fought assembly/Focus zoom when users open a model from the project dashboard then use Focus).
   */
  private shouldSkipPostLoadFullModelFit(visible: boolean): boolean {
    if (!visible) return false;
    if (this.focusPage()) return true;
    if (this.focusNav.hasPendingFocusContext()) return true;
    if (this.embedded() && this.currentUrlQueryParam('focusContext') === 'true') return true;
    if (this.pendingDashboardSkipPostLoadFit) return true;
    if (this.currentUrlQueryParam('skipPostLoadFit') === 'true') return true;
    return false;
  }

  /**
   * Native tc-fab-viewer-3d load-time fit. Returns `'true'` to opt in; **`null` omits the attribute**
   * so the host does not treat a string `"false"` as a present / truthy flag (common custom-element gotcha).
   */
  nativeViewerFitToViewAttr(): 'true' | null {
    const disableAutoFit =
      this.focusPage() ||
      this.currentUrlQueryParam('skipPostLoadFit') === 'true' ||
      this.pendingDashboardSkipPostLoadFit ||
      (this.embedded() && this.currentUrlQueryParam('focusContext') === 'true');

    return disableAutoFit ? null : 'true';
  }

  /**
   * Toggle model loading/unloading in the 3D viewer
   * Based on UX prototype pattern: actually unload/reload models instead of just hiding them
   * @param modelId The model ID or filename to toggle
   * @param visible Whether the model should be loaded (true) or unloaded (false)
   * @param fileName Optional file name to determine format (IFC/RVT/SKP will request TRB conversion)
   */
  async setModelVisibility(modelId: string, visible: boolean, fileName?: string): Promise<void> {
    await setViewerModelVisibility({
      useIframeMode: this.useIframeMode(),
      useFederatedMode: this.useFederatedMode(),
      federatedViewerPort: this.federatedViewerPort,
      modelId,
      visible,
      fileName,
      skipPostLoadFitToView: this.shouldSkipPostLoadFullModelFit(visible),
      fabViewerIframe: this.fabViewerIframe,
      viewerElement: this.viewerElement,
      viewerInstance: this.viewerInstance,
      setViewerInstance: (instance) => {
        this.viewerInstance = instance;
      },
      fabUi3DViewerService: this.fabUi3DViewerService,
      modelCache: this.modelCache,
      assemblyFacade: this.assemblyFacade,
      viewerIntegration: this.viewerIntegration,
      connectedElementSelection: this.connectedElementSelection,
      viewerTheme: this.viewerTheme,
      modelLoading: this.modelLoading,
      getSelectedProject: () => this.modelPanel?.selectedProject?.(),
      getTcFiles: () => this.modelPanel?.tcFiles?.() as FSObject[] | undefined,
      updateModelPanelVisibility: (targetModelId, targetVisible) => {
        if (!this.modelPanel) return;
        const currentVisibility = this.modelPanel.modelVisibility();
        const newVisibility = new Map(currentVisibility);
        newVisibility.set(targetModelId, targetVisible);
        this.modelPanel.modelVisibility.set(newVisibility);
      },
      getContinuousRenderingTimer: () => this.continuousRenderingTimer,
      setContinuousRenderingTimer: (timer) => {
        this.continuousRenderingTimer = timer;
      },
      getErrorMessage: (error, fallback) => this.getErrorMessage(error, fallback),
      toastError: (message) => this.toastService.error(message),
      onDirectModeModelLoaded: (loadedModelId) => this.applyModelClassificationVisuals(loadedModelId, fileName),
      onDirectModeIndexReady: (loadedModelId) => {
        void this.maybeRunWestminsterGrowDiagnostics(loadedModelId, fileName);
      },
    });
  }

  /** `?debugGrow=1` enables one-shot Westminster connectivity diagnostics in the browser console. */
  private isDebugGrowUrlEnabled(): boolean {
    if (typeof window === 'undefined') return false;
    try {
      return new URLSearchParams(window.location.search).get('debugGrow') === '1';
    } catch {
      return false;
    }
  }

  private isWestminsterGrowDiagnosticsTarget(panelModelId: string, fileName?: string): boolean {
    const blob = `${panelModelId}\n${fileName ?? ''}`.toLowerCase();
    return (
      blob.includes('westminster') ||
      blob.includes(WESTMINSTER_PIPE_DEMO_MODEL_ID.toLowerCase()) ||
      blob.includes('pipe demo')
    );
  }

  /**
   * Logs connectivity index stats and sample element properties when debugging Tab grow on Westminster.
   * Gate: `?debugGrow=1` + Westminster-related model id/file name.
   */
  private async maybeRunWestminsterGrowDiagnostics(panelModelId: string, fileName?: string): Promise<void> {
    if (!this.isDebugGrowUrlEnabled() || !this.isWestminsterGrowDiagnosticsTarget(panelModelId, fileName)) {
      return;
    }
    const dedupeKey = `${panelModelId}|${fileName ?? ''}`;
    if (this.westminsterGrowDiagnosticsLogged.has(dedupeKey)) return;
    this.westminsterGrowDiagnosticsLogged.add(dedupeKey);

    try {
      await this.connectedElementSelection.buildIndexForCurrentModel();
    } catch {
      /* ignore — diagnostics only */
    }

    const idx = this.connectivityIndex;
    const stats = idx.indexStats();
    const entityIds = [...idx.validEntityIds].sort((a, b) => a - b);
    const minId = entityIds[0];
    const maxId = entityIds.length ? entityIds[entityIds.length - 1] : undefined;

    // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
    console.groupCollapsed('[debugGrow] Westminster / Tab grow connectivity');
    // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
    console.log('panelModelId', panelModelId, 'fileName', fileName);
    // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
    console.log('indexModelId', idx.indexModelId, 'indexBuilt', idx.indexBuilt, 'indexStats', stats);
    // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
    console.log('validEntityIds.size', idx.validEntityIds.size, 'entityId range', minId, maxId);
    // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
    console.log('connectionGraph.size', idx.connectionGraph.size, 'uniqueIdToEntityId.size', idx.uniqueIdToEntityId.size);

    const viewer = this.viewerIntegration.getViewerInstance();
    const models = viewer?.getModels?.() || [];
    const model = models.find((m): m is ViewerModelLike => {
      const id = m.modelId || m.id;
      return !!id && !String(id).includes('markup');
    });

    const sampleIds = entityIds.slice(0, 5);
    for (const eid of sampleIds) {
      if (!model?.getProperties) break;
      try {
        const props = await model.getProperties(eid);
        const summary = this.summarizePropertiesForGrowDebug(props);
        // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
        console.log(`entity ${eid}`, summary);
      } catch {
        // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
        console.log(`entity ${eid}`, '(getProperties failed)');
      }
    }
    // eslint-disable-next-line no-console -- intentional debugGrow diagnostics
    console.groupEnd();
  }

  private summarizePropertiesForGrowDebug(propertySets: unknown): { psetNames: string[]; connectionRelatedKeys: string[] } {
    const psetNames: string[] = [];
    const connectionRelatedKeys: string[] = [];
    if (!Array.isArray(propertySets)) {
      return { psetNames, connectionRelatedKeys };
    }
    for (const pset of propertySets as { name?: string; properties?: { name?: string }[] }[]) {
      if (pset?.name) psetNames.push(pset.name);
      if (!Array.isArray(pset?.properties)) continue;
      for (const prop of pset.properties) {
        const n = prop?.name;
        if (typeof n === 'string' && /connection|connected|unique\s*id/i.test(n)) {
          connectionRelatedKeys.push(`${pset.name ?? '?'}.${n}`);
        }
      }
    }
    return { psetNames, connectionRelatedKeys };
  }
}
