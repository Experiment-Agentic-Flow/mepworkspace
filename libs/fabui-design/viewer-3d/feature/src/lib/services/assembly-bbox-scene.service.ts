import { Injectable, inject, effect, DestroyRef } from '@angular/core';
import { AssemblyViewerOverlayStateService } from '@hcworkspace/fabui-design/shared/data-access';
import type { Bound3d } from '@hcworkspace/fabui-design/shared/data-access';

// ── Minimal duck-typed interfaces for Three.js objects ────────────────────────
// The viewer bundles its own Three.js copy. We avoid importing 'three' directly
// to prevent loading two copies (which breaks instanceof checks and inflates the
// bundle). We only declare the surface area we actually use.

interface ThreeGeometry {
  dispose(): void;
}

interface ThreeMaterial {
  dispose(): void;
}

interface ThreeObject3D {
  position: { set(x: number, y: number, z: number): void };
  name: string;
  geometry: ThreeGeometry;
  material: ThreeMaterial;
}

interface ThreeScene {
  isScene: true;
  type: 'Scene';
  add(obj: ThreeObject3D): void;
  remove(obj: ThreeObject3D): void;
}

// Constructor signatures for the Three.js classes the viewer exposes at runtime
interface ThreeCtor {
  BoxGeometry: new (w: number, h: number, d: number) => ThreeGeometry;
  EdgesGeometry: new (geo: ThreeGeometry) => ThreeGeometry;
  LineBasicMaterial: new (params: {
    color: number;
    linewidth: number;
    depthTest: boolean;
    transparent: boolean;
    opacity: number;
  }) => ThreeMaterial;
  LineSegments: new (geo: ThreeGeometry, mat: ThreeMaterial) => ThreeObject3D;
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Injects a wireframe bounding-box LineSegments object directly into the
 * fab-3d-viewer's Three.js scene so the box appears as a true 3D object
 * that follows the camera and depth-tests correctly.
 *
 * Access path (defensive): tc-fab-viewer-3d → ._api.scene / .scene
 *
 * The service reacts to AssemblyViewerOverlayStateService.previewBoundingBox:
 *  - non-null  → create/update the wireframe in the 3D scene
 *  - null      → remove it
 */
@Injectable({ providedIn: 'root' })
export class AssemblyBboxSceneService {
  private readonly overlayState = inject(AssemblyViewerOverlayStateService);
  private readonly destroyRef = inject(DestroyRef);

  private wireframe: ThreeObject3D | null = null;

  constructor() {
    effect(() => {
      const box = this.overlayState.previewBoundingBox();
      if (box && this.overlayState.showBoundingBoxWireframe()) {
        this.showBox(box);
      } else {
        this.removeBox();
      }
    });

    this.destroyRef.onDestroy(() => this.removeBox());
  }

  // ── Public API ────────────────────────────────────────────────────────────

  /** Call once after the viewer element is ready (optional — effect auto-fires too). */
  refresh(): void {
    const box = this.overlayState.previewBoundingBox();
    if (box) this.showBox(box);
  }

  // ── Private ───────────────────────────────────────────────────────────────

  private showBox(box: Bound3d): void {
    const scene = this.resolveScene();
    if (!scene) return;

    const THREE = this.resolveThree();
    if (!THREE) return;

    const dx = box.max.x - box.min.x;
    const dy = box.max.y - box.min.y;
    const dz = box.max.z - box.min.z;
    const cx = (box.min.x + box.max.x) / 2;
    const cy = (box.min.y + box.max.y) / 2;
    const cz = (box.min.z + box.max.z) / 2;

    if (this.wireframe) {
      // Update existing box instead of re-creating
      this.wireframe.position.set(cx, cy, cz);
      this.wireframe.geometry.dispose();
      this.wireframe.geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(dx, dy, dz));
    } else {
      const geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(dx, dy, dz));
      const material = new THREE.LineBasicMaterial({
        color: 0x0063a3,
        linewidth: 1,
        depthTest: true,
        transparent: true,
        opacity: 0.85,
      });
      this.wireframe = new THREE.LineSegments(geometry, material);
      this.wireframe.position.set(cx, cy, cz);
      this.wireframe.name = 'assembly-preview-bbox';
      scene.add(this.wireframe);
    }

    this.invalidateViewer();
  }

  private removeBox(): void {
    if (!this.wireframe) return;
    const scene = this.resolveScene();
    scene?.remove(this.wireframe);
    this.wireframe.geometry.dispose();
    this.wireframe.material.dispose();
    this.wireframe = null;
    this.invalidateViewer();
  }

  /**
   * Resolves the THREE constructor namespace from the viewer's bundled copy.
   *
   * The viewer exposes THREE on its internal API so we can construct objects
   * that are compatible with its scene graph without loading a second copy.
   */
  private resolveThree(): ThreeCtor | null {
    const tcFabEl = document.querySelector('tc-fab-viewer-3d') as any;
    if (!tcFabEl) return null;

    const inner = tcFabEl.viewer ?? tcFabEl._viewer;
    const api = inner?._api ?? tcFabEl._api;

    // The viewer typically exposes THREE on its internal API object
    const three = api?.THREE ?? inner?.THREE ?? (tcFabEl as any).THREE;
    if (three?.LineSegments && three?.EdgesGeometry) return three as ThreeCtor;

    return null;
  }

  /**
   * Tries multiple access paths to find the Three.js Scene in the viewer.
   *
   * We use duck-typing (isScene / type === 'Scene') instead of
   * `instanceof THREE.Scene` because the viewer bundles its own Three.js copy.
   * Having two copies loaded triggers the "Multiple instances of Three.js"
   * warning and makes instanceof checks fail across the boundary.
   */
  private resolveScene(): ThreeScene | null {
    const tcFabEl = document.querySelector('tc-fab-viewer-3d') as any;
    if (!tcFabEl) return null;

    const inner = tcFabEl.viewer ?? tcFabEl._viewer;
    const api = inner?._api;

    // Path 1: inner._api.scene  (most reliable — used internally by all plugins)
    if (isScene(api?.scene)) return api.scene as ThreeScene;

    // Path 2: _api.scene on the element itself
    if (isScene(tcFabEl._api?.scene)) return tcFabEl._api.scene as ThreeScene;

    // Path 3: inner.scene directly
    if (isScene(inner?.scene)) return inner.scene as ThreeScene;

    // Path 4: threejsPlugin._renderPass.scene (overlay scene, rendered after AA)
    const plugin = inner?.threejsPlugin ?? inner?.plugins?.['threejsPlugin'] ?? inner?.plugins?.['threejs'];
    if (isScene(plugin?._renderPass?.scene)) return plugin._renderPass.scene as ThreeScene;

    return null;
  }

  private invalidateViewer(): void {
    const tcFabEl = document.querySelector('tc-fab-viewer-3d') as any;
    const inner = tcFabEl?.viewer ?? tcFabEl?._viewer;
    const api = inner?._api ?? inner;
    if (typeof api?.renderingManager?.redraw === 'function') {
      api.renderingManager.redraw();
    } else if (typeof inner?.invalidate === 'function') {
      inner.invalidate();
    }
  }
}

/**
 * Duck-type check for a Three.js Scene object.
 * Avoids `instanceof THREE.Scene` which breaks when multiple Three.js copies
 * are loaded (our package vs the viewer's bundled copy).
 */
function isScene(obj: unknown): obj is ThreeScene {
  if (!obj || typeof obj !== 'object') return false;
  const o = obj as Record<string, unknown>;
  return o['isScene'] === true || o['type'] === 'Scene';
}
