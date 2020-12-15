import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolsService } from '@hcworkspace/canvas';
import {
  CanvasCommand,
  COMMAND,
  KEY_BINDING_ACTION,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/data-models/estimate-models';
import { DrawingsFacade } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffToolbarComponent } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { StateService, TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';
import { GraphicalPanelBottomComponent } from '../../components/graphical-panel-bottom/graphical-panel-bottom.component';

import { GraphicalTakeoffComponent } from './graphical-takeoff.component';

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;
  const toolsServiceStub = <any>{
    buildSimpleCommand: () => {},
    buildAddTakeoffCommand: () => {},
    buildDeleteTakeoffCommand: () => {},
    getCanvasTools: (licenseType, detached) => {
      const tools: Array<CanvasCommand> = [
        // View Tools
        {
          // Select Mode (default)
          id: '0',
          type: TOOL_TYPE.mode,
          command: COMMAND.changeMode,
          category: TOOL_CATEGORY.views,
          name: 'Select',
          tool: { name: 'select' },
          cssIcon: 'fa fa-mouse-pointer',
          svgIcon: null,
          enabled: true,
          default: true,
          active: true,
          allowAnnotations: true,
          hotkey: KEY_BINDING_ACTION.select,
          order: 0
        },
        {
          // Pan Mode
          id: '2',
          type: TOOL_TYPE.mode,
          command: COMMAND.changeMode,
          category: TOOL_CATEGORY.modes,
          name: 'Pan',
          tool: { name: 'pan' },
          cssIcon: 'fas fa-arrows-alt',
          svgIcon: null,
          enabled: true,
          default: false,
          active: false,
          allowAnnotations: false,
          hotkey: KEY_BINDING_ACTION.pan,
          order: 2
        }
      ];
      return tools;
    }
  };
  const takeoffStateServiceStub = <any>{
    selectedEstimateId$: of(),
  }
  const mockCommand: CanvasCommand = {
    type: TOOL_TYPE.annotation,
    id: 'mockEventId',
    command: COMMAND.drawAnnotation,
    category: TOOL_CATEGORY.annotations,
    name: 'mockCommand'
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
    isDigitalDrawing$: of(),
    loadAllScales() {},
    editDrawingScale() {},
    selectDrawingScale(){}
  };
  const takeoffFacadeStub = <any>{
    loaded$: of([]),
    allTakeoff$: of([]),
    canvasMetrics$: of([]),
    auditTrail$: of([]),
    isTicksheetCollapsed$: of([]),
    loadAll() {},
    deleteTakeoff() {},
    saveTakeoff() {},
    unloadTakeoff() {},
    canvasCommands$: of([mockCommand]),
    activeCommand$: of(mockCommand),
    addCanvasCommand() {},
    changeScale() {},
    clearCanvasCommand() {},
    collapseTicksheetPanel() {},
    runEnded() {},
    runCancelled() {},
    runStarted() {},
    startRun() {},
    updateRun(options, metrics) {},
    endNewRun() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule],
      declarations: [ GraphicalTakeoffComponent, MockComponent(CanvasToolbarComponent), MockComponent(GraphicalPanelBottomComponent), MockComponent(TakeoffToolbarComponent)],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: StateService, useFactory: () => takeoffStateServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set activeBottomPanel to search on onTakeOffToolbarSearch call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarSearch();

    expect(component.activeBottomPanel).toBe('search');
  });

  it('should set activeBottomPanel to addCustomItem on onTakeOffToolbarAddCustomItem call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarAddCustomItem();

    expect(component.activeBottomPanel).toBe('addCustomItem');
  });

  it('should set activeBottomPanel to auditTrail on onTakeOffToolbarAuditTrail call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarAuditTrail();

    expect(component.activeBottomPanel).toBe('auditTrail');
  });

  it('should set isBottomPanelOpen to true on setActiveBottomPanel call', () => {
    component.isBottomPanelOpen = false;

    component.setActiveBottomPanel('test');

    expect(component.isBottomPanelOpen).toBe(true);
  });

  it('should set isBottomPanelOpen to false on second onTakeOffToolbarSearch call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarSearch();
    fixture.detectChanges();
    component.onTakeOffToolbarSearch();

    expect(component.isBottomPanelOpen).toBe(false);
  });

  it('should set activeBottomPanel to null on second onTakeOffToolbarSearch call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarSearch();
    fixture.detectChanges();
    component.onTakeOffToolbarSearch();

    expect(component.activeBottomPanel).toBe(null);
  });

  it('should set isBottomPanelOpen to false on closeActiveBottomPanel call', () => {
    component.toolbar = <any>{
      resetActiveElement(){}
    };

    component.isBottomPanelOpen = true;

    component.closeActiveBottomPanel();

    expect(component.isBottomPanelOpen).toBe(false);
  });

  it('should call toolbar.resetActiveElement on closeActiveBottomPanel call', () => {
    component.toolbar = <any>{
      resetActiveElement(){}
    };
    const toolbarSpy = spyOn(component.toolbar, "resetActiveElement");

    component.closeActiveBottomPanel();

    expect(toolbarSpy).toHaveBeenCalled();
  });

  it('should stream selected drawing on ngOnInit()', ()=> {
    const drawingsFacade = TestBed.inject(DrawingsFacade);
    const selectedDrawingSpy = spyOn(drawingsFacade.selectedDrawing$, 'subscribe');
    component.ngOnInit();
    expect(selectedDrawingSpy).toHaveBeenCalled();
  });

  describe('streamSelectedDrawing', () => {
    it('should call unloadTakeoff on takeoffFacade if drawing is not selected', ()=> {
      const takeoffFacade = TestBed.inject(TakeoffFacade);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(null);

      const unloadTakeoffSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      component.ngOnInit();
      expect(unloadTakeoffSpy).toHaveBeenCalled();
    });

    it('should unloadTakeoff and reload selected drawing if activeDrawing is not same as selected drawing', () => {
      const takeoffFacade = TestBed.inject(TakeoffFacade);
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ id: '1234'});

      const unloadTakeoffSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const loadAllSpy = spyOn(takeoffFacade, 'loadAll');
      component.activeDrawing = <any> { id: '999' };

      component.ngOnInit();
      expect(unloadTakeoffSpy).toHaveBeenCalled();
      expect(loadAllSpy).toHaveBeenCalled();
      expect(component.editRotation).toBe(false);
    });

    it('should set the calculated scale to null when drawing is selected', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ id: '1234'});

      component.calculatedScale = <any> { };

      component.ngOnInit();

      expect(component.calculatedScale).toBe(null);
    });

    it('should set the active drawing as the selected drawing and activeCommandId to null when selected drawing is streamed', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of(<any>{ id: '1234'});
      component.ngOnInit();

      expect(component.activeDrawing).toEqual(<any>{ id: '1234'});
      expect(component.activeCommandId).toBe(null);
    });
  });


  describe('canvas toolbar', () => {
    it('onToolSelected should call setActiveCommand' , () => {
      const setActiveCommandSpy = spyOn(component, 'setActiveCommand');
      component.onToolSelected(<any>{});
      fixture.detectChanges();
      expect(setActiveCommandSpy).toHaveBeenCalled();

    });

    it('onScaleChanged should call drawingsFacade and takeOffFacade methods', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const takeoffFacade = TestBed.inject(TakeoffFacade);
      const selectDrawingScaleSpy = spyOn(drawingsFacade, 'selectDrawingScale');
      const editDrawingScaleSpy = spyOn(drawingsFacade, 'editDrawingScale');
      const unloadTakeoffSpy = spyOn(takeoffFacade, 'unloadTakeoff');
      const changeScaleSpy = spyOn(takeoffFacade, 'changeScale');

      component.onScaleChanged(<any>{ value: '1'});
      fixture.detectChanges();
      expect(selectDrawingScaleSpy).toHaveBeenCalled();
      expect(editDrawingScaleSpy).toHaveBeenCalled();
      expect(unloadTakeoffSpy).toHaveBeenCalled();
      expect(changeScaleSpy).toHaveBeenCalled();
      expect(component.editActiveScale).toBe(false);
      expect(component.scaleChangedReload).toBe(true);
    });

    it('setActiveCommand should call addCanvasCommand() on the takeoffFacade', () => {
      const takeoffFacade = TestBed.inject(TakeoffFacade);
      const addCanvasCommandSpy = spyOn(takeoffFacade, 'addCanvasCommand');

      component.setActiveCommand(<any>{});
      expect(addCanvasCommandSpy).toHaveBeenCalled();
    });

    it('should set the currentRotation on onRotationChangedEvent', () => {
      component.activeDrawing = { rotation: 1 };
      component.currentRotation = 0;
      component.onRotationChangedEvent(null);
      expect(component.currentRotation).toEqual(component.activeDrawing.rotation);
    })
  });

});
