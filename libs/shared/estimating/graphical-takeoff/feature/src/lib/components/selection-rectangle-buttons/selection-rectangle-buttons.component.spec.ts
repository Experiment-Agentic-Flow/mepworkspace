import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectionRectangleService, StyleConstants } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { SelectionRectangleButtonsComponent } from './selection-rectangle-buttons.component';
import { signal } from '@angular/core';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('SelectionRectangleButtonsComponent', () => {
  let component: SelectionRectangleButtonsComponent;
  let fixture: ComponentFixture<SelectionRectangleButtonsComponent>;
  let selectionRectangleService: SelectionRectangleService

  beforeEach(async () => {
    selectionRectangleService = MockService(SelectionRectangleService, {
       get selectionRectangle() {
        return signal(null);
      },
    });

    await TestBed.configureTestingModule({
      declarations: [SelectionRectangleButtonsComponent],
      providers: [
        { provide: SelectionRectangleService, useValue: selectionRectangleService },
      ],
    }).compileComponents();
  });


  function initComponent() {
    fixture = TestBed.createComponent(SelectionRectangleButtonsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('Initialization', () => {

    it('should create', () => {
      initComponent();

      expect(component).toBeTruthy();
    });

    it ('should show the buttons if the selectionRectangle is not null', () => {
      const testRectangle = {
        id: 'test-id', 
        groupId: 'test-group-id', 
        groupType: MiscFabricGroupType.selectionRectangle,
        rectCoords: {
          tr: { x: 300, y: 100 },
          tl: { x: 200, y: 100 },
          bl: { x: 200, y: 300 },
          br: { x: 300, y: 300 }
        } 
      };
      
      const mockSelectionRectangleSignal = signal(testRectangle).asReadonly();
      Object.defineProperty(selectionRectangleService, 'selectionRectangle', {
        get: jest.fn().mockReturnValue(mockSelectionRectangleSignal),
      });

      jest.spyOn(SelectionRectangleButtonsComponent.prototype, 'showPanel');
      
      initComponent();
       
      expect(component.showPanel).toHaveBeenCalledWith(testRectangle);
    });

    it ('should hide the buttons if selectionRectangle is falsy', () => {
      const testRectangle = null
      
      const mockSelectionRectangleSignal = signal(testRectangle).asReadonly();
      Object.defineProperty(selectionRectangleService, 'selectionRectangle', {
        get: jest.fn().mockReturnValue(mockSelectionRectangleSignal),
      });

      jest.spyOn(SelectionRectangleButtonsComponent.prototype, 'hidePanel');
      
      initComponent();
       
      expect(component.hidePanel).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {    
    it('should call cancelSelectionRectangle on Cancel button click', () => {
      initComponent();
      component.displayButtonPanel = true; // Ensure the panel is displayed

      fixture.detectChanges();
      jest.spyOn(selectionRectangleService, 'cancelSelectionRectangle');
      const cancelButton = fixture.nativeElement.querySelector('#delete-check-box');
      
      cancelButton.click();

      expect(selectionRectangleService.cancelSelectionRectangle).toHaveBeenCalled();
      expect(component.isDesignationCreated).toBe(false);
      expect(component.scheduleTitle).toBe('');
    });

  });

  describe('onOkButtonClicked', () => {
    it('should emit the base 64 url of the selection', async () => {
      const event = new MouseEvent('click');
      jest.spyOn(event, 'stopPropagation');
      jest.spyOn(selectionRectangleService, 'getSelectionAsImageUrl').mockReturnValue(Promise.resolve('mockImageUrl'));
      const updateSelectionSpy = jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      initComponent();
      const resetSelectionSpy = jest.spyOn(component, 'resetSelectionRectangleColor');
      jest.spyOn(component.onSubmit, 'emit');
      component.drawingPngPath = 'mockDrawingPngPath'; // Set the input property

      await component.onOkButtonClicked(event);

      expect(updateSelectionSpy).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_PROCESSING_STYLE);
      expect(selectionRectangleService.getSelectionAsImageUrl).toHaveBeenCalledWith('mockDrawingPngPath');
      expect(component.onSubmit.emit).toHaveBeenCalledWith({ drawingSnapshotUrl: 'mockImageUrl' });
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(component.onSubmit.emit).toHaveBeenCalled();
      expect(component.isLoading).toBe(true);
      expect(resetSelectionSpy).not.toHaveBeenCalled();
    });

    it('should not emit the base 64 url of the selection if the selection url is invalid', async () => {
      const event = new MouseEvent('click');
      const consoleSpy = jest.spyOn(console, 'error');
      jest.spyOn(event, 'stopPropagation');
      jest.spyOn(selectionRectangleService, 'getSelectionAsImageUrl').mockReturnValue(Promise.resolve(null));
      const updateSelectionSpy = jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      initComponent();
      const resetSelectionSpy = jest.spyOn(component, 'resetSelectionRectangleColor');
      jest.spyOn(component.onSubmit, 'emit');
      component.drawingPngPath = 'mockDrawingPngPath'; // Set the input property

      await component.onOkButtonClicked(event);

      expect(updateSelectionSpy).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_PROCESSING_STYLE);
      expect(selectionRectangleService.getSelectionAsImageUrl).toHaveBeenCalledWith('mockDrawingPngPath');
      expect(component.onSubmit.emit).not.toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('No selection rectangle available to submit.');
      expect(component.isLoading).toBe(false);
      expect(resetSelectionSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('showPanel', () => {
    it('should set buttonPanelPosition and displayButtonPanel when isDesignationCreated is false', () => {
      const mockAnnotation = {
        rectCoords: {
          tr: { x: 300, y: 100 },
          tl: { x: 200, y: 100 },
          bl: { x: 200, y: 300 },
          br: { x: 300, y: 300 }
        }
      };
      initComponent();
      component.displayButtonPanel = false; // Ensure the panel is hidden initially
      component.isDesignationCreated = false;

      component.showPanel(mockAnnotation);

      expect(component.buttonPanelPosition.left).toBe('222px'); //  200 + ((300 - 200) / 2) - 28)
      expect(component.buttonPanelPosition.top).toBe('300px');
      expect(component.displayButtonPanel).toBe(true);
    });

    it('should set buttonPanelPosition and displayButtonPanel when isDesignationCreated is true', () => {
      const mockAnnotation = {
        rectCoords: {
          tr: { x: 300, y: 100 },
          tl: { x: 200, y: 100 },
          bl: { x: 200, y: 300 },
          br: { x: 300, y: 300 }
        }
      };
      initComponent();
      component.displayButtonPanel = false;
      component.isDesignationCreated = true;

      component.showPanel(mockAnnotation);

      expect(component.buttonPanelPosition.left).toBe('200px'); // bl.x directly when isDesignationCreated is true
      expect(component.buttonPanelPosition.top).toBe('300px');
      expect(component.displayButtonPanel).toBe(true);
    });
  });

  describe('hidePanel', () => {
    it('should set displayButtonPanel to false, set isDesignationCreated to false, and reset scheduleTitle', () => {
      initComponent();
      component.displayButtonPanel = true;

      component.hidePanel();

      expect(component.displayButtonPanel).toBe(false);
      expect(component.isDesignationCreated).toBe(false);
      expect(component.scheduleTitle).toBe('');
    });
  });

  describe('resetSelectionRectangleColor', () => {
    it('should call updateSelectionRectangleStyle with the default selection rectangle style', () => {
      initComponent();
      jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      
      component.resetSelectionRectangleColor();
      
      expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_STYLE);
    });
  });

  describe('ngOnChanges', () => {
    it('should update component state when getAiSchedulesSuccess changes to true and isLoading is true', () => {
      // Arrange
      initComponent();
      component.isLoading = true;
      jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      
      const changes = {
        getAiSchedulesSuccess: {
          currentValue: true,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false
        }
      };
      
      // Act
      component.ngOnChanges(changes);
      
      // Assert
      expect(component.isLoading).toBe(false);
      expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_SUCCESS_STYLE);
      expect(component.isDesignationCreated).toBe(true);
      expect(component.scheduleTitle).toBe('Interior Luminaire Schedule');
    });
    
    it('should not update component state when getAiSchedulesSuccess is true but isLoading is false', () => {
      // Arrange
      initComponent();
      component.isLoading = false;
      jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      
      const changes = {
        getAiSchedulesSuccess: {
          currentValue: true,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false
        }
      };
      
      // Act
      component.ngOnChanges(changes);
      
      // Assert
      expect(selectionRectangleService.updateSelectionRectangleStyle).not.toHaveBeenCalled();
      expect(component.isDesignationCreated).toBe(false);
      expect(component.scheduleTitle).toBe('');
    });
    
    it('should not update component state when getAiSchedulesSuccess is false', () => {
      // Arrange
      initComponent();
      component.isLoading = true;
      jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      
      const changes = {
        getAiSchedulesSuccess: {
          currentValue: false,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false
        }
      };
      
      // Act
      component.ngOnChanges(changes);
      
      // Assert
      expect(component.isLoading).toBe(true);
      expect(selectionRectangleService.updateSelectionRectangleStyle).not.toHaveBeenCalled();
      expect(component.isDesignationCreated).toBe(false);
      expect(component.scheduleTitle).toBe('');
    });

    it('should not update component state when changes do not include getAiSchedulesSuccess', () => {
      // Arrange
      initComponent();
      component.isLoading = true;
      jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      
      const changes = {
        someOtherProperty: {
          currentValue: true,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false
        }
      };
      
      // Act
      component.ngOnChanges(changes);
      
      // Assert
      expect(component.isLoading).toBe(true);
      expect(selectionRectangleService.updateSelectionRectangleStyle).not.toHaveBeenCalled();
      expect(component.isDesignationCreated).toBe(false);
      expect(component.scheduleTitle).toBe('');
    });
  });
});
