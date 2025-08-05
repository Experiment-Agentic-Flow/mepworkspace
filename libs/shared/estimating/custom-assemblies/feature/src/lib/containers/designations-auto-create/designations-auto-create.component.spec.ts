import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DesignationsAutoCreateComponent } from './designations-auto-create.component';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { MockComponent, MockService } from 'ng-mocks';
import { CanvasComponent, CanvasLassoToolbarComponent, CanvasLayoutComponent } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { CommonModule } from '@angular/common';
import { EventEmitter } from '@angular/core';

describe('DesignationsAutoCreateComponent ', () => {
  let component: DesignationsAutoCreateComponent;
  let fixture: ComponentFixture<DesignationsAutoCreateComponent>;
  let assembliesFacade: AssembliesFacade;
  
  // Mock translations for testing
  const translations = {
    assemblies: {
      designationsAutoCreate: {
        selectDrawingMessage: 'Please select a drawing',
        selectDrawingDescription: 'Select a drawing from the list to continue'
      }
    }
  };

  beforeEach(() => {
    assembliesFacade = MockService(AssembliesFacade, {
      showAISchedulesPreviewPanel: signal(false)
    });

    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        DesignationsAutoCreateComponent,
        MockComponent(CanvasComponent),
        MockComponent(DesignationsDrawingThumbnailsListComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasLassoToolbarComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: translations },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en'
          }
        }),
        // Add CommonModule for ngIf support in standalone component
        CommonModule
      ],
      providers: [
        { provide: AssembliesFacade, useValue: assembliesFacade },
      ],
    }).compileComponents();
    TestBed.overrideComponent(DesignationsAutoCreateComponent, {
      set: {
        imports: [TranslocoTestingModule, CommonModule],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  function initComponent() {
    fixture = TestBed.createComponent(DesignationsAutoCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });
  
  describe('conditional rendering', () => {
    it('should display "no drawing selected" message when selectedDrawing is null', () => {
      initComponent();
      // Default state: selectedDrawing is null
      
      // Verify the message is displayed
      component.selectedDrawing = null; // Ensure selectedDrawing is null
      fixture.detectChanges();

      const noDrawingContainer = fixture.debugElement.query(By.css('#noDrawingSelectedContainer'));
      const noDrawingMessage = fixture.debugElement.query(By.css('#noDrawingSelectedMessage'));
      const noDrawingDescription = fixture.debugElement.query(By.css('#noDrawingSelectedDescription'));
      
      expect(noDrawingContainer).toBeTruthy();
      expect(noDrawingMessage).toBeTruthy();
      expect(noDrawingDescription).toBeTruthy();
    });

    it('should not display "no drawing selected" message when a drawing is selected', () => {
      initComponent();
      
      // Set selectedDrawing to a mock drawing
      component.selectedDrawing = { 
        id: '1', 
        name: 'Test Drawing',
        isDigitalDrawing: true
      } as Drawing;
      fixture.detectChanges();
      
      // Verify the message is not displayed
      const noDrawingContainer = fixture.debugElement.query(By.css('#noDrawingSelectedContainer'));
      
      expect(noDrawingContainer).toBeFalsy();
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should set the selected drawing', () => {
      initComponent();    
      
      // Simulate selection change
      const mockDrawing = { id: '1', scheduleName: 'Test Drawing', isDigitalDrawing: true };
      component.onSelectedDrawingChanged(<any>mockDrawing);
      
      expect(component.selectedDrawing).toBe(mockDrawing);
    });
  });

  describe('onImportMockDataButtonClicked', () => {
    it('should call assembliesFacade.onDrawingThumbnailSelected with selectedDrawing id when clicked', () => {
      initComponent();
      
      // Set up a selected drawing
      const mockDrawing = { id: '123', name: 'Test Drawing', isDigitalDrawing: true } as Drawing;
      component.selectedDrawing = mockDrawing;
      
      // Spy on the facade method
      jest.spyOn(assembliesFacade, 'onDrawingThumbnailSelected');
      
      // Call the method with a mock event
      component.onImportMockDataButtonClicked(new Event('click'));
      
      // Verify the facade method was called with the correct ID
      expect(assembliesFacade.onDrawingThumbnailSelected).toHaveBeenCalledWith('123');
    });
    
    it('should call assembliesFacade.onDrawingThumbnailSelected with undefined when no drawing selected', () => {
      initComponent();
      
      // Ensure no drawing is selected
      component.selectedDrawing = null;
      
      // Spy on the facade method
      jest.spyOn(assembliesFacade, 'onDrawingThumbnailSelected');
      
      // Call the method with a mock event
      component.onImportMockDataButtonClicked(new Event('click'));
      
      // Verify the facade method was called with undefined
      expect(assembliesFacade.onDrawingThumbnailSelected).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onCancelButtonClicked', () => {
    it('should emit cancelButtonClicked event when called', () => {
      initComponent();
      
      // Spy on the output event
      jest.spyOn(component.cancelButtonClicked, 'emit');
      
      // Call the method with a mock event
      component.onCancelButtonClicked(new Event('click'));
      
      // Verify the event was emitted
      expect(component.cancelButtonClicked.emit).toHaveBeenCalled();
    });
  });

  describe('onCloseSchedulesPanel', () => {
    it('should call assembliesFacade.onShowHideAISChedulesPreviewPanelClicked when called', () => {
      initComponent();
      
      // Spy on the facade method
      jest.spyOn(assembliesFacade, 'onShowHideAISChedulesPreviewPanelClicked');
      
      // Call the method
      component.onCloseSchedulesPanel();
      
      // Verify the facade method was called
      expect(assembliesFacade.onShowHideAISChedulesPreviewPanelClicked).toHaveBeenCalled();
    });
  });

  describe('showPreviewPanel', () => {
    it('should reference the showAISchedulesPreviewPanel signal from assembliesFacade', () => {
      initComponent();
      
      // Test that the component property references the facade signal
      expect(component.showPreviewPanel).toBe(assembliesFacade.showAISchedulesPreviewPanel);
      
      // Verify the signal value is properly accessed
      expect(component.showPreviewPanel()).toBe(false);
    });
  });

  describe('Cancel button', () => {
    it('should have cancelButtonClicked output defined', () => {
      initComponent();

      expect(component.cancelButtonClicked).toBeDefined();
      expect(component.cancelButtonClicked instanceof EventEmitter).toBe(true);
    });

    it('should call method and emit event when cancel button is clicked', () => {
      initComponent();
      
      const cancelSpy = jest.spyOn(component.cancelButtonClicked, 'emit');
      const cancelMethodSpy = jest.spyOn(component, 'onCancelButtonClicked');
      
      const cancelButton = fixture.debugElement.query(By.css('#cancelButton'));
      cancelButton.nativeElement.click();
      
      expect(cancelMethodSpy).toHaveBeenCalled();
      expect(cancelSpy).toHaveBeenCalled();
    });
    
    it('should emit from onCancelButtonClicked', () => {
      initComponent();
      
      const cancelSpy = jest.spyOn(component.cancelButtonClicked, 'emit');
      
      component.onCancelButtonClicked({} as MouseEvent);
      
      expect(cancelSpy).toHaveBeenCalled();
    });
  });
});
