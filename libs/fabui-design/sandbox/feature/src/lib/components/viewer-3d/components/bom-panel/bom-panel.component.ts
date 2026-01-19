import { Component, signal, computed, effect, inject, OnInit, OnDestroy, AfterViewInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcProgressComponent } from '@hcworkspace/fabui-design/ui-components';
import { ViewerIntegrationService, AssemblyFacade, BomStateService, BOMGridFilterState } from '@hcworkspace/fabui-design/shared/data-access';
import { BomGridComponent } from './bom-grid/bom-grid.component';
import { BomImportWizardComponent } from './bom-import/bom-import-wizard.component';
import { BOMItem, WorkPackage, Spool, BOMAssembly } from './bom.models';
import { getMockBOMData } from './bom-mock-database';

// Cross-window communication message types
type MessageType = 'BOM_SELECT' | 'BOM_HIGHLIGHT' | 'BOM_DATA' | 'VIEWER_READY' | 'DETACH_REQUEST' | 'ATTACH_REQUEST' | 'VIEWER_SELECTION' | 'BOM_ITEM_CLICKED';

interface WindowMessage {
  type: MessageType;
  payload?: any;
}

@Component({
  selector: 'fabui-bom-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcProgressComponent,
    BomGridComponent,
    BomImportWizardComponent,
  ],
  templateUrl: './bom-panel.component.html',
  styleUrls: ['./bom-panel.component.scss']
})
export class BomPanelComponent implements OnInit, AfterViewInit, OnDestroy {
  private viewerIntegration = inject(ViewerIntegrationService);
  private assemblyFacade = inject(AssemblyFacade);
  private bomStateService = inject(BomStateService);
  
  @ViewChild(BomImportWizardComponent) importWizard?: BomImportWizardComponent;

  // Inputs
  @Input() panelLayout: 'side' | 'bottom' = 'side';

  // Outputs for parent component communication
  @Output() itemSelected = new EventEmitter<BOMItem>();
  @Output() itemsHighlighted = new EventEmitter<string[]>();
  @Output() panelDetached = new EventEmitter<void>();
  @Output() closeRequested = new EventEmitter<void>();
  @Output() layoutToggled = new EventEmitter<'side' | 'bottom'>();

  // State
  bomItems = signal<BOMItem[]>([]);
  workPackages = signal<WorkPackage[]>([]);
  spools = signal<Spool[]>([]);
  assemblies = signal<BOMAssembly[]>([]);
  
  bomLoading = signal(false);
  bomError = signal<string | null>(null);
  selectedItem = signal<BOMItem | null>(null);
  selectedItems = signal<BOMItem[]>([]);
  isDetached = signal(false);
  autoSelectEnabled = signal(true);
  
  // Data load info
  dataLoadTime = signal<number>(0);
  itemCount = signal<number>(0);
  
  // Debug toolbar (enabled in dev for testing viewer selection)
  viewerSelectedElementIds = signal<string[]>([]);
  
  // Detached window reference
  private detachedWindow: Window | null = null;
  private messageHandlerBound = this.handleMessage.bind(this);
  
