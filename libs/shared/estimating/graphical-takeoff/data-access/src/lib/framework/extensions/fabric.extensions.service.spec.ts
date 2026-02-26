import { TestBed } from '@angular/core/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { FabricExtensionsActiveSelection } from './fabric.extensions.active-selection';
import { FabricExtensionsAmorphousVertex } from './fabric.extensions.amorphous-vertex';
import { FabricExtensionsAnnotationOutline } from './fabric.extensions.annotation-outline';
import { FabricExtensionsAvoidanceArea } from './fabric.extensions.avoidance-area';
import { FabricExtensionsCircleStyled } from './fabric.extensions.circle-styled';
import { FabricExtensionsConnectImage } from './fabric.extensions.connect-image';
import { FabricExtensionsLinkedView } from './fabric.extensions.linked-view';
import { FabricExtensionsMepCanvas } from './fabric.extensions.mep-canvas';
import { FabricExtensionsObject } from './fabric.extensions.object';
import { FabricExtensionsPolyVertex } from './fabric.extensions.poly-vertex';
import { FabricExtensionsRect } from './fabric.extensions.rect';
import { FabricExtensionsRectangleWorkspace } from './fabric.extensions.rectangle-workspace';
import { FabricExtensionsService } from './fabric.extensions.service';
import { FabricExtensionsStickyNote } from './fabric.extensions.sticky-note';

describe('FabricExtensionsService', () => {
  let fabricExtensionsActiveSelection: FabricExtensionsActiveSelection;
  let fabricExtensionsAnnotationOutline: FabricExtensionsAnnotationOutline;
  let fabricExtensionsCircleStyled: FabricExtensionsCircleStyled;
  let fabricExtensionsConnectImage: FabricExtensionsConnectImage;
  let fabricExtensionsLinkedView: FabricExtensionsLinkedView;
  let fabricExtensionsMepCanvas: FabricExtensionsMepCanvas;
  let fabricExtensionsRect: FabricExtensionsRect;
  let fabricExtensionsService: FabricExtensionsService;
  let fabricExtensionsAvoidanceArea: FabricExtensionsAvoidanceArea;

  beforeEach(() => {
    fabricExtensionsActiveSelection = MockService(FabricExtensionsActiveSelection);
    spyOnAllFunctions(fabricExtensionsActiveSelection);

    fabricExtensionsAvoidanceArea = MockService(FabricExtensionsAvoidanceArea);
    spyOnAllFunctions(fabricExtensionsAvoidanceArea);

    fabricExtensionsMepCanvas = MockService(FabricExtensionsMepCanvas);
    spyOnAllFunctions(fabricExtensionsMepCanvas);

    fabricExtensionsLinkedView = MockService(FabricExtensionsLinkedView);
    spyOnAllFunctions(fabricExtensionsLinkedView);

    fabricExtensionsCircleStyled = MockService(FabricExtensionsCircleStyled);
    spyOnAllFunctions(fabricExtensionsCircleStyled);

    fabricExtensionsConnectImage = MockService(FabricExtensionsConnectImage);
    spyOnAllFunctions(fabricExtensionsConnectImage);

    fabricExtensionsAnnotationOutline = MockService(FabricExtensionsAnnotationOutline);
    spyOnAllFunctions(fabricExtensionsAnnotationOutline);

    fabricExtensionsRect = MockService(FabricExtensionsRect);
    spyOnAllFunctions(fabricExtensionsRect);

    jest.spyOn(FabricExtensionsAmorphousVertex, 'initialize');
    jest.spyOn(FabricExtensionsObject, 'initialize');
    jest.spyOn(FabricExtensionsPolyVertex, 'initialize');
    jest.spyOn(FabricExtensionsRectangleWorkspace, 'initialize');
    jest.spyOn(FabricExtensionsStickyNote, 'initialize');

    fabricExtensionsService = TestBed.configureTestingModule({
      providers: [
        { provide: FabricExtensionsActiveSelection, useValue: fabricExtensionsActiveSelection },
        { provide: FabricExtensionsAvoidanceArea, useValue: fabricExtensionsAvoidanceArea },
        { provide: FabricExtensionsMepCanvas, useValue: fabricExtensionsMepCanvas },
        { provide: FabricExtensionsAnnotationOutline, useValue: fabricExtensionsAnnotationOutline },
        { provide: FabricExtensionsCircleStyled, useValue: fabricExtensionsCircleStyled },
        { provide: FabricExtensionsConnectImage, useValue: fabricExtensionsConnectImage },
        { provide: FabricExtensionsLinkedView, useValue: fabricExtensionsLinkedView },
        { provide: FabricExtensionsRect, useValue: fabricExtensionsRect },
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
      expect(fabricExtensionsMepCanvas.initialize).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsCircleStyled', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsCircleStyled.initializeExtension).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsConnectImage', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsConnectImage.initialize).toHaveBeenCalledWith();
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

    it('should initialize FabricExtensionsRect', () => {
      fabricExtensionsRect.initializeExtension();
      expect(fabricExtensionsRect.initializeExtension).toHaveBeenCalledWith();
    });

    it('should initialize FabricExtensionsAvoidanceArea', () => {
      fabricExtensionsService.initialize();
      expect(fabricExtensionsAvoidanceArea.initialize).toHaveBeenCalledWith();
    });
  });
});
