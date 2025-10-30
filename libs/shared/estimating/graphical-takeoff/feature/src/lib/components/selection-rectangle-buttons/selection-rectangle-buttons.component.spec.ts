import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { SelectionRectangleService, StyleConstants } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { SelectionRectangleButtonsComponent } from './selection-rectangle-buttons.component';
import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SelectionRectangleButtonItem } from '../selection-rectangle-buttons-manager/selection-rectangle-buttons-manager.component';

describe('SelectionRectangleButtonsComponent', () => {
  let component: SelectionRectangleButtonsComponent;
  let fixture: ComponentFixture<SelectionRectangleButtonsComponent>;
  let selectionRectangleService: SelectionRectangleService
  let mockButtonItem: SelectionRectangleButtonItem = {
    selectionRectangle: <any>{
        id: 'test-id',
        groupId: 'test-group-id',
        groupType: MiscFabricGroupType.selectionRectangle,
        rectCoords: {
          tr: { x: 300, y: 100 },
          tl: { x: 200, y: 100 },
          bl: { x: 200, y: 300 },
          br: { x: 300, y: 300 }
        }
      },
    aiScheduleSuccess: false,
    noResultsFound: false,
    aiScheduleTitle: 'Test AI Schedule',
    drawingPngPath: 'path/to/drawing.png',
    id: 'button-item-id'
  };

  beforeEach(async () => {
    selectionRectangleService = MockService(SelectionRectangleService, {
      selectionRectangles: signal(null),
      updateSelectionRectangleStyle: jest.fn(),
      cancelSelectionRectangle: jest.fn(),
      getSelectionAsImageUrl: jest.fn().mockResolvedValue('mockImageUrl'),
    });

    await TestBed.configureTestingModule({
      declarations: [SelectionRectangleButtonsComponent],
      providers: [
        { provide: SelectionRectangleService, useValue: selectionRectangleService },
      ],
      schemas: [NO_ERRORS_SCHEMA], // Added to handle unknown properties like 'translocoRead'
    }).compileComponents();
  });


  function initComponent(buttonItem: SelectionRectangleButtonItem = mockButtonItem) {
    fixture = TestBed.createComponent(SelectionRectangleButtonsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('buttonItem', buttonItem);
    fixture.detectChanges();
  }

  describe('Initialization', () => {

    it('should create', () => {
      initComponent();

      expect(component).toBeTruthy();
    });

    describe('buttonItem input changes', () => {
      it ('should show the buttons if the buttonItem selection rectangle is not null', () => {
        jest.spyOn(SelectionRectangleButtonsComponent.prototype, 'showButtonPanel');
        initComponent();

        expect(component.showButtonPanel).toHaveBeenCalledWith(mockButtonItem.selectionRectangle);
      });

      it ('should hide the buttons if button item selection rectangle is null', () => {
        jest.spyOn(SelectionRectangleButtonsComponent.prototype, 'hideButtonPanel');

        initComponent(<any>{
          id: 'button-item-id-2',
          selectionRectangle: null,
        });

        expect(component.hideButtonPanel).toHaveBeenCalled();
      });
    });

    describe('isDesignationCreated state', () => {
      it('should set isDesignationCreated to true and update the annotation style if buttonItem aiScheduleSuccess is true and is loading', fakeAsync(() => {
        selectionRectangleService.updateSelectionRectangleStyle = jest.fn();
        
        initComponent({
          ...mockButtonItem,
          aiScheduleSuccess: false,
        }); 
        component.isLoading = true;
        component.isDesignationCreated = false;
        fixture.componentRef.setInput('buttonItem', {
          ...mockButtonItem,
          aiScheduleSuccess: true,
        });

        fixture.detectChanges();
        flush();

        expect(component.isDesignationCreated).toBe(true);
        expect(component.isLoading).toBe(false);
        expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(
          StyleConstants.SELECTION_RECTANGLE_SUCCESS_STYLE, mockButtonItem.selectionRectangle.id);
      }));
    });

    describe('noResultsFound', () => {
      it('should set isDesignationCreated to false and reset the selection rectangle color if is loading is true and no results found is true', fakeAsync(() => {
        selectionRectangleService.updateSelectionRectangleStyle = jest.fn();
        
        initComponent({
          ...mockButtonItem,
          aiScheduleSuccess: false,
        }); 
        component.resetSelectionRectangleColor = jest.fn();
        component.isLoading = true;
        component.isDesignationCreated = true;
        fixture.componentRef.setInput('buttonItem', {
          ...mockButtonItem,
          noResultsFound: true,
        });

        fixture.detectChanges();
        flush();

        expect(component.isDesignationCreated).toBe(false);
        expect(component.isLoading).toBe(false);
        expect(component.resetSelectionRectangleColor).toHaveBeenCalled();
      }));
    });
  });

  describe('onOkButtonClicked', () => {
    it('should emit the base 64 url of the selection', async () => {
      const event = new MouseEvent('click');
      jest.spyOn(event, 'stopPropagation');
      jest.spyOn(selectionRectangleService, 'getSelectionAsImageUrl').mockReturnValue(Promise.resolve('mockImageUrl'));
      const updateSelectionSpy = jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      initComponent({
          ...mockButtonItem,
          aiScheduleSuccess: false,
          drawingPngPath: 'mockDrawingPngPath'          
        }); 
      component.isLoading = false;
      const resetSelectionSpy = jest.spyOn(component, 'resetSelectionRectangleColor');
      jest.spyOn(component.onSubmit, 'emit');

      await component.onOkButtonClicked(event);

      expect(updateSelectionSpy).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_PROCESSING_STYLE, 'test-id');
      expect(selectionRectangleService.getSelectionAsImageUrl).toHaveBeenCalledWith('mockDrawingPngPath', 'test-id');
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
        initComponent({
          ...mockButtonItem,
          aiScheduleSuccess: false,
          drawingPngPath: 'mockDrawingPngPath'          
        }); 
      component.isLoading = true;
      const resetSelectionSpy = jest.spyOn(component, 'resetSelectionRectangleColor');
      jest.spyOn(component.onSubmit, 'emit');

      await component.onOkButtonClicked(event);

      expect(updateSelectionSpy).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_PROCESSING_STYLE, 'test-id');
      expect(selectionRectangleService.getSelectionAsImageUrl).toHaveBeenCalledWith('mockDrawingPngPath', 'test-id');
      expect(component.onSubmit.emit).not.toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('No selection rectangle available to submit.');
      expect(component.isLoading).toBe(false);
      expect(resetSelectionSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('onCancelButtonClicked', () => {
    it('should call cancelSelectionRectangle on Cancel button click and loading is not in progress', () => {
      initComponent();
      component.displayButtonPanel = true; // Ensure the panel is displayed
      component.isLoading = false;
      component.isDesignationCreated = true;

      fixture.detectChanges();
      jest.spyOn(selectionRectangleService, 'cancelSelectionRectangle');
      jest.spyOn(component.onCancel, 'emit');
     
      component.onCancelButtonClicked(new MouseEvent('click'));
      
      expect(selectionRectangleService.cancelSelectionRectangle).toHaveBeenCalledWith('test-id');
      expect(component.isDesignationCreated).toBe(false);
      expect(component.onCancel.emit).toHaveBeenCalled();
    });

    it('should reset the Selection Rectangle Color and cancel loading on Cancel button click if loading is in progress', () => {
      initComponent();
      component.displayButtonPanel = true; // Ensure the panel is displayed
      component.isLoading = true;

      fixture.detectChanges();
      jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
      jest.spyOn(component.onCancel, 'emit');
     
      component.onCancelButtonClicked(new MouseEvent('click'));
      
      expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_STYLE, 'test-id');
      expect(component.isDesignationCreated).toBe(false);
      expect(component.onCancel.emit).toHaveBeenCalled();
      expect(component.isLoading).toBe(false);
    });

  });

  describe('showButtonPanel', () => {
    it('should set buttonPanelPosition and displayButtonPanel when isDesignationCreated is false', () => {
      const mockAnnotation = <any>{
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

      component.showButtonPanel(mockAnnotation);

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

      component.showButtonPanel(<any>mockAnnotation);

      expect(component.buttonPanelPosition.left).toBe('200px'); // bl.x directly when isDesignationCreated is true
      expect(component.buttonPanelPosition.top).toBe('300px');
      expect(component.displayButtonPanel).toBe(true);
    });
  });

  // describe('hideButtonPanel', () => {
  //   it('should set displayButtonPanel to false, and set isDesignationCreated to false', () => {
  //     initComponent();
  //     component.displayButtonPanel = true;

  //     component.hideButtonPanel();

  //     expect(component.displayButtonPanel).toBe(false);
  //     expect(component.isDesignationCreated).toBe(false);
  //   });
  // });

  // describe('resetSelectionRectangleColor', () => {
  //   it('should call updateSelectionRectangleStyle with the default selection rectangle style', () => {
  //     initComponent();
  //     jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');

  //     component.resetSelectionRectangleColor();

  //     expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_STYLE);
  //   });
  // });

  // describe('ngOnChanges', () => {
  //   describe('getAiSchedulesSuccess changes', () => {
  //     it('should update component state when getAiSchedulesSuccess changes to true and isLoading is true', () => {
  //       // Arrange
  //       initComponent();
  //       component.isLoading = true;
  //       jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');

  //       const changes = {
  //         getAiSchedulesSuccess: {
  //           currentValue: true,
  //           previousValue: false,
  //           firstChange: false,
  //           isFirstChange: () => false
  //         }
  //       };

  //       // Act
  //       component.ngOnChanges(changes);

  //       // Assert
  //       expect(component.isLoading).toBe(false);
  //       expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_SUCCESS_STYLE);
  //       expect(component.isDesignationCreated).toBe(true);
  //     });

  //     it('should not update component state when getAiSchedulesSuccess is true but isLoading is false', () => {
  //       // Arrange
  //       initComponent();
  //       component.isLoading = false;
  //       jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');

  //       const changes = {
  //         getAiSchedulesSuccess: {
  //           currentValue: true,
  //           previousValue: false,
  //           firstChange: false,
  //           isFirstChange: () => false
  //         }
  //       };

  //       // Act
  //       component.ngOnChanges(changes);

  //       // Assert
  //       expect(selectionRectangleService.updateSelectionRectangleStyle).not.toHaveBeenCalled();
  //       expect(component.isDesignationCreated).toBe(false);
  //     });
  //   });

  //   describe('noResultsFound changes', () => {
  //     it('should update component state when noResultsFound changes to true and isLoading is true', () => {
  //       // Arrange
  //       initComponent();
  //       component.isLoading = true;
  //       component.isDesignationCreated = true;
  //       jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');

  //       const changes = {
  //         noResultsFound: {
  //           currentValue: true,
  //           previousValue: false,
  //           firstChange: false,
  //           isFirstChange: () => false
  //         }
  //       };

  //       // Act
  //       component.ngOnChanges(changes);

  //       // Assert
  //       expect(component.isLoading).toBe(false);
  //       expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_STYLE);
  //        expect(component.isDesignationCreated).toBe(false);
  //     });

  //     it('should not update component state when noResultsFound is true but isLoading is false', () => {
  //       // Arrange
  //       initComponent();
  //       component.isLoading = false;
  //       jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');
  //       component.isDesignationCreated = true;

  //       const changes = {
  //         noResultsFound: {
  //           currentValue: true,
  //           previousValue: false,
  //           firstChange: false,
  //           isFirstChange: () => false
  //         }
  //       };

  //       // Act
  //       component.ngOnChanges(changes);

  //       // Assert
  //       expect(selectionRectangleService.updateSelectionRectangleStyle).not.toHaveBeenCalled();
  //       expect(component.isDesignationCreated).toBe(true);
  //     });
  //   });

  //   it('should not update component state when changes do not include getAiSchedulesSuccess', () => {
  //     // Arrange
  //     initComponent();
  //     component.isLoading = true;
  //     jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');

  //     const changes = {
  //       someOtherProperty: {
  //         currentValue: true,
  //         previousValue: false,
  //         firstChange: false,
  //         isFirstChange: () => false
  //       }
  //     };

  //     // Act
  //     component.ngOnChanges(changes);

  //     // Assert
  //     expect(component.isLoading).toBe(true);
  //     expect(selectionRectangleService.updateSelectionRectangleStyle).not.toHaveBeenCalled();
  //     expect(component.isDesignationCreated).toBe(false);
  //   });
  // });
});