  constructor() {
    // Set up bidirectional sync with viewer in constructor
    // Subscribe to viewer selection changes through the facade
    this.assemblyFacade.selectedElementIds$
      .pipe(takeUntilDestroyed())
      .subscribe(elementIds => {
        console.log('📡 BomPanelComponent: Facade subscription fired', {
          elementIdsCount: elementIds.length,
          elementIds: elementIds.slice(0, 5),
          autoSelectEnabled: this.autoSelectEnabled()
        });
        
        // Track viewer selection for debug toolbar
        this.viewerSelectedElementIds.set(elementIds);
        
        // Sync to BomStateService for cross-window communication
        this.bomStateService.updateViewerSelection(elementIds);
        
        if (this.autoSelectEnabled()) {
          console.log('📡 BomPanelComponent: Calling onViewerSelectionChanged...');
          this.onViewerSelectionChanged(elementIds);
        } else {
          console.warn('📡 BomPanelComponent: autoSelectEnabled is FALSE, skipping onViewerSelectionChanged');
        }
      });
    
    // Subscribe to BomStateService selection changes (from other windows)
    // This handles selection sync from detached windows
    effect(() => {
      const selectedIds = this.bomStateService.selectedItemIds();
      const items = this.bomItems(); // Access bomItems to make effect reactive to data changes
      
      console.log('🔄 BomPanelComponent: Selection sync effect triggered', {
        selectedIds: selectedIds.length,
        bomItemsCount: items.length,
        isDetached: this.isDetached()
      });
      
      if (selectedIds.length > 0 && items.length > 0) {
        const matchingItems = items.filter(item => selectedIds.includes(item.id));
        console.log('🔄 BomPanelComponent: Matching items found', {
          selectedIdsCount: selectedIds.length,
          matchingItemsCount: matchingItems.length,
          selectedIds: selectedIds.slice(0, 5)
        });
        
        if (matchingItems.length > 0) {
          this.selectedItems.set(matchingItems);
        } else {
          console.warn('⚠️ BomPanelComponent: No matching items found for selected IDs', {
            selectedIds: selectedIds.slice(0, 10),
            availableItemIds: items.slice(0, 5).map(i => i.id)
          });
        }
      } else {
        if (selectedIds.length === 0) {
          console.log('🔄 BomPanelComponent: Clearing selection (no selected IDs)');
          this.selectedItems.set([]);
        } else if (items.length === 0) {
          console.warn('⚠️ BomPanelComponent: BOM items not loaded yet, cannot apply selection', {
            selectedIds: selectedIds.slice(0, 5)
          });
        }
      }
    }, { allowSignalWrites: true });
    
    // Subscribe to BomStateService viewer selection changes (from other windows)
    // When viewer selection comes from another window, update BOM selection to match
    effect(() => {
      const viewerElementIds = this.bomStateService.viewerSelectedElementIds();
      
      // Always update local viewerSelectedElementIds for the debug counter
      // This ensures the counter stays in sync across all windows
      this.viewerSelectedElementIds.set(viewerElementIds);
      
      // Only process BOM selection if we're in a detached window (main window handles viewer selection via facade)
      if (this.isDetached() && viewerElementIds.length > 0 && this.autoSelectEnabled()) {
        const items = this.bomItems();
        const matchingItems = items.filter(item => {
          if (!item.revitElementIds || item.revitElementIds.length === 0) return false;
          return item.revitElementIds.some(id => viewerElementIds.includes(id));
        });
        
        if (matchingItems.length > 0) {
          this.selectedItems.set(matchingItems);
          this.bomStateService.updateSelection(matchingItems.map(i => i.id));
        }
      } else if (this.isDetached() && viewerElementIds.length === 0) {
        // Clear selection when viewer selection is cleared
        this.selectedItems.set([]);
        this.bomStateService.updateSelection([]);
      }
    }, { allowSignalWrites: true });
    
    // Subscribe to BomStateService grid state changes (from other windows)
    // This syncs filter/sort changes across windows
    // The computed signal gridStateFromService will react to changes automatically
  }
  
  // Computed signal for grid state (reactive binding for template)
  gridStateFromService = computed(() => {
    const state = this.bomStateService.gridState();
    console.log('🔄 BomPanelComponent: Grid state computed', state);
    return state;
  });
  
  ngOnInit(): void {
    // Listen for messages from parent window (if detached) or child window (if parent)
    window.addEventListener('message', this.messageHandlerBound);
    
    // Check if this is running in a detached window
    if (window.opener) {
      this.isDetached.set(true);
      // Notify parent that we're ready
      window.opener.postMessage({ type: 'VIEWER_READY' }, '*');
      
      // Request current state from other windows via BomStateService
      // This ensures we get the latest filters/selection when opening
      setTimeout(() => {
        this.bomStateService.requestState();
      }, 500); // Small delay to ensure BroadcastChannel is ready
    }
    
    // Load initial BOM data
    this.loadBOM();
  }
  
