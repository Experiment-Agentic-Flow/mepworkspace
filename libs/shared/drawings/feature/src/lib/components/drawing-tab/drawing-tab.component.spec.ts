import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { FileUploadedEvent, FileUploadErrorEvent, DrawingListModel, DrawingListComponent } from '@hcworkspace/shared/drawings/feature';
import { MockComponent } from 'ng-mocks';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { DrawingTabComponent } from './drawing-tab.component';
import { StateService } from '../../application-services/state.service';
import { By } from '@angular/platform-browser';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';


@Component({ selector: 'mep-file-upload', template: '' })
class FileUploadStubComponent {
  @Input() uploadUrl: string;
  @Input() httpHeaders: { Authorization: string };
}

describe('DrawingTabComponent', () => {
  let component: DrawingTabComponent;
  let fixture: ComponentFixture<DrawingTabComponent>;

  beforeEach(waitForAsync(() => {

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init(), NgSelectModule, DevextremeTestDoublesModule, FormsModule],
      declarations: [DrawingTabComponent, FileUploadStubComponent, MockComponent(DrawingListComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: StateService, useValue: {
            lcFeatures$: of(false),
            clearSession() { },
          },
        },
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


  describe('onSelectedDrawingChanged()', () => {
    it('should emit the selectedDrawing if it is in the filtered list of drawings', () => {
      component.drawingsAndScales = <any>[{ id: 'id1', name: 'ABC' }, { id: 'id2', name: 'abc' }, { id: 'id3', name: 'def' }];

      const selectedDrawingChangedSpy = spyOn(component.selectedDrawingChanged, 'emit');
      const expected = { id: "id2", name: "abc" };
      component.onSelectedDrawingChanged(expected);

      expect(selectedDrawingChangedSpy).toHaveBeenCalledWith(expected);
    });

    it('should NOT emit the selectedDrawing if it is not in the filtered list of drawings', () => {
      component.drawingsAndScales = <any>[{ id: 'id1', name: 'ABC' }, { id: 'id2', name: 'abc' }, { id: 'id3', name: 'def' }];

      const selectedDrawingChangedSpy = spyOn(component.selectedDrawingChanged, 'emit');
      const expected = { id: "notadrawing", name: "not a drawing" };
      component.onSelectedDrawingChanged(expected);

      expect(selectedDrawingChangedSpy).not.toHaveBeenCalled();
    });
  });

  describe('onCloseDrawingSelect()', () => {
    it('should detect if the drawing upload modal is open and prevent being closed', () => {
      const openSpy = spyOn(component.drawingsSelect, 'open');
      component.isUploadDrawingModalVisible = true;

      component.onCloseDrawingSelect();

      expect(openSpy).toHaveBeenCalled();
    });

    it('should detect if the drawing list is being filtered and clear the search text', () => {
      const clearSpy = spyOn(component, 'clearDrawingSearch');
      component.isUploadDrawingModalVisible = false;
      component.drawingSearchText = "hamburger";

      component.onCloseDrawingSelect();

      expect(clearSpy).toHaveBeenCalled();
    });
  });

  it('openUploadModal opens the modal', () => {
    component.isUploadDrawingModalVisible = false;
    component.openUploadModal();
    expect(component.isUploadDrawingModalVisible).toBe(true);
  })

  it('closeUploadModal should close the upload drawings modal', () => {
    const fakeEvent = {};
    component.isUploadDrawingModalVisible = true;
    component.closeUploadModal(fakeEvent);
    expect(component.isUploadDrawingModalVisible).toEqual(false);
  })

  it('onDeleteClicked should emit the drawing when clicked', () => {
    const deleteDrawingSpy = spyOn(component.deleteDrawing, 'emit');
    component.onDeleteClicked(
      new DrawingListModel({ name: "test" } as Drawing), { stopPropagation: function () { } }
    );

    expect(deleteDrawingSpy).toHaveBeenCalledWith(
      new DrawingListModel({ name: "test" } as Drawing)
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
    // const stateSpy = spyOn(stateService, "clearSession");
    const event = { httpStatus: 401 } as FileUploadErrorEvent;
    component.handleFileUploadError(event);

    expect(uploadSpy).toHaveBeenCalledWith(event);
  });

  it('handleDrawingSearch() should set and emit the search text', () => {
    component.drawingSearchText = "";
    const searchSpy = spyOn(component.drawingSearchChanged, 'emit');
    const expected = "search123";

    component.handleDrawingSearch(expected);

    expect(component.drawingSearchText).toEqual(expected);
    expect(searchSpy).toHaveBeenCalledWith(expected);
  });

  it('clearDrawingSearch() should set and emit empty string as the search text', () => {
    component.drawingSearchText = "search123";
    const searchSpy = spyOn(component.drawingSearchChanged, 'emit');
    const expected = "";

    component.clearDrawingSearch();

    expect(component.drawingSearchText).toEqual(expected);
    expect(searchSpy).toHaveBeenCalledWith(expected);
  });

  it('should add lcFeatures configuration from the feature flag data', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.lcFeatures$ = of(true);

    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.showLiveCountFeatures).toBe(true);
    expect(fixture.debugElement.query(By.css('.drawing-option-newTab'))).toBeDefined();
  });

  it('should not load new tab button if lcFeatures feature flag is turned off', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.lcFeatures$ = of(false);

    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.showLiveCountFeatures).toBe(false);
    expect(fixture.debugElement.query(By.css('.drawing-option-newTab'))).toBeFalsy();
  });

  it('should show option to upload drawings if enableNewDrawingList feature flag is turned on', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.enableNewDrawingList$ = of(true);

    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const result = [];
    component.enableNewDrawingList$.subscribe(res => result.push(res));

    expect(result[0]).toBe(true);
    expect(fixture.debugElement.query(By.css('.drawing-select-footer'))).toBeDefined();
  });

  it('should not show option to upload drawings if enableNewDrawingList feature flag is turned off', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.enableNewDrawingList$ = of(false);

    fixture = TestBed.createComponent(DrawingTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const result = [];
    component.enableNewDrawingList$.subscribe(res => result.push(res));

    expect(result[0]).toBe(false);
    expect(fixture.debugElement.query(By.css('.drawing-select-footer'))).toBeFalsy();
  });
  describe('drawingSelector', () => {

    it('openDrawingSelector() should open the drop-down selector', () => {
      const drawingsSpy = spyOn(component.drawingsSelect, 'open');

      component.isDisabled = false;
      component.openDrawingSelector();

      expect(drawingsSpy).toHaveBeenCalled();
    });

    it('openDrawingSelector() should not open the drop-down selector when it is disabled', () => {
      const drawingsSpy = spyOn(component.drawingsSelect, 'open');

      component.isDisabled = true;
      component.openDrawingSelector();

      expect(drawingsSpy).not.toHaveBeenCalled();
    });
  });
});
