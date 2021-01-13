import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DrawingTabComponent } from './drawing-tab.component';

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;
 
  

  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports:[ TranslocoTestingModule ],
      declarations: [ DrawingTabComponent ],
      providers: [
        {provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getScaleStringById should return the scale name if the given string matches an id in the scales array', () => {
    component.allScales = [
      {
        id: "scale-1",
        name: "scale 1"
      },
      {
        id: "scale-2",
        name: "scale 2"
      },
      {
        id: "scale-3",
        name: "scale 3"
      }
    ];
    expect(component.getScaleStringById('scale-1')).toEqual("scale 1");
    expect(component.getScaleStringById('scale-2')).toEqual("scale 2");
  });

  it('getScaleStringById should return "No Scale" if the given string does not match any id in the scales array', () => {
    component.allScales = [
      {
        id: "scale-1",
        name: "scale 1"
      },
      {
        id: "scale-2",
        name: "scale 2"
      },
      {
        id: "scale-3",
        name: "scale 3"
      }
    ];
   
    expect(component.getScaleStringById('fake scale')).toEqual("No Scale");
  });

  it('onSelectedDrawingChanged should emit the selectedDrawing when SelectedDrawingChanged is called', () => {
    const selectedDrawingChangedSpy = spyOn(component.selectedDrawingChanged, 'emit');
    component.onSelectedDrawingChanged({
        id: "selected drawing",
        name: "first drawing"
      });
   
    expect(selectedDrawingChangedSpy).toHaveBeenCalledWith({
      id: "selected drawing",
      name: "first drawing"
    });
    
  });
  
});
