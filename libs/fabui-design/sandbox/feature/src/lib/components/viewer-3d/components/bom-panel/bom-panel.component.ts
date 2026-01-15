import { Component, signal, computed, inject, OnInit, OnDestroy, AfterViewInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ModusWcButtonComponent, ModusWcBadgeComponent, ModusWcProgressComponent } from '@hcworkspace/fabui-design/ui-components';
import { ViewerIntegrationService, AssemblyFacade } from '@hcworkspace/fabui-design/shared/data-access';
import { BomGridComponent } from './bom-grid/bom-grid.component';
import { BomImportWizardComponent } from './bom-import/bom-import-wizard.component';
import { BOMItem, WorkPackage, Spool, BOMAssembly } from './bom.models';
import { generateMockBOMData } from './bom-mock-data';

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
  
  // Detached window reference
  private detachedWindow: Window | null = null;
  private messageHandlerBound = this.handleMessage.bind(this);
  
  constructor() {
    // Set up bidirectional sync with viewer in constructor
    // Subscribe to viewer selection changes through the facade
    this.assemblyFacade.selectedElementIds$
      .pipe(takeUntilDestroyed())
      .subscribe(elementIds => {
        if (this.autoSelectEnabled()) {
          this.onViewerSelectionChanged(elementIds);
        }
      });
  }
  
  ngOnInit(): void {
    // Listen for messages from parent window (if detached) or child window (if parent)
    window.addEventListener('message', this.messageHandlerBound);
    
    // Check if this is running in a detached window
    if (window.opener) {
      this.isDetached.set(true);
      // Notify parent that we're ready
      window.opener.postMessage({ type: 'VIEWER_READY' }, '*');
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
  
  // Load BOM data
  loadBOM(itemCount: number = 1000): void {
    this.bomLoading.set(true);
    this.bomError.set(null);
    
    const startTime = performance.now();
    
    // Simulate async loading
    setTimeout(() => {
      try {
        const { items, workPackages, assemblies, spools } = generateMockBOMData(itemCount);
        
        this.bomItems.set(items);
        this.workPackages.set(workPackages);
        this.assemblies.set(assemblies);
        this.spools.set(spools);
        this.itemCount.set(items.length);
        this.dataLoadTime.set(Math.round(performance.now() - startTime));
        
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
    
    // Send initial data once window loads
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
    if (elementIds.length === 0) {
      // Clear BOM selection when viewer selection is cleared
      this.selectedItems.set([]);
      
      // Forward to detached window if open
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('VIEWER_SELECTION', { elementIds: [] });
      }
      return;
    }
    
    // Find BOM items that match the selected element IDs
    const items = this.bomItems();
    const matchingItems = items.filter(item => {
      if (!item.revitElementIds || item.revitElementIds.length === 0) return false;
      return item.revitElementIds.some(id => elementIds.includes(id));
    });
    
    if (matchingItems.length > 0) {
      this.selectedItems.set(matchingItems);
      console.log(`🔄 Viewer selection synced to BOM: ${matchingItems.length} items selected`);
      
      // Forward viewer selection to detached window if open
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('VIEWER_SELECTION', { 
          elementIds,
          itemIds: matchingItems.map(i => i.id),
        });
      }
    } else {
      console.log(`🔄 Viewer selection has no matching BOM items (${elementIds.length} elements selected)`);
      
      // Still forward to detached window to clear selection there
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
}
