import { Injectable, inject } from '@angular/core';
import type { Bound3d } from '../../util/geometry/xyz';
import { AssemblyViewerOverlayStateService } from './assembly-viewer-overlay-state.service';

/**
 * Controls preview bounding-box visualization in the 3D viewer (wireframe overlay).
 * Panel dimensions remain in {@link SelectionSectionComponent}.
 */
@Injectable({ providedIn: 'root' })
export class BoundingBoxOverlayService {
  private readonly overlayState = inject(AssemblyViewerOverlayStateService);

  updatePreviewBoundingBox(dimensions: Bound3d | null): void {
    this.overlayState.previewBoundingBox.set(dimensions);
  }

  setWireframeVisible(visible: boolean): void {
    this.overlayState.showBoundingBoxWireframe.set(visible);
  }

  clear(): void {
    this.overlayState.clearPreviewBoundingBox();
  }
}