  ngAfterViewInit(): void {
    // ViewChild is now available
    console.log('✅ BOM Panel AfterViewInit - Import wizard:', this.importWizard ? 'ready' : 'not found');
    
    // Check viewer integration status
    const viewerInstance = this.viewerIntegration.getViewerInstance();
    console.log('🎬 Viewer Integration Status:', {
      hasViewerInstance: !!viewerInstance,
      viewerType: viewerInstance?.constructor?.name || 'unknown'
    });
    
    // If no viewer instance, try to find and connect it manually
    if (!viewerInstance) {
      console.warn('⚠️ No viewer instance found, attempting manual connection...');
      this.attemptManualViewerConnection();
    }
  }
  
  /**
   * Attempt to manually find and connect the 3D viewer
   * This is a fallback if the viewer wasn't connected during initialization
   */
  private attemptManualViewerConnection(): void {
    // Try to find the web3d-viewer element
    const tcFabViewer = document.querySelector('tc-fab-viewer-3d');
    if (!tcFabViewer) {
      console.error('❌ Cannot find tc-fab-viewer-3d element');
      return;
    }
    
    const web3dViewer = tcFabViewer.querySelector('web3d-viewer');
    if (!web3dViewer) {
      console.error('❌ Cannot find web3d-viewer element inside tc-fab-viewer-3d');
      return;
    }
    
    // Check if it has the viewer API
    if (typeof (web3dViewer as any).getModels === 'function') {
      console.log('✅ Found web3d-viewer with API, connecting to ViewerIntegration...');
      this.viewerIntegration.setViewerInstance(web3dViewer, 'manual-connection');
    } else {
      console.error('❌ web3d-viewer found but getModels() not available');
    }
  }
  
  ngOnDestroy(): void {
    window.removeEventListener('message', this.messageHandlerBound);
    
    // DON'T close the detached window when the component is destroyed
    // The detached window should remain open even if the side panel is closed
    // Only close it if the user explicitly closes the main window or the detached window itself
    // if (this.detachedWindow && !this.detachedWindow.closed) {
    //   this.detachedWindow.close();
    // }
  }
  
  // Load BOM data from static mock database
  loadBOM(_itemCount?: number): void {
    this.bomLoading.set(true);
    this.bomError.set(null);
    
    const startTime = performance.now();
    
    // Simulate async loading
    setTimeout(() => {
      try {
        // Use static mock database for consistent data across all windows
        const { items, workPackages, assemblies, spools } = getMockBOMData();
        
        this.bomItems.set(items);
        this.workPackages.set(workPackages);
        this.assemblies.set(assemblies);
        this.spools.set(spools);
        this.itemCount.set(items.length);
        this.dataLoadTime.set(Math.round(performance.now() - startTime));
        
        console.log('📦 BomPanelComponent: Loaded static mock data', {
          itemCount: items.length,
          firstItemId: items[0]?.id,
          lastItemId: items[items.length - 1]?.id
        });
        
        // After BOM loads, check if there's a pending selection from BomStateService
        // This handles the case where selection broadcast arrived before data loaded
        setTimeout(() => {
          const selectedIds = this.bomStateService.selectedItemIds();
          if (selectedIds.length > 0 && items.length > 0) {
            const matchingItems = items.filter(item => selectedIds.includes(item.id));
            if (matchingItems.length > 0) {
              console.log('🔄 BomPanelComponent: Re-applying selection after BOM load', {
                selectedIdsCount: selectedIds.length,
                matchingItemsCount: matchingItems.length
              });
              this.selectedItems.set(matchingItems);
            }
          }
        }, 100);
        
        this.bomLoading.set(false);
        
        // Send data to detached window if it exists
        if (this.detachedWindow && !this.detachedWindow.closed) {
          this.sendMessage('BOM_DATA', { items, workPackages, assemblies, spools });
        }
      } catch (error) {
        this.bomError.set('Failed to load BOM data');
        this.bomLoading.set(false);
        console.error('BOM load error:', error);
      }
    }, 200); // Small delay to show loading state
  }
  
