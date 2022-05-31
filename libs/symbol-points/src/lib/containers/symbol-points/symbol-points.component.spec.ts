import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CanvasCommandRequest } from '@hcworkspace/data-models/estimate-models';
import { ToolbarComponent, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCallback, CanvasCommand, CANVAS_CALLBACK_NAME, COMMAND, TOOL_CATEGORY, TOOL_TYPE } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { HotkeyModule } from 'angular2-hotkeys';
import { SymbolPointsComponent } from './symbol-points.component';


@Component({ selector: 'mep-canvas', template: '' })
class MepCanvasTestDoubleComponent {
  @Input() userSettings;
  @Input() appSettings;
  @Input() activeAnnotations;
  @Input() activeDrawing;
  @Input() rotationChange;
  @Input() canvasCommand;
  @Output() dataChangedEvent = new EventEmitter<CanvasCallback>();
  @Output() inputRequiredEvent = new EventEmitter<CanvasCallback>();
  @Output() notificationEvent = new EventEmitter<CanvasCallback>();
}

describe('SymbolPointsComponent', () => {
  let component: SymbolPointsComponent;
  let fixture: ComponentFixture<SymbolPointsComponent>;

  let MEPCanvasStub = {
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
    endRun: () => null
  };
  let toolsServiceStub: ToolsService;
  toolsServiceStub = <any>{
    buildSimpleCommand: (command, commandArgs) => ({command, commandArgs}),
    buildAddTakeoffCommand: () => {},
    buildEndTakeoffCommand: () => {},
    getTools: () => {},
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        HotkeyModule.forRoot(),
        TranslocoTestingModule
      ],
      declarations: [
        SymbolPointsComponent,
        ToolbarComponent,
        MepCanvasTestDoubleComponent
      ],
      providers: [
        { provide: CanvasManager, useValue: MEPCanvasStub },
        { provide: ToolsService, useFactory: () => toolsServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SymbolPointsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a default canvas settings object', () => {
    expect(component.appSettings).toBeTruthy();
  });

  describe('onPrimaryToolSelected()', function () {
    describe('if id "symbol-point_brush" selected', function () {
      it('should set brush as active command', function () {
        component.onPrimaryToolSelected({
          id: 'symbol-point_brush',
          type: TOOL_TYPE.simple,
          category: TOOL_CATEGORY.commands,
        });

        expect(component.activeCommand.command).toEqual(COMMAND.changeTool);
        expect(component.activeCommand.commandArgs.name).toEqual('brush');
      });
    });

    describe('if id "symbol-point_connectedLine" selected', function () {
      it('should set connectedLine as active command', function () {
        component.onPrimaryToolSelected({
          id: 'symbol-point_connectedLine',
          type: TOOL_TYPE.simple,
          category: TOOL_CATEGORY.commands,
        });

        expect(component.activeCommand.command).toEqual(COMMAND.changeTool);
        expect(component.activeCommand.commandArgs.name).toEqual('connectedLine');
      });
    });

    it('should not set unknown command as active', function () {
      spyOn(console, 'warn');
      component.activeCommand = {
        command: 'existing-command' as COMMAND,
        commandArgs: { name: 'existing-command-name' },
      } as CanvasCommand;

      const command = {
        id: '🐱‍👤',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.commands,
      };
      component.onPrimaryToolSelected(command);

      expect(console.warn).toHaveBeenCalledWith('Active command not found', command);
      expect(component.activeCommand.command).toEqual('existing-command');
      expect(component.activeCommand.commandArgs.name).toEqual('existing-command-name');
    });
  });

  describe('onSecondaryToolSelected()', function () {
    it('should not set unknown command as active', function () {
      spyOn(console, 'warn');
      component.activeCommand = {
        command: 'existing-command' as COMMAND,
        commandArgs: { name: 'existing-command-name' },
      } as CanvasCommand;

      const command = {
        id: '🐱‍🚀',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.commands,
      };
      component.onSecondaryToolSelected(command);

      expect(console.warn).toHaveBeenCalledWith('Active command not found', command);
      expect(component.activeCommand.command).toEqual('existing-command');
      expect(component.activeCommand.commandArgs.name).toEqual('existing-command-name');
    });
  });

  describe('onDataChanged()', function () {
    beforeEach(function () {
      spyOn(console, 'log');
    });

    it('should ignore falsy event', function () {
      component.onDataChanged(undefined);
      expect(console.log).not.toHaveBeenCalled();
    });

    it('should ignore null event.action', function () {
      component.onDataChanged({ action: null });
      expect(console.log).not.toHaveBeenCalled();
    });

    it('should log given event', function () {
      //TODO: handle data change as needed or remove handler
      component.onDataChanged({ action: 'swag' });
      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('onInputRequired()', function () {
    beforeEach(function () {
      spyOn(console, 'log');
    });

    it('should log given event', function () {
      //TODO: handle input required event as needed or remove handler
      component.onInputRequired({ action: 'yolo' });
      expect(console.log).toHaveBeenCalled();
    });
  });

  describe('onNotifyUser()', function () {
    describe('if canvas callback is "getCurrentRunCallBack"', function () {
      it('should export svg', function () {
        component.onNotifyUser({ name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack, data: {} });
        expect(component.activeCommand.command).toEqual(COMMAND.svgExport);
      });
    });

    describe('if canvas callback is "svgExportedCallback"', function () {
      it('should NOT content if missing event data', function () {
        component.onNotifyUser({ name: CANVAS_CALLBACK_NAME.svgExportedCallback, data: undefined });
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.preview svg')).nativeElement.innerHTML).toContain(`<svg></svg>`);
      });

      it('should NOT content if missing event data svg', function () {
        component.onNotifyUser({ name: CANVAS_CALLBACK_NAME.svgExportedCallback, data: { svg: undefined } });
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.preview svg')).nativeElement.innerHTML).toContain(`<svg></svg>`);
      });

      it('should set svg as preview html', function () {
        const testSvg = `<svg><foo>bar</foo></svg>`;

        component.onNotifyUser({ name: CANVAS_CALLBACK_NAME.svgExportedCallback, data: {svg: testSvg} });
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.preview svg')).nativeElement.innerHTML).toContain(testSvg);
      });
    });

    [
      CANVAS_CALLBACK_NAME.cancelRunCallBack,
      CANVAS_CALLBACK_NAME.startLoadScreenCallBack,
      CANVAS_CALLBACK_NAME.completeLoadScreenCallBack,
      CANVAS_CALLBACK_NAME.displayTooltipCallBack,
    ].forEach(callbackName => describe(`if canvas callback is "${callbackName}"`, function () {
      it('should do nothing', function () {
        spyOn(console, 'log');
        component.onNotifyUser({ name: callbackName, data: {} });
        expect(console.log).not.toHaveBeenCalled();
      });
    }));

    it('should do nothing if no event given', function () {
      spyOn(console, 'log');
      component.onNotifyUser(undefined);
      expect(console.log).not.toHaveBeenCalled();
    });

    it('should log if missing handler for canvas callback', function () {
      spyOn(console, 'log');
      component.onNotifyUser({ name: 'imOnABoat' as CANVAS_CALLBACK_NAME, data: {} });
      expect(console.log).toHaveBeenCalledWith('No handler for symbol points canvas callback "imOnABoat".');
    });
  });

  describe('processCommandRequest()', function () {
    beforeEach(function () {
      spyOn(component, 'setActiveCommand');
    });

    it('should not set active command for unknown request command', function () {
      component.processCommandRequest({
        command: 'hotdog',
      } as CanvasCommandRequest);

      expect(component.setActiveCommand).not.toHaveBeenCalled();
    });
  });

  describe('setActiveCommand()', function () {
    beforeEach(function () {
      component.activeCommand = {
        name: 'existing-name',
        instructions: 'existing-instructions',
      } as CanvasCommand;
    });

    it('should do nothing if given command is falsy', function () {
      component.setActiveCommand(undefined, undefined);

      expect(component.activeCommand.name).toEqual('existing-name');
      expect(component.activeCommand.instructions).toEqual('existing-instructions');
    });

    it('should set command without given message', function () {
      component.setActiveCommand({
        name: 'test-name',
        instructions: 'test-instructions',
      } as CanvasCommand, undefined);

      expect(component.activeCommand.name).toEqual('test-name');
      expect(component.activeCommand.instructions).toEqual('test-instructions');
    });

    it('should set message as instructions if given', function () {
      component.setActiveCommand({
        name: 'test-name',
        instructions: 'test-instructions',
      } as CanvasCommand, 'instructions-override');

      expect(component.activeCommand.name).toEqual('test-name');
      expect(component.activeCommand.instructions).toEqual('instructions-override');
    });
  });
});
