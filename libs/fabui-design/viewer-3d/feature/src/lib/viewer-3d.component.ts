import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed, AfterViewInit, ElementRef, ViewChild, OnInit, OnDestroy, inject, Signal, WritableSignal, HostListener, DestroyRef, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom, of } from 'rxjs';
import { catchError, filter, take, timeout } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ModelPanelComponent } from './components/model-panel/model-panel.component';
import { ModusWcButtonComponent, ModusWcIconComponent } from '@hcworkspace/fabui-design/ui-components';
import { FabViewerIframeComponent } from './components/fab-viewer-iframe/fab-viewer-iframe.component';
import { ElementSuggestionOverlayComponent } from './components/element-suggestion-overlay/element-suggestion-overlay.component';
import { ViewerBreadcrumbComponent } from './components/viewer-breadcrumb/viewer-breadcrumb.component';
import { ColorByMode } from './components/model-panel/appearance-tab/appearance.models';
import { PanelPosition, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/shared/feature';
import { FEATURE_FLAGS, STORAGE_KEYS, VIEWER_TIMING } from '@hcworkspace/fabui-design/shared/util';
import { 
  FabUi3DViewerService, 
  AssemblyFacade, 
  AssemblyCreateRequest,
  ViewerIntegrationService,
  ViewerStateMachineService,
  ViewerState,
  ConnectedElementSelectionService,
  IFabItem,
    DomainType,
    getNextAssemblyColor,
    getNextWorkPackageColor,
    ModelCacheService,
    WpCreationContextService,
    WpCreationContext,
    FocusNavigationContextService,
    FocusNavigationContext,
  } from '@hcworkspace/fabui-design/shared/data-access';
import { ProjectsFacade, ProjectsActions } from '@hcworkspace/shared/platform/projects/data-access';
import { Store } from '@ngrx/store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { environment } from 'apps/fabui-design/src/environments/environment';

@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [CommonModule, ModelPanelComponent, FabViewerIframeComponent, ModusWcButtonComponent, ModusWcIconComponent, ElementSuggestionOverlayComponent, ViewerBreadcrumbComponent],
  // CUSTOM_ELEMENTS_SCHEMA required: <tc-fab-viewer-3d> is a native web component with no Angular wrapper
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss', './viewer-3d-formatting-fix.scss'],
})
export class Viewer3dComponent implements OnInit, AfterViewInit, OnDestroy {
  private featureFlagsApi = inject(FeatureFlagsApi);
  private fabUi3DViewerService = inject(FabUi3DViewerService);
  private modelCache = inject(ModelCacheService);
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  protected viewerStateMachine = inject(ViewerStateMachineService);
  private destroyRef = inject(DestroyRef);
  private toastService = inject(MepToastService);
  private connectedElementSelection = inject(ConnectedElementSelectionService);
  private route = inject(ActivatedRoute);
  private wpCreationContext = inject(WpCreationContextService);
  private focusNavigationContext = inject(FocusNavigationContextService);
  private router = inject(Router);
  private projectsFacade = inject(ProjectsFacade);
  private ngrxStore = inject(Store);
  
  /** When true, renders only the 3D canvas without model panel, breadcrumb, or empty state chrome. */
  embedded = input<boolean>(false);

  // Feature flag for 3D viewer
  show3DViewer!: Signal<boolean>;
  @ViewChild('viewer', { read: ElementRef }) viewerElement?: ElementRef;
  @ViewChild('viewerMainArea', { read: ElementRef }) viewerMainAreaRef?: ElementRef<HTMLElement>;
  @ViewChild(ModelPanelComponent) modelPanel?: ModelPanelComponent;
  @ViewChild(FabViewerIframeComponent) fabViewerIframe?: FabViewerIframeComponent;
  
  /** When true, the 3D viewer runs in a separate iframe via fab-viewer-host. */
  useIframeMode = signal<boolean>(this.getViewerModePreference());
  /** Track which models are loaded in the iframe (for empty-state detection). */
  private iframeLoadedModels = new Set<string>();
  /** Entity IDs already indexed for previous models — used to filter out duplicates
   *  when requestConnectivityIndex scans all loaded models. */
  private indexedEntityIds = new Set<number>();
  
  viewerInstance: any = null; // Will hold the Web3D viewer instance

  /** Resolves once the viewer back-end (web component or iframe) is operational. */
  private viewerReadyPromise: Promise<void>;
  private resolveViewerReady!: () => void;

  // Track loaded TC models: modelId -> { url, fileId, fileName }
  private loadedTCModels = new Map<string, { url: string; fileId: string; fileName: string }>();
  // Timer ID for disabling continuous rendering after model loading
  private continuousRenderingTimer: any = null;
  // Serialized model loading: the TrimbimWorker processes geometry incrementally and can only
  // handle one model at a time. Loading multiple models concurrently causes subsequent models
  // to get stuck with bounding box placeholder geometry (8 vertices/mesh).
  // This promise chain ensures models are loaded one at a time, with geometry stabilization
  // checks between loads.
  private modelLoadChain: Promise<void> = Promise.resolve();  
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
  
  // Track if any model is currently loaded in the viewer
  // Shows empty state when false
  hasLoadedModel = signal<boolean>(false);
  
  // Track model loading state for UI feedback
  isModelLoading = signal<boolean>(false);
  loadingModelName = signal<string>('');
  downloadProgress = signal<number>(0); // 0-100 percentage
  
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

  // Track whether Shift is held for shift+click path selection (desktop)
  shiftHeld = signal<boolean>(false);

  // Track Cmd (Mac) / Ctrl (PC) for additive multi-select
  private ctrlCmdHeld = signal<boolean>(false);
  
  // Inline status for the auto-select overlay (replaces toasts for selection feedback)
  overlayStatusMessage = signal<string>('');
  overlayStatusType = signal<'info' | 'success' | 'error'>('info');
  private overlayStatusTimer: any = null;

  // Track if we're currently selecting connected elements (loading state)
  isSelectingConnected = signal<boolean>(false);
  
  // Track selection chain order for grow selection feature
  // This preserves the order in which elements were added via Tab/Shift+Tab keys
  private selectionChain: string[] = [];

  // Stable reference to the last non-empty selection.
  // In tarball mode the viewer may briefly emit an empty selection during
  // clear+add cycles, which would wipe out the previous selection before the
  // real selection arrives. This field survives those transient empties so
  // shift+click path detection always has a valid "start" element.
  private lastNonEmptySelection: string[] = [];

  // Bound keyboard handlers for capture-phase listeners (needed because the
  // 3D viewer web component may stop keyboard event propagation, preventing
  // bubble-phase listeners on `document` from firing).
  private boundKeyDown = this.onKeyDown.bind(this);
  private boundKeyUp = this.onKeyUp.bind(this);
  
  // Models whose entities should be excluded from selection events (e.g. architecture reference models)
  private nonSelectableModelIds = new Set<string>();

  // "Create + Add 3D" deferred context — set on navigation, consumed after
  // assemblies are loaded through the normal model-load lifecycle.
  private pendingWpContext: WpCreationContext | null = null;
  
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
  // (still used by element-suggestion-overlay).
  isOverlayCompact = computed(() => {
    if (this.isMobileViewport()) return true;
    return this.viewerAreaWidth() < 750;
  });

  // Track current theme for passing to tc-fab-viewer-3d
  // Note: backgroundColor is now auto-detected by fab-3d-viewer from document's data-theme
  currentTheme: WritableSignal<'light' | 'dark'>;

  constructor() {
    // Initialize theme signal based on current document theme
    const theme = document.documentElement.getAttribute('data-theme');
    const isDark = theme?.includes('dark') ?? false;
    this.currentTheme = signal<'light' | 'dark'>(isDark ? 'dark' : 'light');
    
    // Initialize feature flag in constructor (Mike's pattern)
    this.show3DViewer = this.featureFlagsApi.getFlagStatus(FEATURE_FLAGS.corsaProjectDetails3DViewer);

    this.viewerReadyPromise = new Promise<void>(resolve => {
      this.resolveViewerReady = resolve;
    });
  }
  
  /**
   * Read the viewer mode preference from localStorage.
   * Falls back to tarball (bundled) mode if no preference is saved.
   */
  private getViewerModePreference(): boolean {
    const saved = localStorage.getItem(STORAGE_KEYS.viewerMode);
    if (saved !== null) {
      return saved === 'iframe';
    }
    // Default to tarball/bundled mode
    return false;
  }

  /**
   * Update theme settings based on current document theme
   * Note: backgroundColor is now auto-detected by fab-3d-viewer from document's data-theme
   */
  private updateBackgroundColorFromTheme(): void {
    const theme = document.documentElement.getAttribute('data-theme');
    const isDark = theme?.includes('dark') ?? false;
    
    // Update theme for tc-fab-viewer-3d toolbar theming
    this.currentTheme.set(isDark ? 'dark' : 'light');
    
    // Also update viewer instance dark mode settings if available
    if (this.viewerInstance && this.viewerInstance.settings) {
      try {
        this.viewerInstance.settings.darkModeMaterials = isDark;
      } catch {
        // Ignore - viewer may not support dark mode settings
      }
    }
  }
  
