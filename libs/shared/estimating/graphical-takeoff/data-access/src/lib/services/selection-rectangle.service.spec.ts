import { TestBed } from '@angular/core/testing';
import { SelectionRectangleService } from './selection-rectangle.service';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { FabricSelectionRectangle } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('SelectionRectangleService', () => {
  let service: SelectionRectangleService;
  let mockSharedGraphicalTakeoffFacade: jest.Mocked<SharedGraphicalTakeoffFacade>;

  beforeEach(() => {
    mockSharedGraphicalTakeoffFacade = {
      saveSelectionRectangle: jest.fn(),
      cancelSelectionRectangle: jest.fn()
    } as unknown as jest.Mocked<SharedGraphicalTakeoffFacade>;

    TestBed.configureTestingModule({
      providers: [
        SelectionRectangleService,
        { provide: SharedGraphicalTakeoffFacade, useValue: mockSharedGraphicalTakeoffFacade },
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
});