import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationCanvas } from './fabric.extensions.annotation-canvas';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';
import { FabricExtensionsService } from './fabric.extensions.service';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

describe('FabricExtensionsService', () => {
  beforeEach(() => {
    spyOn(FabricExtensionsAmorphousVertex, 'initialize');
    spyOn(FabricExtensionsAnnotationCanvas, 'initialize');
    spyOn(FabricExtensionsObject, 'initialize');
    spyOn(FabricExtensionsPolyVertex, 'initialize');
    spyOn(FabricExtensionsRectangleWorkspace, 'initialize');
    spyOn(FabricExtensionsStickyNote, 'initialize');
  });

  describe('initialize()', () => {
    it('should initialize FabricExtensionsAmorphousVertex', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsAmorphousVertex.initialize).toHaveBeenCalledWith();
    });
    
    it('should initialize FabricExtensionsAnnotationCanvas', () => {
      FabricExtensionsAnnotationCanvas.initialize();
      expect(FabricExtensionsAnnotationCanvas.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsObject', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsObject.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsPolyVertex', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsPolyVertex.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsRectangleWorkspace', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsRectangleWorkspace.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsStickyNote', () => {
      FabricExtensionsService.initialize();
      expect(FabricExtensionsStickyNote.initialize).toHaveBeenCalledWith();
    });
  });
});
