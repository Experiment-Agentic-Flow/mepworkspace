import { inject, TestBed } from '@angular/core/testing';
import {
  CanvasCommand,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/canvas-framework/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { CanvasCommandBuilder } from './canvas-command.builder';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

describe('CanvasCommandBuilder', () => {
  let stateService: StateService;
  let canvasCommandBuilder: CanvasCommandBuilder;
  let translocoService: TranslocoService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      enableAreaTool$: of(true),
      enableManualCountTool$: of(true),
      enableLengthTool$: of(true),
      enableAutoCountTool$: of(true),
      enableAutomateTakeoffTool$: of(true),
      enableAddersElevation$: of(true),
      canvasSettings$: of(),
      enableLegend$: of(false),
      enableDebugTool$: of(),
      selectedDrawing$: of(),
      featureMeasurementSummary$: of(),
    });

    translocoService = {
      translate: (key) => `[${key}]`,
    } as TranslocoService;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        CanvasCommandBuilder,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: StateService, useValue: stateService },
      ],
    });

    canvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
  });

  it('should be created', inject([CanvasCommandBuilder], (service: CanvasCommandBuilder) => {
    expect(service).toBeTruthy();
  }));

  describe('buildCommand', () => {
    it('should build a start takeoff command', inject([CanvasCommandBuilder], (service: CanvasCommandBuilder) => {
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

    it('should build an end takeoff command', inject([CanvasCommandBuilder], (service: CanvasCommandBuilder) => {
      const commandRequest = { command: COMMAND.endRun, commandArgs: null, message: 'end takeoff' };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('endRun');
      });
    }));

    it('should build a cancel takeoff command', inject([CanvasCommandBuilder], (service: CanvasCommandBuilder) => {
      const commandRequest = { command: COMMAND.cancelRun, commandArgs: null, message: 'cancel takeoff' };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('Cancel Run');
      });
    }));

    it('should build a delete takeoff command', inject([CanvasCommandBuilder], (service: CanvasCommandBuilder) => {
      const commandRequest = { command: COMMAND.hideAnnotationsByTakeoffIdsOnCanvas, commandArgs: null, message: null };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('command: hideAnnotationsByTakeoffIdsOnCanvas');
      });
    }));

    it('should console.log as a default', inject([CanvasCommandBuilder], (service: CanvasCommandBuilder) => {
      const consoleSpy = spyOn(window.console, 'log');
      const commandRequest = { command: null, commandArgs: null, message: '' };

      service.buildCommand(commandRequest);

      expect(consoleSpy).toHaveBeenCalled();
    }));
  });

  it('should translate takeoff command', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const canvasCommandBuilder: CanvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
    canvasCommandBuilder.buildAddTakeoffCommand(<any>{});

    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('createTakeoffArgs() should use attributes on data if present', () => {
    const canvasCommandBuilder: CanvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
    const fakeData = {
      id: 'aaa',
      takeoffId: 'bbb',
      type: 'area',
      materialJointId: 'ddd',
      systemId: 'eee',
      isAddition: true,
      style: {},
    };

    const expected = {
      takeoffId: 'bbb',
      groupId: 'aaa',
      name: AnnotationGroupType.areaTakeoff,
      isAddition: true,
      takeoffItem: { materialJointId: 'ddd', configuredSystemId: 'eee' },
      style: {},
    };

    const result = canvasCommandBuilder.createTakeoffArgs(fakeData);

    expect(result).toEqual({ ...expected });
  });

  it('buildSingleUseCommand() should build and return a command using default options', () => {
    const canvasCommandBuilder: CanvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
    const commandName: COMMAND = COMMAND.startRun;
    const commandArgs = {
      systemColor: 'color1',
      type: 'count',
      materialJointId: 'materialJointId',
      systemId: 'systemId',
    };

    const result = canvasCommandBuilder.buildSingleUseCommand(commandName, commandArgs);

    expect(result.type).toEqual(TOOL_TYPE.simple);
    expect(result.command).toEqual(commandName);
    expect(result.commandArgs).toEqual({ ...commandArgs });
    expect(result.category).toEqual(TOOL_CATEGORY.singleUseCommand);
    expect(result.name).toEqual(COMMAND.startRun);
    expect(result.cssIcon).toEqual('far fa-meh');
    expect(result.enabled).toEqual(true);
  });
});
