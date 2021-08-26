import { TestBed, inject } from '@angular/core/testing';
import { ToolsService } from './tools.service';
import { of } from 'rxjs';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import {
  COMMAND,
  CanvasCommand,
  CANVAS_OBJECT_GROUP_TYPE,
  TOOL_TYPE,
  TOOL_CATEGORY,
} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';
import { AnnotationsConstants } from '@hcworkspace/shared/annotations/util';

describe('ToolsService', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translate: (key) => `[${key}]`,
  };

  const stateService: StateService = {
    newCanvasFramework$: of(true),
    lcFeatures$: of(true),
    enableCopyPasteAnnotations$: of(true),
    enableDimensionTool$: of(true),
    enableHighlighterTool$: of(true),
    enableRectangularWorkspaceTool$: of(true),
    enablePolygonWorkspaceTool$: of(true),
    enableManualCountTool$: of(true),
    enableLengthTool$: of(true),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ToolsService,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateService },
      ],
    });
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));

  it('ngOnDestroy() should set alive to false', () => {
    const subject = TestBed.inject(ToolsService);
    expect(subject.alive).toBe(true);

    subject.ngOnDestroy();
    expect(subject.alive).toBe(false);
  });

  describe('buildCommand', () => {
    it('should build a start takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = {
        command: COMMAND.startRun,
        commandArgs: { systemColor: 'color1', type: 'count', materialJointId: 'materialJointId', systemId: 'systemId' },
        message: 'add takeoff',
      };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('command: add takeoff');
      });
    }));

    it('should build an end takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = { command: COMMAND.endRun, commandArgs: null, message: 'end takeoff' };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('endRun');
      });
    }));

    it('should build a cancel takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = { command: COMMAND.cancelRun, commandArgs: null, message: 'cancel takeoff' };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('Cancel Run');
      });
    }));

    it('should build a delete takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = { command: COMMAND.deleteByTakeoffId, commandArgs: null, message: 'delete takeoff' };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('Delete Takeoff');
      });
    }));

    it('should console.log as a default', inject([ToolsService], (service: ToolsService) => {
      const consoleSpy = spyOn(window.console, 'log');
      const commandRequest = { command: null, commandArgs: null, message: '' };

      service.buildCommand(commandRequest);

      expect(consoleSpy).toHaveBeenCalled();
    }));
  });

  it('should validate takeoff args', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const goodArgs = {
      id: 'myid',
      takeoffId: 'mytakeoffId',
      systemId: 'mySystemId',
      sizeId: 'mySizeId',
      type: 'type',
      systemColor: 'systemColor',
    };

    const badArgs = {
      id: '',
      takeoffId: '',
      systemId: '',
      sizeId: '',
      type: '',
      systemColor: '',
    };

    const goodResult = toolsService.validateTakeoffArgs(goodArgs);
    const badResult = toolsService.validateTakeoffArgs(badArgs);

    expect(goodResult).toBeTruthy();
    expect(badResult).toBeFalsy();
  });

  it('should translate takeoff command', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.inject(ToolsService);
    toolsService.buildAddTakeoffCommand(<any>{});

    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('should translate tools name', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.inject(ToolsService);
    toolsService.getTools(<any>{}, <any>{});

    expect(translationSpy).toHaveBeenCalledTimes(10);
  });

  it('createTakeoffArgs() should use attributes on data if present', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const fakeData = {
      id: 'aaa',
      takeoffId: 'bbb',
      type: 'ccc',
      materialJointId: 'ddd',
      systemId: 'eee',
      isAddition: true,
    };
    const fakeStyle = 'fff';
    const expected = {
      takeoffId: 'bbb',
      groupId: 'aaa',
      name: CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      isAddition: true,
      takeoffItem: { materialJointId: 'ddd', configuredSystemId: 'eee' },
      style: 'fff',
    };

    const result = toolsService.createTakeoffArgs(fakeData, fakeStyle);

    expect(result).toEqual({ ...expected });
  });

  it('buildSingleUseCommand() should build and return a command using default options', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const commandName: COMMAND = COMMAND.startRun;
    const commandArgs = {
      systemColor: 'color1',
      type: 'count',
      materialJointId: 'materialJointId',
      systemId: 'systemId',
    };

    const result = toolsService.buildSingleUseCommand(commandName, commandArgs);

    expect(result.type).toEqual(TOOL_TYPE.simple);
    expect(result.command).toEqual(commandName);
    expect(result.commandArgs).toEqual({ ...commandArgs });
    expect(result.category).toEqual(TOOL_CATEGORY.singleUseCommand);
    expect(result.name).toEqual(COMMAND.startRun);
    expect(result.cssIcon).toEqual('far fa-meh');
    expect(result.enabled).toEqual(true);
  });

  it('getVertexEditableObjectTypes() should return CANVAS_OBJECT_GROUP_TYPE[]', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const expected = [CANVAS_OBJECT_GROUP_TYPE.pointGroup, CANVAS_OBJECT_GROUP_TYPE.dimensionLine];

    const result = toolsService.getVertexEditableObjectTypes();

    expect(result).toEqual(expected);
  });

  describe('getCanvasTools()', () => {
    it('should return a filtered list of tools if using old canvas framework', () => {
      stateService.newCanvasFramework$ = of(false);
      const toolsService: ToolsService = TestBed.inject(ToolsService);

      const result = toolsService.getCanvasTools();

      expect(result.length).toEqual(9);
    });

    it('should return a list of tools if using new canvas framework', () => {
      stateService.newCanvasFramework$ = of(true);
      const toolsService: ToolsService = TestBed.inject(ToolsService);

      const result = toolsService.getCanvasTools();

      expect(result.length).toEqual(17);
    });

    [
      { featureTool: 'enableDimensionTool$', tool: AnnotationsConstants.GROUP_TYPE.dimensionLine },
      { featureTool: 'enableHighlighterTool$', tool: AnnotationsConstants.GROUP_TYPE.highlighterLine },
      { featureTool: 'enableHighlighterTool$', tool: AnnotationsConstants.GROUP_TYPE.highlighter },
      { featureTool: 'enableRectangularWorkspaceTool$', tool: AnnotationsConstants.GROUP_TYPE.rectangleWorkspace },
      { featureTool: 'enablePolygonWorkspaceTool$', tool: AnnotationsConstants.GROUP_TYPE.polygonWorkspaceCircle },
      { featureTool: 'enableManualCountTool$', tool: AnnotationsConstants.GROUP_TYPE.pointGroup },
      { featureTool: 'enableLengthTool$', tool: AnnotationsConstants.GROUP_TYPE.connectedLine },
    ].forEach((testCase) => {
      it(`should not contains the tool = '${testCase.tool}' when ${testCase.featureTool} =  false`, () => {
        stateService.newCanvasFramework$ = of(true);
        stateService[testCase.featureTool] = of(false);
        const toolsService: ToolsService = TestBed.inject(ToolsService);

        const result = toolsService.getCanvasTools();

        if (
          testCase.tool === AnnotationsConstants.GROUP_TYPE.highlighter ||
          testCase.tool === AnnotationsConstants.GROUP_TYPE.highlighterLine
        ) {
          expect(result.length).toEqual(15);
        } else {
          expect(result.length).toEqual(16);
        }

        stateService[testCase.featureTool] = of(true);
      });
    });

    describe('rectangular workspace', () => {
      it('should define a style label', () => {
        stateService.newCanvasFramework$ = of(true);
        stateService.enableRectangularWorkspaceTool$ = of(true);
        const toolsService: ToolsService = TestBed.inject(ToolsService);

        const tools = toolsService.getCanvasTools();
        const tool = tools.find((x) => x.tool?.name === 'rectangleWorkspace');

        expect(tool.tool.style.label).toBeTruthy();
      });
    });

    describe('polygon workspace', () => {
      it('should define a style label', () => {
        stateService.newCanvasFramework$ = of(true);
        stateService.enablePolygonWorkspaceTool$ = of(true);
        const toolsService: ToolsService = TestBed.inject(ToolsService);

        const tools = toolsService.getCanvasTools();
        const tool = tools.find((x) => x.tool?.name === 'polygonWorkspace');

        expect(tool.tool.style.label).toBeTruthy();
      });
    });
  });
});
