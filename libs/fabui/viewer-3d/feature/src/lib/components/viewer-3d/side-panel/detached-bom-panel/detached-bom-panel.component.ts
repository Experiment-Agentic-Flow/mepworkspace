import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FabuiToolbarComponent, ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { Viewer3DFacade } from '@hcworkspace/fabui/viewer3D/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ModusWcButton, ModusWcProgress } from '@trimble-oss/moduswebcomponents-angular';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { featureScopeFactory } from '../../../../transloco.scope';
import { BomGridComponent } from '../bom-grid/bom-grid.component';

const BOM_SYNC_CHANNEL = 'bom-sync-channel';
const MAIN_WINDOW_NOTIFY_DELAY_MS = 500;
const WINDOW_CLOSE_DELAY_MS = 100;
const STORAGE_KEYS = {
  IS_DETACHED: 'bom-panel-is-detached',
  SESSION_TOKEN: 'fabui_session_token',
} as const;
const GRID_STATE_CHANGE_PATTERNS = [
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

type BOMDataRequestPayload = { request: 'current-data' };
type SessionTokenMessage = { type: 'FABUI_SESSION_TOKEN'; token: string };

type BOMSyncMessage =
  | { type: 'DATA_UPDATE'; payload?: BOMItem[] | BOMDataRequestPayload; timestamp: number }
  | { type: 'GRID_STATE_CHANGE'; payload?: unknown; timestamp: number }
  | { type: 'PANEL_CLOSED' | 'PANEL_ATTACHED'; timestamp: number };

@Component({
  selector: 'fabui-detached-bom-panel',
  standalone: true,
  imports: [CommonModule, FabuiToolbarComponent, ModusWcButton, ModusWcProgress, TranslocoModule, BomGridComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './detached-bom-panel.component.html',
  styleUrls: ['./detached-bom-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetachedBOMPanelComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly viewer3DFacade = inject(Viewer3DFacade);
  private broadcastChannel?: BroadcastChannel;
  private isApplyingRemoteState = false;
  private pendingStateBroadcastId: number | null = null;
  private pendingMainWindowNotifyId: number | null = null;
  private resetApplyingRemoteStateId: number | null = null;
  private hasNotifiedAttach = false;
  private hasNotifiedClosed = false;
  private isAttaching = false;
  private readonly onWindowClosing = (): void => {
    this.notifyPanelClosed();
  };
  private readonly onWindowMessage = (event: MessageEvent<unknown>): void => {
    if (event.origin !== window.location.origin) {
      return;
    }

    const opener = window.opener;
    if (!opener || event.source !== opener) {
      return;
    }

    if (this.isSessionTokenMessage(event.data)) {
      window.sessionStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, event.data.token);
    }
  };

  @ViewChild(BomGridComponent, { static: false }) bomGrid!: BomGridComponent;

  // TODO: Drop these signals...
  readonly items = signal<BOMItem[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly headerTools: readonly ToolbarToolId[] = ['attach', 'refresh'];

  ngOnInit(): void {
    // this.setupFacadeIntegration(); // TODO: Drop

    this.setDetachedWindowState(true);

    // Setup BroadcastChannel for communication with main window
    // this.viewer3DFacade.getBillOfMaterials(); // Initial data load // TODO: Drop
    this.setupBroadcastChannel();

    window.addEventListener('beforeunload', this.onWindowClosing);
    window.addEventListener('unload', this.onWindowClosing);
    window.addEventListener('message', this.onWindowMessage);

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('beforeunload', this.onWindowClosing);
      window.removeEventListener('unload', this.onWindowClosing);
      window.removeEventListener('message', this.onWindowMessage);

      this.pendingMainWindowNotifyId = this.clearPendingTimeout(this.pendingMainWindowNotifyId);
      this.pendingStateBroadcastId = this.clearPendingTimeout(this.pendingStateBroadcastId);
      this.resetApplyingRemoteStateId = this.clearPendingTimeout(this.resetApplyingRemoteStateId);
    });

    // Notify main window when this component initializes
    this.notifyMainWindow();
  }

  private setupBroadcastChannel(): void {
    if (typeof BroadcastChannel === 'undefined') {
      return;
    }

    try {
      this.broadcastChannel = new BroadcastChannel(BOM_SYNC_CHANNEL);

      this.broadcastChannel.addEventListener('message', (event: MessageEvent<BOMSyncMessage>) => {
        const message = event.data;
        this.handleBroadcastMessage(message);
      });

      // Cleanup on destroy
      this.destroyRef.onDestroy(() => {
        this.notifyPanelClosed();
        this.broadcastChannel?.close();
      });
    } catch (error) {
      console.warn('BroadcastChannel not supported:', this.getErrorMessage(error));
    }
  }

  private notifyPanelAttached(): void {
    if (this.hasNotifiedAttach) {
      return;
    }

    this.hasNotifiedAttach = true;
    this.setDetachedWindowState(false);
    this.sendBroadcastMessage({
      type: 'PANEL_ATTACHED',
      timestamp: Date.now(),
    });
  }

  private notifyPanelClosed(): void {
    if (this.isAttaching || this.hasNotifiedClosed) {
      return;
    }

    this.hasNotifiedClosed = true;
    this.setDetachedWindowState(false);
    this.sendBroadcastMessage({
      type: 'PANEL_CLOSED',
      timestamp: Date.now(),
    });
  }

  // TODO: Drop...
  // private setupFacadeIntegration(): void {
  //   // Listen to facade for BOM data updates
  //   this.viewer3DFacade.billOfMaterials$
  //     .pipe(takeUntilDestroyed(this.destroyRef))
  //     .subscribe(items => {
  //       this.items.set(items ?? []);
  //       this.error.set(null);
  //     });

  //   // Listen to loading state
  //   this.viewer3DFacade.loading$
  //     .pipe(takeUntilDestroyed(this.destroyRef))
  //     .subscribe(loading => {
  //       this.loading.set(loading);
  //     });

  //   // Listen to error state
  //   this.viewer3DFacade.error$
  //     .pipe(takeUntilDestroyed(this.destroyRef))
  //     .subscribe(error => {
  //       this.error.set(error?.message ?? null);
  //     });
  // }

  private notifyMainWindow(): void {
    // Give some time for the component to fully initialize
    this.pendingMainWindowNotifyId = window.setTimeout(() => {
      this.pendingMainWindowNotifyId = null;
      // Request current data from main window
      this.sendBroadcastMessage({
        type: 'DATA_UPDATE',
        payload: { request: 'current-data' },
        timestamp: Date.now(),
      });
    }, MAIN_WINDOW_NOTIFY_DELAY_MS);
  }

  private sendBroadcastMessage(message: BOMSyncMessage): void {
    if (!this.broadcastChannel) {
      return;
    }

    try {
      this.broadcastChannel.postMessage(message);
    } catch (error) {
      console.warn('Failed to send broadcast message:', this.getErrorMessage(error));
    }
  }

  private clearPendingTimeout(timeoutId: number | null): number | null {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    return null;
  }

  private handleBroadcastMessage(message: BOMSyncMessage): void {
    switch (message.type) {
      case 'DATA_UPDATE':
        // Receive BOM data update from main window
        if (this.isBomItemsPayload(message.payload)) {
          this.items.set(message.payload);
        }
        break;
      case 'GRID_STATE_CHANGE':
        if (message.payload && this.bomGrid) {
          this.isApplyingRemoteState = true;
          try {
            this.bomGrid.applyGridState(message.payload);
          } finally {
            this.resetApplyingRemoteStateId = this.clearPendingTimeout(this.resetApplyingRemoteStateId);

            this.resetApplyingRemoteStateId = window.setTimeout(() => {
              this.resetApplyingRemoteStateId = null;
              this.isApplyingRemoteState = false;
            }, 0);
          }
        }
        break;
      default:
        break;
    }
  }

  onGridOptionChanged(event: DxDataGridTypes.OptionChangedEvent): void {
    if (this.isApplyingRemoteState) return;

    // Send grid state changes back to main window
    if (this.isGridStateChange(event) && this.bomGrid) {
      this.scheduleGridStateBroadcast();
    }
  }

  onHeaderToolSelected(event: { id: ToolbarToolId }): void {
    switch (event.id) {
      case 'attach':
        this.attachPanel();
        break;
      case 'refresh':
        this.refreshData();
        break;
      default:
        break;
    }
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    try {
      return JSON.stringify(error);
    } catch {
      return String(error);
    }
  }

  private isBomItemsPayload(payload: unknown): payload is BOMItem[] {
    return Array.isArray(payload);
  }

  private isSessionTokenMessage(payload: unknown): payload is SessionTokenMessage {
    if (!payload || typeof payload !== 'object') {
      return false;
    }

    return Reflect.get(payload, 'type') === 'FABUI_SESSION_TOKEN' && typeof Reflect.get(payload, 'token') === 'string';
  }

  private isGridStateChange(event: DxDataGridTypes.OptionChangedEvent): boolean {
    const fullName = event.fullName;
    if (!fullName) return false;

    return GRID_STATE_CHANGE_PATTERNS.some((pattern) => fullName.includes(pattern));
  }

  private scheduleGridStateBroadcast(): void {
    if (!this.bomGrid) return;

    this.pendingStateBroadcastId = this.clearPendingTimeout(this.pendingStateBroadcastId);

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

  refreshData(): void {
    // Refresh data from facade
    // this.viewer3DFacade.getBillOfMaterials(); // TODO: Refresh BOM grid component's DataSource
  }

  attachPanel(): void {
    // Notify main window to open the side panel
    this.isAttaching = true;
    this.notifyPanelAttached();
    // Close this detached window
    setTimeout(() => {
      window.close();
    }, WINDOW_CLOSE_DELAY_MS);
  }

  private setDetachedWindowState(isDetached: boolean): void {
    localStorage.setItem(STORAGE_KEYS.IS_DETACHED, String(isDetached));
  }
}
