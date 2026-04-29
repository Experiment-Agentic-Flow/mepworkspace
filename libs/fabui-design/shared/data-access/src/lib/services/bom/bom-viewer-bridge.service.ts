/**
 * Keeps the 3D viewer and detached BOM window in sync when the docked `BomPanelComponent`
 * is destroyed. Forwards viewer selection to `BomStateService` and applies
 * `SELECT_IN_VIEWER` requests from the detached window to `ViewerIntegrationService`.
 */
import { Injectable, inject, signal, effect, untracked } from '@angular/core';
import { Subscription } from 'rxjs';
import { BomStateService } from './bom-state.service';
import { AssemblyFacade } from '../../+state/assembly/assembly.facade';
import { ViewerIntegrationService } from '../assembly/viewer-integration.service';
import { ConnectivityIndexService } from '../assembly/connectivity-index.service';

@Injectable({ providedIn: 'root' })
export class BomViewerBridgeService {
  private readonly bomState = inject(BomStateService);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly viewerIntegration = inject(ViewerIntegrationService);
  private readonly connectivityIndex = inject(ConnectivityIndexService);

  private readonly active = signal(false);
  private facadeSub: Subscription | null = null;

  constructor() {
    effect(() => {
      if (!this.active()) {
        return;
      }
      const req = this.bomState.viewerSelectRequest();
      if (req === null) {
        return;
      }
      const ts = req.timestamp;
      if (req.elementIds.length === 0) {
        untracked(() => {
          void this.clearViewerSelectionFromDetached(ts);
        });
        return;
      }
      untracked(() => {
        void this.applyDetachedViewerSelect(req.elementIds, ts);
      });
    });
  }

  /**
   * Call when the BOM panel is detached to the popup window (main window no longer has `BomPanelComponent`).
   */
  activate(): void {
    if (this.active()) {
      return;
    }
    this.active.set(true);

    this.facadeSub = this.assemblyFacade.selectedElementIds$.subscribe((ids) => {
      this.bomState.updateViewerSelection(ids);
    });
  }

  /**
   * Call when the docked BOM panel is shown again, or when leaving the viewer page.
   */
  deactivate(): void {
    if (!this.active() && !this.facadeSub) {
      return;
    }
    this.active.set(false);
    this.facadeSub?.unsubscribe();
    this.facadeSub = null;
    this.bomState.clearViewerSelectRequest();
  }

  /** Whether the bridge is forwarding viewer selection for a detached BOM. */
  isActive(): boolean {
    return this.active();
  }

  private async clearViewerSelectionFromDetached(requestTimestamp: number): Promise<void> {
    try {
      this.assemblyFacade.setSelectedElements([]);
      this.viewerIntegration.clearViewerSelection();
    } finally {
      const current = this.bomState.viewerSelectRequest();
      if (current?.timestamp === requestTimestamp) {
        this.bomState.clearViewerSelectRequest();
      }
    }
  }

  private async applyDetachedViewerSelect(elementIds: string[], requestTimestamp: number): Promise<void> {
    try {
      const resolved = this.connectivityIndex.toViewerElementIds(elementIds);
      const idsForViewer = resolved.length > 0 ? resolved : elementIds;

      this.assemblyFacade.setSelectedElements(idsForViewer);
      this.viewerIntegration.isProgrammaticSelection.set(true);
      try {
        let ok = await this.viewerIntegration.selectElementsInViewer(idsForViewer);
        if (!ok) {
          ok = await this.viewerIntegration.simulateViewerSelection(idsForViewer);
        }
        if (!ok) {
          await this.viewerIntegration.highlightElements(idsForViewer, '#0063a3');
        }
      } finally {
        this.viewerIntegration.isProgrammaticSelection.set(false);
      }
    } finally {
      const current = this.bomState.viewerSelectRequest();
      if (current?.timestamp === requestTimestamp) {
        this.bomState.clearViewerSelectRequest();
      }
    }
  }
}
