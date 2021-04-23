import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

export class FabricExtensionsService {
  static initialize() {
    FabricExtensionsObject.initialize();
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
