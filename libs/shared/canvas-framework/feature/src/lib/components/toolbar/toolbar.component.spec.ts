import { waitForAsync, ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { ToolbarComponent } from './toolbar.component';
import { DxTooltipModule } from 'devextreme-angular';
import { Hotkey, HotkeyModule, HotkeysService } from 'angular2-hotkeys';
import {
  TOOL_CATEGORY,
  TOOL_TYPE,
  COMMAND,
  CanvasCommand,
} from '@hcworkspace/shared/canvas-framework/model';
import { SimpleChange } from '@angular/core';
import { ActiveCanvasService, MODES } from '@hcworkspace/shared/canvas-framework/util';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, NEVER, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { KeyboardShortcuts, KEY_BINDING_ACTION } from '@hcworkspace/shared/user-settings/model';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ToolbarComponent', () => {
  let component: ToolbarComponent;
  let fixture: ComponentFixture<ToolbarComponent>;
  let activeCanvasService: ActiveCanvasService;
  let stateService: StateService;
  let selectTool;
  let panTool;
  let annotationTool;
  let autoCountTool;
  let polarModeTool;
  let pointTextTool;
  let debugTool;
  let crosshairTool;

  beforeEach(
    waitForAsync(() => {
      activeCanvasService = MockService(ActiveCanvasService);
      activeCanvasService.annotationMode = new BehaviorSubject(MODES.select);
      activeCanvasService.activeTool$ = new BehaviorSubject('');
      activeCanvasService.polarMode$ = of(false);
      activeCanvasService.pointText$ = of(false);
      activeCanvasService.isCrossHairEnabled$ = of(false);
      stateService = MockService(StateService);
      stateService.keyboardShortcuts$ = NEVER;
      TestBed.configureTestingModule({
        declarations: [ToolbarComponent],
        imports: [TranslocoTestingModule, DxTooltipModule, HotkeyModule],
        providers: [
          { provide: HotkeysService, useFactory: () => ({ add: () => { }, remove: () => { }, hotkeys:[{description: 'Show / hide this help menu'}] }) },
          { provide: ActiveCanvasService, useValue: activeCanvasService },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: StateService, useValue: stateService },
        ],
      }).compileComponents();
    })
  );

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
    ];

    component.isAutoCountResultsEnabled = false;
    component.isDebugToolsEnabled = false;
    selectTool = component.tools[0];
    panTool = component.tools[1];
    annotationTool = component.tools[2];
    autoCountTool = component.tools[3];
    polarModeTool = component.tools[4];
    pointTextTool = component.tools[5];
    debugTool = component.tools[6];
    crosshairTool = component.tools[7];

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
    const hotKeysService = TestBed.inject(HotkeysService);
    spyOn(hotKeysService, 'add');

    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.pan]: 'p',
      [KEY_BINDING_ACTION.select]: 's',
    } as KeyboardShortcuts;
    const keyboardShortcutsSubject = new BehaviorSubject<KeyboardShortcuts>(keyboardShortcuts);
    stateService.keyboardShortcuts$ = keyboardShortcutsSubject;

    component.ngOnInit();

    const hotkeyAddCalls = (hotKeysService.add as jasmine.Spy).calls.all();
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
    const hotKeysService = TestBed.inject(HotkeysService);
    spyOn(hotKeysService, 'add');

    const keyboardShortcuts = {
      [KEY_BINDING_ACTION.select]: 's',
      // will not provide [KEY_BINDING_ACTION.pan]: 'p',
    } as KeyboardShortcuts;
    const keyboardShortcutsSubject = new BehaviorSubject<KeyboardShortcuts>(keyboardShortcuts);
    stateService.keyboardShortcuts$ = keyboardShortcutsSubject;

    component.ngOnInit();

    const hotkeyAddCalls = (hotKeysService.add as jasmine.Spy).calls.all();
    expect(hotkeyAddCalls.length).toBe(1); // tried to bind a single one

    const selectHotkey = hotkeyAddCalls[0].args[0] as Hotkey;
    expect(selectHotkey.combo).toEqual([keyboardShortcuts[KEY_BINDING_ACTION.select]]);
  });

  it('should not bind hotkeys if no keybindings provided', () => {
    const hotKeysService = TestBed.inject(HotkeysService);
    spyOn(hotKeysService, 'add');
    stateService.keyboardShortcuts$ = NEVER;

    component.ngOnInit();

    expect(hotKeysService.add).not.toHaveBeenCalled();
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

    it('should change the state for poinTextTool', () => {
      const poinTextSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.pointText$ = poinTextSubject.asObservable();
      component.ngOnInit();
      expect(pointTextTool.state).toEqual(false);

      poinTextSubject.next(true);
      expect(pointTextTool.state).toEqual(true);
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
      const hotKeysService = TestBed.inject(HotkeysService);
      spyOn(hotKeysService, 'remove');

      //Mock the result from the hotkeysService.hotkeys.find method
      spyOn(hotKeysService.hotkeys, 'find').and.returnValue(<any>{ description: 'KEY-TEST' });
      component.unbindKeys(component.tools);
      expect(hotKeysService.remove).toHaveBeenCalled();
    });
  });
});