  // Handle item selection from grid
  onItemSelected(item: BOMItem): void {
    console.log('📋 BOM Item Selected:', {
      id: item.id,
      partNumber: item.partNumber,
      name: item.name,
      revitElementIds: item.revitElementIds,
      autoSelectEnabled: this.autoSelectEnabled()
    });
    
    this.selectedItem.set(item);
    this.itemSelected.emit(item);
    
    // Auto-select in 3D viewer if enabled
    if (this.autoSelectEnabled() && item.revitElementIds?.length) {
      console.log('✅ Auto-select is enabled, highlighting elements...');
      this.highlightElementsIn3D(item.revitElementIds);
    } else {
      if (!this.autoSelectEnabled()) {
        console.log('⚠️ Auto-select is disabled');
      }
      if (!item.revitElementIds?.length) {
        console.log('⚠️ No revitElementIds found for item');
      }
    }
    
    // Send message to detached window or parent
    this.sendMessage('BOM_SELECT', { 
      itemId: item.id, 
      elementIds: item.revitElementIds || [] 
    });
  }
  
  // Handle multiple items selection
  onItemsSelected(items: BOMItem[]): void {
    this.selectedItems.set(items);
    
    // Sync selection to BomStateService for cross-window communication
    const itemIds = items.map(item => item.id);
    this.bomStateService.updateSelection(itemIds);
    
    // Collect all element IDs from selected items
    if (this.autoSelectEnabled() && items.length > 0) {
      const elementIds: string[] = [];
      items.forEach(item => {
        if (item.revitElementIds) {
          elementIds.push(...item.revitElementIds);
        }
      });
      if (elementIds.length > 0) {
        this.highlightElementsIn3D(elementIds);
        this.itemsHighlighted.emit(elementIds);
      }
    }
  }
  
  // Toggle auto-select
  onAutoSelectToggled(enabled: boolean): void {
    this.autoSelectEnabled.set(enabled);
  }
  
  // Handle grid state changes from BomGridComponent
  onGridStateChanged(state: BOMGridFilterState): void {
    console.log('📥 BomPanelComponent: Grid state changed from grid', state);
    // Sync to BomStateService for cross-window communication
    this.bomStateService.updateGridState(state);
  }
  
  // Handle export request
  onExportRequested(format: 'csv' | 'excel'): void {
    const items = this.bomItems();
    
    if (format === 'csv') {
      this.exportToCSV(items);
    } else if (format === 'excel') {
      this.exportToExcel(items);
    }
  }
  
  // Handle create assembly request
  onCreateAssemblyRequested(items: BOMItem[]): void {
    console.log('Create assembly from items:', items);
    // TODO: Implement assembly creation dialog
    alert(`Create assembly from ${items.length} selected items`);
  }
  
  // Handle create work package request
  onCreateWorkPackageRequested(items: BOMItem[]): void {
    console.log('Create work package from items:', items);
    // TODO: Implement work package creation dialog
    alert(`Create work package from ${items.length} selected items`);
  }
  
  // Highlight elements in the 3D viewer
  private highlightElementsIn3D(elementIds: string[]): void {
    console.log('🎯 BOM → Viewer: Highlighting', elementIds.length, 'elements:', elementIds);
    
    if (elementIds.length === 0) {
      console.warn('⚠️ No element IDs to highlight');
      return;
    }
    
    // Use the ViewerIntegrationService to highlight elements
    this.viewerIntegration.highlightElements(elementIds, '#0063a3'); // Modus primary blue
  }
  
  // Isolate elements in 3D viewer
  isolateSelectedInViewer(): void {
    const items = this.selectedItems();
    if (items.length === 0) return;
    
    const elementIds: string[] = [];
    items.forEach(item => {
      if (item.revitElementIds) {
        elementIds.push(...item.revitElementIds);
      }
    });
    
    if (elementIds.length > 0) {
      this.viewerIntegration.isolateElements(elementIds);
    }
  }
  
  // Show all elements in viewer
  showAllInViewer(): void {
    this.viewerIntegration.showAllElements();
  }
  
  // Zoom to selected in viewer
  zoomToSelectedInViewer(): void {
    const items = this.selectedItems();
    if (items.length === 0) return;
    
    const elementIds: string[] = [];
    items.forEach(item => {
      if (item.revitElementIds) {
        elementIds.push(...item.revitElementIds);
      }
    });
    
    if (elementIds.length > 0) {
      this.viewerIntegration.zoomToElements(elementIds);
    }
  }
  
