import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationCanvas } from './fabric.extensions.annotation-canvas';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsPolygonWorkspace } from './fabric.extensions.polygon-workspace';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

export class FabricExtensionsService {
  static initialize() {
    FabricExtensionsAmorphousVertex.initialize();
    FabricExtensionsAnnotationCanvas.initialize();
    FabricExtensionsObject.initialize();
    FabricExtensionsPolyVertex.initialize();
    FabricExtensionsRectangleWorkspace.initialize();
    FabricExtensionsPolygonWorkspace.initialize();
    FabricExtensionsStickyNote.initialize();
  }
}

declare global {
  namespace fabric {
    interface Object {
      callSuper<T extends keyof this>(methodName: T, ...params: any[]);
    }
    interface IUtilAnimation {
      cancelAnimFrame(animFrameId),
      requestAnimFrame(callback: FrameRequestCallback): number;
    }
  }
}
