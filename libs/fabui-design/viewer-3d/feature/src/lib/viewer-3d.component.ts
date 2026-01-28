import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed, AfterViewInit, ElementRef, ViewChild, OnInit, OnDestroy, inject, Signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
  
  // Feature flag for 3D viewer
  show3DViewer!: Signal<boolean>;
  @ViewChild('viewer', { read: ElementRef }) viewerElement?: ElementRef;
  @ViewChild(ModelPanelComponent) modelPanel?: ModelPanelComponent;
  
  viewerInstance: any = null; // Will hold the Web3D viewer instance
  
  // Track loaded TC models: modelId -> { url, fileId }
  private loadedTCModels = new Map<string, { url, fileId: string }>();
  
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
  
  // Track viewer background color based on theme
  // Updated dynamically via ngAfterViewInit by reading CSS variable
  viewerBackgroundColor = signal<string>('#f9fafb');

  constructor() {
    // Initialize feature flag in constructor (Mike's pattern)
    this.show3DViewer = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_3DViewer');
  }
  
  /**
   * Update viewer background color and dark mode settings based on current theme
   * Reads the data-theme attribute from document.documentElement
   */
  private updateBackgroundColorFromTheme(): void {
    const theme = document.documentElement.getAttribute('data-theme');
    const isDark = theme?.includes('dark') ?? false;
    // Light mode: #f9fafb (Modus light gray), Dark mode: #171c1e (Modus dark background)
    this.viewerBackgroundColor.set(isDark ? '#171c1e' : '#f9fafb');
    
    // Also update viewer instance dark mode settings if available
    if (this.viewerInstance && this.viewerInstance.settings) {
      try {
        this.viewerInstance.settings.darkModeMaterials = isDark;
      } catch {
        // Ignore - viewer may not support dark mode settings
      }
    }
    
    // Update inline styles on contextual toolbar and settings panel
    this.updateViewerPanelStyles(isDark);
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
          const inlineStyle = htmlEl.getAttribute('style') || '';
          const computedStyle = window.getComputedStyle(htmlEl);
          
          // Identify button type: color swatch (32px) vs accordion header (100% width)
          const isColorSwatchButton = 
            el.tagName === 'BUTTON' && 
            (inlineStyle.includes('width: 32px') || inlineStyle.includes('width:32px')) &&
            (inlineStyle.includes('height: 32px') || inlineStyle.includes('height:32px'));
          
          const isAccordionButton = 
            el.tagName === 'BUTTON' &&
            (inlineStyle.includes('width: 100%') || inlineStyle.includes('width:100%')) &&
            (inlineStyle.includes('cursor: pointer') || inlineStyle.includes('cursor:pointer'));
          
          // Skip color swatch buttons entirely - they keep their actual colors
          if (isColorSwatchButton) {
            return;
          }
          
          // Apply dark mode to accordion buttons
          if (isAccordionButton) {
            htmlEl.style.backgroundColor = headerBgColor;
            htmlEl.style.color = textColor;
            if (inlineStyle.includes('border')) {
              htmlEl.style.borderColor = borderColor;
            }
            // Update text nodes inside
            const textNodes = htmlEl.querySelectorAll('span, div');
            textNodes.forEach((node: Element) => {
              (node as HTMLElement).style.color = textColor;
            });
            return; // Already handled, skip other processing
          }
          
          // Update background colors (but not color swatches)
          if (inlineStyle.includes('background-color: white') || inlineStyle.includes('background-color:white') ||
              inlineStyle.includes('background: white') || inlineStyle.includes('background:white')) {
            htmlEl.style.backgroundColor = bgColor;
          }
          
          // Update section headers (expandable bars / accordion headers) - DIVs only now
          // (Buttons are handled above)
          if (el.tagName === 'DIV' && 
              (inlineStyle.includes('cursor: pointer') || inlineStyle.includes('cursor:pointer'))) {
            htmlEl.style.backgroundColor = headerBgColor;
            htmlEl.style.color = textColor;
            if (inlineStyle.includes('border-bottom')) {
              htmlEl.style.borderBottomColor = borderColor;
            }
            
            // Also update text inside the accordion header
            const headerText = htmlEl.querySelectorAll('span, div, h3, h4');
            headerText.forEach((textEl: Element) => {
              (textEl as HTMLElement).style.color = textColor;
            });
          }
          
          // Update informational message boxes (light backgrounds)
          if (inlineStyle.includes('padding:') && (inlineStyle.includes('12px') || inlineStyle.includes('16px'))) {
            const currentBg = htmlEl.style.backgroundColor || window.getComputedStyle(htmlEl).backgroundColor;
            if (currentBg === 'rgb(59, 130, 246)' || currentBg.includes('blue') || 
                currentBg === 'rgb(239, 246, 255)' || currentBg.includes('light')) {
              htmlEl.style.backgroundColor = headerBgColor;
              htmlEl.style.color = textColor;
            }
          }
          
          // Update text elements
          if (['DIV', 'SPAN', 'P', 'H2', 'H3', 'H4', 'H5', 'H6', 'LABEL'].includes(el.tagName)) {
            const currentColor = htmlEl.style.color || window.getComputedStyle(htmlEl).color;
            // Only update if it's a dark color (likely not theme-aware)
            if (!currentColor || currentColor === 'rgb(37, 42, 46)' || currentColor === 'rgb(107, 114, 128)') {
              htmlEl.style.color = textColor;
            }
          }
          
          // Update icons
          if (el.tagName === 'I' || el.classList.contains('modus-icons')) {
            htmlEl.style.color = textColor;
          }
          
          // Update inputs
          if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) {
            htmlEl.style.backgroundColor = bgColor;
            htmlEl.style.color = textColor;
            htmlEl.style.borderColor = borderColor;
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
    // This ensures styles are applied even when panels are created after initial load
    setTimeout(() => {
      const viewerContainer = this.viewerElement?.nativeElement?.querySelector('tc-fab-viewer-3d');
      if (viewerContainer) {
        const panelObserver = new MutationObserver(() => {
          // Debounce updates to avoid excessive calls
          setTimeout(() => {
            const isDark = document.documentElement.getAttribute('data-theme')?.includes('dark') ?? false;
            this.updateViewerPanelStyles(isDark);
          }, 100);
        });
        
        panelObserver.observe(viewerContainer, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['style']
        });
        
        // Also periodically check (fallback for edge cases)
        setInterval(() => {
          const isDark = document.documentElement.getAttribute('data-theme')?.includes('dark') ?? false;
          this.updateViewerPanelStyles(isDark);
        }, 2000);
      }
    }, 1000); // Wait for viewer to initialize
    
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
            
            // Remove gradients from toolbar dropdowns
            this.removeToolbarGradients();
            
            // Set up observer to remove gradients from dynamically added dropdowns
            this.setupGradientRemovalObserver();
            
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
      throw new Error('Viewer instance not ready');
    }
    
    try {
      if (visible) {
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
            const downloadUrlResponse = await this.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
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
        
        // Load the model directly using viewer.load() API
        await this.viewerInstance.load(modelLoadUrl, {
          modelId: modelId,
          fitToView: true
        });
        
        // Update loaded model state
        this.hasLoadedModel.set(true);
        
        // Load assembly data for this model
        this.assemblyFacade.loadAssemblyData(modelId);
        
        // Explicitly call fitToView after model loads
        if (this.viewerInstance.fitToView) {
          await this.viewerInstance.fitToView();
        }
      } else {
        // UNLOAD MODEL using viewer.unload() API
        const models = this.viewerInstance.getModels();
        const nonMarkupModels = models.filter((m: any) => !m.modelId.includes('markup'));
        
        // Find the model to unload
        let matchingModel = nonMarkupModels.find((m: any) => m.modelId === modelId);
        
        // If not found, try matching by TC file ID
        if (!matchingModel && this.loadedTCModels.has(modelId)) {
          matchingModel = nonMarkupModels.find((m: any) => m.modelId.includes(modelId));
        }
        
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
      throw error; // Re-throw so parent component knows it failed
    }
  }
}
