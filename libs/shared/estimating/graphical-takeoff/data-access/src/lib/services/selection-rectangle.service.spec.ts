import { TestBed } from '@angular/core/testing';
import { SelectionRectangleService } from './selection-rectangle.service';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { MockService } from 'ng-mocks';
import Calculate from '../framework/core/calculate';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';
import { signal } from '@angular/core';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import ActiveCanvas from '../framework/+state/active-canvas';
import { MepCanvas } from 'fabric/fabric-impl';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock';
import { be } from 'date-fns/locale';
import AnnotationsHelper from '../../../test/annotations/annotations-helper';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

describe('SelectionRectangleService', () => {
  let service: SelectionRectangleService;
  let mockSharedGraphicalTakeoffFacade: jest.Mocked<SharedGraphicalTakeoffFacade>;
  let imageService: ImageService;
  let calculate = MockService(Calculate);
  let canvas: MepCanvas;
  

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockReturnValue({ x: 10, y: 20 });    
    imageService = MockService(ImageService);

    mockSharedGraphicalTakeoffFacade = {
      saveSelectionRectangle: jest.fn(),
      cancelSelectionRectangle: jest.fn(),
      dpi: signal(96),
    } as unknown as jest.Mocked<SharedGraphicalTakeoffFacade>;

    TestBed.configureTestingModule({
      providers: [
        SelectionRectangleService,
        { provide: SharedGraphicalTakeoffFacade, useValue: mockSharedGraphicalTakeoffFacade },
        { provide: ImageService, useValue: imageService },
        { provide: Calculate, useValue: calculate },
      ]
    });

    service = TestBed.inject(SelectionRectangleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('saveSelectionRectangle', () => {
    it('should call saveSelectionRectangle on facade with the provided rectangle', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',  
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
      } as FabricSelectionRectangle;
      
      // Act
      service.saveSelectionRectangle(mockRectangle);
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.saveSelectionRectangle).toHaveBeenCalledWith(mockRectangle.oCoords, mockRectangle.aCoords);
    });
  });

  describe('cancelSelectionRectangle', () => {
    it('should delete the rectangle from the canvas', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect', 
        canvas:<any>{
          remove: jest.fn(),
          requestRenderAll: jest.fn()
        } 
      } as FabricSelectionRectangle;      
      service.saveSelectionRectangle(mockRectangle);

      // Act
      service.cancelSelectionRectangle();
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.cancelSelectionRectangle).toHaveBeenCalled();
      expect(mockRectangle.canvas.remove).toHaveBeenCalledWith(mockRectangle);
      expect(mockRectangle.canvas.requestRenderAll).toHaveBeenCalled();
      expect(service['selectionRectangleAnnotation']).toBeNull();
    });

    it('should not delete the rectangle from the canvas if there is no selection in progres', () => {
      // Act
      service.cancelSelectionRectangle();
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.cancelSelectionRectangle).not.toHaveBeenCalled();
    });
  });

   describe('repositionSelectionRectangleButtons', () => {
    it('should update the selection rectangle with the latests coordinantes', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        aCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        setCoords() {
          this.aCoords = { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } }; 
        }
      } as FabricSelectionRectangle;

      jest.spyOn(mockRectangle, 'setCoords');
      jest.spyOn(service, 'saveSelectionRectangle').mockImplementation(() => {});
      service['selectionRectangleAnnotation'] = mockRectangle;
      
      // Act
      service.repositionSelectionRectangleButtons();
      
      // Assert
      expect(service.saveSelectionRectangle).toHaveBeenCalledWith(mockRectangle);
    });
  });

  describe('updateSelectionRectangleStyle', () => {
    it('should update the style properties of the selection rectangle', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        set: jest.fn(),
        setCoords: jest.fn(),
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
        canvas: {
          requestRenderAll: jest.fn()
        }
      } as unknown as FabricSelectionRectangle;
      
      service['selectionRectangleAnnotation'] = mockRectangle;
      
      const styles = { fill: 'blue', stroke: 'red', opacity: 0.5, strokeDashArray: null, strokeWidth: 1 };
      
      // Act
      service.updateSelectionRectangleStyle(styles);
      
      // Assert
      expect(mockRectangle.set).toHaveBeenCalledWith(styles);
      expect(mockRectangle.canvas.requestRenderAll).toHaveBeenCalled();
      expect(mockSharedGraphicalTakeoffFacade.saveSelectionRectangle).toHaveBeenCalledWith(
        mockRectangle.oCoords, 
        mockRectangle.aCoords
      );
    });

    it('should not attempt to update styles if no selection rectangle exists', () => {
      // Arrange
      service['selectionRectangleAnnotation'] = null;
      
      // Act
      service.updateSelectionRectangleStyle({ fill: 'blue' });
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.saveSelectionRectangle).not.toHaveBeenCalled();
    });
  });

  describe('getSelectionAsImageUrl', () => {
    beforeEach(() => {
      const backgroundImage = {
        calcACoords: jest
          .fn()
          .mockName('backgroundImage.calcACoords')
          .mockReturnValue({
            bl: { x: -411.5, y: 868.5 },
            br: { x: 711.5, y: 868.5 },
            tl: { x: -411.5, y: -718.5 },
            tr: { x: 711.5, y: -718.5 },
          }) as any,

        left: 150,
        top: 75,
        width: 4032,
        height: 2880,
        originX: 'center',
        originY: 'center',
        angle: 90,
      } as fabric.Image;
      ActiveCanvas.backgroundCanvas.backgroundImage = backgroundImage;
    });
    it('should return a valid image URL when selection rectangle is valid', async () => {
      const coord = { x: 906.8932885381269, y: 3998.8774218347644 };
      calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
      Calculate.is90DegreesRotation = jest.fn().mockReturnValue(false);

      jest.spyOn(imageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['mockImageUrl']));
      // Arrange
      const mockRectangle = AnnotationsHelper.generateAnnotationObject({
      aCoords: {
        tl: { x: 1051.25, y: -6.589999999999922 },
        bl: { x: 1051.25, y: 13.110000000000078 },
        br: { x: 1066.15, y: 13.110000000000078 },
        tr: { x: 1066.15, y: -6.589999999999922 },
      },
      type: 'rect',
      groupType: AnnotationGroupType.rectangle,
      width: 28.249553259265213,
      height: 52.58332685882988,
      left: 20,
      top: 20,
      }) as any;

       service['selectionRectangleAnnotation'] = mockRectangle;

      // Act
      const result = await service.getSelectionAsImageUrl("pngPath");
      
      // Assert
       expect(imageService.getCroppedImageDataURLs).toHaveBeenCalled();
      expect(result).toBe('mockImageUrl');
    });

    [NaN, 0].forEach((value) => 
      it('should not return a valid image URL when selection rectangle is invalid', async () => {
        const coord = { x: value, y: value };
        calculate.getPatternCoordsFromCanvasCoords = jest.fn().mockReturnValue(coord);
        Calculate.is90DegreesRotation = jest.fn().mockReturnValue(false);

        jest.spyOn(imageService, 'getCroppedImageDataURLs').mockReturnValue(Promise.resolve(['mockImageUrl']));
        // Arrange
        const mockRectangle = AnnotationsHelper.generateAnnotationObject({
        aCoords: {
          tl: { x: 1051.25, y: -6.589999999999922 },
          bl: { x: 1051.25, y: 13.110000000000078 },
          br: { x: 1066.15, y: 13.110000000000078 },
          tr: { x: 1066.15, y: -6.589999999999922 },
        },
        type: 'rect',
        groupType: AnnotationGroupType.rectangle,
        width: 28.249553259265213,
        height: 52.58332685882988,
        left: 20,
        top: 20,
        }) as any;

        service['selectionRectangleAnnotation'] = mockRectangle;

        // Act
        const result = await service.getSelectionAsImageUrl("pngPath");
        
        // Assert
        expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
        expect(result).toBe(null);
      })
    );

   
  });
});