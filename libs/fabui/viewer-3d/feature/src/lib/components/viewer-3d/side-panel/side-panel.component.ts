import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  signal,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  FabuiPanelComponent,
  FabuiPanelPosition,
  FabuiToolbarComponent,
  ToolbarToolId,
} from '@hcworkspace/fabui/shared/common/ui';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/models';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { BomGridComponent } from './bom-grid/bom-grid.component';

// Storage keys for detached functionality
const STORAGE_KEYS = {
  PANEL_WIDTH: 'bom-panel-width',
  GRID_STATE: 'dataGridStorage',
  IS_DETACHED: 'bom-panel-is-detached',
  SESSION_TOKEN: 'fabui_session_token',
} as const;

type BOMDataRequestPayload = { request: 'current-data' };

type BOMSyncMessage =
  | { type: 'DATA_UPDATE'; payload?: BOMItem[] | BOMDataRequestPayload; timestamp: number }
  | { type: 'GRID_STATE_CHANGE'; payload?: unknown; timestamp: number }
  | { type: 'PANEL_CLOSED' | 'PANEL_ATTACHED'; timestamp: number };

@Component({
  selector: 'fabui-side-panel',
  standalone: true,
  imports: [
    FabuiPanelComponent,
    FabuiToolbarComponent,
    ModusWcButton,
    ModusWcProgress,
    TranslocoModule,
    BomGridComponent,
  ],
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanelComponent implements OnInit, OnChanges {
  private readonly defaultPanelWidth = 600;
  private readonly detachedWindowMonitorIntervalMs = 500;
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private isApplyingRemoteState = false;
  private pendingStateBroadcastId: number | null = null;
  private resetApplyingRemoteStateId: number | null = null;
  private detachedWindowMonitorId: number | null = null;

  @Input() items: BOMItem[] = [];
  @Input() loading = false;
  @Input() error: string | null = null;
  @Input() open = true;
  @Input() position: FabuiPanelPosition = 'right';
  @Input() size?: number;
  @Input() minSize?: number;
  @Input() maxSize?: number;

  @Output() readonly isOpen = new EventEmitter<boolean>();
  @Output() readonly retry = new EventEmitter<void>();
  @Output() readonly detached = new EventEmitter<void>();
  @Output() readonly panelResized = new EventEmitter<{ size: number }>();

  // Track detached window and communication
  private detachedWindow: Window | null = null;
  private broadcastChannel?: BroadcastChannel;

  @ViewChild(BomGridComponent, { static: false }) bomGrid!: BomGridComponent;

  readonly panelCollapsed = signal<boolean>(!this.open);
  readonly panelWidth = signal<number>(this.defaultPanelWidth);
  readonly detachedWindowOpen = signal<boolean>(false);
  readonly panelOpen = computed(() => !this.panelCollapsed());
  readonly panelMinSize = computed(() => this.minSize ?? 600);
  readonly panelMaxSize = computed(() => this.maxSize ?? 1200);
  readonly headerTools = computed<readonly ToolbarToolId[]>(() => {
    return this.detachedWindowOpen() ? ['refresh'] : ['detach', 'refresh'];
  });

  ngOnInit(): void {
    this.panelWidth.set(this.getInitialPanelWidth());
    this.detachedWindowOpen.set(this.getStorageValue(STORAGE_KEYS.IS_DETACHED) === 'true');

    // Panel width initialization - involves localStorage and DOM-related logic
    this.applyPanelSize(this.panelWidth(), { persist: true });

    // Setup BroadcastChannel for detached window communication
    this.setupBroadcastChannel();

    // If we have a detached window marker from storage, start monitoring it
    if (this.detachedWindowOpen()) {
      this.startDetachedWindowMonitor();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open']) {
      const isOpen = changes['open'].currentValue !== false;
      this.setPanelOpenState(isOpen);

      // When panel reopens while detached window is open, ensure monitor is running
      if (isOpen && this.detachedWindowOpen()) {
        this.startDetachedWindowMonitor();
      }
    }

    if (changes['items'] && this.detachedWindow && !this.detachedWindow.closed) {
      this.sendBroadcastMessage({
        type: 'DATA_UPDATE',
        payload: this.items,
        timestamp: Date.now(),
      });
    }

    if (changes['size'] && typeof changes['size'].currentValue === 'number' && changes['size'].currentValue > 0) {
      this.applyPanelSize(changes['size'].currentValue, { persist: true });
    }

    if (changes['position'] || changes['size'] || changes['open']) {
      this.scheduleGridLayoutRefresh();
    }
  }

  close(): void {
    this.setPanelOpenState(false, { emit: true });
    // Don't reset detachedWindowOpen here - it's controlled by the detach/attach lifecycle
  }

  refreshData(): void {
    // Reload/refresh is handled by parent component via facade
    // This method is called from the error state retry button
    this.retry.emit();
  }

  onPanelResized(event: { size: number }): void {
    this.applyPanelSize(event.size, { persist: true, emitResize: true, refreshLayout: true });
  }

  onPanelResizing(event: { size: number }): void {
    this.applyPanelSize(event.size);
  }

  onHeaderToolSelected(event: { id: ToolbarToolId } | null): void {
    if (!event) return;

    switch (event.id) {
      case 'detach':
        this.detach();
        break;
      case 'refresh':
        this.refreshData();
        break;
      case 'close':
        this.close();
        break;
      default:
        break;
    }
  }

  private clampPanelSize(size: number): number {
    const min = this.panelMinSize();
    const max = this.panelMaxSize();
    return Math.max(min, Math.min(max, size));
  }

  private scheduleGridLayoutRefresh(): void {
    window.setTimeout(() => {
      const instance = this.bomGrid?.dataGrid?.instance;
      if (!instance) return;

      instance.updateDimensions?.();
      instance.repaint();
    }, 0);
  }

  onGridOptionChanged(event: DxDataGridTypes.OptionChangedEvent): void {
    if (this.isApplyingRemoteState) return;

    if (this.isGridStateChange(event) && this.bomGrid) {
      this.scheduleGridStateBroadcast();
    }
  }

  detach(): void {
    try {
      // Store current grid state
      if (this.bomGrid) {
        const currentState = this.bomGrid.getGridState();
        this.setStorageValue(STORAGE_KEYS.GRID_STATE, JSON.stringify(currentState));
      }

      // Create the route URL for the detached window
      const routeUrl = this.router.createUrlTree(['/detached-bom']).toString();
      const fullUrl = `${window.location.origin}${routeUrl}`;

      // Open the new window
      this.detachedWindow = window.open(fullUrl, 'bomPanel', 'scrollbars=yes,resizable=yes');

      if (this.detachedWindow) {
        this.transferSessionTokenToDetachedWindow(this.detachedWindow);
        this.setDetachedWindowState(true);
        this.startDetachedWindowMonitor();
        // Send data immediately; detached window can also explicitly request current data.
        this.sendBroadcastMessage({
          type: 'DATA_UPDATE',
          payload: this.items,
          timestamp: Date.now(),
        });

        // Close the original panel
        this.close();
        this.detached.emit();
      }
    } catch (error) {
      console.error('Error during detach operation:', error);
    }
  }

  private setupBroadcastChannel(): void {
    if (typeof BroadcastChannel === 'undefined') {
      return;
    }

    try {
      this.broadcastChannel = new BroadcastChannel('bom-sync-channel');

      this.broadcastChannel.addEventListener('message', (event) => {
        const message: BOMSyncMessage = event.data;
        this.handleBroadcastMessage(message);
      });

      // Cleanup on destroy
      this.destroyRef.onDestroy(() => {
        if (this.pendingStateBroadcastId !== null) {
          clearTimeout(this.pendingStateBroadcastId);
          this.pendingStateBroadcastId = null;
        }

        if (this.resetApplyingRemoteStateId !== null) {
          clearTimeout(this.resetApplyingRemoteStateId);
          this.resetApplyingRemoteStateId = null;
        }

        this.stopDetachedWindowMonitor();

        this.broadcastChannel?.close();
      });
    } catch (error) {
      console.warn('BroadcastChannel not supported:', this.getErrorMessage(error));
    }
  }

  private sendBroadcastMessage(message: BOMSyncMessage): void {
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage(message);
      } catch (error) {
        console.warn('Failed to send broadcast message:', this.getErrorMessage(error));
      }
    }
  }

  private handleBroadcastMessage(message: BOMSyncMessage): void {
    switch (message.type) {
      case 'DATA_UPDATE':
        if (this.isCurrentDataRequestPayload(message.payload)) {
          this.sendBroadcastMessage({
            type: 'DATA_UPDATE',
            payload: this.items,
            timestamp: Date.now(),
          });
        }
        break;
      case 'GRID_STATE_CHANGE':
        // Sync grid state from detached window
        if (message.payload && this.bomGrid) {
          this.isApplyingRemoteState = true;
          try {
            this.bomGrid.applyGridState(message.payload);
          } finally {
            if (this.resetApplyingRemoteStateId !== null) {
              clearTimeout(this.resetApplyingRemoteStateId);
            }

            this.resetApplyingRemoteStateId = window.setTimeout(() => {
              this.resetApplyingRemoteStateId = null;
              this.isApplyingRemoteState = false;
            }, 0);
          }
        }
        break;
      case 'PANEL_CLOSED':
        this.detachedWindow = null;
        this.setDetachedWindowState(false);
        this.stopDetachedWindowMonitor();
        this.setPanelOpenState(true, { emit: true });
        // Clear selection so both grids start clean when switching.
        this.bomGrid?.applyExternalSelection([]);
        break;
      case 'PANEL_ATTACHED':
        // Re-attach the panel by opening it
        this.detachedWindow = null;
        this.setDetachedWindowState(false);
        this.stopDetachedWindowMonitor();
        this.setPanelOpenState(true, { emit: true });
        // Clear selection so both grids start clean when switching.
        this.bomGrid?.applyExternalSelection([]);
        break;
      default:
        break;
    }
  }

  private setPanelOpenState(isOpen: boolean, options: { emit?: boolean } = {}): void {
    this.panelCollapsed.set(!isOpen);

    if (!isOpen) {
      this.bomGrid?.hideColumnChooser();
    }

    if (options.emit) {
      this.isOpen.emit(isOpen);
    }
  }

  private applyPanelSize(
    size: number,
    options: { persist?: boolean; emitResize?: boolean; refreshLayout?: boolean } = {}
  ): void {
    if (typeof size !== 'number' || !Number.isFinite(size) || size <= 0) {
      return;
    }

    const clampedSize = this.clampPanelSize(size);
    this.panelWidth.set(clampedSize);

    if (options.persist) {
      this.setStorageValue(STORAGE_KEYS.PANEL_WIDTH, String(clampedSize));
    }

    if (options.emitResize) {
      this.panelResized.emit({ size: clampedSize });
    }

    if (options.refreshLayout) {
      this.scheduleGridLayoutRefresh();
    }
  }

  private isCurrentDataRequestPayload(payload: unknown): payload is { request: 'current-data' } {
    if (!payload || typeof payload !== 'object') {
      return false;
    }

    return Reflect.get(payload, 'request') === 'current-data';
  }

  private getInitialPanelWidth(): number {
    const rawWidth = this.getStorageValue(STORAGE_KEYS.PANEL_WIDTH);
    const parsedWidth = Number.parseInt(rawWidth ?? '', 10);

    if (Number.isNaN(parsedWidth) || parsedWidth <= 0) {
      return this.defaultPanelWidth;
    }

    return parsedWidth;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }

  private transferSessionTokenToDetachedWindow(detachedWindow: Window): void {
    try {
      const token = window.sessionStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
      if (!token) {
        return;
      }

      if (!detachedWindow.closed) {
        detachedWindow.postMessage({ type: 'FABUI_SESSION_TOKEN', token }, window.location.origin);
      }
    } catch (error) {
      console.warn('Failed to transfer detached window auth token:', this.getErrorMessage(error));
    }
  }

  private isGridStateChange(event: DxDataGridTypes.OptionChangedEvent): boolean {
    const fullName = event.fullName;
    if (!fullName) return false;

    const stateChangePatterns = [
      'columns',
      'sorting',
      'searchPanel',
      'grouping',
      'filterRow',
      'headerFilter',
      '.visible',
      '.visibleIndex',
      '.width',
      '.sortOrder',
      '.sortIndex',
      '.groupIndex',
      'selectedRowKeys',
    ];

    return stateChangePatterns.some((pattern) => fullName.includes(pattern));
  }

  private scheduleGridStateBroadcast(): void {
    if (!this.bomGrid) return;

    if (this.pendingStateBroadcastId !== null) {
      clearTimeout(this.pendingStateBroadcastId);
    }

    this.pendingStateBroadcastId = window.setTimeout(() => {
      this.pendingStateBroadcastId = null;
      try {
        const currentState = this.bomGrid?.getGridState();
        this.sendBroadcastMessage({
          type: 'GRID_STATE_CHANGE',
          payload: currentState,
          timestamp: Date.now(),
        });
      } catch (error) {
        console.warn('Failed to send grid state change:', this.getErrorMessage(error));
      }
    }, 0);
  }

  private setDetachedWindowState(isDetached: boolean): void {
    this.detachedWindowOpen.set(isDetached);
    this.setStorageValue(STORAGE_KEYS.IS_DETACHED, String(isDetached));
  }

  private startDetachedWindowMonitor(): void {
    this.stopDetachedWindowMonitor();

    this.detachedWindowMonitorId = window.setInterval(() => {
      if (!this.detachedWindow || this.detachedWindow.closed) {
        this.detachedWindow = null;
        this.setDetachedWindowState(false);
        this.stopDetachedWindowMonitor();
        this.setPanelOpenState(true, { emit: true });
      }
    }, this.detachedWindowMonitorIntervalMs);
  }

  private stopDetachedWindowMonitor(): void {
    if (this.detachedWindowMonitorId !== null) {
      clearInterval(this.detachedWindowMonitorId);
      this.detachedWindowMonitorId = null;
    }
  }

  private getStorageValue(key: string): string | null {
    return localStorage.getItem(key);
  }

  private setStorageValue(key: string, value: string): void {
    localStorage.setItem(key, value);
  }
}
