import { ComponentFixture, fakeAsync, flush, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ToolbarComponent, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand } from '@hcworkspace/shared/canvas-framework/model';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { StateService } from '@hcworkspace/shared/estimating/annotations/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingRotationComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { HotkeysService } from 'angular2-hotkeys';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CanvasToolbarComponent } from './canvas-toolbar.component';

describe('CanvasToolbarComponent', () => {
  let component: CanvasToolbarComponent;
  let fixture: ComponentFixture<CanvasToolbarComponent>;
  const stateServiceStub = {
    featureLayers$: of(),
    setActiveStyle: () => {},
    setActiveLayer: () => {},
  };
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
          isMetric: false,
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
        order: 200,
      },
    }),
    selectedScale$: of({}),
    suggestedScale$: of({}),
    allDrawings$: of(),
    loadAllScales() {},
    editDrawingScale() {},
  };
  const translocoServceStub = {
    translateObject() {},
    config: {
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };
  let toolsService: ToolsService;

  beforeEach(waitForAsync(() => {
    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    (toolsService.getWorkspaceTools as jasmine.Spy).and.returnValue([{ id: 'workspace-tool' } as CanvasCommand]);
    (toolsService.getTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'takeoff-tool' } as CanvasCommand]);
    (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'non-takeoff-tool' } as CanvasCommand]);
    (toolsService.getModeTools as jasmine.Spy).and.returnValue([{ id: 'mode-tool' } as CanvasCommand]);
    (toolsService.getDrawingTools as jasmine.Spy).and.returnValue([{ id: 'drawing-tool' } as CanvasCommand]);
    (toolsService.getDebugTools as jasmine.Spy).and.returnValue([{ id: 'debug-tool' } as CanvasCommand]);
    (toolsService.getLinkedTakeoffTools as jasmine.Spy).and.returnValue([
      { id: 'linked-takeoff-tool' } as CanvasCommand,
    ]);
    (toolsService.getShortcutTools as jasmine.Spy).and.returnValue([{ id: 'shortcut-tool' } as CanvasCommand]);

    TestBed.configureTestingModule({
      imports: [FormsModule, NgSelectModule],
      declarations: [
        CanvasToolbarComponent,
        MockComponent(ToolbarComponent),
        MockComponent(DrawingRotationComponent),
        MockComponent(LayerSelectorComponent),
      ],
      providers: [
        { provide: ToolsService, useValue: toolsService },
        { provide: HotkeysService, useFactory: () => ({ add: () => {} }) },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CanvasToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should initialize tools', () => {
    expect(component.workspaceTools).toEqual([{ id: 'workspace-tool' } as CanvasCommand]);
    expect(component.takeoffTools).toEqual([{ id: 'takeoff-tool' } as CanvasCommand]);
    expect(component.nonTakeoffTools).toEqual([{ id: 'non-takeoff-tool' } as CanvasCommand]);
    expect(component.modeTools).toEqual([{ id: 'mode-tool' } as CanvasCommand]);
    expect(component.drawingTools).toEqual([{ id: 'drawing-tool' } as CanvasCommand]);
    expect(component.debugTools).toEqual([{ id: 'debug-tool' } as CanvasCommand]);
    expect(component.linkedTakeoffTools).toEqual([{ id: 'linked-takeoff-tool' } as CanvasCommand]);
    expect(component.shortcutTools).toEqual([{ id: 'shortcut-tool' } as CanvasCommand]);
  });

  it('should set _selectedScale for the input selectedScale', () => {
    component._selectedScaleId = null;
    component.availableScales = [];
    component.selectedScale = { id: 'test-scale' };

    fixture.detectChanges();

    expect(component._selectedScaleId).toEqual('test-scale');
  });

  it('should set _selectedScale for the input selectedScale is empty', () => {
    component._selectedScaleId = null;
    component.availableScales = [];
    component.selectedScale = {};

    fixture.detectChanges();

    expect(component._selectedScaleId).toEqual('');
  });

  it('should set _selectedScale and previous scale when the input selectedScale is changed', () => {
    component._selectedScaleId = 'test-scale-1';
    component.availableScales = <any[]>[{ id: 'test-scale-1' }, { id: 'test-scale-2' }];
    component.selectedScale = { id: 'test-scale-2' };

    fixture.detectChanges();

    expect(component._selectedScaleId).toEqual('test-scale-2');
  });

  it('should set isIsometric to true if selectedScale is Isometric scale', () => {
    component.isIsometric = false;
    component.availableScales = [];
    component.selectedScale = { id: 'test-scale', name: 'Not To Scale / Isometric', scaleType: 4 };

    fixture.detectChanges();

    expect(component.isIsometric).toBeTruthy();
  });

  it('should emit toolSelected event when onToolSelected() is called', () => {
    const toolsSelectedSpy = spyOn(component.toolSelected, 'emit');
    component.onToolSelected(null);
    fixture.detectChanges();

    expect(toolsSelectedSpy).toHaveBeenCalled();
  });

  it('should emit scaleChanged event when onScaleChanged() is called', () => {
    const scaleChangedSpy = spyOn(component.scaleChanged, 'emit');
    component.activeDrawing = { scale: {} };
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
    component.isScaleSelectorDisabled = true;
    component.openScaleSelector();
    fixture.detectChanges();

    expect(component.isScaleSelectorDisabled).toBe(true);
  });

  it('openStyleSelector should open StyleSelector', () => {
    const styleSelectorComponent = jasmine.createSpyObj('StyleSelectorComponent', ['openStyleSelector']);
    component.styleSelector = styleSelectorComponent;
    component.openStyleSelector();
    fixture.detectChanges();

    expect(styleSelectorComponent.openStyleSelector).toHaveBeenCalledTimes(1);
  });

  it('openLayerSelector should open LayerSelector', () => {
    const layerSelectorComponent = jasmine.createSpyObj('LayerSelectorComponent', ['openLayerSelector']);
    component.layerSelector = layerSelectorComponent;
    component.openLayerSelector();
    fixture.detectChanges();

    expect(layerSelectorComponent.openLayerSelector).toHaveBeenCalledTimes(1);
  });

  describe('featureLayers$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const stateServiceStub = TestBed.inject(StateService);
        stateServiceStub.featureLayers$ = of(value);
        const results = [];
        const fixture = TestBed.createComponent(CanvasToolbarComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.enableLayersFeature$.subscribe((res) => results.push(res));
        expect(results[0]).toEqual(value);
      })
    );
  });

  describe('setActiveLayerAndStyle', () => {
    it('should set active layer by id', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const setActiveStyleSpy = spyOn(stateServiceStub, 'setActiveLayer');
      const layer = { id: '1', metadata: { styleReferenceId: '1' } } as LayerNode;

      component.setActiveLayerAndStyle(layer);
      expect(setActiveStyleSpy).toHaveBeenCalledWith('1');
    });

    it('should set style id if defined', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const setActiveStyleSpy = spyOn(stateServiceStub, 'setActiveStyle');
      const layer = { id: '1', metadata: { styleReferenceId: '1' } } as LayerNode;

      component.setActiveLayerAndStyle(layer);
      expect(setActiveStyleSpy).toHaveBeenCalledWith('1');
    });

    it('should not set style id if null', () => {
      const stateServiceStub = TestBed.inject(StateService);
      const setActiveStyleSpy = spyOn(stateServiceStub, 'setActiveStyle');

      const layer = { id: '1', metadata: { styleReferenceId: null } } as LayerNode;
      component.setActiveLayerAndStyle(layer);
      expect(setActiveStyleSpy).not.toHaveBeenCalled();
    });
  });

  describe('onScaleSelectorClosed', () => {
    it('should not be focused on input anymore after select a scale from dropdown', () => {
      const blurSpy = spyOn(component.scaleSelector, 'blur');

      component.onScaleSelectorClosed();

      expect(blurSpy).toHaveBeenCalledTimes(1);
    });
  });
});
