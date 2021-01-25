import {async, ComponentFixture, fakeAsync, flush, TestBed} from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CanvasModule, ToolbarComponent } from '@hcworkspace/canvas';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { DrawingRotationComponent, HcuiDrawingsFeatureModule } from '@hcworkspace/hcui/drawings/feature';
import { StateService } from '@hcworkspace/hcui/takeoff/data-access';
import { NgSelectModule, NgSelectComponent } from '@ng-select/ng-select';
import { Store } from '@ngrx/store';
import { HotkeysService } from 'angular2-hotkeys';
import { of } from 'rxjs';
import { CanvasToolbarComponent } from './canvas-toolbar.component';
import { UiCommonModule } from "@hcworkspace/ui-common";

const takeoffStateServiceStub = <any>{
  selectedEstimateId$: of(),
}

describe('CanvasToolbarComponent', () => {
  let component: CanvasToolbarComponent;
  let fixture: ComponentFixture<CanvasToolbarComponent>;

  const drawingFacadeStub = <any>{
    loaded$: of([]),
    loadAll() {},
    allDrawingScales$: of([]),
    activeDrawingScale$: of({}),
    selectedDrawing$: of({
      id: 'mockDrawingId1',
      name: 'MockSVGDrawing',
      src: '../../assets/testDrawings/testPlan.svg',
      scale: {
        id: 'scale1',
        name: "1' = 10 feet",
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false
        },
        order: 200
      }
    }),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    allDrawings$: of(),
    loadAllScales() {},
    editDrawingScale() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ CanvasModule, HcuiDrawingsFeatureModule, FormsModule, NgSelectModule, UiCommonModule ],
      declarations: [ CanvasToolbarComponent, ToolbarComponent, DrawingRotationComponent ],
      providers: [
        { provide: HotkeysService, useFactory: () => ({ add: () => { } }) },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: StateService, useFactory: () => takeoffStateServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit toolSelected event when onToolSelected() is called', () => {
    const toolsSelectedSpy = spyOn(component.toolSelected, 'emit');
    component.onToolSelected(null);
    fixture.detectChanges();

    expect(toolsSelectedSpy).toHaveBeenCalled();
  });

  it('should emit rotationChangedEvent event when onRotationChanged() is called', () => {
    const rotationChangedEventSpy = spyOn(component.rotationChangedEvent, 'emit');
    component.onRotationChanged(null);
    fixture.detectChanges();

    expect(rotationChangedEventSpy).toHaveBeenCalled();
  });

  it('should emit scaleChanged event when onScaleChanged() is called', () => {
    const scaleChangedSpy = spyOn(component.scaleChanged, 'emit');
    component.onScaleChanged(null);
    fixture.detectChanges();

    expect(scaleChangedSpy).toHaveBeenCalled();
  });

  it('should open the scale dropdown by default when the scale is not set', fakeAsync(() => {
    component._selectedScaleId = '';
    const scaleSelectorDropDown: NgSelectComponent = component.scaleSelector;
    const scaleElementSpy = spyOn(scaleSelectorDropDown, 'open').and.callThrough();
    component.ngOnInit();
    flush();
    fixture.detectChanges();
    expect(scaleElementSpy).toHaveBeenCalled();
  }));

  it('should not open the scale dropdown by default when the scale is set', fakeAsync(() => {
    component._selectedScaleId = 'test-scale-1';
    const scaleSelectorDropDown: NgSelectComponent = component.scaleSelector;
    const scaleElementSpy = spyOn(scaleSelectorDropDown, 'open').and.callThrough();
    component.ngOnInit();
    flush();
    fixture.detectChanges();
    expect(scaleElementSpy).not.toHaveBeenCalled();
  }));

  it('should emit calibrateClickedEvent event when onCalibrateClicked() is called and should call scaleSelector.close', () => {
    const scaleSpy = spyOn(component.scaleSelector, 'close');
    const calibrateSpy = spyOn(component.calibrateClickedEvent, 'emit');
    component.onCalibrateClicked(null);
    fixture.detectChanges();

    expect(scaleSpy).toHaveBeenCalled();
    expect(calibrateSpy).toHaveBeenCalled();
  });

  it('should call scaleSelector.open when openScaleSelector() is called if isScaleSelectorDisabled is false', () => {
    const scaleSpy = spyOn(component.scaleSelector, 'open');
    component.openScaleSelector();
    fixture.detectChanges();

    expect(scaleSpy).toHaveBeenCalled();
  });

  it('should not call scaleSelector.open when openScaleSelector() is called if isScaleSelectorDisabled is true', () => {
    const scaleSpy = spyOn(component.scaleSelector, 'open');
    component.openScaleSelector();
    fixture.detectChanges();

    expect(scaleSpy).toHaveBeenCalled();
  });

});
