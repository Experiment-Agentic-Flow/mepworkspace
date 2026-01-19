/**
 * BOM State Service
 * 
 * Centralized state management for BOM panel with multi-window synchronization.
 * Uses BroadcastChannel API for cross-window communication and localStorage for persistence.
 * 
 * Features:
 * - Multi-window state sync (main + multiple detached windows)
 * - localStorage persistence across browser refresh
 * - Bidirectional selection sync (viewer ↔ BOM)
 * - Grid filter/sort state sync
 */

import { Injectable, signal, computed, effect, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { 
  BOMGridFilterState, 
  BOMStateSnapshot, 
  BOMSyncMessage, 
  BOMSyncMessageType 
} from './bom-state.models';

@Injectable({ providedIn: 'root' })
export class BomStateService implements OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private readonly STORAGE_KEY = 'fabui-bom-state';
  private readonly CHANNEL_NAME = 'bom-state-sync';
  
  // Unique window ID to avoid self-echoing in BroadcastChannel
  private readonly windowId = crypto.randomUUID();
  
  // BroadcastChannel for cross-window communication
  private channel: BroadcastChannel | null = null;
  
  // Centralized state signals
  readonly gridState = signal<BOMGridFilterState>({
    searchTerm: '',
    groupBy: 'none',
    filterCategory: 'all',
    filterWorkPackage: 'all',
    filterSpool: 'all',
    filterStatus: 'all',
    sortColumn: null,
    sortDirection: 'asc'
  });
  
  readonly selectedItemIds = signal<string[]>([]);
  readonly viewerSelectedElementIds = signal<string[]>([]);
  
  // Computed values
  readonly hasSelection = computed(() => this.selectedItemIds().length > 0);
  readonly hasViewerSelection = computed(() => this.viewerSelectedElementIds().length > 0);
  
  constructor() {
    // Only initialize BroadcastChannel and localStorage in browser
    if (isPlatformBrowser(this.platformId)) {
      this.initializeBroadcastChannel();
      this.loadFromStorage();
      
      // Save to localStorage whenever state changes
      effect(() => {
        // Access signals to trigger effect
        this.gridState();
        this.selectedItemIds();
        this.viewerSelectedElementIds();
        
        // Save to storage
        this.saveToStorage();
      });
    }
  }
  
  /**
   * Initialize BroadcastChannel for cross-window communication
   */
  private initializeBroadcastChannel(): void {
    try {
      this.channel = new BroadcastChannel(this.CHANNEL_NAME);
      this.channel.onmessage = (event: MessageEvent<BOMSyncMessage>) => {
        this.handleBroadcast(event.data);
      };
      
      console.log('✅ BomStateService: BroadcastChannel initialized', {
        windowId: this.windowId,
        channelName: this.CHANNEL_NAME
      });
    } catch (error) {
      console.warn('⚠️ BomStateService: BroadcastChannel not supported', error);
    }
  }
  
  /**
   * Handle broadcast messages from other windows
   */
  private handleBroadcast(message: BOMSyncMessage): void {
    // Ignore messages from self
    if (message.sourceWindowId === this.windowId) {
      return;
    }
    
    console.log('📨 BomStateService: Received broadcast', {
      type: message.type,
      sourceWindowId: message.sourceWindowId,
      timestamp: new Date(message.timestamp).toISOString()
    });
    
    switch (message.type) {
      case 'STATE_UPDATE':
        if (message.payload?.gridState) {
          console.log('📨 BomStateService: Applying STATE_UPDATE from broadcast', message.payload.gridState);
          this.gridState.set(message.payload.gridState);
        }
        break;
        
      case 'SELECTION_UPDATE':
        if (Array.isArray(message.payload?.selectedItemIds)) {
          console.log('📨 BomStateService: Applying SELECTION_UPDATE from broadcast', {
            itemIds: message.payload.selectedItemIds.slice(0, 10),
            count: message.payload.selectedItemIds.length
          });
          this.selectedItemIds.set(message.payload.selectedItemIds);
        }
        break;
        
      case 'VIEWER_SELECTION':
        if (Array.isArray(message.payload?.elementIds)) {
          this.viewerSelectedElementIds.set(message.payload.elementIds);
        }
        break;
        
      case 'FULL_STATE_SYNC':
        if (message.payload) {
          this.applyStateSnapshot(message.payload);
        }
        break;
        
      case 'REQUEST_STATE':
        // Another window is requesting current state - send it
        this.broadcastFullState();
        break;
    }
  }
  
  /**
   * Broadcast state change to all windows
   */
  private broadcast(type: BOMSyncMessageType, payload: any): void {
    if (!this.channel) return;
    
    const message: BOMSyncMessage = {
      type,
      payload,
      sourceWindowId: this.windowId,
      timestamp: Date.now()
    };
    
    this.channel.postMessage(message);
    
    console.log('📤 BomStateService: Broadcast sent', {
      type,
      windowId: this.windowId
    });
  }
  
  /**
   * Update grid state and broadcast to all windows
   */
  updateGridState(state: Partial<BOMGridFilterState> | BOMGridFilterState): void {
    // If it's a full state, use it directly; otherwise merge with current
    const newState = ('searchTerm' in state && 'groupBy' in state && 'filterCategory' in state)
      ? state as BOMGridFilterState
      : { ...this.gridState(), ...state };
    
    console.log('🔄 BomStateService: Updating grid state', {
      current: this.gridState(),
      new: newState,
      windowId: this.windowId
    });
    
    this.gridState.set(newState);
    this.broadcast('STATE_UPDATE', { gridState: newState });
  }
  
  /**
   * Update selection and broadcast to all windows
   */
  updateSelection(itemIds: string[]): void {
    console.log('📤 BomStateService: updateSelection called', {
      itemIdsCount: itemIds.length,
      itemIds: itemIds.slice(0, 5),
      windowId: this.windowId,
      hasChannel: !!this.channel
    });
    
    this.selectedItemIds.set(itemIds);
    this.broadcast('SELECTION_UPDATE', { selectedItemIds: itemIds });
  }
  
  /**
   * Update viewer selection and broadcast to all windows
   */
  updateViewerSelection(elementIds: string[]): void {
    this.viewerSelectedElementIds.set(elementIds);
    this.broadcast('VIEWER_SELECTION', { elementIds });
  }
  
  /**
   * Request state from other windows (useful when a new window opens)
   */
  requestState(): void {
    this.broadcast('REQUEST_STATE', {});
  }
  
  /**
   * Broadcast full state snapshot (used when a new window opens)
   */
  broadcastFullState(): void {
    const snapshot = this.getStateSnapshot();
    this.broadcast('FULL_STATE_SYNC', snapshot);
  }
  
  /**
   * Get current state snapshot
   */
  getStateSnapshot(): BOMStateSnapshot {
    return {
      gridState: this.gridState(),
      selectedItemIds: this.selectedItemIds(),
      viewerSelectedElementIds: this.viewerSelectedElementIds(),
      timestamp: Date.now()
    };
  }
  
  /**
   * Apply state snapshot (used when restoring from storage or receiving from another window)
   */
  applyStateSnapshot(snapshot: BOMStateSnapshot): void {
    if (snapshot.gridState) {
      this.gridState.set(snapshot.gridState);
    }
    if (Array.isArray(snapshot.selectedItemIds)) {
      this.selectedItemIds.set(snapshot.selectedItemIds);
    }
    if (Array.isArray(snapshot.viewerSelectedElementIds)) {
      this.viewerSelectedElementIds.set(snapshot.viewerSelectedElementIds);
    }
  }
  
  /**
   * Load state from localStorage
   */
  private loadFromStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) return;
      
      const snapshot: BOMStateSnapshot = JSON.parse(stored);
      
      // Only restore grid state (not selection - that's ephemeral)
      if (snapshot.gridState) {
        this.gridState.set(snapshot.gridState);
      }
      
      console.log('✅ BomStateService: Loaded state from localStorage', {
        gridState: snapshot.gridState,
        timestamp: new Date(snapshot.timestamp).toISOString()
      });
    } catch (error) {
      console.warn('⚠️ BomStateService: Failed to load from localStorage', error);
    }
  }
  
  /**
   * Save state to localStorage
   */
  private saveToStorage(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    
    try {
      const snapshot: BOMStateSnapshot = {
        gridState: this.gridState(),
        selectedItemIds: [], // Don't persist selection
        viewerSelectedElementIds: [], // Don't persist viewer selection
        timestamp: Date.now()
      };
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(snapshot));
    } catch (error) {
      console.warn('⚠️ BomStateService: Failed to save to localStorage', error);
    }
  }
  
  /**
   * Clear all state (useful for testing or reset)
   */
  clearState(): void {
    this.gridState.set({
      searchTerm: '',
      groupBy: 'none',
      filterCategory: 'all',
      filterWorkPackage: 'all',
      filterSpool: 'all',
      filterStatus: 'all',
      sortColumn: null,
      sortDirection: 'asc'
    });
    this.selectedItemIds.set([]);
    this.viewerSelectedElementIds.set([]);
    
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }
  
  ngOnDestroy(): void {
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
  }
}
