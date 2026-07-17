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
   *
   * Camera lookup order:
   * 1. viewer.camera (Web3DViewer passed to onViewerReady)
   * 2. tcFabViewer.viewer.camera / tcFabViewer._viewer.camera (inner Web3DViewer)
   */
  worldToScreen(
    world: { x: number; y: number; z: number },
    containerRect: DOMRectReadOnly
  ): { x: number; y: number } | null {
    const cam = this.resolveCamera();
    if (!cam?.projectionMatrix || !cam.matrixWorldInverse) {
      return null;
    }
    return worldToScreenPixels(world, cam.projectionMatrix, cam.matrixWorldInverse, containerRect);
  }

  private resolveCamera():
    | {
        projectionMatrix?: { elements: Float32Array | number[] };
        matrixWorldInverse?: { elements: Float32Array | number[] };
      }
    | undefined {
    type CamLike = {
      projectionMatrix?: { elements: Float32Array | number[] };
      matrixWorldInverse?: { elements: Float32Array | number[] };
    };

    // 1. Camera from the stored viewer instance
    const viewer = this.viewerIntegration.getViewerInstance() as { camera?: CamLike } | null;
    const cam = viewer?.camera;
    if (cam?.projectionMatrix && cam?.matrixWorldInverse) {
      return cam;
    }

    // 2. Camera from tc-fab-viewer-3d custom element inner viewer
    const tcFabEl = document.querySelector('tc-fab-viewer-3d') as {
      viewer?: { camera?: CamLike };
      _viewer?: { camera?: CamLike };
    } | null;
    const innerViewer = tcFabEl?.viewer ?? tcFabEl?._viewer;
    const innerCam = innerViewer?.camera;
    if (innerCam?.projectionMatrix && innerCam?.matrixWorldInverse) {
      return innerCam;
    }

    return undefined;
  }

  /** Same as worldToScreen with a vector-like object. */
  vectorWorldToScreen(
    world: { x: number; y: number; z: number },
    containerRect: DOMRectReadOnly
  ): { x: number; y: number } | null {
    return this.worldToScreen(world, containerRect);
  }
}
