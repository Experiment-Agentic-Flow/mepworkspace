import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { CanvasCommand, COMMAND, TOOL_CATEGORY, TOOL_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService, MODES } from '@hcworkspace/shared/canvas-framework/util';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { KeyboardShortcuts, KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Hotkey, HotkeyModule, HotkeysService } from 'angular2-hotkeys';
import { DxTooltipModule } from 'devextreme-angular';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, NEVER, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolHotkeyService } from '../../services/tool-hotkey.service';
import { ToolbarComponent } from './toolbar.component';

describe('ToolbarComponent', () => {
  let component: ToolbarComponent;
  let fixture: ComponentFixture<ToolbarComponent>;
  let activeCanvasService: ActiveCanvasService;
  let hotkeysService: HotkeysService;
  let legendProcessor: LegendProcessor;
  let stateService: StateService;
  let toolHotkeyService: ToolHotkeyService;
  let selectTool;
  let panTool;
  let annotationTool;
  let autoCountTool;
  let polarModeTool;
  let pointTextTool;
  let debugTool;
  let crosshairTool;
  let renameDrawingTool;
  let toggleAnnotationsTool;

  beforeEach(waitForAsync(() => {
    activeCanvasService = MockService(ActiveCanvasService);
    activeCanvasService.annotationMode = new BehaviorSubject(MODES.select);
    activeCanvasService.activeTool$ = new BehaviorSubject('');
    activeCanvasService.polarMode$ = of(false);
    activeCanvasService.pointText$ = of(false);
    activeCanvasService.isCrossHairEnabled$ = of(false);
    activeCanvasService.toggleAnnotations$ = EMPTY;

    hotkeysService = MockService(HotkeysService, {
      hotkeys: [{ description: 'Show / hide this help menu' } as Hotkey],
    });
    spyOnAllFunctions(hotkeysService);

    stateService = MockService(StateService);
    stateService.keyboardShortcuts$ = NEVER;
    stateService.selectedDrawing$ = NEVER;

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    toolHotkeyService = MockService(ToolHotkeyService);
    spyOnAllFunctions(toolHotkeyService);

    TestBed.configureTestingModule({
      declarations: [ToolbarComponent],
      imports: [TranslocoTestingModule, DxTooltipModule, HotkeyModule],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: HotkeysService, useValue: hotkeysService },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: StateService, useValue: stateService },
        { provide: ToolHotkeyService, useValue: toolHotkeyService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ToolbarComponent);
    component = fixture.componentInstance;
    component.orientation = 'vertical';
    component.tools = [
      {
        // Select Mode (default)
        id: '0',
        type: TOOL_TYPE.mode,
        command: COMMAND.toggleMode,
        category: TOOL_CATEGORY.views,
        name: 'Select',
        tool: { name: 'select' },
        cssIcon: 'fa fa-mouse-pointer',
        svgIcon: null,
        enabled: true,
        default: true,
        active: true,
        state: true,
        allowAnnotations: true,
        hotkey: KEY_BINDING_ACTION.select,
        order: 0,
      },
      {
        // Pan Mode
        id: '2',
        type: TOOL_TYPE.mode,
        command: COMMAND.toggleMode,
        category: TOOL_CATEGORY.views,
        name: 'Pan',
        tool: { name: 'pan' },
        cssIcon: 'fas fa-arrows-alt',
        svgIcon: null,
        enabled: true,
        default: false,
        active: false,
        state: false,
        allowAnnotations: false,
        hotkey: KEY_BINDING_ACTION.pan,
        order: 2,
      },
      {
        id: '3',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        commandArgs: 'args',
        name: 'drawLine',
        tool: {
          name: 'drawLine',
        },
        cssIcon: 'far fa-meh',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '4',
        type: TOOL_TYPE.simple,
        command: COMMAND.toggleAutoCountResults,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: 'autoCount',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '5',
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePolar,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'polarMode',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '6',
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePointText,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'pointText',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '7',
        type: TOOL_TYPE.debug,
        command: COMMAND.toggleDebugTools,
        category: TOOL_CATEGORY.debug,
        executeImmediately: true,
        name: 'Debug Tools',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '8',
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleCrosshair,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'Crosshair Tools',
        state: false,
        enabled: true,
        active: false,
      },
      {
        id: '9',
        type: TOOL_TYPE.drawing,
        command: COMMAND.renameCurrentDrawing,
        category: TOOL_CATEGORY.drawing,
        executeImmediately: true,
        name: 'Rename Drawing',
        enabled: true,
        active: false,
        state: false,
      },
      {
        id: '10',
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleAnnotations,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'toggle annotations',
        state: false,
        enabled: true,
        active: false,
      },
    ];

    component.isAutoCountResultsEnabled = false;
    component.isDebugToolsEnabled = false;
    component.isRenameDrawingEnabled = false;
    selectTool = component.tools[0];
    panTool = component.tools[1];
    annotationTool = component.tools[2];
    autoCountTool = component.tools[3];
    polarModeTool = component.tools[4];
    pointTextTool = component.tools[5];
    debugTool = component.tools[6];
    crosshairTool = component.tools[7];
    renameDrawingTool = component.tools[8];
    toggleAnnotationsTool = component.tools[9];

    spyOn(component.toolSelectedEvent, 'emit');
    spyOn(component, 'filterTools').and.callThrough();
    spyOn(component, 'activateTool').and.callThrough();
    spyOn(window.console, 'log');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change orientation if input stackVertical is true', () => {
    component.stackVertical = true;

    component.ngOnInit();

    expect(component.orientationClass).toBe('btn-group-vertical');
  });

  it('should change orientation to be btn-group if input stackVertical is false', () => {
    component.stackVertical = false;

    component.ngOnInit();

    expect(component.orientationClass).toBe('btn-group');
  });

  it('should filter tool list if filter string provided', () => {
    component.filter = TOOL_CATEGORY.views;
    component.ngOnInit();
    expect(component.filterTools).toHaveBeenCalled();
  });

  it('should bind hotkeys if keybindings provided', () => {
    (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
      return keybindings[tool.hotkey];
    }) as ToolHotkeyService['getHotkeyBindingFromTool']);
    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.pan]: 'p',
      [KEY_BINDING_ACTION.select]: 's',
    } as KeyboardShortcuts;
    stateService.keyboardShortcuts$ = of(keyboardShortcuts);

    component.ngOnInit();

    const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.all();
    expect(hotkeyAddCalls.length).toBe(2);

    const selectHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
    selectHotkey.callback({} as KeyboardEvent, '');
    expect(component.activateTool).toHaveBeenCalledWith(selectTool);
    expect(selectHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.select]]);
    expect(selectHotkey.description).toEqual((selectTool as CanvasCommand).name);

    const panHotkey = hotkeyAddCalls[1].args[0] as Hotkey;
    panHotkey.callback({} as KeyboardEvent, '');
    expect(component.activateTool).toHaveBeenCalledWith(panTool);
    expect(panHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.pan]]);
    expect(panHotkey.description).toEqual((panTool as CanvasCommand).name);
  });

  it('should not try to bind if keybinding is not provided', () => {
    (toolHotkeyService.getHotkeyBindingFromTool as jasmine.Spy).and.callFake(((tool, keybindings) => {
      return keybindings[tool.hotkey];
    }) as ToolHotkeyService['getHotkeyBindingFromTool']);
    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.select]: 's',
      // will not provide [KEY_BINDING_ACTION.pan]: 'p',
    } as KeyboardShortcuts;
    stateService.keyboardShortcuts$ = of(keyboardShortcuts);

    component.ngOnInit();

    const hotkeyAddCalls = (toolHotkeyService.addOrReplaceHotkey as jasmine.Spy).calls.all();
    expect(hotkeyAddCalls.length).toBe(1); // tried to bind a single one

    const selectHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
    expect(selectHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.select]]);
  });

  it('should not bind hotkeys if no keybindings provided', () => {
    stateService.keyboardShortcuts$ = NEVER;

    component.ngOnInit();

    expect(toolHotkeyService.addOrReplaceHotkey).not.toHaveBeenCalled();
  });

  describe('onInit', () => {
    it('should set tool state value depending on active annotation mode (pan)', () => {
      activeCanvasService.annotationMode.next(MODES.pan);

      expect(selectTool.state).toBeFalsy();
      expect(panTool.state).toBeTruthy();
      expect(annotationTool.state).toBeFalsy();
    });

    it('should set tool state value depending on active annotation mode (select)', () => {
      activeCanvasService.annotationMode.next(MODES.select);

      expect(selectTool.state).toBeTruthy();
      expect(panTool.state).toBeFalsy();
      expect(annotationTool.state).toBeFalsy();
    });

    it('should set tool state value depending on active annotation tool (drawLine)', () => {
      activeCanvasService.activeTool$.next('drawLine');

      expect(selectTool.state).toBeTruthy();
      expect(annotationTool.state).toBeTruthy();

      activeCanvasService.activeTool$.next('select');

      expect(selectTool.state).toBeTruthy();
      expect(annotationTool.state).toBeFalsy();
    });

    it('should change the state for polarModeTool )', () => {
      const polarModeSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.polarMode$ = polarModeSubject.asObservable();
      component.ngOnInit();
      expect(polarModeTool.state).toEqual(false);

      polarModeSubject.next(true);
      expect(polarModeTool.state).toEqual(true);
    });

    it('should set legend tool state based on whether legend is active for the selected drawing', () => {
      const legendTool = { command: COMMAND.toggleLegend, state: false } as CanvasCommand;
      const differentTool = { command: COMMAND.togglePointText, state: false } as CanvasCommand;
      component.tools = [differentTool];

      const selectedDrawingSubject = new BehaviorSubject<Drawing>(null);
      stateService.selectedDrawing$ = selectedDrawingSubject;
      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(false);

      // initial value should not affect a different tool
      component.ngOnInit();
      expect(differentTool.state).toBe(false);

      // a value should not affect a different tool
      selectedDrawingSubject.next({ id: 'test-drawing-id0' } as Drawing);
      expect(legendProcessor.isLegendActive).not.toHaveBeenCalled();
      expect(differentTool.state).toBe(false);

      component.tools.push(legendTool);
      selectedDrawingSubject.next({ id: 'test-drawing-id1' } as Drawing);
      expect(legendProcessor.isLegendActive).toHaveBeenCalledWith({ id: 'test-drawing-id1' } as Drawing);
      expect(legendTool.state).toBe(false);
      expect(differentTool.state).toBe(false);

      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(true);
      selectedDrawingSubject.next({ id: 'test-drawing-id2' } as Drawing);
      expect(legendProcessor.isLegendActive).toHaveBeenCalledWith({ id: 'test-drawing-id2' } as Drawing);
      expect(legendTool.state).toBe(true);
      expect(differentTool.state).toBe(false);
    });

    it('should change the state for pointTextTool', () => {
      const pointTextSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.pointText$ = pointTextSubject.asObservable();
      component.ngOnInit();
      expect(pointTextTool.state).toEqual(false);

      pointTextSubject.next(true);
      expect(pointTextTool.state).toEqual(true);
    });

    it('should change the state for toggleAnnotationsTool', () => {
      const toggleAnnotationsSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.toggleAnnotations$ = toggleAnnotationsSubject.asObservable();
      component.ngOnInit();
      expect(toggleAnnotationsTool.state).toEqual(false);

      toggleAnnotationsSubject.next(true);
      expect(toggleAnnotationsTool.state).toEqual(true);
    });
  });

  describe('activateTool()', () => {
    describe('toggle tool', () => {
      it('should build active tool and emit', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: false, // gets toggled to true
          name: 'name',
          cssIcon: 'css',
          id: 'aaa',
        };
        const mockActiveTool: CanvasCommand = { ...mockCommand, state: false, name: 'name', cssIcon: 'css' };

        component.activateTool(mockCommand);

        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith(mockActiveTool);
      });

      it('should blur tool button', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: false, // gets toggled to true
          name: 'name',
          cssIcon: 'css',
          id: 'aaa',
        };
        const toolButton = { blur() {} } as HTMLElement;
        spyOn(document, 'getElementById').and.returnValue(toolButton);
        spyOn(toolButton, 'blur');

        component.activateTool(mockCommand);

        expect(toolButton.blur).toHaveBeenCalled();
      });

      it('should not blur tool button because tool button does not exist', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.toggle,
          category: TOOL_CATEGORY.commands,
          state: false, // gets toggled to true
          name: 'name',
          cssIcon: 'css',
          id: 'aaa',
        };

        const toolButton = { blur() {} } as HTMLElement;
        spyOn(document, 'getElementById').and.returnValue(undefined);
        spyOn(toolButton, 'blur');

        component.activateTool(mockCommand);

        expect(toolButton.blur).not.toHaveBeenCalled();
      });
    });

    describe('other tool', () => {
      it('should set local ID and emit', () => {
        const mockCommand: CanvasCommand = {
          type: TOOL_TYPE.annotation,
          category: TOOL_CATEGORY.commands,
          id: 'bbb',
        };

        component.activateTool(mockCommand);
        expect(component.toolSelectedEvent.emit).toHaveBeenCalledWith({ ...mockCommand });
      });
    });
  });

  describe('onChanges', () => {
    it('should set tools using filterTools() if there is a filter', () => {
      component.filter = TOOL_CATEGORY.annotations;

      component.ngOnChanges();

      expect(component.tools.length).toBe(2);
      expect(component.tools[0].id).toBe('3');
      expect(component.filterTools).toHaveBeenCalledWith(TOOL_CATEGORY.annotations);
    });

    [true, false].forEach((value) => {
      it(`should set autoCount state to ${value} when isAutoCountResultsEnabled is ${value}`, () => {
        component.isAutoCountResultsEnabled = value;
        component.ngOnChanges();
        expect(autoCountTool.state).toEqual(value);
      });
    });

    [true, false].forEach((value) => {
      it(`should set debugTool state to ${value} when isDebugToolsEnabled is ${value}`, () => {
        component.isDebugToolsEnabled = value;
        component.ngOnChanges();
        expect(debugTool.state).toEqual(value);
      });
    });

    [true, false].forEach((value) => {
      it(`should set debugTool state to ${value} when isDebugToolsEnabled is ${value}`, () => {
        const statusSubject = new BehaviorSubject<boolean>(value);
        activeCanvasService.isCrossHairEnabled$ = statusSubject.asObservable();
        component.ngOnInit();
        expect(crosshairTool.state).toEqual(value);
      });
    });

    [true, false].forEach((value) => {
      it(`should set renameDrawingTool state to ${value} when isRenameDrawingEnabled is ${value}`, () => {
        component.isRenameDrawingEnabled = value;
        component.ngOnChanges();
        expect(renameDrawingTool.state).toEqual(value);
      });
    });
  });

  describe('disableTool', () => {
    it('should call disableTool and return true if tool.name is dimensionLine', () => {
      const mockCommand: CanvasCommand = {
        type: TOOL_TYPE.toggle,
        category: TOOL_CATEGORY.commands,
        state: false,
        name: 'name',
        cssIcon: 'css',
        id: 'aaa',
        tool: { name: 'dimensionLine' },
      };
      component.isIsometric = true;
      const result = component.disableTool(mockCommand);

      expect(result).toBeTruthy();
      expect(component.isIsometric).toBeTruthy();
    });
  });

  describe('unbindKeys', () => {
    it('should unbind the hotkeys for the given tools', () => {
      spyOn(hotkeysService.hotkeys, 'find').and.returnValue({ description: 'KEY-TEST' } as Hotkey);
      component.unbindKeys(component.tools);
      expect(hotkeysService.remove).toHaveBeenCalled();
    });
  });
});
