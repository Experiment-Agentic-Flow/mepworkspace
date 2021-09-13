import { waitForAsync, ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CanvasModule, ToolbarComponent, ToolsService } from '@hcworkspace/canvas';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { HcuiDrawingsFeatureModule } from '@hcworkspace/hcui/drawings/feature';
import { DrawingRotationComponent } from '@hcworkspace/shared/drawings/feature';
import { StateService } from '@hcworkspace/hcui/old-takeoff/data-access';
import { UiCommonModule } from "@hcworkspace/ui-common";
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { Store } from '@ngrx/store';
import { HotkeysService } from 'angular2-hotkeys';
import { of } from 'rxjs';
import { CanvasToolbarComponent } from './canvas-toolbar.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';

describe('CanvasToolbarComponent', () => {
  let component: CanvasToolbarComponent;
  let fixture: ComponentFixture<CanvasToolbarComponent>;

  const drawingFacadeStub = <any>{
    loaded$: of([]),
    loadAll() { },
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
    loadAllScales() { },
    editDrawingScale() { }
  };
  const translocoServceStub = {
    translateObject() { },
    config: {
      reRenderOnLangChange: false
    },
    langChanges$: of()
  };
  let toolsService:ToolsService;
  beforeEach(waitForAsync(() => {
    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    toolsService.getNavigationTools = () => [];
    toolsService.getWorkspaceTools = () => [];
    toolsService.getTakeoffTools = () => [];
    toolsService.getNonTakeoffTools = () => [];

    TestBed.configureTestingModule({
      imports: [CanvasModule, HcuiDrawingsFeatureModule, FormsModule, NgSelectModule, UiCommonModule, TranslocoLocaleModule, TranslocoTestingModule],
      declarations: [CanvasToolbarComponent, ToolbarComponent, DrawingRotationComponent],
      providers: [
        { provide: ToolsService, useValue: toolsService },
        { provide: HotkeysService, useFactory: () => ({ add: () => { } }) },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServceStub }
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

  it('should set _selectedScale for the input selectedScale', () => {
    component._selectedScaleId = null;
    component.previousScaleId = null;
    component.previousScale = null;
    component.availableScales = [];
    component.selectedScale = { id: 'test-scale' };

    fixture.detectChanges();

    expect(component._selectedScaleId).toEqual('test-scale');
  });

  it('should set _selectedScale for the input selectedScale is empty', () => {
    component._selectedScaleId = null;
    component.previousScaleId = null;
    component.previousScale = null;
    component.availableScales = [];
    component.selectedScale = {};

    fixture.detectChanges();

    expect(component._selectedScaleId).toEqual('');
  });

  it('should set _selectedScale and previous scale when the input selectedScale is changed', () => {
    component._selectedScaleId = 'test-scale-1';
    component.previousScaleId = null;
    component.previousScale = null;
    component.availableScales = [{ id: 'test-scale-1' }, { id: 'test-scale-2' }];
    component.selectedScale = { id: 'test-scale-2' };

    fixture.detectChanges();

    expect(component._selectedScaleId).toEqual('test-scale-2');
    expect(component.previousScale).toEqual({ id: 'test-scale-1' });
    expect(component.previousScaleId).toEqual('test-scale-1');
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
  
  it('should reset previousScale when resetPreviousScale() is called', () => {
    component.previousScale = { id: 'test-scale-1' };
    component.previousScaleId = "5";

    component.resetPreviousScale();

    expect(component.previousScale).toBeNull();
    expect(component.previousScaleId).toEqual("");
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
    component.isScaleSelectorDisabled = true;
    component.openScaleSelector();
    fixture.detectChanges();

    expect(component.isScaleSelectorDisabled).toBe(true);
  });

});