  // Handle detach button click
  onDetachClick(event: CustomEvent): void {
    // Prevent any default behavior
    if (event && event.detail && event.detail.originalEvent) {
      event.detail.originalEvent.preventDefault();
      event.detail.originalEvent.stopPropagation();
    }
    event.stopPropagation();
    event.preventDefault();
    
    // Call detach panel immediately (must be synchronous for popup blockers)
    this.detachPanel();
  }

  // Detach BOM panel to a new window
  detachPanel(): void {
    if (this.isDetached()) return;
    
    // Emit panelDetached event BEFORE opening the window so the side panel closes immediately
    this.panelDetached.emit();
    
    const width = Math.min(1400, window.screen.availWidth * 0.7);
    const height = Math.min(900, window.screen.availHeight * 0.8);
    const left = Math.max(0, (window.screen.availWidth - width) / 2);
    const top = Math.max(0, (window.screen.availHeight - height) / 2);
    
    // Use absolute URL with query params that the detached page component expects
    const baseUrl = window.location.origin;
    const detachedUrl = `${baseUrl}/bom-detached?detached=true&panel=bom`;
    
    console.log('🚀 Opening detached window:', detachedUrl);
    
    const features = [
      `width=${width}`,
      `height=${height}`,
      `left=${left}`,
      `top=${top}`,
      'menubar=no',
      'toolbar=no',
      'location=no',
      'status=yes',
      'resizable=yes',
      'scrollbars=yes'
    ].join(',');
    
    // Open window synchronously (must be called directly from user interaction)
    this.detachedWindow = window.open(
      detachedUrl,
      'BOM_Panel',
      features
    );
    
    if (!this.detachedWindow || this.detachedWindow.closed || typeof this.detachedWindow.closed === 'undefined') {
      // Popup was blocked - show error
      console.error('❌ Failed to open detached window (popup blocked?)');
      alert('Failed to open detached window. Please allow popups for this site.');
      return;
    }
    
    console.log('✅ Detached window opened successfully');
    
    // Focus the new window
    this.detachedWindow.focus();
    
    // Broadcast full state to the new window via BomStateService
    // The detached window will receive this via BroadcastChannel
    setTimeout(() => {
      this.bomStateService.broadcastFullState();
    }, 500); // Small delay to ensure BroadcastChannel is ready in new window
    
    // Send initial data once window loads (legacy postMessage - keep for compatibility)
    this.detachedWindow.addEventListener('load', () => {
      console.log('📦 Sending BOM data to detached window');
      this.sendMessage('BOM_DATA', { 
        items: this.bomItems(),
        workPackages: this.workPackages(),
        assemblies: this.assemblies(),
        spools: this.spools()
      });
    });
    
    // Set up a listener for when the window closes
    const checkClosed = setInterval(() => {
      if (this.detachedWindow?.closed) {
        console.log('🔴 Detached window was closed');
        this.detachedWindow = null;
        this.isDetached.set(false);
        clearInterval(checkClosed);
      }
    }, 1000);
  }
  
  // Attach BOM panel back to main viewer
  attachPanel(): void {
    if (window.opener) {
      window.opener.postMessage({ type: 'ATTACH_REQUEST' }, '*');
      window.close();
    }
  }
  
  // Close panel (for side panel mode)
  closePanel(): void {
    this.closeRequested.emit();
  }
  
  // Toggle panel layout between side and bottom
  toggleLayout(): void {
    const newLayout = this.panelLayout === 'side' ? 'bottom' : 'side';
    this.layoutToggled.emit(newLayout);
  }
  
