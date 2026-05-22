import { Component, OnInit, inject, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Viewer3DFacade } from '@hcworkspace/fabui/viewer3D/data-access';
import { BOMItem } from '@hcworkspace/fabui/viewer3D/model';
import { FabuiToolbarComponent, ToolbarToolId } from '@hcworkspace/fabui/shared/common/ui';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from '../../transloco.scope';
import { SidePanelComponent } from './side-panel/side-panel.component';
import { map } from 'rxjs';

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
 * Viewer 3D Component
 *
 * Main component for the 3D viewer with Bill of Materials integration.
 */
@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [TranslocoModule, SidePanelComponent, FabuiToolbarComponent],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss'],
})
export class Viewer3DComponent implements OnInit {
  // Facade for state management
  public readonly viewer3DFacade = inject(Viewer3DFacade);

  // Signals for component state
  public readonly billOfMaterials = toSignal(this.viewer3DFacade.billOfMaterials$, {
    initialValue: [] as BOMItem[],
  });
  public readonly loading = toSignal(this.viewer3DFacade.loading$, { initialValue: false });
  public readonly error = toSignal(this.viewer3DFacade.error$.pipe(map((error) => error?.message ?? null)), {
    initialValue: null,
  });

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
  readonly activeToolId = computed<ToolbarToolId | null>(() => {
    return this.panelOpen() ? 'bill-of-materials' : null;
  });

  ngOnInit(): void {
    this.panelOpen.set(this.getStorageValue(PANEL_STORAGE_KEYS.COLLAPSED) !== 'true');
    this.panelSize.set(this.getStoredPanelSize());
    // this.viewer3DFacade.getBillOfMaterials(); //!MW!
  }

  onRetryOrRefresh(): void {
    // this.viewer3DFacade.getBillOfMaterials(); //!MW!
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

  onToolbarToolSelected(event: { id: ToolbarToolId }): void {
    if (event.id === 'bill-of-materials') {
      this.togglePanel();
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
