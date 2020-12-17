import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {ToolsService} from '@hcworkspace/canvas';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import {
  CanvasCommand,
  COMMAND,
  KEY_BINDING_ACTION,
  MEPCanvas,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/data-models/estimate-models';
import {DrawingsFacade} from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffFacade} from '@hcworkspace/hcui/takeoff/data-access';
import { StateService } from '../../application-services/state.service';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import {Store} from '@ngrx/store';
import {of} from 'rxjs';
import {CanvasToolbarComponent} from '../../components/canvas-toolbar/canvas-toolbar.component';
import { CanvasModule } from '@hcworkspace/canvas';
import { GraphicalTakeoffComponent } from './graphical-takeoff.component';
import { HotkeysService } from 'angular2-hotkeys';
import { GraphicalPanelBottomComponent } from '../../components/graphical-panel-bottom/graphical-panel-bottom.component';
import { DrawingTabComponent } from '../../components/drawing-tab/drawing-tab.component';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { DxSelectBoxComponent, DxSelectBoxModule } from 'devextreme-angular';
import { DrawingRotationComponent } from '@hcworkspace/hcui/drawings/feature';
import { UiCommonModule } from "@hcworkspace/ui-common";

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;
  

  beforeEach(async(() => {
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
  
    const drawingFacadeStub = <any>{
      loaded$: of([]),
      loadAll() {},
      allDrawingScales$: of([]),
      activeDrawingScale$: of({}),
      selectedDrawing$: of({
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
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
      allDrawings$: of([
        {
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          order: 1
        },
        {
          id: 'mockDrawingId3',
          name: 'MockSVGDrawing3',
          order: 3
        },
        {
          id: 'mockDrawingId2',
          name: 'MockSVGDrawing2',
          order: 2
        },
        {
          id: 'mockDrawingId4',
          name: 'MockSVGDrawing4',
          order: 3
        }]
      ),
      loadAllScales() {},
      editDrawingScale() {},
      selectDrawingScale(){},
      selectDrawing(){}
    };

    const takeoffFacadeStub = <any>{
      canvasMetrics$: of({}),
      auditTrail$: of([]),
      allTakeoff$: of([]),
      runActive$: of(false),
      unloadTakeoff: function() {},
      loadAll: function(id) {},
      addCanvasCommand: function(command) {}
    };

    const stateServiceStub = <any>{
      selectedEstimateId$: of('selectedEstimateId')
    };

    const MEPCanvasStub = {
      init: () => true,
      setViewport: () => null,
      setActiveRevisionId: () => null,
      setActiveRevisionName: () => null,
      setDrawingDPI: () => null,
      setDrawingScale: () => null,
      setPosition: () => null,
      changeMode: () => null,
      changeTool: () => null,
      drawTestShape: () => null,
      setBackgroundImage: () => null,
      loadAnnotations: () => null,
      toggleShadows: () => null,
      setPolarMode: () => null,
      hideAnnotations: () => null,
      showAnnotations: () => null,
      cancelRun: () => null,
      clearAnnotations: () => null,
      rotateDrawing: () => null,
      loadDrawing: () => null,
      endRun: () => null,
      setRunValid: () => null,
      svgExport: () => null
    };

    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule, CanvasModule, HcuiEstimateTakeoffUiModule, HttpClientTestingModule, DxSelectBoxModule, UiCommonModule],
      declarations: [ GraphicalTakeoffComponent, CanvasToolbarComponent, GraphicalPanelBottomComponent, DrawingTabComponent, 
                      DxSelectBoxComponent, DrawingRotationComponent],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: TakeoffFacade, useFactory: () => takeoffFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: HotkeysService, useFactory: () => ({ add: () => {} }) },
        { provide: MEPCanvas, useFactory: () => MEPCanvasStub }
      ]
    })
    .compileComponents();
  }));


  describe('created with defaults', () => {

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

  describe('test defaults overwritten', () => {
    
    it('should call the takeoffFacade and update activeDrawing when drawingsFacade emits new selectedDrawing$', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      const takeoffFacade = TestBed.inject(TakeoffFacade);

      spyOn(takeoffFacade, 'unloadTakeoff');
      spyOn(takeoffFacade, 'loadAll'); 

      const newDrawing = <any>{
        id: 'mockDrawingId2',
        name: 'MockSVGDrawing2'
      };

      drawingsFacade.selectedDrawing$ = of(newDrawing);

      // Now create component
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(takeoffFacade.unloadTakeoff).toHaveBeenCalled();
      expect(takeoffFacade.loadAll).toHaveBeenCalledWith('mockDrawingId2')

      expect(component.activeDrawing.id).toEqual('mockDrawingId2');
    });

    it('should call drawingFacade selectDrawing with first drawing if no drawing selected', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);

      spyOn(drawingsFacade, 'selectDrawing');

      drawingsFacade.selectedDrawing$ = of(null);

      // Now create component
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance; 
      fixture.detectChanges();

      expect(drawingsFacade.selectDrawing).toHaveBeenCalledWith('mockDrawingId1');
    });

    it('should not break if allDrawings$ emits null', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);

      drawingsFacade.allDrawings$ = of(null);

      // Now create component
      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component).toBeTruthy(); 
    });

  });

});
