import { Injectable, inject } from '@angular/core';
import { ViewerIntegrationService } from './viewer-integration.service';
import { worldToScreenPixels } from './world-to-screen.util';

/**
 * Camera projection and optional Threejs plugin access for viewer overlays.
 */
@Injectable({ providedIn: 'root' })
export class ViewerSceneOverlayService {
  private readonly viewerIntegration = inject(ViewerIntegrationService);

  /** Try to obtain the internal Threejs plugin from web3d-viewer (name `threejs`). */
  getThreejsPlugin(viewer: unknown): unknown {
    const v = viewer as { plugins?: Record<string, unknown> };
    const bag = v?.plugins;
    if (!bag) return null;
    const named = bag['threejs'] ?? bag['Threejs'];
    if (named) return named;
    for (const key of Object.keys(bag)) {
      const p = bag[key] as { name?: string } | undefined;
      if (p && typeof p === 'object' && p.name === 'threejs') {
        return p;
      }
    }
    return null;
  }

  /**
   * Project a world-space point to CSS pixels relative to `containerRect`
   * (top-left of the overlay host, typically `.focus-frame-canvas`).
   */
  worldToScreen(
    world: { x: number; y: number; z: number },
    containerRect: DOMRectReadOnly
  ): { x: number; y: number } | null {
    const viewer = this.viewerIntegration.getViewerInstance();
    const cam = (viewer as { camera?: unknown } | null)?.camera as
      | {
          matrixWorldInverse?: { elements: Float32Array | number[] };
          projectionMatrix?: { elements: Float32Array | number[] };
        }
      | undefined;
    if (!cam?.projectionMatrix || !cam.matrixWorldInverse) {
      return null;
    }

    return worldToScreenPixels(world, cam.projectionMatrix, cam.matrixWorldInverse, containerRect);
  }

  /** Same as worldToScreen with a vector-like object. */
  vectorWorldToScreen(
    world: { x: number; y: number; z: number },
    containerRect: DOMRectReadOnly
  ): { x: number; y: number } | null {
    return this.worldToScreen(world, containerRect);
  }
}