  // Handle messages from other windows
  private handleMessage(event: MessageEvent<WindowMessage>): void {
    if (!event.data || !event.data.type) return;
    
    const { type, payload } = event.data;
    
    switch (type) {
      case 'BOM_DATA':
        if (payload.items) this.bomItems.set(payload.items);
        if (payload.workPackages) this.workPackages.set(payload.workPackages);
        if (payload.assemblies) this.assemblies.set(payload.assemblies);
        if (payload.spools) this.spools.set(payload.spools);
        break;
        
      case 'BOM_SELECT':
        // Handle selection from other window
        if (payload.itemIds) {
          const items = this.bomItems().filter(i => payload.itemIds.includes(i.id));
          if (items.length > 0) {
            this.selectedItems.set(items);
          }
        }
        break;
      
      case 'VIEWER_SELECTION':
        // Handle viewer selection update from main window (for detached window)
        if (this.isDetached() && payload.elementIds) {
          this.onViewerSelectionChanged(payload.elementIds);
        }
        break;
      
      case 'BOM_ITEM_CLICKED':
        // Handle BOM item click from detached window (for main window)
        if (!this.isDetached() && payload.elementIds) {
          this.highlightElementsIn3D(payload.elementIds);
        }
        break;
        
      case 'BOM_HIGHLIGHT':
        // Handle highlight request from viewer
        break;
        
      case 'VIEWER_READY':
        if (this.detachedWindow) {
          this.sendMessage('BOM_DATA', { 
            items: this.bomItems(),
            workPackages: this.workPackages(),
            assemblies: this.assemblies(),
            spools: this.spools()
          });
        }
        break;
        
      case 'DETACH_REQUEST':
        this.detachPanel();
        break;
        
      case 'ATTACH_REQUEST':
        if (this.detachedWindow) {
          this.detachedWindow.close();
          this.detachedWindow = null;
        }
        break;
    }
  }
  
  // Send message to detached window or parent
  private sendMessage(type: MessageType, payload?: any): void {
    const message: WindowMessage = { type, payload };
    
    if (this.detachedWindow && !this.detachedWindow.closed) {
      this.detachedWindow.postMessage(message, '*');
    } else if (window.opener) {
      window.opener.postMessage(message, '*');
    }
  }
  
  // Export to CSV
  private exportToCSV(items: BOMItem[]): void {
    const headers = [
      'Part Number', 'Name', 'Category', 'Family', 'Size', 
      'Length', 'Quantity', 'Unit Weight', 'Total Weight', 
      'Work Package', 'Assembly', 'Status', 'Material'
    ];
    
    const rows = items.map(item => [
      item.partNumber,
      item.name,
      item.category,
      item.familyName,
      item.size || '-',
      item.length ? `${item.length}'` : '-',
      item.quantity.toString(),
      item.weight ? `${item.weight.toFixed(2)} lb` : '-',
      item.totalWeight ? `${item.totalWeight.toFixed(2)} lb` : '-',
      item.workPackageName || '-',
      item.spoolName || '-',
      item.status,
      (item.properties['material'] as string) || '-'
    ]);
    
    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    this.downloadFile(csv, 'text/csv', `bom-export-${new Date().toISOString().split('T')[0]}.csv`);
  }
  
  // Export to Excel (simple CSV for now, could use xlsx library)
  private exportToExcel(items: BOMItem[]): void {
    // For now, use CSV format with .xlsx extension
    // In production, use a library like xlsx or exceljs
    this.exportToCSV(items);
  }
  
