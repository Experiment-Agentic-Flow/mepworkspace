import {
  ChangeDetectionStrategy,
  Component,
  signal,
  computed,
  effect,
  inject,
  input,
  output,
  OnInit,
  OnDestroy,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ModusWcButtonComponent,
  ModusWcBadgeComponent,
  ModusWcProgressComponent,
  ModusWcIconComponent,
  ModusWcTooltipComponent,
} from '@hcworkspace/fabui-design/ui-components';
import {
  ViewerIntegrationService,
  AssemblyFacade,
  BomStateService,
  BOMGridFilterState,
} from '@hcworkspace/fabui-design/shared/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BomGridComponent } from './bom-grid/bom-grid.component';
import { BOMItem, WorkPackage, Spool, BOMAssembly } from './bom.models';
import { getMockBOMData } from './bom-mock-database';
import {
  buildBomCsv,
  buildDetachedWindowConfig,
  downloadTextFile,
  getElementIdsFromBomItems,
  tryInvokeViewerSelectionHost,
} from './bom-panel.utils';

// Cross-window communication message types
const FABUI_DESIGN_SESSION_TOKEN_KEY = 'fabui_design_session_token';
const FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY = 'fabui_design_session_token_handoff';
const SESSION_TOKEN_HANDOFF_TTL_MS = 30000;

type MessageType =
  | 'BOM_SELECT'
  | 'BOM_HIGHLIGHT'
  | 'BOM_DATA'
  | 'VIEWER_READY'
  | 'DETACH_REQUEST'
  | 'ATTACH_REQUEST'
  | 'VIEWER_SELECTION'
  | 'BOM_ITEM_CLICKED';

interface WindowMessagePayload {
  items?: BOMItem[];
  workPackages?: WorkPackage[];
  assemblies?: BOMAssembly[];
  spools?: Spool[];
  itemId?: string;
  itemIds?: string[];
  elementIds?: string[];
}

interface WindowMessage {
  type: MessageType;
  payload?: WindowMessagePayload;
}

type ViewerHostElement = Element & Record<string, unknown>;
type ViewerApiElement = Element & { getModels?: () => unknown };

