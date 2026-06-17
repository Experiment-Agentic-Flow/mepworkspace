import { Component, OnInit, ViewChild, computed, signal } from '@angular/core';
import { FabuiToolbarComponent, ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { Viewer3DComponent } from './fabui-3d-viewer.component';
import { SidePanelComponent } from './side-panel/side-panel.component';

const PANEL_STORAGE_KEYS = {
  COLLAPSED: 'bom-panel-collapsed',
  SIDE_SIZE: 'bom-panel-width',
} as const;

const SIDE_PANEL_BOUNDS = {
  defaultSize: 600,
  min: 300,
  max: 1200,
} as const;

/**
 * Viewer 3D component container.
 * Main component for the 3D viewer with Bill of Materials integration.
 */
@Component({
  selector: 'fabui-3d-viewer-container',
  standalone: true,
  imports: [TranslocoModule, SidePanelComponent, FabuiToolbarComponent, Viewer3DComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './viewer-3d-container.component.html',
  styleUrls: ['./viewer-3d-container.component.scss'],
})
export class Viewer3DComponentContainer implements OnInit {
  @ViewChild(SidePanelComponent, { static: false }) sidePanel?: SidePanelComponent;

  show3DViewer = false;

  // Panel state
  readonly panelOpen = signal<boolean>(true);
  readonly panelSize = signal<number>(SIDE_PANEL_BOUNDS.defaultSize);
  readonly panelMinSize = computed(() => SIDE_PANEL_BOUNDS.min);
  readonly panelMaxSize = computed(() => SIDE_PANEL_BOUNDS.max);
  readonly panelReservedSize = computed(() => {
    return Math.max(SIDE_PANEL_BOUNDS.min, Math.min(SIDE_PANEL_BOUNDS.max, this.panelSize()));
  });
  readonly toolbarRailWidth = 40;
  readonly contentRightOffset = computed(() => {
    return this.toolbarRailWidth + (this.panelOpen() ? this.panelReservedSize() : 0);
  });
  readonly contentWidth = computed(() => {
    return this.panelOpen()
      ? `calc(100% - ${this.panelReservedSize() + this.toolbarRailWidth}px)`
      : `calc(100% - ${this.toolbarRailWidth}px)`;
  });
  readonly panelTools: readonly ToolbarToolId[] = ['bill-of-materials'];
  readonly activeTool = signal<ToolbarToolId | null>('bill-of-materials');

  constructor() {
    this.show3DViewer = confirm('Show the 3D viewer (still in development)?\n\nClick "Cancel" to only show the BOM.');
  }

  ngOnInit(): void {
    this.panelOpen.set(this.getStorageValue(PANEL_STORAGE_KEYS.COLLAPSED) !== 'true');
    this.panelSize.set(this.getStoredPanelSize());
  }

  onRetryOrRefresh(): void {
    this.sidePanel?.bomGrid?.refreshData();
  }

  togglePanel(): void {
    this.onPanelOpenChanged(!this.panelOpen());
  }

  onPanelOpenChanged(isOpen: boolean): void {
    this.panelOpen.set(isOpen);
    this.setStorageValue(PANEL_STORAGE_KEYS.COLLAPSED, String(!isOpen));
  }

  onPanelResized(event: { size: number }): void {
    if (!Number.isFinite(event.size) || event.size <= 0) {
      return;
    }

    const clampedSize = Math.max(SIDE_PANEL_BOUNDS.min, Math.min(SIDE_PANEL_BOUNDS.max, event.size));
    this.panelSize.set(clampedSize);
    this.setStoredPanelSize(clampedSize);
  }

  onToolbarToolSelected(tool: { id: ToolbarToolId } | null): void {
    switch (tool?.id) {
      case 'bill-of-materials':
        this.activeTool.set('bill-of-materials');
        this.panelOpen.set(true);
        break;
      //--- handle other tools as needed ---
      default:
        this.activeTool.set(null);
        this.panelOpen.set(false);
    }
  }

  private getStoredPanelSize(): number {
    const parsed = Number.parseInt(this.getStorageValue(PANEL_STORAGE_KEYS.SIDE_SIZE) ?? '', 10);

    if (Number.isNaN(parsed) || parsed <= 0) {
      return SIDE_PANEL_BOUNDS.defaultSize;
    }

    return Math.max(SIDE_PANEL_BOUNDS.min, Math.min(SIDE_PANEL_BOUNDS.max, parsed));
  }

  private setStoredPanelSize(size: number): void {
    this.setStorageValue(PANEL_STORAGE_KEYS.SIDE_SIZE, String(size));
  }

  private getStorageValue(key: string): string | null {
    return localStorage.getItem(key);
  }

  private setStorageValue(key: string, value: string): void {
    localStorage.setItem(key, value);
  }
}
