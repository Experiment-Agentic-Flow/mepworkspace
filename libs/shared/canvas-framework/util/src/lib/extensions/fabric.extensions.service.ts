import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

export class FabricExtensionsService {
  static initialize() {
    FabricExtensionsAmorphousVertex.initialize();
    FabricExtensionsObject.initialize();
    FabricExtensionsPolyVertex.initialize();
    FabricExtensionsStickyNote.initialize();
  }
}

declare global {
  namespace fabric {
    interface Object {
      callSuper<T extends keyof this>(methodName: T, ...params: any[]);
    }
  }
}
