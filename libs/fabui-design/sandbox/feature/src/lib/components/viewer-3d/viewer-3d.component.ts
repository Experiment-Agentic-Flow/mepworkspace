import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, computed, AfterViewInit, ElementRef, ViewChild, OnInit, inject, Signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ModelPanelComponent } from './components/model-panel/model-panel.component';
import { BomPanelComponent } from './components/bom-panel/bom-panel.component';
import { PanelPosition } from '@hcworkspace/fabui-design/shared/feature';
import { ModusWcSidePanelComponent, ModusWcFloatingToolbarComponent, FloatingToolbarItem } from '@hcworkspace/fabui-design/ui-components';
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
  imports: [CommonModule, ModelPanelComponent, ModusWcSidePanelComponent, BomPanelComponent, ModusWcFloatingToolbarComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss', './viewer-3d-formatting-fix.scss'],
})
export class Viewer3dComponent implements OnInit, AfterViewInit {
  private featureFlagsApi = inject(FeatureFlagsApi);
  private fabUi3DViewerService = inject(FabUi3DViewerService);
  private assemblyFacade = inject(AssemblyFacade);
  private viewerIntegration = inject(ViewerIntegrationService);
  
  // Feature flag for 3D viewer
  show3DViewer!: Signal<boolean>;
  @ViewChild('viewer', { read: ElementRef }) viewerElement?: ElementRef;
  @ViewChild(ModelPanelComponent) modelPanel?: ModelPanelComponent;
  @ViewChild(ModusWcSidePanelComponent) bomPanel?: ModusWcSidePanelComponent;
  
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
  
  // BOM panel state
  bomPanelOpen = signal<boolean>(false);
  bomPanelLayout = signal<PanelPosition>('right');
  
  // Track model panel width and open state for layout purposes
  modelPanelWidth = signal<number>(374); // Default width matches panel defaultWidth
  modelPanelOpen = signal<boolean>(false);
  viewerAnimationsEnabled = signal<boolean>(false); // Disabled on load, enabled after first render
  
  // Computed margin for viewer when model panel is open
  // Toolbar always overlays the viewer (no margin for toolbar)
  // Only add margin for the panel content when open
  viewerLeftMargin = computed(() => {
    if (this.modelPanelOpen()) {
      // Only panel width + small gap - toolbar overlays
      return this.modelPanelWidth() + 8;
    }
    // No margin when closed - toolbar overlays the viewer
    return 0;
  });
  
  // Top-right toolbar items (BOM button)
  topRightToolbarItems = computed<FloatingToolbarItem[]>(() => [
    {
      id: 'clipboard-planning',
      icon: 'clipboard_planning',
      label: 'Bill of Materials',
      tooltip: 'Bill of Materials',
      active: this.bomPanelOpen()
    }
  ]);
  
