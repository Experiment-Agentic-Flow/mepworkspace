import { Component, Input } from '@angular/core';
import { async, ComponentFixture, fakeAsync, flush, TestBed} from '@angular/core/testing';
import { FormsModule} from '@angular/forms';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Drawing } from '@hcworkspace/hcui/drawings/data-access';
import { DrawingListModel, FileUploadedEvent, FileUploadErrorEvent } from '@hcworkspace/hcui/drawings/feature';
import { MockComponent } from 'ng-mocks';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DrawingListComponent } from '@hcworkspace/hcui/drawings/feature';

import { DrawingTabComponent } from './drawing-tab.component';
import { StateService } from '../../application-services/state.service';

@Component({ selector: 'mep-file-upload', template: '' })
class FileUploadStubComponent {
  @Input() uploadUrl: string;
  @Input() httpHeaders: { Authorization: string };
}

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;

  beforeEach(async(() => {

    TestBed.configureTestingModule({
      imports:[ TranslocoTestingModule, NgSelectModule, DevextremeTestDoublesModule, FormsModule ],
      declarations: [ DrawingTabComponent, FileUploadStubComponent, MockComponent(DrawingListComponent)],
      providers: [
        {provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        {provide: StateService, useValue: {clearSession() {}}}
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

  it('closeUploadModal should close the upload drawings modal', () => {
    const fakeEvent = {};
    component.popupUploadDrawingVisible = true;
    component.closeUploadModal(fakeEvent);
    expect(component.popupUploadDrawingVisible).toEqual(false);
  })

  it('onDeleteClicked should emit the drawing when clicked', () => {
    const deleteDrawingSpy = spyOn(component.deleteDrawing, 'emit');
    component.onDeleteClicked(
        new DrawingListModel({name: "test"} as Drawing), {stopPropagation: function(){}}
    );
   
    expect(deleteDrawingSpy).toHaveBeenCalledWith(
      new DrawingListModel({name: "test"} as Drawing)
    );
  });

  it('handleFileUploadComplete should emit the convertId when called', () => {
    const uploadSpy = spyOn(component.fileUploadComplete, 'emit');
    const event = { response: {}, file: {} } as FileUploadedEvent<{ convertId: string }>;
    component.handleFileUploadComplete(event);
   
    expect(uploadSpy).toHaveBeenCalledWith(event);
  });

  it('fileUploadError should emit the error event when called', () => {
    const stateService: StateService = TestBed.inject(StateService);
    const uploadSpy = spyOn(component.fileUploadError, 'emit');
    const stateSpy = spyOn(stateService, "clearSession");
    const event = { httpStatus: 401 } as FileUploadErrorEvent;
    component.handleFileUploadError(event);
   
    expect(uploadSpy).toHaveBeenCalledWith(event);
  });

  it('ngOnInit should re-order the drawings to put "No drawing" on top', () => {
    component.drawings = [
      {name: "test 0"},
      {name: "test 1"},
      {name: "test 2"},
      {name: "No drawing"}
    ];

    component.ngOnInit();

    expect(component.drawings).toEqual([
      {name: "No drawing"},
      {name: "test 0"},
      {name: "test 1"},
      {name: "test 2"}
    ]);
  });

  it('ngOnInit should do nothing if there is only 1 drawing', () => {
    component.drawings = [
      {name: "No drawing"}
    ];

    component.ngOnInit();

    expect(component.drawings).toEqual([
      {name: "No drawing"}
    ]);
  });

  it('ngOnInit should do nothing if there are no drawings', () => {
    component.drawings = [];

    component.ngOnInit();

    expect(component.drawings).toEqual([]);
  });

  it('ngOnInit should do nothing if drawings is null', () => {
    component.drawings = null;

    component.ngOnInit();

    expect(component.drawings).toEqual(null);
  });
  
});
