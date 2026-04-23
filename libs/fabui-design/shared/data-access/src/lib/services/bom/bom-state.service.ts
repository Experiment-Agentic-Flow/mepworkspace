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
import { BOMGridFilterState, BOMStateSnapshot, BOMSyncMessage, BOMSyncMessageType } from './bom-state.models';
import { ViewerStateMachineService } from '../viewer/viewer-state-machine.service';
import { BomGroupingMode } from '../../models/viewer-state.model';

@Injectable({ providedIn: 'root' })
export class BomStateService implements OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private viewerStateMachine = inject(ViewerStateMachineService);
  private readonly STORAGE_KEY = 'fabui-bom-state';
  private readonly CHANNEL_NAME = 'bom-state-sync';

  private readonly windowId = crypto.randomUUID();

  private channel: BroadcastChannel | null = null;

  readonly gridState = signal<BOMGridFilterState>({
    searchTerm: '',
    groupBy: 'none',
    filterCategory: 'all',
    filterWorkPackage: 'all',
    filterSpool: 'all',
    filterStatus: 'all',
    sortColumn: null,
    sortDirection: 'asc',
  });

  readonly selectedItemIds = signal<string[]>([]);
  readonly viewerSelectedElementIds = signal<string[]>([]);

  /**
   * Set when another window (typically detached BOM) requests the main window to
   * select/highlight elements in the 3D viewer. Consumed by `BomViewerBridgeService`.
   */
  readonly viewerSelectRequest = signal<{ elementIds: string[]; timestamp: number } | null>(null);

  readonly hasSelection = computed(() => this.selectedItemIds().length > 0);
  readonly hasViewerSelection = computed(() => this.viewerSelectedElementIds().length > 0);

  /**
   * BOM grouping mode derived from the viewer state machine.
   * Components can use this to determine how to group BOM items
   * without knowing which viewer state is active.
   */
  readonly bomGroupingMode = computed<BomGroupingMode>(() => this.viewerStateMachine.bomGroupingMode());

  /**
   * The `groupBy` value for the BOM grid, derived from the viewer state.
   * When the viewer is in a focus or specialized mode, this overrides
   * the user's manual groupBy selection.
   */
  readonly effectiveGroupBy = computed<BOMGridFilterState['groupBy']>(() => {
    const mode = this.bomGroupingMode();
    switch (mode) {
      case 'byAssembly':
        return 'assembly';
      case 'byWorkPackage':
        return 'workPackage';
      case 'singleAssembly':
        return 'none';
      case 'flat':
      default:
        return this.gridState().groupBy;
    }
  });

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
    } catch {
      // BroadcastChannel not supported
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

    switch (message.type) {
      case 'STATE_UPDATE':
        if (message.payload?.gridState) {
          this.gridState.set(message.payload.gridState);
        }
        break;

      case 'SELECTION_UPDATE':
        if (Array.isArray(message.payload?.selectedItemIds)) {
          this.selectedItemIds.set(message.payload.selectedItemIds);
        }
        break;

      case 'VIEWER_SELECTION':
        if (Array.isArray(message.payload?.elementIds)) {
          this.viewerSelectedElementIds.set(message.payload.elementIds);
        }
        break;

      case 'SELECT_IN_VIEWER':
        if (Array.isArray(message.payload?.elementIds)) {
          this.viewerSelectRequest.set({
            elementIds: message.payload.elementIds,
            timestamp: Date.now(),
          });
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
      timestamp: Date.now(),
    };

    this.channel.postMessage(message);
  }

  /**
   * Update grid state and broadcast to all windows
   */
  updateGridState(state: Partial<BOMGridFilterState> | BOMGridFilterState): void {
    // If it's a full state, use it directly; otherwise merge with current
    const newState =
      'searchTerm' in state && 'groupBy' in state && 'filterCategory' in state
        ? (state as BOMGridFilterState)
        : { ...this.gridState(), ...state };

    this.gridState.set(newState);
    this.broadcast('STATE_UPDATE', { gridState: newState });
  }

  /**
   * Update selection and broadcast to all windows
   */
  updateSelection(itemIds: string[]): void {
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
   * Detached BOM requests the main window to select/highlight elements in the 3D viewer.
   * Other windows receive `SELECT_IN_VIEWER` via BroadcastChannel; the bridge applies it.
   */
  requestViewerSelect(elementIds: string[]): void {
    this.broadcast('SELECT_IN_VIEWER', { elementIds });
  }

  /**
   * Clear the pending viewer select request after the bridge has applied it (optional).
   */
  clearViewerSelectRequest(): void {
    this.viewerSelectRequest.set(null);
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
      timestamp: Date.now(),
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
    } catch {
      // Failed to load from localStorage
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
        timestamp: Date.now(),
      };

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Failed to save to localStorage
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
      sortDirection: 'asc',
    });
    this.selectedItemIds.set([]);
    this.viewerSelectedElementIds.set([]);
    this.viewerSelectRequest.set(null);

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
