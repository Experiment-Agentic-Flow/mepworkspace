import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsService } from './fabric.extensions.service';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

describe('FabricExtensionsService', () => {
  beforeEach(() => {
    spyOn(FabricExtensionsObject, 'initialize');
    spyOn(FabricExtensionsPolyVertex, 'initialize');
    spyOn(FabricExtensionsStickyNote, 'initialize');
  });

  describe('initialize()', () => {
    it('should initialize FabricExtensionsObject', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsObject.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsPolyVertex', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsPolyVertex.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsStickyNote', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsStickyNote.initialize).toHaveBeenCalledWith();
    });
  });
});
