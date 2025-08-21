import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SelectionRectangleService, SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SelectionRectangleButtonsComponent } from './selection-rectangle-buttons.component';
import { signal } from '@angular/core';
import { MiscFabricGroupType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { displayAlternatesItems } from '@hcworkspace/shared/content/distributor/pricing/data-access';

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
    });

  });

  describe('onOkButtonClicked', () => {
    it('should emit the base 64 url of the selection', async () => {
      const event = new MouseEvent('click');
      jest.spyOn(event, 'stopPropagation');
      jest.spyOn(selectionRectangleService, 'getSelectionAsImageUrl').mockReturnValue(Promise.resolve('mockImageUrl'));
      initComponent();
      jest.spyOn(component.onSubmit, 'emit');
      component.drawingPngPath = 'mockDrawingPngPath'; // Set the input property

      await component.onOkButtonClicked(event);

      expect(selectionRectangleService.getSelectionAsImageUrl).toHaveBeenCalledWith('mockDrawingPngPath');
      expect(component.onSubmit.emit).toHaveBeenCalledWith({ drawingSnapshotUrl: 'mockImageUrl' });
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(component.onSubmit.emit).toHaveBeenCalled();
    });

    it('should not emit the base 64 url of the selection if the selection url is invalid', async () => {
      const event = new MouseEvent('click');
      const consoleSpy = jest.spyOn(console, 'error');
      jest.spyOn(event, 'stopPropagation');
      jest.spyOn(selectionRectangleService, 'getSelectionAsImageUrl').mockReturnValue(Promise.resolve(null));
      initComponent();
      jest.spyOn(component.onSubmit, 'emit');
       component.drawingPngPath = 'mockDrawingPngPath'; // Set the input property

      await component.onOkButtonClicked(event);

      expect(selectionRectangleService.getSelectionAsImageUrl).toHaveBeenCalledWith('mockDrawingPngPath');
      expect(component.onSubmit.emit).not.toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('No selection rectangle available to submit.');

      consoleSpy.mockRestore();
    });
  });

  describe('showPanel', () => {
    it('should set buttonPanelPosition and displayButtonPanel', () => {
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

      component.showPanel(mockAnnotation);

      expect(component.buttonPanelPosition.left).toBe('222px'); //  200 + ((300 - 200) / 2) - 28)
      expect(component.buttonPanelPosition.top).toBe('300px');
      expect(component.displayButtonPanel).toBe(true);
    });
  });

  describe('hidePanel', () => {
    it('should set displayButtonPanel to false', () => {
      initComponent();
      component.displayButtonPanel = true;

      component.hidePanel();

      expect(component.displayButtonPanel).toBe(false);
    });
  });
});
