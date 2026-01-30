import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed, AfterViewInit, ElementRef, ViewChild, OnInit, OnDestroy, inject, Signal, WritableSignal, HostListener, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ModelPanelComponent } from './components/model-panel/model-panel.component';
import { PanelPosition, MOBILE_BREAKPOINT } from '@hcworkspace/fabui-design/shared/feature';
import { 
  FabUi3DViewerService, 
  AssemblyFacade, 
  AssemblyCreateRequest,
  ViewerIntegrationService,
  IFabItem
} from '@hcworkspace/fabui-design/shared/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [CommonModule, ModelPanelComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss', './viewer-3d-formatting-fix.scss'],
})
export class Viewer3dComponent implements OnInit, AfterViewInit, OnDestroy {
  private featureFlagsApi = inject(FeatureFlagsApi);
  private fabUi3DViewerService = inject(FabUi3DViewerService);
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  private destroyRef = inject(DestroyRef);
  private toastService = inject(MepToastService);
  
  // Feature flag for 3D viewer
  show3DViewer!: Signal<boolean>;
  @ViewChild('viewer', { read: ElementRef }) viewerElement?: ElementRef;
  @ViewChild(ModelPanelComponent) modelPanel?: ModelPanelComponent;
  
  viewerInstance: any = null; // Will hold the Web3D viewer instance
  
  // Track loaded TC models: modelId -> { url, fileId }
  private loadedTCModels = new Map<string, { url, fileId: string }>();
  
  // #region agent log
  // FIX: Track if a model load is in progress to prevent concurrent loads
  // Concurrent loads can cause the viewer to hang or fail to render
  private isLoadingModel = false;
  private pendingLoadRequest: { modelId: string; visible: boolean; fileName?: string } | null = null;
  // #endregion
  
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
  
  // Track if any model is currently loaded in the viewer
  // Shows empty state when false
  hasLoadedModel = signal<boolean>(false);
  
  viewerAnimationsEnabled = signal<boolean>(false); // Disabled on load, enabled after first render
  
  // Mobile viewport detection (for overlay vs push behavior)
  isMobileViewport = signal<boolean>(false);
  private mediaQuery?: MediaQueryList;
  private mediaQueryHandler?: (event: MediaQueryListEvent) => void;
  
  // Track currently selected elements (for keyboard shortcuts)
  selectedElements = signal<string[]>([]);
  
  // Track if we're currently selecting connected elements (loading state)
  isSelectingConnected = signal<boolean>(false);
  
  // Track selection chain order for grow selection feature
  // This preserves the order in which elements were added via R/T keys
  private selectionChain: string[] = [];
  
