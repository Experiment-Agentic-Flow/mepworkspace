import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { SelectionRectangleService, StyleConstants } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockDirective, MockService } from 'ng-mocks';
import { SelectionRectangleButtonsComponent } from './selection-rectangle-buttons.component';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';


describe('SelectionRectangleButtonsComponent', () => {
  let component: SelectionRectangleButtonsComponent;
  let fixture: ComponentFixture<SelectionRectangleButtonsComponent>;
  let selectionRectangleService: SelectionRectangleService
  
  const mockSelectionRectangle = <any>{
    id: 'test-id',
    groupId: 'test-group-id',
    groupType: MiscFabricGroupType.selectionRectangle,
    rectCoords: {
      tr: { x: 300, y: 100 },
      tl: { x: 200, y: 100 },
      bl: { x: 200, y: 300 },
      br: { x: 300, y: 300 }
    },
    itemId: 'item-id'
  };
  
  const mockProps = {
    selectionRectangle: mockSelectionRectangle,
    aiScheduleSuccess: false,
    noResultsFoundCounter: 0,
    aiScheduleTitle: 'Test AI Schedule',
    drawingPngPath: 'path/to/drawing.png',
    rectangleId: 'test-id'
  };

  beforeEach(async () => {
    selectionRectangleService = MockService(SelectionRectangleService, {
      selectionRectangles: signal(null),
      updateSelectionRectangleStyle: jest.fn(),
      cancelSelectionRectangle: jest.fn(),
      getSelectionAsImageUrl: jest.fn().mockResolvedValue('mockImageUrl'),
      lockAllSelectionRectangles: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [SelectionRectangleButtonsComponent, MockDirective(SpinnerDirective)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: SelectionRectangleService, useValue: selectionRectangleService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });


  function initComponent(props = mockProps) {
    fixture = TestBed.createComponent(SelectionRectangleButtonsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('selectionRectangle', props.selectionRectangle);
    fixture.componentRef.setInput('aiScheduleSuccess', props.aiScheduleSuccess);
    fixture.componentRef.setInput('noResultsFoundCounter', props.noResultsFoundCounter);
    fixture.componentRef.setInput('aiScheduleTitle', props.aiScheduleTitle);
    fixture.componentRef.setInput('drawingPngPath', props.drawingPngPath);
    fixture.componentRef.setInput('rectangleId', props.rectangleId);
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

        expect(component.showButtonPanel).toHaveBeenCalledWith(mockSelectionRectangle);
      });

      it ('should hide the buttons if button item selection rectangle is null', () => {
        jest.spyOn(SelectionRectangleButtonsComponent.prototype, 'hideButtonPanel');

        initComponent({
          ...mockProps,
          selectionRectangle: null,
        });

        expect(component.hideButtonPanel).toHaveBeenCalled();
      });
    });

    describe('isDesignationCreated state', () => {
      it('should set isDesignationCreated to true and update the annotation style if buttonItem aiScheduleSuccess is true and is loading', fakeAsync(() => {
        selectionRectangleService.updateSelectionRectangleStyle = jest.fn();
        const lockSpy = jest.spyOn(selectionRectangleService, 'lockAllSelectionRectangles');

        initComponent({
          ...mockProps,
          aiScheduleSuccess: false,
        }); 
        component.isLoading = true;
        component.isDesignationCreated = false;
        fixture.componentRef.setInput('aiScheduleSuccess', true);

        fixture.detectChanges();
        flush();

        expect(component.isDesignationCreated).toBe(true);
        expect(component.isLoading).toBe(false);
        expect(selectionRectangleService.updateSelectionRectangleStyle).toHaveBeenCalledWith(
          StyleConstants.SELECTION_RECTANGLE_SUCCESS_STYLE, mockProps.rectangleId);
        expect(selectionRectangleService.lockAllSelectionRectangles).toHaveBeenCalled();
      }));
    });

    describe('noResultsFoundCounter', () => {
      it('should set isDesignationCreated to false and reset the selection rectangle color if is loading is true and counter is greater than 0', fakeAsync(() => {
        selectionRectangleService.updateSelectionRectangleStyle = jest.fn();
        
        initComponent({
          ...mockProps,
          aiScheduleSuccess: false,
          noResultsFoundCounter: 0,
        }); 
        component.resetSelectionRectangleColor = jest.fn();
        component.isLoading = true;
        component.isDesignationCreated = true;
        fixture.componentRef.setInput('noResultsFoundCounter', 1);

        fixture.detectChanges();
        flush();

        expect(component.isDesignationCreated).toBe(false);
        expect(component.isLoading).toBe(false);
        expect(component.resetSelectionRectangleColor).toHaveBeenCalled();
      }));

      it('should trigger effect again when counter increments from 1 to 2', fakeAsync(() => {
        selectionRectangleService.updateSelectionRectangleStyle = jest.fn();
        
        initComponent({
          ...mockProps,
          aiScheduleSuccess: false,
          noResultsFoundCounter: 0,
        }); 
        component.resetSelectionRectangleColor = jest.fn();
        component.isLoading = true;
        component.isDesignationCreated = true;
        
        // First increment: 0 -> 1
        fixture.componentRef.setInput('noResultsFoundCounter', 1);
        fixture.detectChanges();
        flush();
        expect(component.resetSelectionRectangleColor).toHaveBeenCalledTimes(1);
        expect(component.isLoading).toBe(false);
        
        // Reset state and increment counter again: 1 -> 2
        component.isLoading = true;
        component.isDesignationCreated = true;
        fixture.componentRef.setInput('noResultsFoundCounter', 2);
        
        fixture.detectChanges();
        flush();

        expect(component.isDesignationCreated).toBe(false);
        expect(component.isLoading).toBe(false);
        expect(component.resetSelectionRectangleColor).toHaveBeenCalledTimes(2);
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
          ...mockProps,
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
          ...mockProps,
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
      expect(component.onCancel.emit).toHaveBeenCalledWith('item-id');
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
      expect(component.onCancel.emit).toHaveBeenCalledWith('item-id');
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
          br: { x: 300, y: 300 },
        },
      };
      initComponent(); 
      component.displayButtonPanel = false; // Ensure the panel is hidden initially
      component.isDesignationCreated = false;

      component.showButtonPanel(mockAnnotation);

      expect(component.buttonPanelPosition.left).toBe('250px'); //  200 + ((300 - 200) / 2))
      expect(component.buttonPanelPosition.top).toBe('300px');
      expect(component.displayButtonPanel).toBe(true);
    });

    it('should set buttonPanelPosition and displayButtonPanel when isDesignationCreated is true', () => {
      const mockAnnotation = {
        rectCoords: {
          tr: { x: 300, y: 100 },
          tl: { x: 200, y: 100 },
          bl: { x: 200, y: 300 },
          br: { x: 300, y: 300 },
        },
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

  describe('hideButtonPanel', () => {
    it('should set displayButtonPanel to false, and set isDesignationCreated to false', () => {
      initComponent();
      component.displayButtonPanel = true;

      component.hideButtonPanel();

      expect(component.displayButtonPanel).toBe(false);
      expect(component.isDesignationCreated).toBe(false);
    });
  });

  describe('Confirm button rendering', () => {
    it('should render confirm with translated text when not loading and designation not created', () => {
      initComponent();
      component.displayButtonPanel = true;
      component.isLoading = false;
      component.isDesignationCreated = false;
      fixture.detectChanges();

      const confirmButton = fixture.nativeElement.querySelector('#confirm-selection');
      expect(confirmButton).toBeTruthy();
      expect(confirmButton.textContent.trim()).toBeTruthy();
    });

    it('should not render confirm when loading', () => {
      initComponent();
      component.displayButtonPanel = true;
      component.isLoading = true;
      component.isDesignationCreated = false;
      fixture.detectChanges();

      const confirmButton = fixture.nativeElement.querySelector('#confirm-selection');
      expect(confirmButton).toBeFalsy();
    });

    it('should not render confirm when designation is created', () => {
      initComponent();
      component.displayButtonPanel = true;
      component.isLoading = false;
      component.isDesignationCreated = true;
      fixture.detectChanges();

      const confirmButton = fixture.nativeElement.querySelector('#confirm-selection');
      expect(confirmButton).toBeFalsy();
    });

    it('should call onOkButtonClicked when confirm is clicked', () => {
      initComponent();
      component.displayButtonPanel = true;
      component.isLoading = false;
      component.isDesignationCreated = false;
      fixture.detectChanges();

      jest.spyOn(component, 'onOkButtonClicked');
      const confirmButton = fixture.nativeElement.querySelector('#confirm-selection');
      confirmButton.click();

      expect(component.onOkButtonClicked).toHaveBeenCalled();
    });
  });

  describe('resetSelectionRectangleColor', () => {
    it('should call updateSelectionRectangleStyle with the default selection rectangle style', () => {
      initComponent();
      jest.spyOn(selectionRectangleService, 'updateSelectionRectangleStyle');

      component.resetSelectionRectangleColor();

      expect(selectionRectangleService.updateSelectionRectangleStyle)
      .toHaveBeenCalledWith(StyleConstants.SELECTION_RECTANGLE_STYLE, 'test-id');
    });
  });
});