  /**
   * Directly update inline styles on contextual toolbar and settings panel
   * This ensures dark mode works even when components use inline styles
   */
  private updateViewerPanelStyles(isDark: boolean): void {
    if (!this.viewerElement?.nativeElement) {
      return;
    }
    
    const viewerContainer = this.viewerElement.nativeElement.querySelector('tc-fab-viewer-3d');
    if (!viewerContainer) {
      return;
    }
    
    const root = document.documentElement;
    const computedStyle = window.getComputedStyle(root);
    
    // Get theme colors from CSS variables
    const bgColor = computedStyle.getPropertyValue('--modus-wc-color-base-100').trim() || (isDark ? '#171c1e' : '#fff');
    const borderColor = computedStyle.getPropertyValue('--modus-wc-color-base-300').trim() || (isDark ? '#3a3f47' : '#e5e7eb');
    const textColor = computedStyle.getPropertyValue('--modus-wc-color-base-content').trim() || (isDark ? '#e8eaed' : '#252a2e');
    const headerBgColor = computedStyle.getPropertyValue('--modus-wc-color-base-200').trim() || (isDark ? '#252a2e' : '#f9fafb');
    
    // Update contextual toolbar
    const contextualToolbar = viewerContainer.querySelector('.contextual-toolbar') as HTMLElement;
    if (contextualToolbar) {
      contextualToolbar.style.backgroundColor = bgColor;
      contextualToolbar.style.color = textColor;
      
      // Update all child elements
      const allElements = contextualToolbar.querySelectorAll('*');
      allElements.forEach((el: Element) => {
        const htmlEl = el as HTMLElement;
        // Only update if element has inline background-color style
        if (htmlEl.style.backgroundColor && (htmlEl.style.backgroundColor === 'white' || htmlEl.style.backgroundColor === 'rgb(255, 255, 255)')) {
          htmlEl.style.backgroundColor = bgColor;
        }
        // Update text color for divs and spans
        if (['DIV', 'SPAN', 'P', 'H4', 'H5', 'H6', 'LABEL'].includes(el.tagName)) {
          if (!htmlEl.style.color || htmlEl.style.color === 'rgb(37, 42, 46)') {
            htmlEl.style.color = textColor;
          }
        }
      });
      
      // Update dropdown menus
      const dropdowns = contextualToolbar.querySelectorAll('div[style*="position: absolute"]');
      dropdowns.forEach((dropdown: Element) => {
        const htmlEl = dropdown as HTMLElement;
        htmlEl.style.backgroundColor = bgColor;
        htmlEl.style.borderColor = borderColor;
        htmlEl.style.color = textColor;
      });
    }
    
    // Update settings panel container (side panel on right)
    const settingsPanelContainer = Array.from(viewerContainer.querySelectorAll('div')).find((div: Element) => {
      const htmlEl = div as HTMLElement;
      const style = htmlEl.getAttribute('style') || '';
      return style.includes('position: absolute') && 
             style.includes('right:') && 
             (style.includes('z-index: 9998') || style.includes('z-index:9998'));
    }) as HTMLElement;
    
    if (settingsPanelContainer) {
      settingsPanelContainer.style.backgroundColor = bgColor;
      settingsPanelContainer.style.color = textColor;
      
      // Update all nested elements
      const updateNestedStyles = (container: HTMLElement) => {
        const allElements = container.querySelectorAll('*');
        allElements.forEach((el: Element) => {
          const htmlEl = el as HTMLElement;
          const tagName = el.tagName.toLowerCase();
          
          // IMPORTANT: Skip all Modus WC custom elements and form controls
          // These components manage their own styling and should not be modified
          if (tagName.startsWith('modus-wc-') || 
              tagName.startsWith('modus-') ||
              ['input', 'select', 'textarea', 'button'].includes(tagName)) {
            return;
          }
          
          // Skip elements inside Modus WC components (check parent chain)
          let parent = htmlEl.parentElement;
          while (parent) {
            const parentTag = parent.tagName.toLowerCase();
            if (parentTag.startsWith('modus-wc-') || parentTag.startsWith('modus-')) {
              return;
            }
            parent = parent.parentElement;
          }
          
          const inlineStyle = htmlEl.getAttribute('style') || '';
          
          // Update background colors (but not color swatches)
          if (inlineStyle.includes('background-color: white') || inlineStyle.includes('background-color:white') ||
              inlineStyle.includes('background: white') || inlineStyle.includes('background:white')) {
            htmlEl.style.backgroundColor = bgColor;
          }
          
          // Update section headers (expandable bars / accordion headers)
          if (tagName === 'div' && 
              (inlineStyle.includes('cursor: pointer') || inlineStyle.includes('cursor:pointer'))) {
            htmlEl.style.backgroundColor = headerBgColor;
            htmlEl.style.color = textColor;
            if (inlineStyle.includes('border-bottom')) {
              htmlEl.style.borderBottomColor = borderColor;
            }
          }
          
          // Update text elements (only divs, spans, paragraphs, headings)
          if (['div', 'span', 'p', 'h2', 'h3', 'h4', 'h5', 'h6', 'label'].includes(tagName)) {
            const currentColor = htmlEl.style.color || window.getComputedStyle(htmlEl).color;
            // Only update if it's a dark color (likely not theme-aware)
            if (!currentColor || currentColor === 'rgb(37, 42, 46)' || currentColor === 'rgb(107, 114, 128)') {
              htmlEl.style.color = textColor;
            }
          }
          
          // Update icons
          if (tagName === 'i' || el.classList.contains('modus-icons')) {
            htmlEl.style.color = textColor;
          }
        });
      };
      
      updateNestedStyles(settingsPanelContainer);
    }
  }
  
  ngOnInit(): void {
    // Initialize mobile viewport detection
    this.initMobileDetection();
    
    // Check feature flag before initializing
    if (!this.show3DViewer()) {
      return;
    }

    // Use capture-phase listeners so modifier keys (Shift, Cmd/Ctrl) are tracked
    // even when the 3D viewer web component stops event propagation internally.
    document.addEventListener('keydown', this.boundKeyDown, true);
    document.addEventListener('keyup', this.boundKeyUp, true);
    
    // Subscribe to selected elements from the facade
    this.assemblyFacade.selectedElementIds$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((elements) => {
        this.selectedElements.set(elements);

        // Skip transient empty emissions (e.g. viewer clear+add cycle).
        // Keep lastNonEmptySelection intact so the next real emission
        // still has a valid "previous" reference.
        if (elements.length === 0) return;

        // Use the stable previous selection that survives intermediate empties
        const previous = this.lastNonEmptySelection;
        this.lastNonEmptySelection = elements;

        // Diagnostic: trace modifier state during selection changes
        if (this.shiftHeld() || this.ctrlCmdHeld()) {
          console.log('[Viewer3D:Selection] modifiers:', { shift: this.shiftHeld(), ctrlCmd: this.ctrlCmdHeld() },
            'previous:', previous.length, 'incoming:', elements.length,
            'new:', elements.filter(e => !previous.includes(e)).length);
        }

        // Shift+click: path selection between previous and new element
        if (this.shiftHeld() && previous.length > 0) {
          const newElements = elements.filter(e => !previous.includes(e));
          if (newElements.length > 0) {
            this.shiftHeld.set(false);
            this.selectPathBetween(previous[0], newElements[0]);
            return;
          }
        }

        // Cmd/Ctrl+click: additive multi-select
        if (this.ctrlCmdHeld() && previous.length > 0) {
          const merged = this.applyAdditiveSelection(previous, elements);
          if (merged.length !== elements.length || !merged.every((id, i) => id === elements[i])) {
            this.selectedElements.set(merged);
            this.lastNonEmptySelection = merged;
            this.assemblyFacade.setSelectedElements(merged);
            this.viewerIntegration.selectElementsInViewer(merged);
          }
          return;
        }

        // Mobile: path mode button toggles mode, then next tap selects end element
        if (this.pathSelectionMode()) {
          const isNewSelection = elements.some(e => !previous.includes(e));
          if (isNewSelection) {
            this.handleMobilePathSelection(elements);
          }
        }
      });

  }
  
