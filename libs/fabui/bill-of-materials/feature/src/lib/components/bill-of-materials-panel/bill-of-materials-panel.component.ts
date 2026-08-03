import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  EventEmitter,
  inject,
  input,
  OnInit,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { BomGridComponent } from '../bom-grid/bom-grid.component';
import { featureScopeFactory } from '../../transloco.scope';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { BOMItem } from '@hcworkspace/fabui/bill-of-materials/models';

const STORAGE_KEYS = {
  GRID_STATE: 'dataGridStorage',
  IS_DETACHED: 'bom-panel-is-detached',
  SESSION_TOKEN: 'fabui_session_token',
} as const;

type BOMSyncMessage =
  | { type: 'DATA_UPDATE'; payload?: unknown; timestamp: number }
  | { type: 'GRID_STATE_CHANGE'; payload?: unknown; timestamp: number }
  | { type: 'PANEL_CLOSED' | 'PANEL_ATTACHED'; timestamp: number };

/**
 * Bill of Materials panel for the projects viewer-3d page.
 * Wraps the shared BomGridComponent and filters data by the currently loaded model IDs.
 *
 * FAB-623
 */
@Component({
  selector: 'fabui-bill-of-materials-panel',
  standalone: true,
  imports: [BomGridComponent, ModusWcButton, ModusWcIcon, TranslocoModule],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './bill-of-materials-panel.component.html',
  styleUrls: ['./bill-of-materials-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillOfMaterialsPanelComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly detachedWindowMonitorIntervalMs = 500;
  private detachedWindow: Window | null = null;
  private broadcastChannel?: BroadcastChannel;
  private isApplyingRemoteState = false;
  private pendingStateBroadcastId: number | null = null;
  private resetApplyingRemoteStateId: number | null = null;
  private detachedWindowMonitorId: number | null = null;

  /** IDs of the 3D models currently loaded in the viewer. */
  readonly modelIds = input<string[]>([]);

  /** The project ID used to scope the BOM data. */
  readonly projectId = input<string | null>(null);

  @Output() readonly detached = new EventEmitter<void>();
  @Output() readonly attached = new EventEmitter<void>();
  @Output() readonly refresh = new EventEmitter<void>();

  @ViewChild(BomGridComponent, { static: false }) bomGrid!: BomGridComponent;

  readonly detachedWindowOpen = signal<boolean>(false);

  ngOnInit(): void {
    this.detachedWindowOpen.set(this.getStorageValue(STORAGE_KEYS.IS_DETACHED) === 'true');
    this.setupBroadcastChannel();
    // Do NOT start the window monitor here: on component re-creation (navigation / tool switch)
    // `detachedWindow` is always null, so the monitor would immediately detect "window closed"
    // and incorrectly reset the detached state.  The monitor is started inside detach() when we
    // have a real Window reference.  BroadcastChannel handles PANEL_CLOSED / PANEL_ATTACHED
    // while the detached window is alive.
  }

  onHeaderToolSelected(event: { id: 'detach' | 'refresh' } | null): void {
    if (!event) return;
    switch (event.id) {
      case 'detach':
        this.detach();
        break;
      case 'refresh':
        this.bomGrid?.refreshData();
        this.refresh.emit();
        break;
      default:
        break;
    }
  }

  onGridOptionChanged(event: DxDataGridTypes.OptionChangedEvent): void {
    if (this.isApplyingRemoteState) return;
    if (this.isGridStateChange(event) && this.bomGrid) {
      this.scheduleGridStateBroadcast();
    }
  }

  /**
   * Comma-joined model IDs passed to the BomGridComponent.
   * Returns null when no models are loaded (no model-scoped filter is applied).
   */
  readonly joinedModelId = computed<string | null>(() => {
    const ids = this.modelIds();
    return ids.length > 0 ? ids.join(',') : null;
  });

  private detach(): void {
    try {
      if (this.bomGrid) {
        const currentState = this.bomGrid.getGridState();
        this.setStorageValue(STORAGE_KEYS.GRID_STATE, JSON.stringify(currentState));
      }

      const routeUrl = this.router.createUrlTree(['/detached-bom']).toString();
      const fullUrl = `${window.location.origin}${routeUrl}`;
      this.detachedWindow = window.open(fullUrl, 'bomPanel', 'scrollbars=yes,resizable=yes');

      if (this.detachedWindow) {
        this.transferSessionTokenToDetachedWindow(this.detachedWindow);
        this.setDetachedWindowState(true);
        this.startDetachedWindowMonitor();
        this.detached.emit();
      }
    } catch (error) {
      console.error('Error during detach operation:', error);
    }
  }

  private setupBroadcastChannel(): void {
    if (typeof BroadcastChannel === 'undefined') return;

    try {
      this.broadcastChannel = new BroadcastChannel('bom-sync-channel');
      this.broadcastChannel.addEventListener('message', (event) => {
        const message: BOMSyncMessage = event.data;
        this.handleBroadcastMessage(message);
      });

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

  private handleBroadcastMessage(message: BOMSyncMessage): void {
    switch (message.type) {
      case 'GRID_STATE_CHANGE':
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
      case 'PANEL_ATTACHED':
        this.detachedWindow = null;
        this.setDetachedWindowState(false);
        this.stopDetachedWindowMonitor();
        this.bomGrid?.applyExternalSelection([]);
        this.attached.emit();
        break;
      default:
        break;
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
        this.attached.emit();
      }
    }, this.detachedWindowMonitorIntervalMs);
  }

  private stopDetachedWindowMonitor(): void {
    if (this.detachedWindowMonitorId !== null) {
      clearInterval(this.detachedWindowMonitorId);
      this.detachedWindowMonitorId = null;
    }
  }

  private transferSessionTokenToDetachedWindow(detachedWindow: Window): void {
    try {
      const token = window.sessionStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
      if (!token) return;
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

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }

  private getStorageValue(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private setStorageValue(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage unavailable
    }
  }
}
