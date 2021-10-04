import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolsService } from '@hcworkspace/canvas';
import { MockService } from 'ng-mocks';

import { DrawingViewToolbarComponent } from './drawing-view-toolbar.component';

describe('DrawingViewToolbarComponent', () => {
  let component: DrawingViewToolbarComponent;
  let fixture: ComponentFixture<DrawingViewToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DrawingViewToolbarComponent ],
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

});
