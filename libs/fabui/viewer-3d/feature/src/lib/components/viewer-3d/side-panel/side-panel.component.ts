import {
  ChangeDetectionStrategy,
  Component,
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
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { DxResizableModule } from 'devextreme-angular';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { BomGridComponent } from './bom-grid/bom-grid.component';

// Storage keys for detached functionality
const STORAGE_KEYS = {
  PANEL_COLLAPSED: 'bom-panel-collapsed',
  PANEL_WIDTH: 'bom-panel-width',
  GRID_STATE: 'dataGridStorage',
  IS_DETACHED: 'bom-panel-is-detached',
  SESSION_TOKEN: 'fabui_session_token',
  SESSION_TOKEN_HANDOFF: 'fabui_session_token_handoff',
} as const;

const SESSION_TOKEN_HANDOFF_TTL_MS = 30000;

type BOMDataRequestPayload = { request: 'current-data' };

type BOMSyncMessage =
  | { type: 'DATA_UPDATE'; payload?: BOMItem[] | BOMDataRequestPayload; timestamp: number }
  | { type: 'GRID_STATE_CHANGE'; payload?: unknown; timestamp: number }
  | { type: 'PANEL_CLOSED' | 'PANEL_ATTACHED'; timestamp: number };

@Component({
  selector: 'fabui-side-panel',
  standalone: true,
  imports: [DxResizableModule, ModusWcButton, ModusWcProgress, TranslocoModule, BomGridComponent],
  templateUrl: './side-panel.component.html',
  styleUrls: ['./side-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanelComponent implements OnInit, OnChanges {
  private readonly maxPanelWidth = 1200;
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

  @Output() readonly isOpen = new EventEmitter<boolean>();
  @Output() readonly retry = new EventEmitter<void>();
  @Output() readonly detached = new EventEmitter<void>();

  // Track detached window and communication
  private detachedWindow: Window | null = null;
  private broadcastChannel?: BroadcastChannel;

  @ViewChild(BomGridComponent, { static: false }) bomGrid!: BomGridComponent;

  readonly toolbarCollapsed = signal<boolean>(localStorage.getItem(STORAGE_KEYS.PANEL_COLLAPSED) === 'true');
  readonly panelWidth = signal<number>(this.getInitialPanelWidth());
  readonly detachedWindowOpen = signal<boolean>(localStorage.getItem(STORAGE_KEYS.IS_DETACHED) === 'true');

  ngOnInit(): void {
    // Panel width initialization - involves localStorage and DOM-related logic
    const clampedWidth = Math.min(this.panelWidth(), this.maxPanelWidth);
    this.panelWidth.set(clampedWidth);
    localStorage.setItem(STORAGE_KEYS.PANEL_WIDTH, String(clampedWidth));

    // Setup BroadcastChannel for detached window communication
    this.setupBroadcastChannel();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items'] && this.detachedWindow && !this.detachedWindow.closed) {
      this.sendBroadcastMessage({
        type: 'DATA_UPDATE',
        payload: this.items,
        timestamp: Date.now(),
      });
    }
  }

  close(): void {
    this.toolbarCollapsed.set(true);
    localStorage.setItem(STORAGE_KEYS.PANEL_COLLAPSED, 'true');
    this.isOpen.emit(false);
    this.bomGrid?.hideColumnChooser();
  }

  toggleToolbar(): void {
    const newState = !this.toolbarCollapsed();
    this.toolbarCollapsed.set(newState);
    // Save state to localStorage
    localStorage.setItem(STORAGE_KEYS.PANEL_COLLAPSED, String(newState));
    // Emit open state (inverted because collapsed=true means closed)
    this.isOpen.emit(!newState);
    if (newState) {
      this.bomGrid?.hideColumnChooser();
    }
  }

  refreshData(): void {
    // Reload/refresh is handled by parent component via facade
    // This method is called from the error state retry button
    this.retry.emit();
  }

  onPanelResize(event: { width?: number }): void {
    if (typeof event.width === 'number' && event.width > 0) {
      const clampedWidth = Math.min(event.width, this.maxPanelWidth);
      this.panelWidth.set(clampedWidth);
      localStorage.setItem(STORAGE_KEYS.PANEL_WIDTH, String(clampedWidth));
    }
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
        localStorage.setItem(STORAGE_KEYS.GRID_STATE, JSON.stringify(currentState));
      }

      this.seedDetachedWindowSessionToken();

      // Create the route URL for the detached window
      const routeUrl = this.router.createUrlTree(['/detached-bom']).toString();
      const fullUrl = `${window.location.origin}${routeUrl}`;

      // Open the new window
      this.detachedWindow = window.open(fullUrl, 'bomPanel', 'scrollbars=yes,resizable=yes');

      if (this.detachedWindow) {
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
        break;
      case 'PANEL_ATTACHED':
        // Re-attach the panel by opening it
        this.detachedWindow = null;
        this.setDetachedWindowState(false);
        this.stopDetachedWindowMonitor();
        this.toolbarCollapsed.set(false);
        localStorage.setItem(STORAGE_KEYS.PANEL_COLLAPSED, 'false');
        this.isOpen.emit(true);
        break;
      default:
        break;
    }
  }

  private isCurrentDataRequestPayload(payload: unknown): payload is { request: 'current-data' } {
    if (!payload || typeof payload !== 'object') {
      return false;
    }

    return Reflect.get(payload, 'request') === 'current-data';
  }

  private getInitialPanelWidth(): number {
    const rawWidth = localStorage.getItem(STORAGE_KEYS.PANEL_WIDTH);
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

  private seedDetachedWindowSessionToken(): void {
    try {
      const token = sessionStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
      if (!token) return;

      const handoffPayload = JSON.stringify({
        token,
        createdAt: Date.now(),
      });

      localStorage.setItem(STORAGE_KEYS.SESSION_TOKEN_HANDOFF, handoffPayload);

      window.setTimeout(() => {
        const current = localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN_HANDOFF);
        if (!current) return;

        try {
          const parsed = JSON.parse(current) as { token?: string; createdAt?: number };
          if (parsed?.token === token) {
            localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN_HANDOFF);
          }
        } catch {
          localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN_HANDOFF);
        }
      }, SESSION_TOKEN_HANDOFF_TTL_MS);
    } catch (error) {
      console.warn('Failed to seed detached window auth token:', this.getErrorMessage(error));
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
    localStorage.setItem(STORAGE_KEYS.IS_DETACHED, String(isDetached));
  }

  private startDetachedWindowMonitor(): void {
    this.stopDetachedWindowMonitor();

    this.detachedWindowMonitorId = window.setInterval(() => {
      if (!this.detachedWindow || this.detachedWindow.closed) {
        this.detachedWindow = null;
        this.setDetachedWindowState(false);
        this.stopDetachedWindowMonitor();
      }
    }, this.detachedWindowMonitorIntervalMs);
  }

  private stopDetachedWindowMonitor(): void {
    if (this.detachedWindowMonitorId !== null) {
      clearInterval(this.detachedWindowMonitorId);
      this.detachedWindowMonitorId = null;
    }
  }
}