  // Download file helper
  private downloadFile(content: string, mimeType: string, fileName: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);
  }
  
  // Reload with different item count
  reloadWithCount(count: number): void {
    this.loadBOM(count);
  }
  
  // ============================================================================
  // Import Functions
  // ============================================================================
  
  // Open import wizard
  openImportWizard(): void {
    console.log('📥 Opening import wizard...', this.importWizard ? 'Wizard ready' : 'Wizard NOT READY');
    
    if (!this.importWizard) {
      console.error('❌ Import wizard component not found! ViewChild may not be initialized yet.');
      // Try again after a short delay
      setTimeout(() => {
        console.log('🔄 Retrying import wizard open...');
        if (this.importWizard) {
          this.importWizard.open();
        } else {
          console.error('❌ Import wizard still not available');
          alert('Import wizard failed to initialize. Please try refreshing the page.');
        }
      }, 100);
      return;
    }
    
    this.importWizard.open();
  }
  
  // Handle import completion
  onImportComplete(items: BOMItem[]): void {
    // Merge imported items with existing items
    const existing = this.bomItems();
    const merged = [...existing, ...items];
    this.bomItems.set(merged);
    this.itemCount.set(merged.length);
    
    console.log(`Imported ${items.length} items. Total: ${merged.length}`);
  }
  
  // ============================================================================
  // Viewer Bidirectional Sync
  // ============================================================================
  
  // Handle selection changes from the viewer
  private onViewerSelectionChanged(elementIds: string[]): void {
    console.log('🔄 BomPanelComponent: onViewerSelectionChanged called', {
      elementIdsCount: elementIds.length,
      elementIds: elementIds.slice(0, 5),
      isDetached: this.isDetached(),
      autoSelectEnabled: this.autoSelectEnabled()
    });
    
    if (elementIds.length === 0) {
      // Clear BOM selection when viewer selection is cleared
      console.log('🔄 BomPanelComponent: Clearing selection (empty elementIds)');
      this.selectedItems.set([]);
      this.bomStateService.updateSelection([]);
      
      // Forward to detached window if open (legacy postMessage - keep for compatibility)
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('VIEWER_SELECTION', { elementIds: [] });
      }
      return;
    }
    
    // Find BOM items that match the selected element IDs
    const items = this.bomItems();
    console.log('🔄 BomPanelComponent: Searching for matching BOM items', {
      bomItemsCount: items.length,
      elementIdsCount: elementIds.length
    });
    
    const matchingItems = items.filter(item => {
      if (!item.revitElementIds || item.revitElementIds.length === 0) return false;
      return item.revitElementIds.some(id => elementIds.includes(id));
    });
    
    console.log('🔄 BomPanelComponent: Matching items found', {
      matchingCount: matchingItems.length,
      itemIds: matchingItems.map(i => i.id).slice(0, 5)
    });
    
    if (matchingItems.length > 0) {
      this.selectedItems.set(matchingItems);
      const itemIds = matchingItems.map(i => i.id);
      
      console.log('📤 BomPanelComponent: Updating BomStateService with selection', {
        itemIdsCount: itemIds.length,
        itemIds: itemIds.slice(0, 5)
      });
      this.bomStateService.updateSelection(itemIds);
      
      console.log(`🔄 Viewer selection synced to BOM: ${matchingItems.length} items selected`);
      
      // Forward viewer selection to detached window if open (legacy postMessage - keep for compatibility)
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('VIEWER_SELECTION', { 
          elementIds,
          itemIds,
        });
      }
    } else {
      console.log(`🔄 Viewer selection has no matching BOM items (${elementIds.length} elements selected)`);
      
      // Still forward to detached window to clear selection there (legacy postMessage)
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('VIEWER_SELECTION', { elementIds });
      }
    }
  }
  
  /**
   * Handle BOM item click - highlight in viewer and sync to other windows
   */
  onItemClick(item: BOMItem): void {
    this.selectedItem.set(item);
    this.itemSelected.emit(item);
    
    // Highlight in 3D viewer if we have element IDs
    const elementIds = item.revitElementIds || [];
    if (elementIds.length > 0) {
      // If we're the main window, highlight in viewer
      if (!this.isDetached()) {
        this.highlightElementsIn3D(elementIds);
      }
      // If we're the detached window, send message to main window to highlight
      else if (window.opener) {
        window.opener.postMessage({ 
          type: 'BOM_ITEM_CLICKED', 
          payload: { elementIds, itemId: item.id }
        }, '*');
      }
      
      // Sync to detached window if we're the main window
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('BOM_SELECT', {
          itemIds: [item.id],
          elementIds,
        });
      }
    }
  }
  
  // ============================================================================
  // Viewer Element Linking (for testing)
  // ============================================================================
  
  /**
   * Link currently selected viewer elements to currently selected BOM items
   * This maps real 3D viewer element IDs to BOM items for testing the integration
   */
  linkViewerElementsToBomItems(): void {
    const viewerElementIds = this.viewerSelectedElementIds();
    const selectedBomItems = this.selectedItems();
    
    if (viewerElementIds.length === 0 || selectedBomItems.length === 0) {
      console.warn('⚠️ Cannot link: Need both viewer elements and BOM items selected');
      return;
    }
    
    console.log('🔗 Linking viewer elements to BOM items', {
      viewerElementIds,
      bomItemIds: selectedBomItems.map(i => i.id)
    });
    
    // Distribute viewer elements across selected BOM items
    const elementsPerItem = Math.ceil(viewerElementIds.length / selectedBomItems.length);
    
    // Update each selected BOM item with viewer element IDs
    const updatedItems = this.bomItems().map(item => {
      const selectedIndex = selectedBomItems.findIndex(s => s.id === item.id);
      if (selectedIndex === -1) {
        return item; // Not selected, keep as is
      }
      
      // Calculate which viewer elements go to this item
      const startIdx = selectedIndex * elementsPerItem;
      const endIdx = Math.min(startIdx + elementsPerItem, viewerElementIds.length);
      const assignedElementIds = viewerElementIds.slice(startIdx, endIdx);
      
      console.log(`🔗 Assigning ${assignedElementIds.length} elements to ${item.partNumber}:`, assignedElementIds);
      
      return {
        ...item,
        revitElementIds: assignedElementIds
      };
    });
    
    // Update the BOM items
    this.bomItems.set(updatedItems);
    
    // Clear selections after linking
    this.selectedItems.set([]);
    this.assemblyFacade.setSelectedElements([]);
    
    console.log('✅ Linked viewer elements to BOM items. Now select elements in the viewer to test!');
    
    // Show success feedback
    alert(`Linked ${viewerElementIds.length} viewer elements to ${selectedBomItems.length} BOM items.\n\nNow try selecting elements in the 3D viewer - the matching BOM items should auto-select!`);
  }
  
  /**
   * Clear all selections (BOM and viewer)
   */
  clearAllSelections(): void {
    this.selectedItems.set([]);
    this.assemblyFacade.setSelectedElements([]);
    this.bomStateService.updateSelection([]);
    this.bomStateService.updateViewerSelection([]);
    console.log('🧹 Cleared all selections');
  }
  
  /**
   * Simulate viewer selection using the revitElementIds from selected BOM items
   * This allows testing the viewer-to-BOM sync without an actual 3D viewer
   */
  simulateViewerSelectionFromBom(): void {
    const selectedBomItems = this.selectedItems();
    
    if (selectedBomItems.length === 0) {
      console.warn('⚠️ No BOM items selected to simulate viewer selection');
      return;
    }
    
    // Collect all revitElementIds from selected BOM items
    const elementIds: string[] = [];
    selectedBomItems.forEach(item => {
      if (item.revitElementIds && item.revitElementIds.length > 0) {
        elementIds.push(...item.revitElementIds);
      }
    });
    
    if (elementIds.length === 0) {
      console.warn('⚠️ Selected BOM items have no revitElementIds - cannot simulate viewer selection');
      alert('Selected BOM items have no linked viewer elements.\n\nTry linking some viewer elements first, or select items that already have revitElementIds.');
      return;
    }
    
    console.log('🎯 Simulating viewer selection from BOM items', {
      bomItemCount: selectedBomItems.length,
      elementIds: elementIds,
      bomItemIds: selectedBomItems.map(i => i.id),
      autoSelectEnabled: this.autoSelectEnabled()
    });
    
    // Store the item IDs we expect to be re-selected
    const expectedItemIds = selectedBomItems.map(i => i.id);
    
    // Clear BOM selection first (so we can see the round-trip)
    this.selectedItems.set([]);
    this.bomStateService.updateSelection([]);
    
    console.log('🔄 Cleared BOM selection, now dispatching viewer selection...');
    
    // Dispatch to facade - this simulates the 3D viewer selection
    // The subscription to assemblyFacade.selectedElementIds$ will pick this up
    // and call onViewerSelectionChanged, which will re-select the matching BOM items
    this.assemblyFacade.setSelectedElements(elementIds);
    
    // Check after a delay if selection happened
    setTimeout(() => {
      const currentSelection = this.selectedItems();
      console.log('🔍 Post-simulation check:', {
        expectedItemIds,
        actualSelectedIds: currentSelection.map(i => i.id),
        viewerElementIds: this.viewerSelectedElementIds(),
        autoSelectEnabled: this.autoSelectEnabled()
      });
      
      if (currentSelection.length === 0) {
        console.warn('⚠️ Selection did not round-trip. Check if autoSelectEnabled is true.');
      }
    }, 500);
    
    console.log('✅ Simulated viewer selection dispatched');
  }
}
