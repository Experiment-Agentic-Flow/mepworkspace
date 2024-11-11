import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import { ActiveCanvasService } from '../+state/active.canvas.service';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { CancelRunCallBackData } from '../core/callback.data';
import { CanvasToolHandler } from './tool.handler';
import { CanvasToolsHandler } from './tools.handler';

describe('CanvasToolsHandler', () => {
  let activeCanvasService: ActiveCanvasService;
  let canvasToolsHandler: CanvasToolsHandler;

  let takeoffInProgress: ActiveCanvasService['takeoffInProgress'];
  let currentMultiPageRunInfo: ActiveCanvasService['currentMultiPageRunInfo'];

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);
    takeoffInProgress = undefined;
    jest.spyOn(activeCanvasService, 'takeoffInProgress', 'get').mockImplementation(() => takeoffInProgress);
    currentMultiPageRunInfo = undefined;
    jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockImplementation(() => currentMultiPageRunInfo);

    jest.spyOn(CallbackInvoker, 'invokeCancelRunCallback').mockImplementation();
    jest.spyOn(CallbackInvoker, 'invoke').mockImplementation();

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: ActiveCanvasService, useFactory: () => activeCanvasService }],
    });

    canvasToolsHandler = TestBed.inject(CanvasToolsHandler);
  });

  let canvas: Canvas;
  let tool: CanvasToolHandler;

  beforeEach(() => {
    canvas = {
      on: jest.fn().mockName('canvas.on'),
    } as any;
    tool = {
      initialize: jest.fn().mockName('tool.initialize'),
      isActive: jest.fn().mockName('tool.isActive'),
    } as any;
  });

  describe('bindTool()', () => {
    it('should initialize given tool with given canvas', () => {
      canvasToolsHandler.bindTools(canvas, [tool]);
      expect(tool.initialize).toHaveBeenCalledWith(canvas);
    });

    (
      [
        ['mouse:down', 'onMouseDown'],
        ['mouse:up', 'onMouseUp'],
        ['mouse:move', 'onMouseMove'],
        ['key:down', 'onKeyDown'],
        ['key:up', 'onKeyUp'],
        [Constants.EVENTS.undoInRun, 'undoInRun'],
        [Constants.EVENTS.endRun, 'endRun'],
        ['object:modified', 'onObjectModified'],
        [Constants.EVENTS.setElevation, 'setElevation'],
        ['path:created', 'onPathCreated'],
        [Constants.EVENTS.calculateCalibration, 'calculateCalibration'],
        [Constants.EVENTS.cleanupCalibration, 'cleanupCalibration'],
      ] as [string, string][]
    ).forEach(([eventName, handlerName]) => {
      it(`if tool defines the ${handlerName} method, it should register it on canvas "${eventName}"`, () => {
        // ARRANGE
        let isActive: boolean;
        tool.isActive = jest.fn().mockImplementation(() => isActive);
        tool[handlerName] = jest.fn().mockName(handlerName);

        // ACT
        canvasToolsHandler.bindTools(canvas, [tool]);

        // ASSERT
        expect(canvas.on).toHaveBeenCalledWith(eventName, expect.anything());
        const handler = jest.spyOn(canvas, 'on').mock.calls.find((call) => call[0] === eventName)[1];

        const arg = { e: new Event('test'), foo: 'bar' };

        isActive = false;
        handler(arg);
        expect(tool[handlerName]).not.toHaveBeenCalled();
        expect(tool.isActive).toHaveBeenCalledWith(handlerName);

        isActive = true;
        handler(arg);
        expect(tool[handlerName]).toHaveBeenCalledWith(arg);
      });
    });

    describe('cancel run', () => {
      describe('if tool is active', () => {
        beforeEach(() => {
          tool.isActive = jest.fn().mockReturnValue(true);
        });

        describe('if cancel run handler is defined', () => {
          beforeEach(() => {
            tool.cancelRun = jest
              .fn()
              .mockName('tool.cancelRun')
              .mockReturnValue({
                isExternal: false,
                groupId: 'tool-group-id',
              } as CancelRunCallBackData);
          });

          it('should cancel with tool handler data', () => {
            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, expect.anything());
            const handler = jest
              .spyOn(canvas, 'on')
              .mock.calls.find((call) => call[0] === Constants.EVENTS.cancelRun)[1];

            handler({ isExternal: true } as any);

            expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(false);
            expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
              isExternal: false,
              groupId: 'tool-group-id',
            });
            expect(tool.isActive).toHaveBeenCalledWith('cancelRun');
          });
        });

        describe('if cancel run handler is NOT defined', () => {
          beforeEach(() => {
            jest.clearAllMocks();
            tool.cancelRun = undefined;
          });

          it('if takeoff is in progress, should cancel with that data', () => {
            takeoffInProgress = {
              isLinkToEstimatingStep: false,
              takeoffId: 'next-takeoff-id',
              annotationGroupType: AnnotationGroupType.manualCountTakeoff,
            } as TakeoffInProgress;

            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, expect.anything());
            const handler = jest
              .spyOn(canvas, 'on')
              .mock.calls.find((call) => call[0] === Constants.EVENTS.cancelRun)[1];

            handler({ isExternal: true } as any);

            expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
            expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
              isExternal: true,
              groupId: undefined,
            });
          });

          it('if multi-page run is in progress, should cancel with that data', () => {
            currentMultiPageRunInfo = {
              groupId: 'multi-page-group-id',
            } as MultiPageRunInfo;

            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, expect.anything());
            const handler = jest
              .spyOn(canvas, 'on')
              .mock.calls.find((call) => call[0] === Constants.EVENTS.cancelRun)[1];

            handler({ isExternal: true } as any);

            expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
            expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
              isExternal: true,
              groupId: 'multi-page-group-id',
            });
          });

          it('if there is no takeoff or multi-page in progress, should NOT invoke cancel', () => {
            takeoffInProgress = undefined;
            currentMultiPageRunInfo = undefined;

            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, expect.anything());
            const handler = jest
              .spyOn(canvas, 'on')
              .mock.calls.find((call) => call[0] === Constants.EVENTS.cancelRun)[1];

            handler({ isExternal: true } as any);

            expect(activeCanvasService.cancelRun).not.toHaveBeenCalled();
            expect(CallbackInvoker.invokeCancelRunCallback).not.toHaveBeenCalled();
          });
        });
      });

      describe('if tool is NOT active', () => {
        beforeEach(() => {
          jest.clearAllMocks();
          tool.isActive = jest.fn().mockReturnValue(false);
          tool.cancelRun = jest.fn().mockName('tool.cancelRun');
        });

        it('if takeoff is in progress, should cancel with that data', () => {
          takeoffInProgress = {
            isLinkToEstimatingStep: false,
            takeoffId: 'next-takeoff-id',
            annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          } as TakeoffInProgress;

          canvasToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, expect.anything());
          const handler = jest.spyOn(canvas, 'on').mock.calls.find((call) => call[0] === Constants.EVENTS.cancelRun)[1];

          handler({ isExternal: true } as any);

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
          expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
            isExternal: true,
            groupId: undefined,
          });
        });

        it('if multi-page run is in progress, should cancel with that data', () => {
          currentMultiPageRunInfo = {
            groupId: 'multi-page-group-id',
          } as MultiPageRunInfo;

          canvasToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, expect.anything());
          const handler = jest.spyOn(canvas, 'on').mock.calls.find((call) => call[0] === Constants.EVENTS.cancelRun)[1];

          handler({ isExternal: true } as any);

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
          expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
            isExternal: true,
            groupId: 'multi-page-group-id',
          });
        });

        it('if there is no takeoff or multi-page in progress, should NOT invoke cancel', () => {
          takeoffInProgress = undefined;
          currentMultiPageRunInfo = undefined;

          canvasToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, expect.anything());
          const handler = jest.spyOn(canvas, 'on').mock.calls.find((call) => call[0] === Constants.EVENTS.cancelRun)[1];

          handler({ isExternal: true } as any);

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(activeCanvasService.cancelRun).not.toHaveBeenCalled();
          expect(CallbackInvoker.invokeCancelRunCallback).not.toHaveBeenCalled();
        });
      });
    });
  });
});