@Component({
  selector: 'fabui-bom-panel',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcButtonComponent,
    ModusWcBadgeComponent,
    ModusWcProgressComponent,
    ModusWcIconComponent,
    ModusWcTooltipComponent,
    BomGridComponent,
  ],
  templateUrl: './bom-panel.component.html',
  styleUrls: ['./bom-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BomPanelComponent implements OnInit, AfterViewInit, OnDestroy {
  private viewerIntegration = inject(ViewerIntegrationService);
  private assemblyFacade = inject(AssemblyFacade);
  private bomStateService = inject(BomStateService);
  private toastService = inject(MepToastService);

  // Inputs
  panelLayout = input<'side' | 'bottom'>('side');

  // Outputs for parent component communication
  itemSelected = output<BOMItem>();
  itemsHighlighted = output<string[]>();
  panelDetached = output<void>();
  closeRequested = output<void>();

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

  // Input to control whether to show header (when embedded in model panel, header is handled by parent)
  showHeader = input<boolean>(true);

  /** When set, only BOM items belonging to this mock assembly ID are shown. */
  filterAssemblyId = input<string | null>(null);

  /** When set, only BOM items belonging to this mock work package ID are shown. */
  filterWorkPackageId = input<string | null>(null);

  // Data load info
  dataLoadTime = signal<number>(0);
  itemCount = signal<number>(0);

  // Debug toolbar (enabled in dev for testing viewer selection)
  viewerSelectedElementIds = signal<string[]>([]);

  // Guard to prevent infinite selection sync loops between BOM and viewer
  private isUpdatingFromBom = false;

  // Detached window reference
  private detachedWindow: Window | null = null;
  private messageHandlerBound = this.handleMessage.bind(this);

  constructor() {
    // Set up bidirectional sync with viewer in constructor
    // Subscribe to viewer selection changes through the facade
    this.assemblyFacade.selectedElementIds$.pipe(takeUntilDestroyed()).subscribe((elementIds) => {
      // Track viewer selection for debug toolbar
      this.viewerSelectedElementIds.set(elementIds);

      // Sync to BomStateService for cross-window communication
      this.bomStateService.updateViewerSelection(elementIds);

      // Skip BOM selection update if this was triggered by BOM selection (prevent loop)
      if (this.isUpdatingFromBom) {
        return;
      }

      if (this.autoSelectEnabled()) {
        this.onViewerSelectionChanged(elementIds);
      }
    });

    // Subscribe to BomStateService selection changes (from other windows)
    // This handles selection sync from detached windows
    effect(() => {
      const selectedIds = this.bomStateService.selectedItemIds();
      const items = this.bomItems(); // Access bomItems to make effect reactive to data changes

      if (selectedIds.length > 0 && items.length > 0) {
        const matchingItems = items.filter((item) => selectedIds.includes(item.id));
        if (matchingItems.length > 0) {
          this.selectedItems.set(matchingItems);
        }
      } else if (selectedIds.length === 0) {
        this.selectedItems.set([]);
      }
    });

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
        const matchingItems = items.filter((item) => {
          if (!item.revitElementIds || item.revitElementIds.length === 0) return false;
          return item.revitElementIds.some((id) => viewerElementIds.includes(id));
        });

        if (matchingItems.length > 0) {
          this.selectedItems.set(matchingItems);
          this.bomStateService.updateSelection(matchingItems.map((i) => i.id));
        }
      } else if (this.isDetached() && viewerElementIds.length === 0) {
        // Clear selection when viewer selection is cleared
        this.selectedItems.set([]);
        this.bomStateService.updateSelection([]);
      }
    });

    // Subscribe to BomStateService grid state changes (from other windows)
    // This syncs filter/sort changes across windows
    // The computed signal gridStateFromService will react to changes automatically
  }

  // Computed signal for grid state (reactive binding for template)
  gridStateFromService = computed(() => this.bomStateService.gridState());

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
    // Check viewer integration status
    const viewerInstance = this.viewerIntegration.getViewerInstance();

    // If no viewer instance, try to find and connect it manually
    if (!viewerInstance) {
      this.attemptManualViewerConnection();
    }
  }

  /**
   * Attempt to manually find and connect the 3D viewer
   * This is a fallback if the viewer wasn't connected during initialization
   */
  private attemptManualViewerConnection(): void {
    // Try to find the web3d-viewer element
    const tcFabViewer = document.querySelector('tc-fab-viewer-3d') as ViewerHostElement | null;
    if (!tcFabViewer) {
      return;
    }

    const web3dViewer = tcFabViewer.querySelector('web3d-viewer') as ViewerApiElement | null;
    if (!web3dViewer) {
      return;
    }

    // Check if it has the viewer API
    if (typeof web3dViewer.getModels === 'function') {
      this.viewerIntegration.setViewerInstance(web3dViewer, 'manual-connection');
    }
  }

  /**
   * Get the tc-fab-viewer-3d element for direct API access
   */
  private getTcFabViewer(): ViewerHostElement | null {
    return document.querySelector('tc-fab-viewer-3d') as ViewerHostElement | null;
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
        const { items: allItems, workPackages, assemblies, spools } = getMockBOMData();

        let items = allItems;
        const filterAssemblyId = this.filterAssemblyId();
        const filterWorkPackageId = this.filterWorkPackageId();
        if (filterAssemblyId) {
          items = allItems.filter((i) => i.assemblyId === filterAssemblyId);
        } else if (filterWorkPackageId) {
          items = allItems.filter((i) => i.workPackageId === filterWorkPackageId);
        }

        this.bomItems.set(items);
        this.workPackages.set(workPackages);
        this.assemblies.set(assemblies);
        this.spools.set(spools);
        this.itemCount.set(items.length);
        this.dataLoadTime.set(Math.round(performance.now() - startTime));

        // After BOM loads, check if there's a pending selection from BomStateService
        // This handles the case where selection broadcast arrived before data loaded
        setTimeout(() => {
          const selectedIds = this.bomStateService.selectedItemIds();
          if (selectedIds.length > 0 && items.length > 0) {
            const matchingItems = items.filter((item) => selectedIds.includes(item.id));
            if (matchingItems.length > 0) {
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
        this.toastService.warning('BOM load failed. Please retry.');
      }
    }, 200); // Small delay to show loading state
  }

  // Handle item selection from grid
  onItemSelected(item: BOMItem): void {
    this.selectedItem.set(item);
    this.itemSelected.emit(item);

    // Sync select in 3D viewer if enabled
    if (this.autoSelectEnabled() && item.revitElementIds?.length) {
      this.highlightElementsIn3D(item.revitElementIds);
    }

    // Send message to detached window or parent
    this.sendMessage('BOM_SELECT', {
      itemId: item.id,
      elementIds: item.revitElementIds || [],
    });
  }

  // Handle multiple items selection
  onItemsSelected(items: BOMItem[]): void {
    this.selectedItems.set(items);

    // Sync selection to BomStateService for cross-window communication
    const itemIds = items.map((item) => item.id);
    this.bomStateService.updateSelection(itemIds);

    // Set guard to prevent infinite loop when viewer selection triggers back
    this.isUpdatingFromBom = true;

    // Sync selection to 3D viewer
    if (items.length > 0) {
      this.selectInViewer(items);
    } else {
      // Clear viewer selection when BOM selection is cleared
      this.assemblyFacade.setSelectedElements([]);
    }

    // Reset guard after a short delay to allow viewer events to settle
    setTimeout(() => {
      this.isUpdatingFromBom = false;
    }, 100);
  }

  /**
   * Select elements in the 3D viewer based on BOM items
   * Uses real element IDs if available, otherwise tries to get random elements from the viewer
   */
  private async selectInViewer(items: BOMItem[]): Promise<void> {
    // First, try to use real element IDs from the BOM items
    let elementIds: string[] = [];
    items.forEach((item) => {
      if (item.revitElementIds) {
        elementIds.push(...item.revitElementIds);
      }
    });

    // If we have real element IDs, use them
    if (elementIds.length > 0) {
      this.assemblyFacade.setSelectedElements(elementIds);

      // Try multiple selection approaches
      // Method 1: Try selectElementsInViewer (standard API approach)
      let success = await this.viewerIntegration.selectElementsInViewer(elementIds);

      if (!success) {
        // Method 2: Try simulateViewerSelection (workaround approach)
        success = await this.viewerIntegration.simulateViewerSelection(elementIds);
      }

      if (!success && this.autoSelectEnabled()) {
        // Method 3: Try highlighting as fallback
        this.highlightElementsIn3D(elementIds);
      }

      this.itemsHighlighted.emit(elementIds);
      return;
    }

    // FAKE MODE: Try to get available elements from the viewer and select some
    const availableIds = await this.viewerIntegration.getAvailableElementIds();

    if (availableIds.length > 0) {
      // Select a proportional number of random elements
      const numToSelect = Math.min(items.length * 2, availableIds.length, 10);

      // Use a hash of BOM item IDs for consistent "random" selection
      const hash = items
        .map((i) => i.id)
        .join('')
        .split('')
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const startIndex = hash % availableIds.length;

      const selectedIds: string[] = [];
      for (let i = 0; i < numToSelect; i++) {
        const idx = (startIndex + i) % availableIds.length;
        selectedIds.push(availableIds[idx]);
      }

      // Update facade
      this.assemblyFacade.setSelectedElements(selectedIds);

      // Try multiple selection approaches
      let success = await this.viewerIntegration.selectElementsInViewer(selectedIds);

      if (!success) {
        success = await this.viewerIntegration.simulateViewerSelection(selectedIds);
      }

      if (!success && this.autoSelectEnabled()) {
        this.highlightElementsIn3D(selectedIds);
      }

      this.itemsHighlighted.emit(selectedIds);
    } else {
      // Fallback: generate fake IDs (viewer badge will update but no visual selection)
      const fakeIds = items.map((item) => `fake-element-${item.id}`);
      this.assemblyFacade.setSelectedElements(fakeIds);
    }
  }

  // Toggle auto-select
  onAutoSelectToggled(enabled: boolean): void {
    this.autoSelectEnabled.set(enabled);
  }

  // Handle grid state changes from BomGridComponent
  onGridStateChanged(state: BOMGridFilterState): void {
    // Sync to BomStateService for cross-window communication
    this.bomStateService.updateGridState(state);
  }

  // Handle export request
  onExportRequested(format: 'csv' | 'excel'): void {
    const items = this.bomItems();
    const csv = buildBomCsv(items);
    const extension = format === 'excel' ? 'xlsx' : 'csv';
    downloadTextFile(csv, 'text/csv', `bom-export-${new Date().toISOString().split('T')[0]}.${extension}`);
  }

  // Handle create assembly request
  onCreateAssemblyRequested(items: BOMItem[]): void {
    // TODO: Implement assembly creation dialog
    this.toastService.info(`Create assembly from ${items.length} selected items - functionality coming soon!`);
  }

  // Handle create work package request
  onCreateWorkPackageRequested(items: BOMItem[]): void {
    // TODO: Implement work package creation dialog
    this.toastService.info(`Create work package from ${items.length} selected items - functionality coming soon!`);
  }

  // Highlight elements in the 3D viewer
  private highlightElementsIn3D(elementIds: string[]): void {
    if (tryInvokeViewerSelectionHost(this.getTcFabViewer(), elementIds)) return;
    this.viewerIntegration.highlightElements(elementIds, '#0063a3');
  }

  // Isolate elements in 3D viewer
  isolateSelectedInViewer(): void {
    const elementIds = getElementIdsFromBomItems(this.selectedItems());
    if (elementIds.length > 0) this.viewerIntegration.isolateElements(elementIds);
  }

  // Show all elements in viewer
  showAllInViewer(): void {
    this.viewerIntegration.showAllElements();
  }

  // Zoom to selected in viewer
  zoomToSelectedInViewer(): void {
    const elementIds = getElementIdsFromBomItems(this.selectedItems());
    if (elementIds.length > 0) this.viewerIntegration.zoomToElements(elementIds);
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
    const { detachedUrl, features } = buildDetachedWindowConfig(window.location.origin, window.screen);

    // Open window synchronously (must be called directly from user interaction)
    this.seedDetachedWindowSessionToken();
    this.detachedWindow = window.open(detachedUrl, 'BOM_Panel', features);

    if (!this.detachedWindow || this.detachedWindow.closed || typeof this.detachedWindow.closed === 'undefined') {
      // Popup was blocked - show error
      this.toastService.error('Failed to open detached window. Please allow popups for this site.');
      return;
    }

    // Focus the new window
    this.detachedWindow.focus();

    // Broadcast full state to the new window via BomStateService
    // The detached window will receive this via BroadcastChannel
    setTimeout(() => {
      this.bomStateService.broadcastFullState();
    }, 500); // Small delay to ensure BroadcastChannel is ready in new window

    // Send initial data once window loads (legacy postMessage - keep for compatibility)
    this.detachedWindow.addEventListener('load', () => {
      this.sendMessage('BOM_DATA', {
        items: this.bomItems(),
        workPackages: this.workPackages(),
        assemblies: this.assemblies(),
        spools: this.spools(),
      });
    });

    // Set up a listener for when the window closes
    const checkClosed = setInterval(() => {
      if (this.detachedWindow?.closed) {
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
          const items = this.bomItems().filter((i) => payload.itemIds.includes(i.id));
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
            spools: this.spools(),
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
  private sendMessage(type: MessageType, payload?: WindowMessagePayload): void {
    const message: WindowMessage = { type, payload };

    if (this.detachedWindow && !this.detachedWindow.closed) {
      this.detachedWindow.postMessage(message, '*');
    } else if (window.opener) {
      window.opener.postMessage(message, '*');
    }
  }

  // Reload with different item count
  reloadWithCount(count: number): void {
    this.loadBOM(count);
  }

  // ============================================================================
  // Viewer Bidirectional Sync
  // ============================================================================

  // Handle selection changes from the viewer
  private onViewerSelectionChanged(elementIds: string[]): void {
    // Skip if this was triggered by BOM selection (prevent infinite loop)
    if (this.isUpdatingFromBom) {
      return;
    }

    if (elementIds.length === 0) {
      // Clear BOM selection when viewer selection is cleared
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

    // First try to find real matches
    let matchingItems = items.filter((item) => {
      if (!item.revitElementIds || item.revitElementIds.length === 0) return false;
      return item.revitElementIds.some((id) => elementIds.includes(id));
    });

    // Check if these are fake element IDs generated by BOM selection
    // If so, don't re-select BOM items (avoid loop)
    const isFakeBomSelection = elementIds.some((id) => id.startsWith('fake-element-'));
    if (isFakeBomSelection) {
      return;
    }

    // FAKE MODE: If no real matches found, select proportional random BOM items
    // This allows testing the viewer-BOM interaction without real element mapping
    if (matchingItems.length === 0 && items.length > 0) {
      // Select 1-5 items based on how many viewer elements were selected
      const numToSelect = Math.min(Math.max(1, Math.ceil(elementIds.length / 2)), 5, items.length);

      // Use a simple hash of element IDs to get consistent "random" selection
      // This ensures the same viewer selection always selects the same BOM items
      const hash = elementIds
        .join('')
        .split('')
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const startIndex = hash % items.length;

      matchingItems = [];
      for (let i = 0; i < numToSelect; i++) {
        const idx = (startIndex + i) % items.length;
        matchingItems.push(items[idx]);
      }
    }

    if (matchingItems.length > 0) {
      this.selectedItems.set(matchingItems);
      const itemIds = matchingItems.map((i) => i.id);
      this.bomStateService.updateSelection(itemIds);

      // Forward viewer selection to detached window if open (legacy postMessage - keep for compatibility)
      if (this.detachedWindow && !this.detachedWindow.closed) {
        this.sendMessage('VIEWER_SELECTION', {
          elementIds,
          itemIds,
        });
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
        window.opener.postMessage(
          {
            type: 'BOM_ITEM_CLICKED',
            payload: { elementIds, itemId: item.id },
          },
          '*'
        );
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

  private seedDetachedWindowSessionToken(): void {
    try {
      const token = sessionStorage.getItem(FABUI_DESIGN_SESSION_TOKEN_KEY);
      if (!token) return;

      const handoffPayload = JSON.stringify({
        token,
        createdAt: Date.now(),
      });

      localStorage.setItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY, handoffPayload);

      window.setTimeout(() => {
        const current = localStorage.getItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY);
        if (!current) return;

        try {
          const parsed = JSON.parse(current) as { token?: string; createdAt?: number };
          if (parsed?.token === token) {
            localStorage.removeItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY);
          }
        } catch {
          localStorage.removeItem(FABUI_DESIGN_SESSION_TOKEN_HANDOFF_KEY);
        }
      }, SESSION_TOKEN_HANDOFF_TTL_MS);
    } catch (error) {
      console.warn('Failed to seed detached window auth token:', error);
    }
  }
}
