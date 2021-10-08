import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ToolbarComponent, ToolsService } from '@hcworkspace/canvas';
import { DrawingRotationComponent } from '@hcworkspace/shared/drawings/feature';
import { MockComponent, MockService } from 'ng-mocks';

import { DrawingViewToolbarComponent } from './drawing-view-toolbar.component';

describe('DrawingViewToolbarComponent', () => {
  let component: DrawingViewToolbarComponent;
  let fixture: ComponentFixture<DrawingViewToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ 
        DrawingViewToolbarComponent, 
        MockComponent(ToolbarComponent),
        MockComponent(DrawingRotationComponent)
      ],
      providers: [
        { provide: ToolsService, useValue: MockService(ToolsService) }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingViewToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  describe('constructor', () => {
    it('should get the navigationTools', () => {
      const toolsService = TestBed.inject(ToolsService);
      const navigationToolsSpy = spyOn(toolsService, 'getNavigationTools').and.returnValue(<any>[{test:"test"}]);

      const fixture = TestBed.createComponent(DrawingViewToolbarComponent);
      const component = fixture.componentInstance;

      expect(navigationToolsSpy).toHaveBeenCalled();
      expect(component.navigationTools).toEqual(<any>[{test:"test"}]);
    });
  });

  describe('onToolSelected', () => {
    it('should emit toolSelected', () => {
      const emitSpy = spyOn(component.toolSelected, 'emit');

      component.onToolSelected("test");
      
      expect(emitSpy).toHaveBeenCalledWith("test");
    });
  });

  describe('onRotationChanged', () => {
    it('should emit rotation Changed event', () => {
      const emitSpy = spyOn(component.rotationChangedEvent, 'emit');

      component.onRotationChanged("test");
      
      expect(emitSpy).toHaveBeenCalledWith("test");
    });
  });

  describe('disabled', () => {
    it('should include the class toolbar-disabled if disabled is true', ()=>{
      component.disabled = true;

      fixture.detectChanges();

      const sideBarDiv = fixture.debugElement.query(By.css(".side-bar"))
      
      expect(sideBarDiv.classes["toolbar-disabled"]).toEqual(true);
    })

    it('should not include the class vertical if stackVertical is false', ()=>{
      component.disabled = false;

      fixture.detectChanges();

      const sideBarDiv = fixture.debugElement.query(By.css(".side-bar"))
      
      expect(sideBarDiv.classes["toolbar-disabled"]).toBeUndefined();
    })
  });

});