  // Computed margin for viewer when panels are open
  // Toolbar always overlays the viewer (no margin for toolbar)
  // Only add margin for the panel content when open (desktop only - mobile uses overlay)
  viewerRightMargin = computed(() => {
    // On mobile, panel overlays content (no margin needed)
    if (this.isMobileViewport()) {
      return 0;
    }
    let margin = 0;
    if (this.modelPanelOpen()) {
      margin += this.modelPanelWidth();
    }
    return margin;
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
    this.show3DViewer = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_3DViewer');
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
    
    // Subscribe to selected elements from the facade
    this.assemblyFacade.selectedElementIds$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((elements) => {
        this.selectedElements.set(elements);
      });
  }
  
  ngOnDestroy(): void {
    // Clean up media query listener
    if (this.mediaQuery && this.mediaQueryHandler) {
      if (this.mediaQuery.removeEventListener) {
        this.mediaQuery.removeEventListener('change', this.mediaQueryHandler);
      } else {
        this.mediaQuery.removeListener(this.mediaQueryHandler);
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

  // ============================================
  // KEYBOARD SHORTCUTS
  // ============================================

  /**
   * Handle keyboard shortcuts for the 3D viewer
   * 'R' key: Grow selection forward (add next connected element in direction 1)
   * 'T' key: Grow selection backward (add next connected element in direction 2)
   * 'D' key: Debug - log properties of selected elements
   */
  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    
    // Don't trigger if user is typing in an input field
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
    
    if (key === 'r') {
      // Grow selection forward (direction 1)
      event.preventDefault();
      this.growSelection('forward');
    } else if (key === 't') {
      // Grow selection backward (direction 2)
      event.preventDefault();
      this.growSelection('backward');
    } else if (key === 'd') {
      // Debug: log properties of selected elements
      event.preventDefault();
      this.debugSelectedElements();
    }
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
        this.toastService.info(`End of run (${direction})`, 'grow-selection-end', 2000);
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
      this.toastService.success(`+${nextElements.length} element (${this.selectionChain.length} total)`, 'grow-selection', 1500);
      
    } catch (error) {
      console.error('[Viewer3D] Error growing selection:', error);
    }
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

  // ============================================
  // VIEWER INTEGRATION SETUP
  // ============================================

  /**
   * Set up the viewer integration for assembly management
   */
  private setupViewerIntegration(): void {
    if (!this.viewerInstance) return;

    try {
      // Connect the viewer to the integration service
      this.viewerIntegration.setViewerInstance(
        this.viewerInstance,
        'current-model' // TODO: Use actual model ID
      );
    } catch {
      // Ignore - viewer integration not critical
    }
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

  /**
   * Handle model visibility change event from panel
   */
  async onModelVisibilityChanged(event: { modelId: string; visible: boolean; fileName?: string }): Promise<void> {
    // #region agent log
    const _eventId = `event_${Date.now()}_${Math.random().toString(36).substr(2,5)}`;
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:onModelVisibilityChanged:entry',message:'Visibility change event received',data:{eventId:_eventId,modelId:event.modelId,visible:event.visible,fileName:event.fileName},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    // Set loading state in the panel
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
   * Toggle model loading/unloading in the 3D viewer
   * Based on UX prototype pattern: actually unload/reload models instead of just hiding them
   * @param modelId The model ID or filename to toggle
   * @param visible Whether the model should be loaded (true) or unloaded (false)
   * @param fileName Optional file name to determine format (IFC/RVT/SKP will request TRB conversion)
   */
  async setModelVisibility(modelId: string, visible: boolean, fileName?: string): Promise<void> {
    // #region agent log
    const _loadId = `load_${Date.now()}_${Math.random().toString(36).substr(2,5)}`;
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:setModelVisibility:entry',message:'setModelVisibility called',data:{loadId:_loadId,modelId,visible,fileName,hasViewerInstance:!!this.viewerInstance,isLoadingModel:this.isLoadingModel},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A,J'})}).catch(()=>{});
    // #endregion
    
    // #region agent log
    // FIX: Prevent concurrent loads - if a load is in progress for a LOAD operation (visible=true), queue this request
    if (visible && this.isLoadingModel) {
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:setModelVisibility:queued',message:'Load already in progress - queueing this request',data:{loadId:_loadId,modelId,queuedOver:this.pendingLoadRequest?.modelId},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'J'})}).catch(()=>{});
      // Store as pending - will be processed when current load completes
      this.pendingLoadRequest = { modelId, visible, fileName };
      return;
    }
    // #endregion
    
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

    if (!this.viewerInstance) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:setModelVisibility:noViewer',message:'Viewer instance not ready - throwing error',data:{loadId:_loadId,modelId},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      throw new Error('Viewer instance not ready');
    }
    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:setModelVisibility:viewerReady',message:'Viewer instance is ready',data:{loadId:_loadId,modelId,viewerHasLoad:typeof this.viewerInstance?.load},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'A'})}).catch(()=>{});
    // #endregion
    
    try {
      if (visible) {
        // #region agent log
        // FIX: Mark that we're starting a load
        this.isLoadingModel = true;
        // #endregion
        
        // ✅ LOAD MODEL - Check if it's a TC file or local file
        let modelLoadUrl: string;
        
        // Check if this is a Trimble Connect file (has TC file ID format)
        // TC file IDs are typically alphanumeric like "woC32em2Fb0"
        const isTCFile = modelId.length < 20 && !modelId.includes('/') && !modelId.includes('.');
        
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
            // #region agent log
            const _urlFetchStart = Date.now();
            fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:getDownloadUrl:start',message:'Starting download URL fetch',data:{loadId:_loadId,modelId,format},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'B'})}).catch(()=>{});
            // #endregion
            const downloadUrlResponse = await this.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
            // #region agent log
            fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:getDownloadUrl:success',message:'Download URL fetch succeeded',data:{loadId:_loadId,modelId,durationMs:Date.now()-_urlFetchStart,urlLength:downloadUrlResponse?.url?.length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'B'})}).catch(()=>{});
            // #endregion
            modelLoadUrl = downloadUrlResponse.url;
            
            // Store TC model info for later unloading
            this.loadedTCModels.set(modelId, {
              url: modelLoadUrl,
              fileId: modelId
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
                
                this.loadedTCModels.set(modelId, {
                  url: modelLoadUrl,
                  fileId: modelId
                });
              } catch (conversionError: any) {
                const fileType = fileName?.split('.').pop()?.toUpperCase() || 'this file';
                alert(
                  `Failed to convert ${fileType} file.\n\n` +
                  `Error: ${conversionError.message || 'Unknown error'}\n\n` +
                  `Please try opening this file in Trimble Connect Web first.`
                );
                throw conversionError;
              }
            } else {
              throw downloadError;
            }
          }
        } else {
          // Local file path
          modelLoadUrl = modelId;
        }
        
        // Load the model using viewer.load() API
        // IMPORTANT: viewer.load() expects an ArrayBuffer, NOT a URL!
        // We must fetch the URL first to get the model data
        // #region agent log
        const _loadStart = Date.now();
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:start',message:'Starting model fetch and load',data:{loadId:_loadId,modelId,urlLength:modelLoadUrl?.length},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'L'})}).catch(()=>{});
        // #endregion
        
        // FIX: Fetch the URL to get ArrayBuffer, then pass to viewer.load()
        // The viewer.load() API expects ArrayBuffer data, not a URL string
        const modelResponse = await window.fetch(modelLoadUrl);
        if (!modelResponse.ok) {
          throw new Error(`Failed to fetch model: ${modelResponse.status} ${modelResponse.statusText}`);
        }
        const modelArrayBuffer = await modelResponse.arrayBuffer();
        
        // #region agent log
        // Log viewer API availability
        const _viewerMethods = {
          hasLoad: typeof this.viewerInstance?.load === 'function',
          hasUnload: typeof this.viewerInstance?.unload === 'function',
          hasGetModels: typeof this.viewerInstance?.getModels === 'function',
          hasCamera: typeof this.viewerInstance?.camera === 'object',
          viewerTagName: this.viewerInstance?.tagName,
          viewerKeys: Object.keys(this.viewerInstance || {}).slice(0, 20),
        };
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:fetchComplete',message:'Model data fetched, checking viewer API',data:{loadId:_loadId,modelId,bufferSize:modelArrayBuffer.byteLength,fetchDurationMs:Date.now()-_loadStart,viewerMethods:_viewerMethods},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'L,O'})}).catch(()=>{});
        // #endregion
        
        // The modelId for the viewer - don't add .trb suffix, let the viewer handle it
        // The viewer/TrimBimProvider adds .trb internally via getTrbModelName()
        const viewerModelId = modelId;
        
        // Load model via tc-fab-viewer-3d's modelData property
        // The TrimBimProvider now handles stuck loading states properly
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:setModelData',message:'Setting modelData on tc-fab-viewer-3d',data:{loadId:_loadId,modelId,viewerModelId,bufferSize:modelArrayBuffer.byteLength},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'X'})}).catch(()=>{});
        // #endregion
        
        const tcFabViewer = this.viewerElement?.nativeElement;
        if (tcFabViewer) {
          // Set the modelId and modelData properties - triggers SolidJS effect
          (tcFabViewer as any).modelId = viewerModelId;
          (tcFabViewer as any).modelData = modelArrayBuffer;
          
          // #region agent log
          fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:modelDataSet',message:'modelData property set',data:{loadId:_loadId,modelId,viewerModelId},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'X'})}).catch(()=>{});
          // #endregion
        }
        
        // Wait for the SolidJS effect to process - the provider now has timeout handling
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Simple resize dispatches
        for (let i = 0; i < 5; i++) {
          window.dispatchEvent(new Event('resize'));
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        // #region agent log
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:afterInitialWait',message:'Initial wait and resize complete',data:{loadId:_loadId,modelId,viewerModelId},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'S'})}).catch(()=>{});
        // #endregion
        
        // Poll for model to appear
        const pollStart = Date.now();
        const maxWait = 30000;
        let modelFound = false;
        
        while (!modelFound && (Date.now() - pollStart) < maxWait) {
          // Keep forcing resize
          window.dispatchEvent(new Event('resize'));
          if (this.viewerInstance?.invalidate) this.viewerInstance.invalidate();
          
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Check if model appeared
          try {
            const models = this.viewerInstance.getModels?.() || [];
            // Look for our model by various ID patterns
            modelFound = models.some((m: any) => 
              m.modelId === viewerModelId || 
              m.modelId === modelId ||
              m.modelId?.includes(modelId)
            );
            
            // Also check if there are more models than just markup
            if (!modelFound && models.length > 1) {
              const nonMarkup = models.filter((m: any) => m.modelId !== 'markup');
              modelFound = nonMarkup.length > 0;
            }
            
            // #region agent log
            const modelIds = models.map((m: any) => m.modelId);
            fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:polling',message:'Polling for model',data:{loadId:_loadId,modelId,viewerModelId,elapsedMs:Date.now()-pollStart,modelFound,modelsCount:models.length,actualModelIds:modelIds},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'S'})}).catch(()=>{});
            // #endregion
          } catch {
            // Ignore polling errors
          }
        }
        
        if (!modelFound) {
          throw new Error(`Model ${modelId} did not appear within ${maxWait/1000}s`);
        }
        
        // #region agent log
        const _modelsAfterLoad = this.viewerInstance?.getModels?.() || [];
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:loadComplete',message:'Model load verified via polling',data:{loadId:_loadId,modelId,viewerModelId,totalDurationMs:Date.now()-_loadStart,modelsCount:_modelsAfterLoad.length,modelIds:_modelsAfterLoad.map((m:any)=>m.modelId)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'P'})}).catch(()=>{});
        // #endregion
        // Update loaded model state
        this.hasLoadedModel.set(true);
        
        // Load assembly data for this model
        this.assemblyFacade.loadAssemblyData(modelId);
        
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
        
        // #region agent log
        const _modelsAfterFitToView = this.viewerInstance?.getModels?.() || [];
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:viewerLoad:complete',message:'Model load complete',data:{loadId:_loadId,modelId,viewerModelId,totalDurationMs:Date.now()-_loadStart,modelsCount:_modelsAfterFitToView.length,modelIds:_modelsAfterFitToView.map((m:any)=>m.modelId)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'L'})}).catch(()=>{});
        // #endregion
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
          
          // Check if any models remain loaded
          const remainingModels = this.viewerInstance.getModels();
          const nonMarkupRemaining = remainingModels.filter((m: any) => !m.modelId.includes('markup'));
          if (nonMarkupRemaining.length === 0) {
            this.hasLoadedModel.set(false);
          }
        }
      }
    } catch (error) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:setModelVisibility:error',message:'Error in setModelVisibility',data:{loadId:_loadId,modelId,errorMessage:(error as any)?.message,errorName:(error as any)?.name,errorStack:(error as any)?.stack?.substring?.(0,500)},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'B,C,D'})}).catch(()=>{});
      // #endregion
      throw error; // Re-throw so parent component knows it failed
    } finally {
      // #region agent log
      // FIX: Clear loading flag and process any pending request
      if (visible) {
        this.isLoadingModel = false;
        fetch('http://127.0.0.1:7242/ingest/681b827b-ed60-45af-8eda-cd89a252ce48',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'viewer-3d.component.ts:setModelVisibility:finally',message:'Load completed, checking for pending requests',data:{loadId:_loadId,modelId,hasPending:!!this.pendingLoadRequest,pendingModelId:this.pendingLoadRequest?.modelId},timestamp:Date.now(),sessionId:'debug-session',hypothesisId:'J'})}).catch(()=>{});
        
        // Process pending request if any
        if (this.pendingLoadRequest) {
          const pending = this.pendingLoadRequest;
          this.pendingLoadRequest = null;
          // Use setTimeout to avoid stack overflow and allow UI to update
          setTimeout(() => {
            this.setModelVisibility(pending.modelId, pending.visible, pending.fileName);
          }, 100);
        }
      }
      // #endregion
    }
  }
}
