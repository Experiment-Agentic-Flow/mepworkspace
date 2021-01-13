import { Component, Input } from '@angular/core';
import { async, ComponentFixture, fakeAsync, flush, TestBed} from '@angular/core/testing';
import { FormsModule} from '@angular/forms';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { of } from 'rxjs';

import { DrawingTabComponent } from './drawing-tab.component';

@Component({ selector: 'mep-file-upload', template: '' })
class FileUploadStubComponent {
  @Input() uploadUrl: string;
  @Input() httpHeaders: { Authorization: string };
}

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;
  let drawingsFacadeStub: DrawingsFacade;


  beforeEach(async(() => {

    drawingsFacadeStub = <any>{
      selectedDrawing$: of({
        id: "selected drawing",
        name: "first drawing"
      }),
      allScales$: of([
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
      ])
    };

    TestBed.configureTestingModule({
      imports:[ TranslocoTestingModule, NgSelectModule, DxPopupModule, FormsModule ],
      declarations: [ DrawingTabComponent, FileUploadStubComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: DrawingsFacade, useFactory: () => drawingsFacadeStub }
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
    expect(component.getScaleStringById('scale-1')).toEqual("scale 1");
    expect(component.getScaleStringById('scale-2')).toEqual("scale 2");
  });

  it('getScaleStringById should return "No Scale" if the given string does not match any id in the scales array', () => {
    expect(component.getScaleStringById('fake scale')).toEqual("No Scale");
  });

  it('onUploadModal opens the modal and keeps the dropdown open', () => {
    component.popupUploadDrawingVisible = false;
    component.isOpen = undefined;
    component.onOpenUploadModal();
    fixture.detectChanges();
    expect(component.popupUploadDrawingVisible).toBe(true);
    expect(component.isOpen).toBe(true);
  })

  it('onCloseUploadModal should allow the dropdown to be closed.', fakeAsync(() =>{
    const drawingsDropDown: NgSelectComponent = component.drawingsDropDown;
    const drawingsDropDownSpy = spyOn(drawingsDropDown, 'open').and.callThrough();
    component.onCloseUploadModal();
    flush();
    fixture.detectChanges();
    expect(drawingsDropDownSpy).toHaveBeenCalled();
  }))
});