  ngOnDestroy(): void {
    // Clean up capture-phase keyboard listeners
    document.removeEventListener('keydown', this.boundKeyDown, true);
    document.removeEventListener('keyup', this.boundKeyUp, true);

    // Clean up media query listener
    if (this.mediaQuery && this.mediaQueryHandler) {
      if (this.mediaQuery.removeEventListener) {
        this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      } else {
        this.mediaQuery.removeListener(this.mediaQueryHandler);
      }
    }

    // Disconnect iframe color bridge
    this.viewerIntegration.setIframeBridge(null);

    // Clean up viewer area resize observer
    this.viewerAreaResizeObserver?.disconnect();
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

    this.toastService.info(
      `Loading "${ctx.modelName}" for work package "${ctx.wpName}"...`
    );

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
    }).catch(err => {
      console.error('[Viewer3D] Failed to load model from WP context:', err);
      this.pendingWpContext = null;
      this.toastService.error(
        `Failed to load model "${ctx.modelName}". You can load it manually from Project Data.`
      );
    });
  }

  /**
   * Phase 2 of "Create + Add 3D": called at the end of
   * {@link requestSpoolIndexAndLoadAssemblies} when assemblies are ready.
   *
   * At this point the model is loaded, the iframe bridge is active,
   * and assembly data is in the store — the exact same state as when
   * a user manually loads a model and then switches to the WP tab.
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
      startDate: ctx.startDate ? new Date(ctx.startDate) : new Date(),
      deliveryDate: ctx.dueDate ? new Date(ctx.dueDate) : new Date(),
      fabDataWorkPackage: { status: ctx.status || 'Draft' },
      children: [],
      createdDate: new Date(),
    };
    this.assemblyFacade.importExternalWorkPackage(wpItem);

    // Switch to the WP tab and open the new WP in edit mode
    this.modelPanel?.openWorkPackageEdit(wpId);

    this.toastService.success(
      `"${ctx.modelName}" loaded — "${ctx.wpName}" is open in edit mode`
    );
  }

  /**
   * Handle the "Open in Focus" button click from an assembly list item.
   * Gathers context from loaded models, stores it in the navigation service,
   * and navigates to the Focus page.
   */
  async onOpenInFocusPage(item: IFabItem): Promise<void> {
    if (item.fabItemType === 'wp') {
      await this.openWpInFocusPage(item);
    } else {
      this.openAssemblyInFocusPage(item);
    }
  }

  private openAssemblyInFocusPage(assembly: IFabItem): void {
    const project = this.modelPanel?.selectedProject();
    if (!project?.id) {
      this.toastService.warning('No project selected. Cannot open Focus page.');
      return;
    }

    const models = this.collectLoadedModels();
    if (models.length === 0) {
      this.toastService.warning('No models loaded. Load a model before opening Focus.');
      return;
    }

    const ctx: FocusNavigationContext = {
      focusType: 'assembly',
      trimbleConnectProjectId: project.id,
      models,
      assemblyId: assembly.id,
      assemblyName: assembly.name,
      assemblyItemIds: assembly.itemIds ?? [],
      assemblyColor: assembly.assemblyColor,
      assemblyPartCount: assembly.itemIds?.length ?? 0,
      assemblyStatus: assembly.fabDataAssembly?.assemblyStatus,
      workPackageId: assembly.workPackageId,
      workPackageName: assembly.workPackageId ? assembly.name : undefined,
    };

    this.focusNavigationContext.setContext(ctx);
    this.router.navigate(['/focus'], { queryParams: { focusContext: 'true' } });
  }

  private async openWpInFocusPage(wp: IFabItem): Promise<void> {
    const project = this.modelPanel?.selectedProject();
    if (!project?.id) {
      this.toastService.warning('No project selected. Cannot open Focus page.');
      return;
    }

    const models = this.collectLoadedModels();
    if (models.length === 0) {
      this.toastService.warning('No models loaded. Load a model before opening Focus.');
      return;
    }

    const allAssemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const wpAssemblies = allAssemblies
      .filter(a => a.workPackageId === wp.id)
      .map(a => ({
        id: a.id,
        name: a.name,
        itemIds: a.itemIds ?? [],
        color: a.assemblyColor ?? '#6a6e79',
        partCount: a.itemIds?.length ?? 0,
        status: a.fabDataAssembly?.assemblyStatus,
      }));

    const loosePartIds: string[] = [];
    if (wp.children) {
      const looseContainer = wp.children.find(c => c.fabItemType === 'loose');
      if (looseContainer?.children) {
        for (const loose of looseContainer.children) {
          if (loose.itemIds) loosePartIds.push(...loose.itemIds);
        }
      }
    }

    const ctx: FocusNavigationContext = {
      focusType: 'workPackage',
      trimbleConnectProjectId: project.id,
      models,
      workPackageId: wp.id,
      workPackageName: wp.name,
      workPackageAssemblies: wpAssemblies,
      workPackageLoosePartIds: loosePartIds,
    };

    this.focusNavigationContext.setContext(ctx);
    this.router.navigate(['/focus'], { queryParams: { focusContext: 'true' } });
  }

  private collectLoadedModels(): { modelId: string; modelName: string }[] {
    const models: { modelId: string; modelName: string }[] = [];
    for (const [modelId, info] of this.loadedTCModels) {
      models.push({ modelId, modelName: info.fileName });
    }
    return models;
  }

  /**
   * Phase 1 of "Open in Focus" flow (called on the Focus page instance).
   * Reads context from FocusNavigationContextService, selects the TC project,
   * loads each model, then focuses the target assembly once assemblies are available.
   */
  private pendingFocusContext: FocusNavigationContext | null = null;

  private async initFromFocusContext(): Promise<void> {
    const ctx = this.focusNavigationContext.getAndClear();
    if (!ctx) return;

    this.pendingFocusContext = ctx;

    const label = ctx.focusType === 'workPackage'
      ? `work package "${ctx.workPackageName}"`
      : `assembly "${ctx.assemblyName}"`;
    this.toastService.info(`Loading model(s) for ${label}...`);

    if (this.modelPanel) {
      this.modelPanel.activeView.set(ctx.focusType === 'workPackage' ? 'workPackages' : 'assemblies');
      this.modelPanel.open();
    }

    this.ngrxStore.dispatch(ProjectsActions.selectProject(ctx.trimbleConnectProjectId));
    this.projectsFacade.loadCustomerProjects();

    // Wait for the viewer back-end (web component or iframe) to be operational
    // before attempting to load models. The tc-fab-viewer-3d web component
    // initializes asynchronously, and setModelVisibility requires the viewer
    // instance to be ready.
    await this.viewerReadyPromise;

    const loadChain = ctx.models.reduce(
      (chain, model) =>
        chain.then(() =>
          this.onModelVisibilityChanged({
            modelId: model.modelId,
            visible: true,
            fileName: model.modelName,
          }).catch(err => {
            console.error(`[Viewer3D] Failed to load model "${model.modelName}" from focus context:`, err);
          })
        ),
      Promise.resolve() as Promise<void | undefined>,
    );

    loadChain.then(() => {
      // Models loaded — assembly data should now be in the store.
      // finishFocusFlow is called from requestSpoolIndexAndLoadAssemblies.
    });
  }

  /**
   * Phase 2 of "Open in Focus" flow: called after assemblies are loaded.
   * Enters the appropriate viewer state (AssemblyFocus or WorkPackageFocus)
   * so the same visual rules as the 3D viewer page apply.
   */
  private async finishFocusFlow(): Promise<void> {
    const ctx = this.pendingFocusContext;
    if (!ctx) return;
    this.pendingFocusContext = null;

    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);

    console.info('[Viewer3d] finishFocusFlow — focusType:', ctx.focusType,
      '| assemblies:', assemblies.length,
      '| workPackages:', workPackages.length);

    if (ctx.focusType === 'workPackage' && ctx.workPackageId) {
      this.viewerStateMachine.focusWorkPackage(ctx.workPackageId, ctx.workPackageName);
      const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, workPackages);
      console.info('[Viewer3d] WP focus — focusedElementIds count:', focusedIds?.length ?? 0,
        '| state:', this.viewerStateMachine.currentState());
      await this.viewerStateMachine.applyVisualRules(
        this.viewerIntegration,
        assemblies,
        workPackages,
      );
      this.toastService.success(`Focused on work package "${ctx.workPackageName}"`);
    } else if (ctx.assemblyId) {
      const target = assemblies.find(a => a.id === ctx.assemblyId);
      console.info('[Viewer3d] Assembly focus — target found:', !!target,
        '| target.itemIds:', target?.itemIds?.length ?? 0,
        '| assemblyId:', ctx.assemblyId);
      if (target) {
        this.viewerStateMachine.focusAssembly(ctx.assemblyId, ctx.assemblyName);
        const focusedIds = this.viewerStateMachine.getFocusedElementIds(assemblies, workPackages);
        console.info('[Viewer3d] After focusAssembly — focusedElementIds count:', focusedIds?.length ?? 0,
          '| state:', this.viewerStateMachine.currentState());
        await this.viewerStateMachine.applyVisualRules(
          this.viewerIntegration,
          assemblies,
          workPackages,
        );
        this.toastService.success(`Focused on assembly "${ctx.assemblyName}"`);
      } else {
        console.warn('[Viewer3d] Assembly not found! Available assembly IDs:',
          assemblies.map(a => a.id).join(', '));
        this.toastService.warning(
          `Assembly "${ctx.assemblyName}" not found after loading. It may need to be created on this model.`
        );
      }
    }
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
    // Check feature flag before initializing viewer
    if (!this.show3DViewer()) {
      return;
    }

    // Enable animations after initial render to prevent animation on page load
    requestAnimationFrame(() => {
      this.viewerAnimationsEnabled.set(true);
    });

    // Handle "Create + Add 3D" navigation context.
    // Must be in ngAfterViewInit so @ViewChild modelPanel is resolved.
    this.route.queryParams
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        if (params['wpContext'] === 'true') {
          this.initFromWpCreationContext();
        }
        if (params['focusContext'] === 'true') {
          this.initFromFocusContext();
        }
      });

    // Observe the viewer-main-area so isOverlayCompact reacts to real width
    this.initViewerAreaResizeObserver();

    // Set initial background color based on current theme
    this.updateBackgroundColorFromTheme();
    
    // Watch for theme changes on document.documentElement
    const themeObserver = new MutationObserver(() => {
      this.updateBackgroundColorFromTheme();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    
    // Watch for dynamically created panels in the viewer
    // Only update styles when theme changes - avoid constant polling that breaks form controls
    // The Modus WC components handle their own theming via CSS variables
    
    // Listen for toolbar button clicks from the web component
    window.addEventListener('toolbar-button-click', (event: any) => {
      const buttonId = event.detail?.buttonId;
      if (buttonId === 'assembly') {
        this.onAssembliesButtonClick();
      }
    });
    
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
          if (typeof (web3dElement as any).getModels === 'function') {
            this.viewerInstance = web3dElement;
            
            // Update dark mode settings now that viewer is available
            this.updateBackgroundColorFromTheme();
            
            // Force tc-fab-viewer-3d into "loaded" state to show toolbar
            const tcFabViewer = viewer;
            try {
              if ('state' in tcFabViewer) {
                (tcFabViewer as any).state = 'loaded';
              }
              (tcFabViewer as any).showToolbar = true;
              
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
              (tcFabViewer as any).formattingSettings = defaultFormattingSettings;
              
              // Dispatch a custom event to trigger re-render
              tcFabViewer.dispatchEvent(new CustomEvent('model-loaded', { detail: { loaded: true } }));
            } catch {
              // Ignore errors - toolbar visibility not critical
            }
            
            clearInterval(pollInterval);
            this.resolveViewerReady();

            // Set up viewer integration for assembly management
            this.setupViewerIntegration();
            
            // NOTE: Gradient removal and DOM manipulation disabled - fab-3d-viewer now handles its own theming
            // this.removeToolbarGradients();
            // this.setupGradientRemovalObserver();
            
            // Check for existing models
            try {
              const models = this.viewerInstance.getModels();
              if (models && Array.isArray(models)) {
                const nonMarkupModels = models.filter((m: any) => !m.modelId.includes('markup'));
                if (nonMarkupModels.length > 0) {
                  this.hasLoadedModel.set(true);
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

  /**
   * Opens the Project Data panel from the empty state
   */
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

  // ============================================
  // KEYBOARD SHORTCUTS
  // ============================================

  /**
   * Handle keyboard shortcuts for the 3D viewer.
   * Registered via capture-phase addEventListener in ngOnInit (not @HostListener)
   * so the event is received even when the 3D viewer web component stops propagation.
   *
   * Tab: Grow selection forward
   * Shift+Tab: Grow selection backward
   * Shift+Click: Select path between two elements (detected in selection handler)
   * D: Debug - log properties of selected elements
   */
  onKeyDown(event: KeyboardEvent): void {
    // Track modifier states for selection gestures
    if (event.key === 'Shift') {
      this.shiftHeld.set(true);
      console.log('[Viewer3D:Key] Shift DOWN (capture phase)');
    }
    if (event.key === 'Control' || event.key === 'Meta') {
      this.ctrlCmdHeld.set(true);
      console.log('[Viewer3D:Key] Ctrl/Cmd DOWN (capture phase)');
    }

    const key = event.key.toLowerCase();
    
    // Don't trigger shortcuts if user is typing in an input field
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return;
    }
    
    // Check if viewer is available and has loaded model
    if (!this.viewerInstance || !this.hasLoadedModel()) {
      return;
    }
    
    // Check if there are selected elements
    const selected = this.selectedElements();
    if (selected.length === 0) {
      return;
    }
    
    if (key === 'tab') {
      event.preventDefault();
      if (event.shiftKey) {
        this.growSelection('backward');
      } else {
        this.growSelection('forward');
      }
    } else if (key === 'escape') {
      if (this.pathSelectionMode()) {
        event.preventDefault();
        this.cancelPathSelectionMode();
      }
    } else if (key === 'd') {
      event.preventDefault();
      this.debugSelectedElements();
    }
  }

  onKeyUp(event: KeyboardEvent): void {
    if (event.key === 'Shift') {
      this.shiftHeld.set(false);
    }
    if (event.key === 'Control' || event.key === 'Meta') {
      this.ctrlCmdHeld.set(false);
    }
  }

  /**
   * When the window regains focus (e.g., after clicking outside the iframe),
   * reset modifier signals. This prevents stale state when a key was released
   * while the iframe held focus and the keyup event was missed.
   */
  @HostListener('window:focus')
  onWindowFocus(): void {
    this.shiftHeld.set(false);
    this.ctrlCmdHeld.set(false);
  }

  /**
   * Grow the current selection by adding the next connected element
   * @param direction 'forward' expands from the end of the chain, 'backward' from the start
   */
  async growSelection(direction: 'forward' | 'backward'): Promise<void> {
    const selected = this.selectedElements();
    if (selected.length === 0) {
      console.log('[Viewer3D] No elements selected');
      return;
    }
    
    // Initialize or sync the selection chain
    // Reset if chain is empty, out of sync, or selection was changed externally
    const selectedSet = new Set(selected);
    const chainsMatch = this.selectionChain.length === selected.length && 
                        this.selectionChain.every(id => selectedSet.has(id));
    
    if (!chainsMatch) {
      // Reset chain - user made a new selection or selection changed externally
      this.selectionChain = [...selected];
      console.log(`[Viewer3D] Reset selection chain with ${this.selectionChain.length} elements`);
    }
    
    console.log(`[Viewer3D] Growing selection ${direction} from ${this.selectionChain.length} elements`);
    console.log(`[Viewer3D] Chain order: [${this.selectionChain.map(id => id.split('-')[1]).join(' -> ')}]`);
    
    try {
      // Find the next connected element using the ordered chain
      const nextElements = await this.viewerIntegration.getNextConnectedElements(
        this.selectionChain, 
        direction
      );
      
      if (nextElements.length === 0) {
        console.log(`[Viewer3D] No more elements to add in ${direction} direction`);
        this.setOverlayStatus(`End of run (${direction})`, 'info', 2000);
        return;
      }
      
      // Add new elements to the appropriate end of the chain
      if (direction === 'forward') {
        this.selectionChain.push(...nextElements);
      } else {
        this.selectionChain.unshift(...nextElements);
      }
      
      // Update facade and viewer with the new chain
      this.assemblyFacade.setSelectedElements([...this.selectionChain]);
      await this.viewerIntegration.selectElementsInViewer(this.selectionChain);
      
      console.log(`[Viewer3D] Added ${nextElements.length} element(s), total: ${this.selectionChain.length}`);
      console.log(`[Viewer3D] New chain: [${this.selectionChain.map(id => id.split('-')[1]).join(' -> ')}]`);
      this.setOverlayStatus(`+${nextElements.length} element (${this.selectionChain.length} total)`, 'success', 2000);
      
    } catch (error) {
      console.error('[Viewer3D] Error growing selection:', error);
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
    const newElements = incoming.filter(e => !previous.includes(e));

    if (newElements.length > 0) {
      // Viewer sent new element(s) — add them to the existing selection
      return [...previous, ...newElements];
    }

    // No new elements: the clicked element was already selected → toggle it off.
    // The "clicked" element is the one in incoming that we want to remove.
    // If the viewer replaced the selection with just the clicked element,
    // incoming.length === 1 and it's in previous → remove it.
    if (incoming.length === 1 && previous.includes(incoming[0]) && previous.length > 1) {
      return previous.filter(e => e !== incoming[0]);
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

    console.log('[Viewer3D] Calculating path from', startElementId, 'to', endElementId);
    this.setOverlayStatus('Finding path...', 'info', 3000);

    try {
      const result = await this.connectedElementSelection.selectPath(startElementId, endElementId);

      if (!result.success) {
        this.setOverlayStatus(result.message, 'error', 3000);
        return;
      }

      const pathChain = this.connectedElementSelection.getChain();

      await this.viewerIntegration.selectElementsInViewer(pathChain);
      await new Promise(resolve => setTimeout(resolve, 100));
      this.assemblyFacade.setSelectedElements([...pathChain]);
      this.selectedElements.set([...pathChain]);

      this.selectionChain = [...pathChain];
      this.setOverlayStatus(result.message, 'success', 3000);
    } catch (error) {
      console.error('[Viewer3D] Error finding path:', error);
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
    console.log('[Viewer3D] Path selection mode enabled (mobile), start:', selected[0]);
  }

  cancelPathSelectionMode(): void {
    this.pathSelectionMode.set(false);
    this.pathSelectionStart.set(null);
    this.setOverlayStatus('Path mode cancelled', 'info', 1500);
    console.log('[Viewer3D] Path selection mode cancelled');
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
      console.log('[Viewer3D Debug] No elements selected');
      return;
    }
    
    console.log('='.repeat(80));
    console.log('[Viewer3D Debug] Analyzing', selected.length, 'selected elements');
    console.log('='.repeat(80));
    
    // Get the viewer and model
    const viewer = this.viewerInstance;
    const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as any;
    const models = viewer?.getModels?.() || [];
    
    console.log('[Debug] Viewer instance:', viewer);
    console.log('[Debug] tc-fab-viewer-3d:', tcFabViewer);
    console.log('[Debug] Models:', models.map((m: any) => m.modelId || m.id));
    
    // Find the actual model (not markup)
    const actualModel = models.find((m: any) => {
      const id = m.modelId || m.id;
      return id && !id.includes('markup');
    });
    
    if (actualModel) {
      console.log('[Debug] Actual model:', actualModel.modelId || actualModel.id);
      console.log('[Debug] Model methods:', Object.keys(actualModel).filter(k => typeof actualModel[k] === 'function'));
      console.log('[Debug] Model properties:', Object.keys(actualModel).filter(k => typeof actualModel[k] !== 'function'));
    }
    
    // Query properties for each selected element
    for (const elementId of selected) {
      console.log('-'.repeat(60));
      console.log(`[Debug] Element: ${elementId}`);
      
      // Parse element ID
      const match = elementId.match(/^(.+)-(\d+)$/);
      if (match) {
        const modelId = match[1];
        const entityId = parseInt(match[2], 10);
        console.log(`[Debug] Parsed: modelId=${modelId}, entityId=${entityId}`);
        
        // Try to get properties from various sources
        await this.queryElementPropertiesDebug(viewer, actualModel, tcFabViewer, modelId, entityId);
      }
    }
    
    console.log('='.repeat(80));
    console.log('[Viewer3D Debug] Analysis complete');
    console.log('='.repeat(80));
  }

  /**
   * Query element properties from all available sources
   */
  private async queryElementPropertiesDebug(
    viewer: any, 
    model: any, 
    tcFabViewer: any,
    modelId: string, 
    entityId: number
  ): Promise<void> {
    const fullId = `${modelId}-${entityId}`;
    
    // Try viewer.getObjectProperties
    if (viewer?.getObjectProperties) {
      try {
        const props = await viewer.getObjectProperties(fullId);
        console.log(`[Debug] viewer.getObjectProperties(${fullId}):`, props);
      } catch (e) {
        console.log(`[Debug] viewer.getObjectProperties failed:`, e);
      }
    }
    
    // Try viewer.getProperties
    if (viewer?.getProperties) {
      try {
        const props = await viewer.getProperties(fullId);
        console.log(`[Debug] viewer.getProperties(${fullId}):`, props);
      } catch (e) {
        console.log(`[Debug] viewer.getProperties failed:`, e);
      }
    }
    
    // Try model.getObjectProperties
    if (model?.getObjectProperties) {
      try {
        const props = await model.getObjectProperties(entityId);
        console.log(`[Debug] model.getObjectProperties(${entityId}):`, props);
      } catch (e) {
        console.log(`[Debug] model.getObjectProperties failed:`, e);
      }
    }
    
    // Try model.getProperties
    if (model?.getProperties) {
      try {
        const props = await model.getProperties(entityId);
        console.log(`[Debug] model.getProperties(${entityId}): ${props?.length || 0} property sets`);
        
        // Log each property set in detail
        if (Array.isArray(props)) {
          props.forEach((pset: any, index: number) => {
            console.log(`[Debug]   PropertySet ${index}:`, JSON.stringify(pset, null, 2));
          });
        }
      } catch (e) {
        console.log(`[Debug] model.getProperties failed:`, e);
      }
    }
    
    // Try model.getEntity
    if (model?.getEntity) {
      try {
        const entity = await model.getEntity(entityId);
        console.log(`[Debug] model.getEntity(${entityId}):`, entity);
        if (entity) {
          console.log(`[Debug] Entity keys:`, Object.keys(entity));
          if (entity.properties) console.log(`[Debug] Entity properties:`, entity.properties);
          if (entity.attributes) console.log(`[Debug] Entity attributes:`, entity.attributes);
          if (entity.psets) console.log(`[Debug] Entity psets:`, entity.psets);
        }
      } catch (e) {
        console.log(`[Debug] model.getEntity failed:`, e);
      }
    }
    
    // Try tc-fab-viewer-3d methods
    if (tcFabViewer?.getObjectProperties) {
      try {
        const props = await tcFabViewer.getObjectProperties(modelId, entityId);
        console.log(`[Debug] tcFabViewer.getObjectProperties:`, props);
      } catch (e) {
        console.log(`[Debug] tcFabViewer.getObjectProperties failed:`, e);
      }
    }
    
    // Try getting bounding box
    if (viewer?.getObjectBounds) {
      try {
        const bounds = await viewer.getObjectBounds(fullId);
        console.log(`[Debug] viewer.getObjectBounds(${fullId}):`, bounds);
      } catch (e) {
        console.log(`[Debug] viewer.getObjectBounds failed:`, e);
      }
    }
    
    if (model?.getObjectBounds) {
      try {
        const bounds = await model.getObjectBounds(entityId);
        console.log(`[Debug] model.getObjectBounds(${entityId}):`, bounds);
      } catch (e) {
        console.log(`[Debug] model.getObjectBounds failed:`, e);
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
      console.log('[Viewer3D] No elements selected for connected selection');
      return;
    }
    
    // Set loading state
    this.isSelectingConnected.set(true);
    this.toastService.info('Finding connected elements...', 'select-connected-searching', 2000);
    
    try {
      console.log(`[Viewer3D] Finding connected elements for: ${selected.join(', ')}`);
      
      // Get connected elements from the integration service
      const connectedIds = await this.viewerIntegration.getConnectedElements(selected[0]);
      
      if (connectedIds.length <= 1) {
        // Only the original element found - no connected elements
        console.log('[Viewer3D] No additional connected elements found');
        this.toastService.info('No connected elements found', 'select-connected-none', 3000);
        return;
      }
      
      console.log(`[Viewer3D] Found ${connectedIds.length} connected elements:`, connectedIds.slice(0, 10), '...');
      
      // Update the facade with the new selection first
      this.assemblyFacade.setSelectedElements(connectedIds);
      
      // Try to select/highlight in the viewer
      const success = await this.viewerIntegration.selectElementsInViewer(connectedIds);
      console.log(`[Viewer3D] selectElementsInViewer returned: ${success}`);
      
      // Show success message
      this.toastService.success(
        `Found ${connectedIds.length} connected elements`,
        'select-connected-success',
        3000
      );
      
      // Also try to highlight as additional visual feedback
      try {
        await this.viewerIntegration.highlightConnectedElements(connectedIds);
      } catch (e) {
        console.log('[Viewer3D] Highlight failed (non-critical):', e);
      }
      
    } catch (error) {
      console.error('[Viewer3D] Error selecting connected elements:', error);
      this.toastService.error(
        'Failed to select connected elements',
        'select-connected-error',
        5000
      );
    } finally {
      this.isSelectingConnected.set(false);
    }
  }

  onAssembliesButtonClick(): void {
    // Open model panel and switch to assemblies tab
    this.modelPanel?.openAssembliesTab();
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
      console.error('[Viewer3D] Failed to apply color-by mode:', error);
    }
  }

  // ============================================
  // VIEWER INTEGRATION SETUP
  // ============================================

  /**
   * Fetch model with progress tracking using XMLHttpRequest
   * Updates downloadProgress signal during download
   */
  private fetchModelWithProgress(url: string): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url, true);
      xhr.responseType = 'arraybuffer';
      
      xhr.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentComplete = Math.round((event.loaded / event.total) * 100);
          this.downloadProgress.set(percentComplete);
        } else {
          // If length is not computable, show indeterminate progress
          // Estimate based on typical model sizes (show slow progress)
          const estimatedTotal = 50 * 1024 * 1024; // Assume 50MB max
          const percentComplete = Math.min(Math.round((event.loaded / estimatedTotal) * 100), 95);
          this.downloadProgress.set(percentComplete);
        }
      };
      
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          this.downloadProgress.set(100);
          resolve(xhr.response as ArrayBuffer);
        } else {
          reject(new Error(`Failed to fetch model: ${xhr.status} ${xhr.statusText}`));
        }
      };
      
      xhr.onerror = () => {
        reject(new Error('Network error while fetching model'));
      };
      
      xhr.send();
    });
  }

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
      this.viewerIntegration.setViewerInstance(
        this.viewerInstance,
        initialModelId
      );
    } catch {
      // Ignore - viewer integration not critical
    }
  }

  private resolveInitialModelId(): string {
    if (!this.viewerInstance) return '';
    try {
      const models = this.viewerInstance.getModels?.() || [];
      const nonMarkup = models.filter((m: any) => !String(m.modelId || '').includes('markup'));
      if (nonMarkup.length > 0) {
        return nonMarkup[0].modelId || nonMarkup[0].id || '';
      }
    } catch {
      // Models may not be loaded yet
    }
    return '';
  }

  /**
   * Remove gradients and fix drop shadows from toolbar dropdowns
   */
  private removeToolbarGradients(): void {
    if (!this.viewerElement?.nativeElement) return;
    
    const viewer = this.viewerElement.nativeElement;
    const viewerContainer = viewer.querySelector('tc-fab-viewer-3d') || viewer;
    
    // Find all dropdown elements - be more aggressive with selectors
    const dropdowns = viewerContainer.querySelectorAll(
      '.connect-dropdown, .dropdown-menu, [class*="dropdown"], [role="menu"], div[style*="position: absolute"], div[style*="position:absolute"]'
    );
    
    dropdowns.forEach((dropdown: Element) => {
      const el = dropdown as HTMLElement;
      
      // Skip if not visible or not a dropdown
      const computedStyle = window.getComputedStyle(el);
      if (computedStyle.display === 'none' || computedStyle.visibility === 'hidden') {
        return;
      }
      
      // Remove gradients from the dropdown itself
      if (el.style.backgroundImage && el.style.backgroundImage.includes('gradient')) {
        el.style.backgroundImage = 'none';
        el.style.background = 'var(--modus-wc-color-base-100, #fff)';
      }
      
      // Check computed style for gradients
      if (computedStyle.backgroundImage && computedStyle.backgroundImage.includes('gradient')) {
        el.style.backgroundImage = 'none';
        el.style.background = 'var(--modus-wc-color-base-100, #fff)';
      }
      
      // Fix drop shadows - use a clean, simple shadow
      if (computedStyle.boxShadow && computedStyle.boxShadow !== 'none') {
        // Check if shadow looks like a gradient (multiple shadows or very blurry)
        const shadowParts = computedStyle.boxShadow.split(',');
        if (shadowParts.length > 2) {
          // Multiple shadows might create gradient-like effect
          el.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.05)';
        }
      }
      
      // Remove gradients and borders from all children
      const allChildren = el.querySelectorAll('*');
      allChildren.forEach((child: Element) => {
        const childEl = child as HTMLElement;
        const childStyle = window.getComputedStyle(childEl);
        
        // Remove gradient backgrounds
        if (childEl.style.backgroundImage && childEl.style.backgroundImage.includes('gradient')) {
          childEl.style.backgroundImage = 'none';
          childEl.style.background = 'transparent';
        }
        
        if (childStyle.backgroundImage && childStyle.backgroundImage.includes('gradient')) {
          childEl.style.backgroundImage = 'none';
          childEl.style.background = childEl.classList.contains('dropdown-item') || 
                                     childEl.getAttribute('role') === 'menuitem' 
                                     ? 'transparent' : 'var(--modus-wc-color-base-100, #fff)';
        }
        
        // Remove text shadows that might look like gradients
        if (childStyle.textShadow && childStyle.textShadow !== 'none') {
          childEl.style.textShadow = 'none';
        }
        
        // Remove drop shadows from menu items
        if (childEl.classList.contains('dropdown-item') || childEl.getAttribute('role') === 'menuitem') {
          childEl.style.boxShadow = 'none';
        }
        
        // Remove borders/strokes from menu items
        if (childEl.classList.contains('dropdown-item') || 
            childEl.getAttribute('role') === 'menuitem' ||
            childStyle.cursor === 'pointer') {
          childEl.style.border = 'none';
          childEl.style.borderTop = 'none';
          childEl.style.borderBottom = 'none';
          childEl.style.borderLeft = 'none';
          childEl.style.borderRight = 'none';
          childEl.style.outline = 'none';
        }
        
        // Check computed style for borders
        if (childStyle.border && childStyle.border !== 'none' && childStyle.border !== '0px') {
          childEl.style.border = 'none';
        }
      });
    });
  }
  
  /**
   * Set up MutationObserver to remove gradients from dynamically added dropdowns
   */
  private setupGradientRemovalObserver(): void {
    if (!this.viewerElement?.nativeElement) return;
    
    const viewer = this.viewerElement.nativeElement;
    const viewerContainer = viewer.querySelector('tc-fab-viewer-3d') || viewer;
    
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as HTMLElement;
            
            // Check if it's a dropdown or contains dropdowns
            if (el.matches?.('.connect-dropdown, .dropdown-menu, [class*="dropdown"], [role="menu"]') ||
                el.querySelector?.('.connect-dropdown, .dropdown-menu, [class*="dropdown"], [role="menu"]')) {
              setTimeout(() => {
                this.removeToolbarGradients();
              }, 50);
            }
            
            // Check for gradient backgrounds in inline styles
            if (el.style.backgroundImage?.includes('gradient') ||
                el.style.background?.includes('gradient')) {
              el.style.backgroundImage = 'none';
              el.style.background = 'var(--modus-wc-color-base-100, #fff)';
            }
            
            // Check all children
            const children = el.querySelectorAll('*');
            children.forEach((child: Element) => {
              const childEl = child as HTMLElement;
              if (childEl.style.backgroundImage?.includes('gradient') ||
                  childEl.style.background?.includes('gradient')) {
                childEl.style.backgroundImage = 'none';
                childEl.style.background = 'transparent';
              }
            });
          }
        });
      });
    });
    
    observer.observe(viewerContainer, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style']
    });
    
    // Also periodically check and remove gradients
    setInterval(() => {
      this.removeToolbarGradients();
    }, 500);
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
        assemblyButton.setAttribute('data-icon', 'bolt');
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
        icon.textContent = 'bolt';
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
        
        // Store reference for updating active state
        (this as any)._assemblyToolbarButton = assemblyButton;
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
    console.info('[Viewer3d] Iframe viewer ready.');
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

    // Shift+click: select path between first selected element and shift-clicked element
    if (this.shiftHeld() && previousElements.length > 0 && intercepted.length > 0) {
      const newElements = intercepted.filter(e => !previousElements.includes(e));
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

    // Mobile: path mode handles end-element tap
    if (this.pathSelectionMode() && intercepted.length > 0) {
      const isNewSelection = intercepted.some(e => !previousElements.includes(e));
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

  /** Handle breadcrumb navigation from the viewer breadcrumb overlay. */
  async onBreadcrumbNavigated(_targetState: ViewerState): Promise<void> {
    // If we just left creation mode, tell the panel to clean up the form UI
    if (!this.viewerStateMachine.isCreationMode()) {
      this.modelPanel?.cancelCreation();
    }

    const assemblies = await firstValueFrom(this.assemblyFacade.allAssemblies$);
    const workPackages = await firstValueFrom(this.assemblyFacade.allWorkPackages$);
    await this.viewerStateMachine.applyVisualRules(
      this.viewerIntegration,
      assemblies,
      workPackages
    );
  }

  /** Handle a model-loaded event from the iframe. */
  onIframeModelLoaded(modelId: string): void {
    this.iframeLoadedModels.add(modelId);
    this.hasLoadedModel.set(true);
    this.isModelLoading.set(false);
    this.loadingModelName.set('');
    this.downloadProgress.set(0);

    // Update visibility state in the panel
    if (this.modelPanel) {
      const currentVisibility = this.modelPanel.modelVisibility();
      const newVisibility = new Map(currentVisibility);
      newVisibility.set(modelId, true);
      this.modelPanel.modelVisibility.set(newVisibility);
      this.modelPanel.setModelLoading(modelId, false);
    }

    // Request connectivity index from the iframe to detect pre-existing spools.
    // The iframe scans all model entities and sends raw property data back, which
    // we feed to ConnectedElementSelectionService for spool tag extraction.
    // Assembly loading is dispatched after the index is built (or on timeout/error).
    this.requestSpoolIndexAndLoadAssemblies(modelId);
  }

  /**
   * Request entity data from the iframe, build spool index, then load assemblies.
   * Builds assemblies immediately from the spool cache to avoid race conditions
   * when multiple models are loaded concurrently (the shared spool cache is
   * overwritten by each model's buildSpoolIndexFromRawData call).
   */
  private async requestSpoolIndexAndLoadAssemblies(modelId: string): Promise<void> {
    // When a focus context is pending, assembly/WP data is already in the store.
    if (this.pendingFocusContext) {
      console.info('[Viewer3d] Focus context active (iframe) — skipping assembly/WP data reload.');
      this.finishFocusFlow();
      return;
    }

    let builtFromSpools = false;

    try {
      if (this.fabViewerIframe) {
        console.info('[Viewer3d] Requesting connectivity index from iframe for spool detection...');
        const result = await this.fabViewerIframe.requestConnectivityIndex();

        if (result.entities.length > 0) {
          // Filter out entities that were already indexed for previous models,
          // since requestConnectivityIndex scans ALL loaded models' entities.
          const newEntities = result.entities.filter(
            e => !this.indexedEntityIds.has(e.entityId)
          );
          console.info(
            `[Viewer3d] Received ${result.entities.length} entities from iframe (${newEntities.length} new for this model). Building spool index...`
          );

          if (newEntities.length > 0) {
            this.connectedElementSelection.buildSpoolIndexFromRawData(modelId, newEntities);

            // Track these entity IDs so they're excluded from future model scans
            for (const e of newEntities) {
              this.indexedEntityIds.add(e.entityId);
            }

            if (this.connectedElementSelection.hasDetectedSpools()) {
              const assemblies = this.buildAssembliesFromSpoolCache(modelId);
              this.assemblyFacade.setAssemblyData(modelId, assemblies);
              builtFromSpools = true;
            }
          }
        } else {
          console.info('[Viewer3d] No entities returned from iframe connectivity index.');
        }
      }
    } catch (err) {
      console.warn('[Viewer3d] Failed to get connectivity index from iframe, proceeding without spool data:', err);
    }

    if (!builtFromSpools) {
      // Fallback: let the effect handle loading via viewer property sets
      this.assemblyFacade.loadAssemblyData(modelId);
      // Keep work packages in sync for this model too.
      this.assemblyFacade.loadWorkPackageData(modelId);

      // Root-cause guard:
      // In this fallback path, assembly loading is async. If we continue immediately,
      // "Create + Add 3D" can open WP edit mode before assembly data/expansion maps
      // exist, causing selection to appear non-functional until the user re-enters.
      await this.waitForAssembliesForModel(modelId);
    } else {
      // Still load work packages via the effect
      this.assemblyFacade.loadWorkPackageData(modelId);
    }

    // If this model load was triggered by "Create + Add 3D", finish the flow
    // now that assemblies are available — same lifecycle point as when the
    // user would manually switch to the WP tab.
    this.finishWpCreationFlow();

    // If this model load was triggered by "Open in Focus", focus the assembly
    // now that assemblies are available.
    this.finishFocusFlow();
  }

  /**
   * Wait until assembly data contains entries for the active model.
   * Used by the fallback loading path to avoid opening WP edit mode too early.
   */
  private async waitForAssembliesForModel(modelId: string): Promise<void> {
    const hasModelAssemblies = (assemblies: IFabItem[]): boolean =>
      assemblies.some((a) =>
        (a.itemIds ?? []).some((id) =>
          id.startsWith(`${modelId}-`) || id.startsWith(`${modelId}.trb-`)
        )
      );

    await firstValueFrom(
      this.assemblyFacade.allAssemblies$.pipe(
        filter((assemblies) => hasModelAssemblies(assemblies)),
        take(1),
        timeout(4000),
        catchError(() => of(null))
      )
    );
  }

  /**
   * Build assembly IFabItems from the current spool cache.
   * Must be called immediately after buildSpoolIndexFromRawData while the
   * cache still holds this model's data.
   */
  private buildAssembliesFromSpoolCache(modelId: string): IFabItem[] {
    const detectedSpools = this.connectedElementSelection.getDetectedSpools();
    const assemblies: IFabItem[] = [];
    const usedColors: string[] = [];
    const viewerModelId = modelId.endsWith('.trb') ? modelId : modelId + '.trb';

    for (const [spoolTag, entityIds] of detectedSpools) {
      const itemIds = entityIds.map(eid => `${viewerModelId}-${eid}`);
      const domain = this.inferDomainFromEntities(entityIds);
      const color = getNextAssemblyColor(usedColors);
      usedColors.push(color);

      assemblies.push({
        fabItemType: 'assembly',
        id: `${modelId}::drawing-spool:${spoolTag}`,
        name: spoolTag,
        domain,
        itemIds,
        assemblyColor: color,
        fabDataAssembly: { ready: false, assemblyStatus: undefined },
        modelInfo: { modelId, versionId: '', name: modelId, isLoaded: true },
      });
    }

    console.log(`[Viewer3d] Built ${assemblies.length} assemblies from spool data for model ${modelId}`);
    return assemblies;
  }

  /**
   * Build spool index for a specific model in tarball/direct mode, then create
   * assemblies immediately from the fresh cache. Falls back to the effect-based
   * path if the index build fails.
   */
  private async buildSpoolIndexAndLoadAssembliesForModel(modelId: string, viewerModelId: string): Promise<void> {
    // When a focus context is pending, assembly/WP data is already in the store
    // from the 3D viewer page. Reloading it would overwrite the correct
    // workPackageId linkages and cause assemblies to disappear momentarily.
    if (this.pendingFocusContext) {
      console.info('[Viewer3d] Focus context active — skipping assembly/WP data reload, using existing store data.');
      this.finishFocusFlow();
      return;
    }

    try {
      if (!this.viewerInstance) {
        this.assemblyFacade.loadAssemblyData(modelId);
        this.assemblyFacade.loadWorkPackageData(modelId);
        await this.waitForAssembliesForModel(modelId);
        this.finishWpCreationFlow();
        return;
      }

      const models = this.viewerInstance.getModels?.() || [];
      const model = models.find((m: any) =>
        m.modelId === viewerModelId ||
        m.modelId === modelId ||
        m.modelId === `${modelId}.trb` ||
        m.modelId?.includes(modelId)
      );

      if (!model) {
        console.warn(`[Viewer3d] Could not find model object for ${modelId}, falling back to effect`);
        this.assemblyFacade.loadAssemblyData(modelId);
        this.assemblyFacade.loadWorkPackageData(modelId);
        await this.waitForAssembliesForModel(modelId);
        this.finishWpCreationFlow();
        return;
      }

      const actualModelId = model.modelId || modelId;
      console.info(`[Viewer3d] Building spool index for tarball model: ${actualModelId}`);
      await this.connectedElementSelection.buildIndex(model, actualModelId);

      if (this.connectedElementSelection.hasDetectedSpools()) {
        const assemblies = this.buildAssembliesFromSpoolCache(modelId);
        this.assemblyFacade.setAssemblyData(modelId, assemblies);
      } else {
        this.assemblyFacade.loadAssemblyData(modelId);
      }

      this.assemblyFacade.loadWorkPackageData(modelId);
    } catch (err) {
      console.warn('[Viewer3d] Spool index build failed for tarball model, falling back to effect:', err);
      this.assemblyFacade.loadAssemblyData(modelId);
      this.assemblyFacade.loadWorkPackageData(modelId);
    }

    await this.waitForAssembliesForModel(modelId);
    this.finishWpCreationFlow();
  }

  private inferDomainFromEntities(entityIds: number[]): DomainType {
    const domainCounts = new Map<DomainType, number>();
    for (const entityId of entityIds) {
      const domain = this.connectedElementSelection.getCachedDomain(entityId);
      if (domain && domain !== DomainType.None) {
        domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
      }
    }
    let bestDomain = DomainType.Pipe;
    let bestCount = 0;
    for (const [domain, count] of domainCounts) {
      if (count > bestCount) {
        bestCount = count;
        bestDomain = domain;
      }
    }
    return bestDomain;
  }

  /** Handle a model-error event from the iframe. */
  onIframeModelError(event: { modelId: string; error: string }): void {
    console.error(`[Viewer3d] Iframe model error for ${event.modelId}:`, event.error);
    this.isModelLoading.set(false);
    this.loadingModelName.set('');
    this.downloadProgress.set(0);

    if (this.modelPanel) {
      this.modelPanel.setModelLoading(event.modelId, false);
    }
  }

  /** Handle loading progress updates from the iframe. */
  onIframeLoadingProgress(event: { modelId: string; progress: number }): void {
    this.downloadProgress.set(event.progress);
  }

  /**
   * Handle model visibility change event from panel
   */
  async onModelVisibilityChanged(event: { modelId: string; visible: boolean; fileName?: string }): Promise<void> {    // Set loading state in the panel
    if (this.modelPanel) {
      this.modelPanel.setModelLoading(event.modelId, true);
    }

    // Add a small delay to allow Angular change detection to render the loader
    await new Promise(resolve => setTimeout(resolve, 50));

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
   * Wait for the TrimbimWorker to finish processing geometry for the most recently loaded model.
   * The worker processes geometry incrementally — initial load creates bounding box placeholders
   * (8 vertices per mesh), then the worker adds real geometry over the next few seconds.
   * We detect stabilization by polling the total children count until it stops changing.
   */
  private async waitForGeometryStabilization(): Promise<void> {
    if (!this.viewerInstance) return;

    const maxWaitMs = VIEWER_TIMING.geometryStabilizationMaxWaitMs;
    const pollIntervalMs = VIEWER_TIMING.geometryStabilizationPollMs;
    let elapsed = 0;
    let lastChildrenCount = -1;
    let stableCount = 0;
    const stableThreshold = VIEWER_TIMING.geometryStabilizationStableReadings;

    while (elapsed < maxWaitMs) {
      await new Promise(resolve => setTimeout(resolve, pollIntervalMs));
      elapsed += pollIntervalMs;

      try {
        const models = this.viewerInstance.getModels?.() || [];
        const nonMarkup = models.filter((m: any) => m.modelId !== 'markup');
        // Sum total root children across all models as a proxy for geometry completeness
        const totalChildren = nonMarkup.reduce((acc: number, m: any) => acc + (m.root?.children?.length ?? 0), 0);

        if (totalChildren === lastChildrenCount) {
          stableCount++;
          if (stableCount >= stableThreshold) {
            return; // Geometry has stabilized
          }
        } else {
          stableCount = 0; // Reset counter
          lastChildrenCount = totalChildren;
        }
      } catch {
        // Ignore polling errors
      }
    }
  }

  /**
   * Toggle model loading/unloading in the 3D viewer
   * Based on UX prototype pattern: actually unload/reload models instead of just hiding them
   * @param modelId The model ID or filename to toggle
   * @param visible Whether the model should be loaded (true) or unloaded (false)
   * @param fileName Optional file name to determine format (IFC/RVT/SKP will request TRB conversion)
   */
  async setModelVisibility(modelId: string, visible: boolean, fileName?: string): Promise<void> {
    // -----------------------------------------------------------------------
    // IFRAME MODE: delegate to the iframe wrapper via postMessage
    // -----------------------------------------------------------------------
    if (this.useIframeMode()) {
      if (!this.fabViewerIframe) {
        throw new Error('Iframe viewer not ready');
      }

      if (visible) {
        this.isModelLoading.set(true);
        this.loadingModelName.set(fileName || modelId);
        this.downloadProgress.set(0);

        // Check if this is a local/demo file or a Trimble Connect file
        const isTCFile = modelId.length < 20 && !modelId.includes('/') && !modelId.includes('.');

        let modelUrl: string;

        if (isTCFile) {
          // Get signed download URL from Trimble Connect
          let format: string | undefined;
          if (fileName) {
            const ext = fileName.toLowerCase().split('.').pop();
            if (['ifc', 'rvt', 'skp', 'tekla'].includes(ext || '')) {
              format = 'trb';
            }
          }

          const downloadUrlResponse = await this.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
          modelUrl = downloadUrlResponse.url;
        } else {
          // Local file path (e.g. /assets/models/demo-model.trb)
          // For local files the iframe can't access host assets, so use the host's origin
          modelUrl = window.location.origin + modelId;
        }

        // Send the URL to the iframe – the iframe will fetch and load the model
        this.fabViewerIframe.loadModel(modelId, modelUrl, true);
        // UI loading state will be cleared by onIframeModelLoaded / onIframeModelError
      } else {
        this.fabViewerIframe.unloadModel(modelId);
        this.iframeLoadedModels.delete(modelId);

        if (this.iframeLoadedModels.size === 0) {
          this.hasLoadedModel.set(false);
          this.connectedElementSelection.clearIndex();
          this.indexedEntityIds.clear();
          this.assemblyFacade.clearModelData();
        } else {
          this.assemblyFacade.unloadModelData(modelId);
        }

        if (this.modelPanel) {
          const currentVisibility = this.modelPanel.modelVisibility();
          const newVisibility = new Map(currentVisibility);
          newVisibility.set(modelId, false);
          this.modelPanel.modelVisibility.set(newVisibility);
        }
      }
      return;
    }

    // -----------------------------------------------------------------------
    // DIRECT MODE: existing logic (inline web component)
    // -----------------------------------------------------------------------

    // If viewer instance is not set, try one more time to get it directly
    if (!this.viewerInstance && this.viewerElement) {
      const webComp = this.viewerElement.nativeElement as any;
      
      // Try direct properties first
      this.viewerInstance = webComp.viewer || webComp._viewer || webComp.viewerInstance;
      
      // If not found, look in LIGHT DOM
      if (!this.viewerInstance) {
        const web3dElement = webComp.querySelector('web3d-viewer');
        if (web3dElement && typeof (web3dElement as any).getModels === 'function') {
          this.viewerInstance = web3dElement;
          this.updateBackgroundColorFromTheme();
        }
      }
      
      if (this.viewerInstance) {
        this.updateBackgroundColorFromTheme();
      }
    }

    if (!this.viewerInstance) {      throw new Error('Viewer instance not ready');
    }    
    try {
      if (visible) {
        // SERIALIZED LOADING: Wait for any previous model load to complete
        // (including its geometry stabilization) before starting a new one.
        // The TrimbimWorker can only process one model at a time — loading concurrently
        // causes subsequent models to get stuck with bounding box placeholders.
        await this.modelLoadChain;

        // Set loading state for UI feedback
        this.isModelLoading.set(true);
        this.loadingModelName.set(fileName || modelId);
        this.downloadProgress.set(0);
        
        // ✅ LOAD MODEL - Check if it's a TC file or local file
        let modelLoadUrl: string;
        
        // Check if this is a Trimble Connect file (has TC file ID format)
        // TC file IDs are typically alphanumeric like "woC32em2Fb0"
        const isTCFile = modelId.length < 20 && !modelId.includes('/') && !modelId.includes('.');
        
        let modelArrayBuffer: ArrayBuffer;
        let versionId: string | undefined;
        
        if (isTCFile) {
          console.log(`📥 Loading Trimble Connect model: ${modelId}`);
          
          // Determine if file needs TRB conversion (IFC, RVT, SKP, Tekla files)
          let format: string | undefined;
          if (fileName) {
            const ext = fileName.toLowerCase().split('.').pop();
            if (['ifc', 'rvt', 'skp', 'tekla'].includes(ext || '')) {
              format = 'trb';
            }
          }
          
          // Get download URL from Trimble Connect (with format parameter if needed)
          try {
            const downloadUrlResponse = await this.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
            modelLoadUrl = downloadUrlResponse.url;
            versionId = downloadUrlResponse.versionId;
            
            // Store TC model info for later unloading
            this.loadedTCModels.set(modelId, {
              url: modelLoadUrl,
              fileId: modelId,
              fileName: fileName || modelId,
            });
          } catch (downloadError: any) {
            // Check if this is a 404 for a conversion request
            if (downloadError?.status === 404 && format === 'trb') {
              // Try to trigger conversion
              try {
                const project = (this.modelPanel as any)?.selectedProject?.();
                const file = (this.modelPanel as any)?.tcFiles?.()?.find((f: any) => f.id === modelId);
                
                if (!project || !file) {
                  throw new Error('Project or file information not available');
                }
                
                const fileType = fileName?.split('.').pop()?.toUpperCase() || 'this file';
                
                const proceed = confirm(
                  `This ${fileType} file needs to be converted before viewing.\n\n` +
                  `This process may take a few minutes. Would you like to start the conversion now?`
                );
                
                if (!proceed) {
                  throw new Error('Conversion cancelled by user');
                }
                
                await this.fabUi3DViewerService.convertFileToTRB(project, file);
                
                const convertedUrlResponse = await this.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
                modelLoadUrl = convertedUrlResponse.url;
                versionId = convertedUrlResponse.versionId;
                
                this.loadedTCModels.set(modelId, {
                  url: modelLoadUrl,
                  fileId: modelId,
                  fileName: fileName || modelId,
                });
              } catch (conversionError: any) {
                const fileType = fileName?.split('.').pop()?.toUpperCase() || 'this file';
                this.toastService.error(
                  `Failed to convert ${fileType} file. Error: ${conversionError.message || 'Unknown error'}. Please try opening this file in Trimble Connect Web first.`
                );
                throw conversionError;
              }
            } else {
              throw downloadError;
            }
          }
          
          // Check cache first for TC files
          const cachedModel = await this.modelCache.get(modelId, versionId);
          if (cachedModel) {
            console.log(`⚡ Using cached model: ${modelId}`);
            this.downloadProgress.set(100);
            modelArrayBuffer = cachedModel;
          } else {
            // Download the model with progress tracking
            modelArrayBuffer = await this.fetchModelWithProgress(modelLoadUrl);
            
            // Cache the downloaded model for future use
            this.modelCache.set(modelId, versionId, modelArrayBuffer, fileName).catch(() => {
              // Don't fail the load if caching fails
              console.warn('[ModelCache] Failed to cache model, continuing without cache');
            });
          }
        } else {
          // Local file path - no caching
          modelLoadUrl = modelId;
          modelArrayBuffer = await this.fetchModelWithProgress(modelLoadUrl);
        }        
        // The modelId for the viewer - don't add .trb suffix, let the viewer handle it
        // The viewer/TrimBimProvider adds .trb internally via getTrbModelName()
        const viewerModelId = modelId;
        
        // Load model via tc-fab-viewer-3d's modelData property
        const tcFabViewer = this.viewerElement?.nativeElement;
        
        // Enable continuous rendering during model loading so geometry appears
        // as soon as the TrimbimWorker delivers it.
        // Cancel any pending timer from a previous model load to prevent race conditions.
        if (this.continuousRenderingTimer) {
          clearTimeout(this.continuousRenderingTimer);
          this.continuousRenderingTimer = null;
        }
        if (this.viewerInstance?.settings) {
          this.viewerInstance.settings.continuousRendering = true;
        }
        
        if (tcFabViewer) {
          // Reset modelData to undefined first, then set new values on next tick.
          // The web component uses SolidJS signals via solid-element. When setting a new
          // ArrayBuffer, SolidJS may not detect the change between two ArrayBuffer objects.
          // Clearing to undefined first forces a definitive signal change: ArrayBuffer→undefined→ArrayBuffer
          (tcFabViewer as any).modelData = undefined;
          (tcFabViewer as any).modelId = undefined;

          // Wait a microtask for SolidJS to process the undefined
          await new Promise(resolve => setTimeout(resolve, 50));

          // Now set the actual model data — this creates a clear undefined→ArrayBuffer change
          (tcFabViewer as any).modelId = viewerModelId;
          (tcFabViewer as any).modelData = modelArrayBuffer;
        }        
        // Wait for the SolidJS effect to process
        await new Promise(resolve => setTimeout(resolve, 500));        
        // Simple resize dispatches
        for (let i = 0; i < 5; i++) {
          window.dispatchEvent(new Event('resize'));
          await new Promise(resolve => setTimeout(resolve, 100));
        }        
        // Poll for model to appear
        const pollStart = Date.now();
        const maxWait = 30000;
        let modelFound = false;
        while (!modelFound && (Date.now() - pollStart) < maxWait) {
          window.dispatchEvent(new Event('resize'));
          if (this.viewerInstance?.invalidate) this.viewerInstance.invalidate();
          
          await new Promise(resolve => setTimeout(resolve, 500));
          
          try {
            const models = this.viewerInstance.getModels?.() || [];
            modelFound = models.some((m: any) => 
              m.modelId === viewerModelId || 
              m.modelId === modelId ||
              m.modelId?.includes(modelId)
            );
            
            if (!modelFound && models.length > 1) {
              const nonMarkup = models.filter((m: any) => m.modelId !== 'markup');
              modelFound = nonMarkup.length > 0;
            }
          } catch {
            // Ignore polling errors
          }
        }
        
        if (!modelFound) {
          throw new Error(`Model ${modelId} did not appear within ${maxWait/1000}s`);
        }

        // Update loaded model state
        this.hasLoadedModel.set(true);
        
        // Update the integration service with the actual model ID
        this.viewerIntegration.updateCurrentModelId(modelId);

        // Build spool index for THIS specific model, then create assemblies
        // immediately from the fresh cache. This mirrors the iframe path and
        // prevents stale spool data from a previously loaded model bleeding
        // into this model's assemblies (the shared spool cache is global).
        // Fire-and-forget: don't block the model load UI while scanning entities.
        this.buildSpoolIndexAndLoadAssembliesForModel(modelId, viewerModelId);
        
        // Explicitly call fitToView after model loads (if not already done)
        if (this.viewerInstance.camera?.fitToView) {
          try {
            await this.viewerInstance.camera.fitToView(viewerModelId);
          } catch {
            // Fallback to fitToView without modelId
            try {
              await this.viewerInstance.camera.fitToView();
            } catch {
              // Silently ignore if fitToView fails
            }
          }
        } else if (this.viewerInstance.fitToView) {
          await this.viewerInstance.fitToView();
        }

        // FIX: Keep continuous rendering on for 5 seconds AFTER THE LAST MODEL IS FOUND
        // to let the TrimbimWorker finish processing geometry, then disable to save CPU/GPU.
        // Using a class-level timer that gets reset each time a new model loads prevents
        // a previous model's timer from disabling rendering during a subsequent model's load.
        if (this.continuousRenderingTimer) {
          clearTimeout(this.continuousRenderingTimer);
        }
        const _viewerRef = this.viewerInstance;
        this.continuousRenderingTimer = setTimeout(() => {
          if (_viewerRef?.settings) {
            _viewerRef.settings.continuousRendering = false;
          }
          this.continuousRenderingTimer = null;
        }, 5000);

        // SERIALIZED LOADING: Chain geometry stabilization wait onto the model load chain.
        // This ensures the next model in the queue doesn't start loading until the
        // TrimbimWorker has finished processing this model's geometry.
        this.modelLoadChain = this.waitForGeometryStabilization();
      } else {
        // UNLOAD MODEL using viewer.unload() API
        const models = this.viewerInstance.getModels();
        const nonMarkupModels = models.filter((m: any) => !m.modelId.includes('markup'));
        
        // Find the model to unload - try various matching patterns
        // The viewer may have added .trb suffix internally
        let matchingModel = nonMarkupModels.find((m: any) => 
          m.modelId === modelId || 
          m.modelId === `${modelId}.trb` ||
          m.modelId.includes(modelId)
        );
        
        // If still not found and only one model, unload it
        if (!matchingModel && nonMarkupModels.length === 1) {
          matchingModel = nonMarkupModels[0];
        }
        
        if (matchingModel) {
          await this.viewerInstance.unload(matchingModel.modelId, {
            fitToView: false
          });
          
          // Clean up tracking
          this.loadedTCModels.delete(modelId);
          this.nonSelectableModelIds.delete(matchingModel.modelId);
          this.viewerIntegration.setNonSelectableModels(this.nonSelectableModelIds);
          
          // Check if any models remain loaded
          const remainingModels = this.viewerInstance.getModels();
          const nonMarkupRemaining = remainingModels.filter((m: any) => !m.modelId.includes('markup'));
          if (nonMarkupRemaining.length === 0) {
            this.hasLoadedModel.set(false);
            this.connectedElementSelection.clearIndex();
            this.indexedEntityIds.clear();
            this.assemblyFacade.clearModelData();
          } else {
            this.assemblyFacade.unloadModelData(modelId);
          }
        }
      }
    } catch (error) {
      throw error; // Re-throw so parent component knows it failed
    } finally {
      // Reset loading state
      this.isModelLoading.set(false);
      this.loadingModelName.set('');
      this.downloadProgress.set(0);
    }
  }
}
