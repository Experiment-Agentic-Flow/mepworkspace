import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolsService } from '@hcworkspace/canvas';
import {
  CanvasCommand,
  COMMAND,
  KEY_BINDING_ACTION,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/data-models/estimate-models';
import { GraphicalTakeoffStateServiceInterface } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';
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

  const stateServiceStub = {
    allScales$: of([]),
    auditTrail$: of(),
    allTakeoffs$: of(),
    runActive$: of(),
    addCanvasCommand: () =>{}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[TranslocoTestingModule],
      declarations: [ GraphicalTakeoffComponent, CanvasToolbarComponent ],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: GraphicalTakeoffStateServiceInterface, useFactory: () => stateServiceStub },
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

  it('should open takeoff toolbar search panel when the scale is set on ngOnInit()', ()=> {
    const onTakeOffToolbarSearchSpy = spyOn(component, 'onTakeOffToolbarSearch');

    component.defaultTakeoffToolbarActiveItem = '';
    component.isScaleSet = true;

    component.ngOnInit();

    expect(onTakeOffToolbarSearchSpy).toHaveBeenCalled();
    expect(component.defaultTakeoffToolbarActiveItem).toEqual('search');
  });


  describe('canvas toolbar', () => {
    it('onToolSelected should call setActiveCommand' , () => {
      const setActiveCommandSpy = spyOn(component, 'setActiveCommand');
      component.onToolSelected(<any>{});
      fixture.detectChanges();
      expect(setActiveCommandSpy).toHaveBeenCalled();

    });

    it('setActiveCommand should call addCanvasCommand() on the GraphicalTakeoffStateServiceInterface', () => {
      const graphicalTakeoffStateServiceInterface = TestBed.inject(GraphicalTakeoffStateServiceInterface);
      const addCanvasCommandSpy = spyOn(graphicalTakeoffStateServiceInterface, 'addCanvasCommand');

      fixture = TestBed.createComponent(GraphicalTakeoffComponent);
      component = fixture.componentInstance;

      component.setActiveCommand(<any>{},'');
      expect(addCanvasCommandSpy).toHaveBeenCalled();
    });

    it('setActiveCommand should set the activeCommand if executeImmediately', () => {
      const graphicalTakeoffStateServiceInterface = TestBed.inject(GraphicalTakeoffStateServiceInterface);
      const addCanvasCommandSpy = spyOn(graphicalTakeoffStateServiceInterface, 'addCanvasCommand');
      const command = <any>{ executeImmediately: true};

      component.setActiveCommand(command, 'instructions');
      expect(addCanvasCommandSpy).not.toHaveBeenCalled();
      expect(component.activeCommand).toEqual(command);
      expect(component.activeCommand.instructions).toEqual('instructions');
    });

    it('setActiveCommand should do anything if command is null', () => {
      const graphicalTakeoffStateServiceInterface = TestBed.inject(GraphicalTakeoffStateServiceInterface);
      const addCanvasCommandSpy = spyOn(graphicalTakeoffStateServiceInterface, 'addCanvasCommand');
      const oldActiveCommand = <any>{ executeImmediately: true};
      component.activeCommand = oldActiveCommand;

      component.setActiveCommand(null, null);
      expect(addCanvasCommandSpy).not.toHaveBeenCalled();
      expect(component.activeCommand).toEqual(oldActiveCommand); //nothings changed
    });

    it('should set the currentRotation on onRotationChangedEvent', () => {
      component.activeDrawing = { rotation: 1 };
      component.currentRotation = 0;
      component.onRotationChangedEvent(null);
      expect(component.currentRotation).toEqual(component.activeDrawing.rotation);
    })
  });

});