  /**
   * Handle top-right toolbar item click
   */
  onTopRightToolbarItemClick(item: FloatingToolbarItem): void {
    if (item.id === 'clipboard-planning') {
      this.onBomButtonClick();
    }
  }
  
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
        console.log('🌙 Updated viewer dark mode materials:', isDark);
      } catch (error) {
        console.warn('⚠️ Could not update viewer dark mode settings:', error);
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
    // Check feature flag before initializing
    if (!this.show3DViewer()) {
      return;
    }
    
    // Load saved BOM panel layout preference and map old values
    const savedLayout = localStorage.getItem('bom-panel-layout') as 'side' | 'bottom' | null;
    if (savedLayout) {
      // Map old 'side' to 'right', keep 'bottom' as is
      const mappedLayout: PanelPosition = savedLayout === 'side' ? 'right' : 'bottom';
      this.bomPanelLayout.set(mappedLayout);
      // Update localStorage with new value
      localStorage.setItem('bom-panel-layout', mappedLayout);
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
      console.log('🔧 Toolbar button clicked:', buttonId);
      
      if (buttonId === 'assembly') {
        this.onAssembliesButtonClick();
      }
    });
    
    // Listen for viewer events
    if (this.viewerElement) {
      const viewer = this.viewerElement.nativeElement;
      
      console.log('🔧 ngAfterViewInit - Setting up viewer instance capture');
      console.log('   Viewer element:', viewer);
      console.log('   Viewer tagName:', viewer.tagName);
      
      // ⭐ NEW STRATEGY: The tc-fab-viewer-3d uses LIGHT DOM, not shadow DOM!
      // Poll for the web3d-viewer element in the regular DOM
      console.log('🔍 Starting polling for viewer instance (light DOM)...');
      
      let attempts = 0;
      const maxAttempts = 300; // 30 seconds max
      const pollInterval = setInterval(() => {
        attempts++;
        
        const webComp = viewer as any;
        
        // Strategy 1: Look for web3d-viewer element in light DOM (regular children)
        const web3dElement = viewer.querySelector('web3d-viewer');
        
        if (web3dElement && !this.viewerInstance) {
          console.log(`🎯 web3d-viewer element found after ${attempts * 100}ms!`);
          
          // The web3d-viewer element itself should be the API
          if (typeof (web3dElement as any).getModels === 'function') {
            this.viewerInstance = web3dElement;
            console.log('✅ The web3d-viewer element IS the viewer API!');
            
            // Update dark mode settings now that viewer is available
            this.updateBackgroundColorFromTheme();
            
            // Check for toolbar-related properties/methods
            console.log('🔍 Checking toolbar API on viewer instance:');
            console.log('   viewer.showToolbar:', (web3dElement as any).showToolbar);
            console.log('   viewer.toolbar:', (web3dElement as any).toolbar);
            console.log('   viewer.toolbarVisible:', (web3dElement as any).toolbarVisible);
            
            // Also check the parent tc-fab-viewer-3d element
            const tcFabViewer = viewer;
            console.log('🔍 Checking toolbar API on tc-fab-viewer-3d:');
            console.log('   tcFabViewer.showToolbar:', (tcFabViewer as any).showToolbar);
            console.log('   tcFabViewer.toolbar:', (tcFabViewer as any).toolbar);
            console.log('   Attributes:', Array.from(tcFabViewer.attributes).map((a: any) => `${a.name}="${a.value}"`));
            
            // CRITICAL: Force tc-fab-viewer-3d into "loaded" state to show toolbar
            console.log('🔧 Attempting to force toolbar visibility...');
            try {
              // Try setting internal state property directly
              if ('state' in tcFabViewer) {
                (tcFabViewer as any).state = 'loaded';
                console.log('✅ Set tc-fab-viewer-3d state to "loaded"');
              }
              
              // Also try forcing showToolbar property
              (tcFabViewer as any).showToolbar = true;
              
              // Set default formatting settings for measurements using @fulcrum/lib imperial defaults
              // These match what TCWeb uses and ensure valid LengthUnit values
              const defaultFormattingSettings = {
                unitSystem: 'imperial',
                lengthUnit: 'in',
                lengthDecimals: 1,
                lengthMeasurementUnit: 'in', // ✅ Valid LengthUnit (inches)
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
              console.log('✅ Set formatting settings on tc-fab-viewer-3d (imperial defaults from @fulcrum/lib)');
              
              // Dispatch a custom event to trigger re-render
              tcFabViewer.dispatchEvent(new CustomEvent('model-loaded', { detail: { loaded: true } }));
              console.log('✅ Dispatched model-loaded event');
            } catch (err) {
              console.warn('⚠️ Could not force toolbar visibility:', err);
            }
            
            clearInterval(pollInterval);
            
            // Set up viewer integration for assembly management
            this.setupViewerIntegration();
            
            // Remove gradients from toolbar dropdowns
            this.removeToolbarGradients();
            
            // Set up observer to remove gradients from dynamically added dropdowns
            this.setupGradientRemovalObserver();
            
            // Add custom assembly button to toolbar
            // TODO: Re-enable once we have proper toolbar API for custom buttons
            // DOM manipulation breaks responsive toolbar behavior
            // this.addAssemblyButtonToToolbar();
            
            // Log models (getModels returns an array directly, not a Promise)
            try {
              const models = this.viewerInstance.getModels();
              if (models && Array.isArray(models)) {
                console.log(`📦 ${models.length} model(s) available:`, models.map((m: any) => m.modelId));
              } else {
                console.log('📦 No models loaded yet');
              }
            } catch (e) {
              console.warn('⚠️ Could not get models:', e);
            }
          } else {
            console.warn('   ⚠️ web3d-viewer element found but getModels() not available yet');
          }
        }
        
        // Strategy 2: Try to find canvas element in light DOM
        if (!this.viewerInstance) {
          const canvas = viewer.querySelector('canvas');
          if (canvas && attempts % 10 === 0) {
            console.log(`   Canvas exists at attempt ${attempts}, but web3d-viewer not ready yet...`);
          }
        }
        
        if (attempts >= maxAttempts) {
          console.error('❌ Timeout: Could not find viewer instance after 30 seconds');
          console.error('   Web component children:', Array.from(viewer.children).map((c: any) => c.tagName));
          clearInterval(pollInterval);
        }
      }, 100);
    }
  }

  onLayersButtonClick(): void {
    this.modelPanel?.toggle();
  }
  
  onBomButtonClick(): void {
    this.bomPanelOpen.update(v => !v);
  }

  onModelPanelResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    if (event.width) {
      this.modelPanelWidth.set(event.width);
    }
  }
  
  onBomLayoutToggled(layout: PanelPosition): void {
    this.bomPanelLayout.set(layout);
    // Update localStorage with new layout (keep both keys for compatibility)
    // Save layout preference - map PanelPosition to 'side' | 'bottom' for BomPanelComponent
    const bomLayout = layout === 'right' || layout === 'left' ? 'side' : 'bottom';
    localStorage.setItem('bom-panel-layout', bomLayout);
    localStorage.setItem('modus-panel-bom-panel-layout', layout);
  }
  
  onBomResizeChanged(event: { width?: number; height?: number; layout: PanelPosition }): void {
    // Update viewer dimensions based on panel resize
    // The viewer-main-area will automatically adjust due to flexbox and absolute positioning
    // This handler can be used for any additional viewer resize logic if needed
    if (this.viewerInstance && typeof this.viewerInstance.resize === 'function') {
      // Trigger viewer resize if available
      setTimeout(() => {
        try {
          this.viewerInstance.resize();
        } catch (error) {
          // Viewer resize not available or failed, ignore
        }
      }, 0);
    }
  }
  
  onBomPanelLayoutToggled(layout: 'side' | 'bottom'): void {
    // Map BomPanelComponent's 'side' | 'bottom' to PanelPosition
    const panelPosition: PanelPosition = layout === 'side' ? 'right' : 'bottom';
    this.bomPanelLayout.set(panelPosition);
    // Update localStorage
    localStorage.setItem('bom-panel-layout', layout);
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

      console.log('✅ Viewer integration set up for assembly management');
    } catch (error) {
      console.warn('⚠️ Could not set up viewer integration:', error);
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
        console.log('🔧 Found Connect toolbar, adding assembly button...');
        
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
          // Insert before settings button
          settingsButton.parentElement.insertBefore(assemblyButton, settingsButton);
          console.log('✅ Assembly button added before settings button');
        } else {
          // Append at the end
          toolbar.appendChild(assemblyButton);
          console.log('✅ Assembly button added to end of toolbar');
        }
        
        // Store reference for updating active state
        (this as any)._assemblyToolbarButton = assemblyButton;
        
      } else {
        console.warn('⚠️ Connect toolbar not found, keeping separate button');
      }
    } catch (error) {
      console.warn('⚠️ Could not add assembly button to toolbar:', error);
    }
  }

  // ============================================
  // ASSEMBLY PANEL EVENT HANDLERS
  // ============================================

  async onAssemblySelected(assemblyId: string): Promise<void> {
    // Zoom to the assembly when selected
    try {
      // Get the assembly from facade
      // For now, we'll just log
      console.log(`📍 Assembly selected: ${assemblyId}`);
      
      // In production, get assembly from state and zoom to it
      // const assembly = await this.getAssembly(assemblyId);
      // if (assembly) {
      //   await this.viewerIntegration.zoomToAssembly(assembly);
      // }
    } catch (error) {
      console.warn('⚠️ Could not zoom to assembly:', error);
    }
  }

  async onHighlightAssembly(event: { assemblyId: string; color?: string }): Promise<void> {
    try {
      // Highlight the assembly elements in the viewer
      // For now, just log
      console.log(`✨ Highlight assembly: ${event.assemblyId}`);
      
      // In production:
      // const assembly = await this.getAssembly(event.assemblyId);
      // if (assembly) {
      //   await this.viewerIntegration.highlightAssembly(assembly);
      // }
    } catch (error) {
      console.warn('⚠️ Could not highlight assembly:', error);
    }
  }

  async onIsolateAssembly(assemblyId: string): Promise<void> {
    try {
      // Isolate the assembly elements (hide everything else)
      console.log(`👁️ Isolate assembly: ${assemblyId}`);
      
      // In production:
      // const assembly = await this.getAssembly(assemblyId);
      // if (assembly) {
      //   await this.viewerIntegration.isolateAssembly(assembly);
      // }
    } catch (error) {
      console.warn('⚠️ Could not isolate assembly:', error);
    }
  }

  async onCreateAssemblyFromSelection(request: AssemblyCreateRequest): Promise<void> {
    try {
      // When a assembly is created, we can provide visual feedback
      console.log(`✅ Assembly created: ${request.name}`);
      
      // Clear selection in viewer
      if (this.viewerInstance?.clearSelection) {
        await this.viewerInstance.clearSelection();
      }
      
      // Show success animation or highlight the new assembly
      // In production, the assembly will have been created via NgRx
      // and we can highlight it once we get the assemblyId back
    } catch (error) {
      console.warn('⚠️ Error handling assembly creation:', error);
    }
  }

  /**
   * Handle model visibility change event from panel
   */
  async onModelVisibilityChanged(event: { modelId: string; visible: boolean; fileName?: string }): Promise<void> {
    console.log(`🎬 onModelVisibilityChanged START: modelId=${event.modelId}, visible=${event.visible}, fileName=${event.fileName}`);
    
    // Set loading state in the panel
    if (this.modelPanel) {
      this.modelPanel.setModelLoading(event.modelId, true);
      console.log(`✅ Loading state set to TRUE in onModelVisibilityChanged`);
    }

    // Add a small delay to allow Angular change detection to render the loader
    // This ensures the UI shows the loading state before the async operation starts
    await new Promise(resolve => setTimeout(resolve, 50));

    try {
      // Perform the load/unload operation
      console.log(`⏳ About to call setModelVisibility...`);
      await this.setModelVisibility(event.modelId, event.visible, event.fileName);
      console.log(`✅ setModelVisibility completed`);
      
      // Update visibility state in the panel after successful load/unload
      if (this.modelPanel) {
        const currentVisibility = this.modelPanel.modelVisibility();
        const newVisibility = new Map(currentVisibility);
        newVisibility.set(event.modelId, event.visible);
        this.modelPanel.modelVisibility.set(newVisibility);
      }
    } catch (error) {
      console.error(`❌ Failed to ${event.visible ? 'load' : 'unload'} model:`, error);
    } finally {
      // Clear loading state
      console.log(`🏁 Finally block: clearing loading state`);
      if (this.modelPanel) {
        this.modelPanel.setModelLoading(event.modelId, false);
        console.log(`✅ Loading state set to FALSE in finally block`);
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
      console.warn('⚠️ Viewer instance was null, attempting direct capture...');
      const webComp = this.viewerElement.nativeElement as any;
      
      // Try direct properties first
      this.viewerInstance = webComp.viewer || webComp._viewer || webComp.viewerInstance;
      console.log('   Direct properties check:', { 
        hasViewer: !!webComp.viewer, 
        has_viewer: !!webComp._viewer, 
        hasViewerInstance: !!webComp.viewerInstance 
      });
      
      // If not found, look in LIGHT DOM (not shadow DOM - tc-fab-viewer-3d doesn't use shadow DOM!)
      if (!this.viewerInstance) {
        console.log('   Looking for web3d-viewer in light DOM (tc-fab-viewer-3d children)...');
        const web3dElement = webComp.querySelector('web3d-viewer');
        console.log('   web3d-viewer element:', web3dElement);
        
        if (web3dElement) {
          console.log('   Has getModels?', typeof (web3dElement as any).getModels);
          
          if (typeof (web3dElement as any).getModels === 'function') {
            this.viewerInstance = web3dElement;
            console.log('✅ Captured viewer from light DOM web3d-viewer element!');
            
            // Update dark mode settings now that viewer is available
            this.updateBackgroundColorFromTheme();
          } else {
            console.warn('   ⚠️ web3d-viewer element found but getModels() not available yet');
            console.warn('   The viewer may still be initializing. Try clicking again in a moment.');
          }
        } else {
          console.warn('   ⚠️ No web3d-viewer element found yet');
          console.warn('   tc-fab-viewer-3d children:', Array.from(webComp.children).map((c: any) => c.tagName));
        }
      }
      
      if (this.viewerInstance) {
        console.log('✅ Successfully captured viewer instance directly!');
        
        // Update dark mode settings now that viewer is available
        this.updateBackgroundColorFromTheme();
      }
    }

    if (!this.viewerInstance) {
      console.error('❌ Viewer instance not ready. Cannot toggle model.');
      console.error('   The 3D viewer is still initializing. Please wait a few seconds and try again.');
      throw new Error('Viewer instance not ready');
    }

    console.log(`🔍 ${visible ? 'Loading' : 'Unloading'} model: "${modelId}"`);
    console.log(`   Viewer instance available:`, !!this.viewerInstance);
    console.log(`   Has unload method:`, typeof this.viewerInstance.unload);
    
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
              console.log(`🔄 Requesting TRB conversion for ${ext?.toUpperCase()} file: ${fileName}`);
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
            
            if (format) {
              console.log(`✅ Got converted TRB URL from Trimble Connect: ${modelLoadUrl.substring(0, 100)}...`);
            } else {
              console.log(`✅ Got TC download URL: ${modelLoadUrl.substring(0, 100)}...`);
            }
          } catch (downloadError: any) {
            // Check if this is a 404 for a conversion request
            if (downloadError?.status === 404 && format === 'trb') {
              console.warn(`⚠️ TRB conversion not available yet for ${fileName}, attempting to trigger conversion...`);
              
              // Try to trigger conversion
              try {
                // Get project and file info from model panel
                const project = (this.modelPanel as any)?.selectedProject?.();
                const file = (this.modelPanel as any)?.tcFiles?.()?.find((f: any) => f.id === modelId);
                
                if (!project || !file) {
                  throw new Error('Project or file information not available');
                }
                
                console.log(`🔄 Triggering conversion for ${fileName}...`);
                const fileType = fileName?.split('.').pop()?.toUpperCase() || 'this file';
                
                // Show user-friendly message
                const proceed = confirm(
                  `This ${fileType} file needs to be converted before viewing.\n\n` +
                  `This process may take a few minutes. Would you like to start the conversion now?`
                );
                
                if (!proceed) {
                  throw new Error('Conversion cancelled by user');
                }
                
                // Trigger conversion and wait
                await this.fabUi3DViewerService.convertFileToTRB(project, file);
                
                // After conversion completes, try getting the download URL again
                console.log(`✅ Conversion complete, fetching converted file...`);
                const convertedUrlResponse = await this.fabUi3DViewerService.getConnectFileDownloadUrl(modelId, format);
                modelLoadUrl = convertedUrlResponse.url;
                
                // Store TC model info
                this.loadedTCModels.set(modelId, {
                  url: modelLoadUrl,
                  fileId: modelId
                });
                
                console.log(`✅ Got converted TRB URL: ${modelLoadUrl.substring(0, 100)}...`);
              } catch (conversionError: any) {
                console.error(`❌ Conversion failed:`, conversionError);
                const fileType = fileName?.split('.').pop()?.toUpperCase() || 'this file';
                alert(
                  `Failed to convert ${fileType} file.\n\n` +
                  `Error: ${conversionError.message || 'Unknown error'}\n\n` +
                  `Please try opening this file in Trimble Connect Web first.`
                );
                throw conversionError;
              }
            } else {
              throw downloadError; // Re-throw if not a conversion 404
            }
          }
        } else {
          // Local file path (e.g., /assets/models/example.trb)
          console.log(`📥 Loading local model from path: ${modelId}`);
          modelLoadUrl = modelId;
        }
        
        // Load the model directly using viewer.load() API
        console.log(`🔧 Calling viewer.load() with URL: ${modelLoadUrl.substring(0, 100)}...`);
        
        const model = await this.viewerInstance.load(modelLoadUrl, {
          modelId: modelId,
          fitToView: true
        });
        
        console.log(`✅ Model loaded successfully:`, model);
        
        // Load assembly data for this model
        console.log(`📦 Loading assembly data for model: ${modelId}`);
        this.assemblyFacade.loadAssemblyData(modelId);
        
        // Explicitly call fitToView after model loads to ensure camera is positioned correctly
        if (this.viewerInstance.fitToView) {
          console.log(`📐 Calling fitToView() to center camera on model...`);
          await this.viewerInstance.fitToView();
          console.log(`✅ fitToView() completed`);
        }
      } else {
        // UNLOAD MODEL using viewer.unload() API
        console.log(`📤 Unloading model: "${modelId}"`);
        
        // Get currently loaded models (getModels returns an array directly, not a Promise)
        const models = this.viewerInstance.getModels();
        const nonMarkupModels = models.filter((m: any) => !m.modelId.includes('markup'));
        console.log(`📦 Currently loaded models: ${nonMarkupModels.length}`);
        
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
          console.log(`🔧 Calling viewer.unload() with modelId: "${matchingModel.modelId}"`);
          
          await this.viewerInstance.unload(matchingModel.modelId, {
            fitToView: false
          });
          
          console.log(`✅ Model unloaded successfully`);
          
          // Clean up tracking
          this.loadedTCModels.delete(modelId);
        } else {
          console.warn(`⚠️ No model found to unload with ID: ${modelId}`);
        }
      }
    } catch (error) {
      console.error(`❌ Error ${visible ? 'loading' : 'unloading'} model:`, error);
      console.error(`   Error type:`, error instanceof Error ? error.constructor.name : typeof error);
      console.error(`   Error message:`, error instanceof Error ? error.message : String(error));
      console.error(`   Stack:`, error instanceof Error ? error.stack : 'No stack trace');
      throw error; // Re-throw so parent component knows it failed
    }
  }
}
