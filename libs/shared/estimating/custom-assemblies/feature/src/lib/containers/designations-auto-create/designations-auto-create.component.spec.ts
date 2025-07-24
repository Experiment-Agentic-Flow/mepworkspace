import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DesignationsAutoCreateComponent } from './designations-auto-create.component';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { MockComponent } from 'ng-mocks';
import { EventEmitter } from '@angular/core';

describe('DesignationsAutoCreateComponent ', () => {
  let component: DesignationsAutoCreateComponent;
  let fixture: ComponentFixture<DesignationsAutoCreateComponent>;
  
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
    TestBed.configureTestingModule({
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        DesignationsAutoCreateComponent,
        MockComponent(DesignationsDrawingThumbnailsListComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: translations },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en'
          }
        })
      ]
    }).compileComponents();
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
      const mockDrawing = { id: '1', name: 'Test Drawing', isDigitalDrawing: true };
      component.onSelectedDrawingChanged(<any>mockDrawing);
      
      expect(component.selectedDrawing).toBe(mockDrawing);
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
