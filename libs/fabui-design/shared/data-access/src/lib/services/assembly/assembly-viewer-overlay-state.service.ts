import { Injectable, signal } from '@angular/core';
import type { Bound3d } from '../../util/geometry/xyz';

/**
 * Bridges assembly creation UI (assemblies tab) with viewer-level overlays
 * (tags, bounding box) that render outside the side panel.
 */
@Injectable({ providedIn: 'root' })
export class AssemblyViewerOverlayStateService {
  /** Combined bounding box of current selection preview (creation/edit). */
  readonly previewBoundingBox = signal<Bound3d | null>(null);

  /** User toggle: show wireframe box in the 3D view (panel stats always show). */
  readonly showBoundingBoxWireframe = signal(true);

  clearPreviewBoundingBox(): void {
    this.previewBoundingBox.set(null);
  }
}
