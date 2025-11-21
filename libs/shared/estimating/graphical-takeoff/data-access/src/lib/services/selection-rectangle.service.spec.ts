import { TestBed, fakeAsync } from '@angular/core/testing';
import { SelectionRectangleService } from './selection-rectangle.service';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle, SelectionRectangleStatus } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ImageService } from '@hcworkspace/shared/utilities/image';
import { MockService } from 'ng-mocks';
import Calculate from '../framework/core/calculate';
import { signal, WritableSignal } from '@angular/core';
import ActiveCanvas from '../framework/+state/active-canvas';
import { MepCanvas } from 'fabric/fabric-impl';
import FabricCanvasMock from '../../../test/mocks/fabric-canvas-mock';
import AnnotationsHelper from '../../../test/annotations/annotations-helper';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Subject } from 'rxjs';

describe('SelectionRectangleService', () => {
  let service: SelectionRectangleService;
  let mockSharedGraphicalTakeoffFacade: jest.Mocked<SharedGraphicalTakeoffFacade>;
  let imageService: ImageService;
  let calculate = MockService(Calculate);
  let canvas: MepCanvas;
  let loadedDrawingSignal: WritableSignal<any>;
  

  beforeEach(() => {
    ActiveCanvas.backgroundCanvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.canvas = FabricCanvasMock.getCanvas();
    ActiveCanvas.foregroundCanvas = FabricCanvasMock.getCanvas();
    canvas = FabricCanvasMock.getCanvas();
    canvas.getPointer = jest.fn().mockReturnValue({ x: 10, y: 20 });    
    imageService = MockService(ImageService);
    loadedDrawingSignal = signal({ id: 'draw_123' });

    mockSharedGraphicalTakeoffFacade = {
      saveSelectionRectangle: jest.fn(),
      cancelSelectionRectangle: jest.fn(),
      cancelAllSelectionRectangles: jest.fn(),
      updateSelectionRectangleStatus: jest.fn(),
      selectionRectangles: jest.fn().mockReturnValue([]),
      selectionRectangleInProgress: signal(null),
      cancelAllSelectionRectangles$: new Subject(),
      loadedDrawingId: signal("draw_123"),
      loadedDrawing: loadedDrawingSignal,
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

  describe('constructor subscriptions', () => {
    it('should reposition buttons when ActiveCanvas position changes', () => {
      jest.spyOn(service, 'repositionSelectionRectangleButtons');
      
      // Trigger position change
      ActiveCanvas.setPosition({ scale: 1.5, x: 100, y: 200 });
      
      expect(service.repositionSelectionRectangleButtons).toHaveBeenCalled();
    });
  });

  describe('drawing selection effect', () => {
    it('should manage rectangles when drawing changes', fakeAsync(() => {
      const mockRectangle1: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        drawingId: 'draw_123',
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
        canvas: canvas,
        setCoords: jest.fn(),
      } as any;

      const mockRectangle2: FabricSelectionRectangle = { 
        id: '456', 
        type: 'rect',
        drawingId: 'draw_456',
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
        canvas: canvas,
        setCoords: jest.fn(),
      } as any;

      service.saveSelectionRectangle(mockRectangle1);
      service.saveSelectionRectangle(mockRectangle2);

      loadedDrawingSignal.set({ id: 'draw_123' });
      TestBed.flushEffects();

      const removeSpy = jest.spyOn(canvas, 'remove').mockClear();
      const addSpy = jest.spyOn(canvas, 'add').mockClear();
      const renderSpy = jest.spyOn(canvas, 'requestRenderAll').mockClear();
      jest.spyOn(service, 'repositionSelectionRectangleButtons');

      loadedDrawingSignal.set({ id: 'draw_456' });
      TestBed.flushEffects();

      expect(removeSpy).toHaveBeenCalledTimes(2); // Both rectangles removed
      expect(addSpy).toHaveBeenCalledTimes(1); // Only rectangle2 added back
      expect(addSpy).toHaveBeenCalledWith(mockRectangle2);
      expect(renderSpy).toHaveBeenCalled();
      expect(service.repositionSelectionRectangleButtons).toHaveBeenCalled();
    }));

    it('should not reposition buttons when no rectangles for the new drawing', fakeAsync(() => {
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        drawingId: 'draw_123',
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
        canvas: canvas,
        setCoords: jest.fn(),
      } as any;

      service.saveSelectionRectangle(mockRectangle);

      loadedDrawingSignal.set({ id: 'draw_123' });
      TestBed.flushEffects();

      jest.spyOn(service, 'repositionSelectionRectangleButtons');

      loadedDrawingSignal.set({ id: 'draw_999' });
      TestBed.flushEffects();

      expect(service.repositionSelectionRectangleButtons).not.toHaveBeenCalled();
    }));

    it('should do nothing when drawing id does not change', fakeAsync(() => {
      loadedDrawingSignal.set({ id: 'draw_123' });
      TestBed.flushEffects();
      
      jest.spyOn(canvas, 'remove');
      jest.spyOn(canvas, 'add');
      
      loadedDrawingSignal.set({ id: 'draw_123' });
      TestBed.flushEffects();

      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.add).not.toHaveBeenCalled();
    }));

    it('should do nothing when drawing is null', fakeAsync(() => {
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        drawingId: 'draw_123',
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
        canvas: canvas,
        setCoords: jest.fn(),
      } as any;

      service.saveSelectionRectangle(mockRectangle);

      jest.spyOn(canvas, 'remove');
      jest.spyOn(canvas, 'add');
      
      loadedDrawingSignal.set(null);
      TestBed.flushEffects();

      expect(canvas.remove).not.toHaveBeenCalled();
      expect(canvas.add).not.toHaveBeenCalled();
    }));

    it('should reset currentDrawingId and canvas when drawing is undefined', fakeAsync(() => {
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        drawingId: 'draw_123',
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
        canvas: canvas,
        setCoords: jest.fn(),
      } as any;

      service.saveSelectionRectangle(mockRectangle);
      
      loadedDrawingSignal.set({ id: 'draw_123' });
      TestBed.flushEffects();

      expect(service['currentDrawingId']).toBe('draw_123');
      expect(service['canvas']).toBe(canvas);

      // Drawing becomes undefined
      loadedDrawingSignal.set(undefined);
      TestBed.flushEffects();

      expect(service['currentDrawingId']).toBeNull();
      expect(service['canvas']).toBeNull();
    }));

    it('should reset currentDrawingId and canvas when drawing is null', fakeAsync(() => {
      const mockRectangle: FabricSelectionRectangle = { 
        id: '456', 
        type: 'rect',
        drawingId: 'draw_123',
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
        canvas: canvas,
        setCoords: jest.fn(),
      } as any;

      service.saveSelectionRectangle(mockRectangle);
      
      loadedDrawingSignal.set({ id: 'draw_123' });
      TestBed.flushEffects();

      expect(service['currentDrawingId']).toBe('draw_123');
      expect(service['canvas']).toBe(canvas);

      // Drawing becomes null
      loadedDrawingSignal.set(null);
      TestBed.flushEffects();

      expect(service['currentDrawingId']).toBeNull();
      expect(service['canvas']).toBeNull();
    }));
  });

  describe('saveSelectionRectangle', () => {
    it('should call saveSelectionRectangle on facade with the provided rectangle and set its status to in progress', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',  
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
      } as FabricSelectionRectangle;

      const expectedRectangle = { 
        rectCoords: mockRectangle.oCoords,
        patternCoords: mockRectangle.aCoords,
        id: '123',
        drawingId: "draw_123",
        status: SelectionRectangleStatus.InProgress,
       };
      
      // Act
      service.saveSelectionRectangle(mockRectangle);
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.saveSelectionRectangle).toHaveBeenCalledWith(expectedRectangle);
    });

    it('should update the coords if the rectangle already exists in state', () => {
      mockSharedGraphicalTakeoffFacade.selectionRectangles.mockReturnValue([<any>{
          id: '123',
          drawingId: "draw_123",
          status: SelectionRectangleStatus.Success,
        }
      ]);
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',  
        oCoords: { tl: { x: 0, y: 0 }, tr: { x: 10, y: 0 }, bl: { x: 0, y: 10 }, br: { x: 10, y: 10 } },
        aCoords: { tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } },
      } as FabricSelectionRectangle;

      const expectedRectangle = { 
        rectCoords: mockRectangle.oCoords,
        patternCoords: mockRectangle.aCoords,
        id: '123',
        drawingId: "draw_123",
        status: SelectionRectangleStatus.Success,
       };

      // Act
      service.saveSelectionRectangle(mockRectangle);
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.saveSelectionRectangle).toHaveBeenCalledWith(expectedRectangle);
    });
  });

  describe('getSelectionRectanglesForDrawing', () => {
    it('should return rectangles for the specified drawing', () => {
      const mockRectangles = [
        { id: '123', drawingId: 'draw_123' },
        { id: '456', drawingId: 'draw_456' },
        { id: '789', drawingId: 'draw_123' },
      ];
      
      mockSharedGraphicalTakeoffFacade.selectionRectangles.mockReturnValue(mockRectangles as any);
      
      const result = service.getSelectionRectanglesForDrawing('draw_123');
      
      expect(result).toEqual([
        { id: '123', drawingId: 'draw_123' },
        { id: '789', drawingId: 'draw_123' },
      ]);
    });

    it('should return empty array when no rectangles match the drawing', () => {
      const mockRectangles = [
        { id: '123', drawingId: 'draw_456' },
        { id: '456', drawingId: 'draw_789' },
      ];
      
      mockSharedGraphicalTakeoffFacade.selectionRectangles.mockReturnValue(mockRectangles as any);
      
      const result = service.getSelectionRectanglesForDrawing('draw_999');
      
      expect(result).toEqual([]);
    });

    it('should return empty array when no rectangles exist', () => {
      mockSharedGraphicalTakeoffFacade.selectionRectangles.mockReturnValue([]);
      
      const result = service.getSelectionRectanglesForDrawing('draw_123');
      
      expect(result).toEqual([]);
    });
  });

  describe('cancelSelectionRectangle', () => {
    it('should delete the rectangle from the canvas and remove from state', () => {

      // Arrange
      const mockRectangle1: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect', 
        canvas:<any>{
          remove: jest.fn(),
          requestRenderAll: jest.fn()
        } 
      } as FabricSelectionRectangle;    
      
      const mockRectangle2: FabricSelectionRectangle = { 
        id: '456', 
        type: 'rect', 
        canvas:<any>{
          remove: jest.fn(),
          requestRenderAll: jest.fn()
        } 
      } as FabricSelectionRectangle;      
      service.saveSelectionRectangle(mockRectangle1);
       service.saveSelectionRectangle(mockRectangle2);


      // Act
      service.cancelSelectionRectangle("123");
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.cancelSelectionRectangle).toHaveBeenCalledWith('123');
      expect(mockRectangle1.canvas.remove).toHaveBeenCalledWith(mockRectangle1);
      expect(mockRectangle1.canvas.requestRenderAll).toHaveBeenCalled();
      expect(service['selectionRectangleAnnotations']).toEqual([mockRectangle2]);
    });

    it('should not delete the rectangle from the canvas if the rectangle is not in the list', () => {
      // Act
      service.cancelSelectionRectangle('123');
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.cancelSelectionRectangle).not.toHaveBeenCalled();
    });
  });

  describe('cancelAllSelectionRectangles', () => {
    it('should remove all rectangles from canvas and clear state', () => {
      const mockCanvas1 = {
        remove: jest.fn(),
        requestRenderAll: jest.fn()
      };
      const mockCanvas2 = {
        remove: jest.fn(),
        requestRenderAll: jest.fn()
      };

      const mockRectangle1: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        canvas: mockCanvas1 as any
      } as FabricSelectionRectangle;    
      
      const mockRectangle2: FabricSelectionRectangle = { 
        id: '456', 
        type: 'rect',
        canvas: mockCanvas2 as any
      } as FabricSelectionRectangle;

      service.saveSelectionRectangle(mockRectangle1);
      service.saveSelectionRectangle(mockRectangle2);

      service.cancelAllSelectionRectangles();

      expect(mockCanvas1.remove).toHaveBeenCalledWith(mockRectangle1);
      expect(mockCanvas1.requestRenderAll).toHaveBeenCalled();
      expect(mockCanvas2.remove).toHaveBeenCalledWith(mockRectangle2);
      expect(mockCanvas2.requestRenderAll).toHaveBeenCalled();
      expect(mockSharedGraphicalTakeoffFacade.cancelAllSelectionRectangles).toHaveBeenCalled();
      expect(service['selectionRectangleAnnotations']).toEqual([]);
    });

    it('should handle empty rectangle list gracefully', () => {
      service.cancelAllSelectionRectangles();

      expect(mockSharedGraphicalTakeoffFacade.cancelAllSelectionRectangles).toHaveBeenCalled();
      expect(service['selectionRectangleAnnotations']).toEqual([]);
    });

    it('should handle rectangles without canvas gracefully', () => {
      const mockRectangle: FabricSelectionRectangle = { 
        id: '123', 
        type: 'rect',
        canvas: null
      } as any;

      service['selectionRectangleAnnotations'] = [mockRectangle];

      service.cancelAllSelectionRectangles();

      expect(mockSharedGraphicalTakeoffFacade.cancelAllSelectionRectangles).toHaveBeenCalled();
      expect(service['selectionRectangleAnnotations']).toEqual([]);
    });
  });

   describe('repositionSelectionRectangleButtons', () => {
    it('should update all selection rectangle annotations with the latests coordinantes', () => {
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
      service['selectionRectangleAnnotations'] = [mockRectangle];
      
      // Act
      service.repositionSelectionRectangleButtons();
      
      // Assert
      expect(service.saveSelectionRectangle).toHaveBeenCalledWith(mockRectangle);
      expect(mockRectangle.setCoords).toHaveBeenCalled();
    });
  });

  describe('updateSelectionRectangleStatus', () => {
    it('should call updateSelectionRectangleStatus on facade with status and rectangleId', () => {
      const status = SelectionRectangleStatus.InProgress;
      const rectangleId = '123';

      service.updateSelectionRectangleStatus(status, rectangleId);

      expect(mockSharedGraphicalTakeoffFacade.updateSelectionRectangleStatus).toHaveBeenCalledWith(status, rectangleId, undefined, undefined);
    });

    it('should call updateSelectionRectangleStatus on facade with all parameters', () => {
      const status = SelectionRectangleStatus.InProgress;
      const rectangleId = '123';
      const text = 'Test text';
      const scheduleId = 'schedule-456';

      service.updateSelectionRectangleStatus(status, rectangleId, text, scheduleId);

      expect(mockSharedGraphicalTakeoffFacade.updateSelectionRectangleStatus).toHaveBeenCalledWith(status, rectangleId, text, scheduleId);
    });
  });

  describe('updateSelectionRectangleStyle', () => {
    it('should update the style properties of the selection rectangle specified', () => {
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

      const mockRectangleList = [mockRectangle, { id: '456' } as FabricSelectionRectangle];
      service.repositionSelectionRectangleButtons = jest.fn();

      service['selectionRectangleAnnotations'] = mockRectangleList;

      const repositionSelectionSpy = jest.spyOn(service, 'repositionSelectionRectangleButtons');

      const styles = { fill: 'blue', stroke: 'red', opacity: 0.5, strokeDashArray: null, strokeWidth: 1 };
      
      // Act
      service.updateSelectionRectangleStyle(styles, "123");
      
      // Assert
      expect(mockRectangle.set).toHaveBeenCalledWith(styles);
      expect(mockRectangle.canvas.requestRenderAll).toHaveBeenCalled();
      expect(repositionSelectionSpy).toHaveBeenCalled();
      expect(service.repositionSelectionRectangleButtons).toHaveBeenCalled();
    });

    it('should not attempt to update styles if the selection rectangle is not in the list', () => {
       const mockRectangleList = [{ id: '456' } as FabricSelectionRectangle];
      // Arrange
      service['selectionRectangleAnnotations'] = mockRectangleList;
      
      // Act
      service.updateSelectionRectangleStyle({ fill: 'blue' }, "123");
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.saveSelectionRectangle).not.toHaveBeenCalled();
    });
  });

  describe('lockAllSelectionRectangles', () => {
    it('should lock all selection rectangles', () => {
       const mockRectangle1: FabricSelectionRectangle = {
        id: '123',
        type: 'rect',
        set: jest.fn(),
        canvas: {
          requestRenderAll: jest.fn()
        }
      } as unknown as FabricSelectionRectangle;  

      const mockRectangle2: FabricSelectionRectangle = {
        id: '456',
        type: 'rect',
        set: jest.fn(),
        canvas: {
          requestRenderAll: jest.fn()
        }
      } as unknown as FabricSelectionRectangle;  
      
      // Arrange
      const rectangleList = [mockRectangle1, mockRectangle2];
      service['selectionRectangleAnnotations'] = rectangleList;

      // Act
      service.lockAllSelectionRectangles();
      service.lockAllSelectionRectangles();

      // Assert
      expect(mockRectangle1.set).toHaveBeenCalledWith(expect.objectContaining({
        selectable: false,
        evented: false,
        hasControls: false,
        perPixelTargetFind: false,
        lockMovementX: true,
        lockMovementY: true,
        lockScalingX: true,
        lockScalingY: true,
        lockRotation: true,
    }));

      expect(mockRectangle2.set).toHaveBeenCalledWith(expect.objectContaining({
        selectable: false,
        evented: false,
        hasControls: false,
        perPixelTargetFind: false,
        lockMovementX: true,
        lockMovementY: true,
        lockScalingX: true,
        lockScalingY: true,
        lockRotation: true,
      }));

      expect(mockRectangle1.canvas.requestRenderAll).toHaveBeenCalled();
      expect(mockRectangle2.canvas.requestRenderAll).toHaveBeenCalled();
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
      id: '123',
      }) as any;

       service['selectionRectangleAnnotations'] = [mockRectangle];

      // Act
      const result = await service.getSelectionAsImageUrl("pngPath", "123");
      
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
        const result = await service.getSelectionAsImageUrl("pngPath", "123");
        
        // Assert
        expect(imageService.getCroppedImageDataURLs).not.toHaveBeenCalled();
        expect(result).toBe(null);
      })
    );

   
  });
});