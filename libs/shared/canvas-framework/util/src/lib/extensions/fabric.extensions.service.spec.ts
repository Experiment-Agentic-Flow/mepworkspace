import { FabricExtensionsService } from './fabric.extensions.service';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

describe('FabricExtensionsService', () => {
  beforeEach(() => {
    spyOn(FabricExtensionsStickyNote, 'initialize');
  });

  describe('initialize()', () => {
    it('should initialize FabricExtensionsStickyNote', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsStickyNote.initialize).toHaveBeenCalledWith();
    });
  });
});
