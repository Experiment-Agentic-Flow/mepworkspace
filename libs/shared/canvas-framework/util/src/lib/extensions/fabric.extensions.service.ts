import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

export class FabricExtensionsService {
  static initialize() {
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
