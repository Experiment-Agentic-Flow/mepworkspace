import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';
import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationCanvas } from './fabric.extensions.annotation-canvas';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';
import { FabricExtensionsService } from './fabric.extensions.service';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

describe('FabricExtensionsService', () => {
  let fabricExtensionsActiveSelection: FabricExtensionsActiveSelection;
  let fabricExtensionsCircleStyles: FabricExtensionsCircleStyled;
  let fabricExtensionsService: FabricExtensionsService;

  beforeEach(() => {
    fabricExtensionsActiveSelection = MockService(FabricExtensionsActiveSelection);
    fabricExtensionsCircleStyles = MockService(FabricExtensionsCircleStyled);
    spyOnAllFunctions(fabricExtensionsActiveSelection);

    spyOn(FabricExtensionsAmorphousVertex, 'initialize');
    spyOn(FabricExtensionsAnnotationCanvas, 'initialize');
    spyOn(FabricExtensionsObject, 'initialize');
    spyOn(FabricExtensionsPolyVertex, 'initialize');
    spyOn(FabricExtensionsRectangleWorkspace, 'initialize');
    spyOn(FabricExtensionsStickyNote, 'initialize');

    fabricExtensionsService = TestBed.configureTestingModule({
      providers: [
        { provide: FabricExtensionsActiveSelection, useValue: fabricExtensionsActiveSelection },
        { provide: FabricExtensionsCircleStyled, useValue: fabricExtensionsCircleStyles },
      ],
    }).inject(FabricExtensionsService);
  });

  describe('initialize()', () => {
    it('should initialize FabricExtensionsAmorphousVertex', () => {
      fabricExtensionsService.initialize();
      expect(FabricExtensionsAmorphousVertex.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsAnnotationCanvas', () => {
      FabricExtensionsAnnotationCanvas.initialize();
      expect(FabricExtensionsAnnotationCanvas.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsObject', () => {
      fabricExtensionsService.initialize();
      expect(FabricExtensionsObject.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsPolyVertex', () => {
      fabricExtensionsService.initialize();
      expect(FabricExtensionsPolyVertex.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsRectangleWorkspace', () => {
      fabricExtensionsService.initialize();
      expect(FabricExtensionsRectangleWorkspace.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsStickyNote', () => {
      fabricExtensionsService.initialize();
      expect(FabricExtensionsStickyNote.initialize).toHaveBeenCalledWith();
    });
  });
});
