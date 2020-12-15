import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {ToolsService} from '@hcworkspace/canvas';
import {
  CanvasCommand,
  COMMAND,
  KEY_BINDING_ACTION,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/data-models/estimate-models';
import {DrawingsFacade} from '@hcworkspace/hcui/drawings/data-access';
import {StateService, TakeoffFacade} from '@hcworkspace/hcui/takeoff/data-access';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import {Store} from '@ngrx/store';
import {of} from 'rxjs';
import {CanvasToolbarComponent} from '../../components/canvas-toolbar/canvas-toolbar.component';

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
    editDrawingScale() {},
    selectDrawingScale(){}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule],
      declarations: [ GraphicalTakeoffComponent, CanvasToolbarComponent ],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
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

  describe('canvas toolbar', () => {
    it('onToolSelected should call setActiveCommand' , () => {
      const setActiveCommandSpy = spyOn(component, 'setActiveCommand');
      component.onToolSelected(<any>{});
      fixture.detectChanges();
      expect(setActiveCommandSpy).toHaveBeenCalled();

    });

    it('onScaleChanged should call drawingsFacade.selectDrawingScale() method', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const selectDrawingScaleSpy = spyOn(drawingsFacade, 'selectDrawingScale');
      component.onScaleChanged(<any>{ value: '1'});
      fixture.detectChanges();
      expect(selectDrawingScaleSpy).toHaveBeenCalled();

    });

    it('setActiveCommand should call addCanvasCommand() on the takeoffFacade', () => {
      const takeoffFacade = TestBed.inject(TakeoffFacade);
      const addCanvasCommandSpy = spyOn(takeoffFacade, 'addCanvasCommand');

      component.setActiveCommand(<any>{},'');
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
