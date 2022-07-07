import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';
import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationCanvas } from './fabric.extensions.annotation-canvas';
import { FabricExtensionsAnnotationOutline } from './fabric.extensions.annotation-outline';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';
import { FabricExtensionsLinkedView } from './fabric.extensions.linked-view';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';
import { FabricExtensionsService } from './fabric.extensions.service';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

describe('FabricExtensionsService', () => {
  let fabricExtensionsAnnotationCanvas: FabricExtensionsAnnotationCanvas;
  let fabricExtensionsActiveSelection: FabricExtensionsActiveSelection;
  let fabricExtensionsCircleStyled: FabricExtensionsCircleStyled;
  let fabricExtensionsService: FabricExtensionsService;
  let fabricExtensionsAnnotationOutline: FabricExtensionsAnnotationOutline;
  let fabricExtensionsLinkedView: FabricExtensionsLinkedView;

  beforeEach(() => {
    fabricExtensionsActiveSelection = MockService(FabricExtensionsActiveSelection);
    spyOnAllFunctions(fabricExtensionsActiveSelection);

    fabricExtensionsAnnotationCanvas = MockService(FabricExtensionsAnnotationCanvas);
    spyOnAllFunctions(fabricExtensionsAnnotationCanvas);

    fabricExtensionsLinkedView = MockService(FabricExtensionsLinkedView);
    spyOnAllFunctions(fabricExtensionsLinkedView);

    fabricExtensionsCircleStyled = MockService(FabricExtensionsCircleStyled);
    spyOnAllFunctions(fabricExtensionsCircleStyled);

    fabricExtensionsAnnotationOutline = MockService(FabricExtensionsAnnotationOutline);
    spyOnAllFunctions(fabricExtensionsAnnotationOutline);

    spyOn(FabricExtensionsAmorphousVertex, 'initialize');
    spyOn(FabricExtensionsObject, 'initialize');
    spyOn(FabricExtensionsPolyVertex, 'initialize');
    spyOn(FabricExtensionsRectangleWorkspace, 'initialize');
    spyOn(FabricExtensionsStickyNote, 'initialize');

    fabricExtensionsService = TestBed.configureTestingModule({
      providers: [
        { provide: FabricExtensionsActiveSelection, useValue: fabricExtensionsActiveSelection },
        { provide: FabricExtensionsAnnotationCanvas, useValue: fabricExtensionsAnnotationCanvas },
        { provide: FabricExtensionsCircleStyled, useValue: fabricExtensionsCircleStyled },
        { provide: FabricExtensionsAnnotationOutline, useValue: fabricExtensionsAnnotationOutline },
        { provide: FabricExtensionsLinkedView, useValue: fabricExtensionsLinkedView },
      ],
    }).inject(FabricExtensionsService);
  });

  describe('initialize()', () => {
    it('should initialize FabricExtensionsActiveSelection', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsActiveSelection.initializeExtension).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsAmorphousVertex', () => {
      fabricExtensionsService.initialize();
      expect(FabricExtensionsAmorphousVertex.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsAnnotationCanvas', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsAnnotationCanvas.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsCircleStyled', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsCircleStyled.initializeExtension).toHaveBeenCalledWith();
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

    it('should initialize FabricExtensionsAnnotationOutline', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsAnnotationOutline.initializeExtension).toHaveBeenCalledWith();
    });
    it('should initialize FabricExtensionsLinkedView', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsLinkedView.initialize).toHaveBeenCalledWith();
    });
  });
});
