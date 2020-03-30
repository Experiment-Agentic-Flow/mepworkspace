import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HotkeyModule } from 'angular2-hotkeys';

import { CanvasModule, ToolsService } from '@hcworkspace/canvas';
import {
  MEPCanvas,
  TOOL_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  CANVAS_CALLBACK,
} from '@hcworkspace/data-models/estimate-models';

import { SymbolPointsComponent } from './symbol-points.component';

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

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        CanvasModule,
        HotkeyModule.forRoot(),
      ],
      declarations: [SymbolPointsComponent],
      providers: [
        { provide: MEPCanvas, useValue: MEPCanvasStub },
        { provide: ToolsService, useFactory: () => toolsServiceStub },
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
  });

  describe('onNotifyUser()', function () {
    describe('if canvas callback is "getCurrentRunCallBack"', function () {
      it('should export svg', function () {
        component.onNotifyUser({ name: CANVAS_CALLBACK.getCurrentRunCallBack, data: {} });
        expect(component.activeCommand.command).toEqual(COMMAND.svgExport);
      });
    });

    describe('if canvas callback is "svgExportedCallback"', function () {
      it('should set svg as preivew html', function () {
        const testSvg = `<svg><foo>bar</foo></svg>`;

        component.onNotifyUser({ name: CANVAS_CALLBACK.svgExportedCallback, data: {svg: testSvg} });
        fixture.detectChanges();

        expect(fixture.debugElement.query(By.css('.preview svg')).nativeElement.innerHTML).toContain(testSvg);
      });
    });
  });
});
