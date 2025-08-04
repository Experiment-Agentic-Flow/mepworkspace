import { TestBed } from '@angular/core/testing';
import { SelectionRectangleService } from './selection-rectangle.service';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { AnnotationDeleteProcessor } from '../framework/core/annotation-delete.processor';
import { FabricSelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('SelectionRectangleService', () => {
  let service: SelectionRectangleService;
  let mockSharedGraphicalTakeoffFacade: jest.Mocked<SharedGraphicalTakeoffFacade>;
  let mockAnnotationDeleteProcessor: jest.Mocked<AnnotationDeleteProcessor>;

  beforeEach(() => {
    mockSharedGraphicalTakeoffFacade = {
      saveSelectionRectangle: jest.fn(),
      cancelSelectionRectangle: jest.fn()
    } as unknown as jest.Mocked<SharedGraphicalTakeoffFacade>;
    
    mockAnnotationDeleteProcessor = {
      deleteObject: jest.fn()
    } as unknown as jest.Mocked<AnnotationDeleteProcessor>;

    TestBed.configureTestingModule({
      providers: [
        SelectionRectangleService,
        { provide: SharedGraphicalTakeoffFacade, useValue: mockSharedGraphicalTakeoffFacade },
        { provide: AnnotationDeleteProcessor, useValue: mockAnnotationDeleteProcessor }
      ]
    });

    service = TestBed.inject(SelectionRectangleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('saveSelectionRectangle', () => {
    it('should call saveSelectionRectangle on facade with the provided rectangle and call displaySelectionRectangleButtons', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { id: '123', type: 'rect' } as FabricSelectionRectangle;
      jest.spyOn(service, 'displaySelectionRectangleButtons').mockImplementation();
      
      // Act
      service.saveSelectionRectangle(mockRectangle);
      
      // Assert
      expect(mockSharedGraphicalTakeoffFacade.saveSelectionRectangle).toHaveBeenCalledWith(mockRectangle);
      expect(service.displaySelectionRectangleButtons).toHaveBeenCalledWith(mockRectangle);
    });
  });

  describe('cancelSelectionRectangle', () => {
    it('should delete the rectangle from the canvas, hode the selection buttons and cancel the current selection', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { id: '123', type: 'rect' } as FabricSelectionRectangle;      
      jest.spyOn(service, 'hideSelectionRectangleButtons').mockImplementation();
      service.saveSelectionRectangle(mockRectangle);

      // Act
      service.cancelSelectionRectangle();
      
      // Assert
      expect(mockAnnotationDeleteProcessor.deleteObject).toHaveBeenCalledWith(
        { ...service.selectionRectangle(), forceDelete: true }, true
      );
      expect(mockSharedGraphicalTakeoffFacade.cancelSelectionRectangle).toHaveBeenCalled();
      expect(service.hideSelectionRectangleButtons).toHaveBeenCalled();
    });

    it('should not delete the rectangle from the canvas if there is no selection in progres', () => {
      // Arrange
      jest.spyOn(service, 'hideSelectionRectangleButtons').mockImplementation();
      
      // Act
      service.cancelSelectionRectangle();
      
      // Assert
      expect(mockAnnotationDeleteProcessor.deleteObject).not.toHaveBeenCalled();
      expect(mockSharedGraphicalTakeoffFacade.cancelSelectionRectangle).not.toHaveBeenCalled();
      expect(service.hideSelectionRectangleButtons).not.toHaveBeenCalled();
    });
  });

  describe('displaySelectionRectangleButtons', () => {
    it('should set the selection rectangle and annotation', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { id: '123', type: 'rect' } as FabricSelectionRectangle;
      
      // Act
      service.displaySelectionRectangleButtons(mockRectangle);
      
      // Assert
      expect(service.selectionRectangle()).toEqual(mockRectangle);
      expect(service.annotation).toEqual(mockRectangle);
    });
  });

   describe('hideSelectionRectangleButtons', () => {
    it('should set the selection rectangle and annotation to null', () => {
      // Arrange
      const mockRectangle: FabricSelectionRectangle = { id: '123', type: 'rect' } as FabricSelectionRectangle;
      service.displaySelectionRectangleButtons(mockRectangle);
      
      // Act
      service.hideSelectionRectangleButtons();
      
      // Assert
      expect(service.selectionRectangle()).toBe(null);
      expect(service.annotation).toBe(null);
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
      service.displaySelectionRectangleButtons(mockRectangle);

      jest.spyOn(mockRectangle, 'setCoords');
      
      // Act
      service.repositionSelectionRectangleButtons();
      
      // Assert
      expect(service.selectionRectangle().aCoords).toEqual({ tl: { x: 5, y: 5 }, tr: { x: 15, y: 5 }, bl: { x: 5, y: 15 }, br: { x: 15, y: 15 } });
    });
  });
});