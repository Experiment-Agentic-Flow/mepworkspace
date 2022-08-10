import { TestBed } from '@angular/core/testing';
import { MultiPageRunInfo } from '@hcworkspace/shared/canvas-framework/model';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import { ActiveCanvasService, NextTakeoff } from '../+state/active.canvas.service';
import Constants from '../config/constants';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';
import { AnnotationToolsHandler } from './tools.handler';

describe('AnnotationToolsHandler', () => {
  let activeCanvasService: ActiveCanvasService;
  let annotationToolsHandler: AnnotationToolsHandler;

  let nextTakeoff: ActiveCanvasService['nextTakeoff'];
  let currentMultiPageRunInfo: ActiveCanvasService['currentMultiPageRunInfo'];

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);
    nextTakeoff = undefined;
    spyOnProperty(activeCanvasService, 'nextTakeoff', 'get').and.callFake(() => nextTakeoff);
    currentMultiPageRunInfo = undefined;
    spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.callFake(() => currentMultiPageRunInfo);

    spyOn(CallbackInvoker, 'invokeCancelRunCallback');

    spyOn(Utilities, 'resetActiveTool');

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: ActiveCanvasService, useFactory: () => activeCanvasService }],
    });

    annotationToolsHandler = TestBed.inject(AnnotationToolsHandler);
  });

  let canvas: Canvas;
  let tool: AnnotationTool;

  beforeEach(() => {
    canvas = {
      on: jasmine.createSpy('canvas.on'),
    } as any;
    tool = {
      initialize: jasmine.createSpy('tool.initialize'),
      isActive: jasmine.createSpy('tool.isActive'),
    } as any;
  });

  describe('bindTool()', () => {
    it('should initialize given tool with given canvas', () => {
      annotationToolsHandler.bindTools(canvas, [tool]);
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
        (tool.isActive as jasmine.Spy).and.callFake(() => isActive);
        tool[handlerName] = jasmine.createSpy(handlerName);

        // ACT
        annotationToolsHandler.bindTools(canvas, [tool]);

        // ASSERT
        expect(canvas.on).toHaveBeenCalledWith(eventName, jasmine.anything());
        const handler = (canvas.on as jasmine.Spy).calls.all().find((call) => call.args[0] === eventName).args[1];

        const arg = { foo: 'bar' };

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
          (tool.isActive as jasmine.Spy).and.returnValue(true);
        });

        describe('if cancel run handler is defined', () => {
          beforeEach(() => {
            tool.cancelRun = jasmine.createSpy('tool.cancelRun').and.returnValue({
              isExternal: false,
              groupId: 'tool-group-id',
            } as CancelRunCallBackData);
          });

          it('should cancel with tool handler data', () => {
            annotationToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(false);
            expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
              isExternal: false,
              groupId: 'tool-group-id',
            });
            expect(Utilities.resetActiveTool).toHaveBeenCalled();
          });
        });

        describe('if cancel run handler is NOT defined', () => {
          beforeEach(() => {
            tool.cancelRun = undefined;
          });

          it('if next takeoff is in progress, should cancel with that data', () => {
            nextTakeoff = {
              isLinkToEstimatingStep: false,
              takeoffId: 'next-takeoff-id',
              command: {
                tool: {
                  name: 'takeoff-tool-name',
                },
              },
            } as NextTakeoff;

            annotationToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
            expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
              isExternal: true,
              groupId: undefined,
            });
            expect(Utilities.resetActiveTool).toHaveBeenCalled();
          });

          it('if multi-page run is in progress, should cancel with that data', () => {
            currentMultiPageRunInfo = {
              groupId: 'multi-page-group-id',
            } as MultiPageRunInfo;

            annotationToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
            expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
              isExternal: true,
              groupId: 'multi-page-group-id',
            });
            expect(Utilities.resetActiveTool).toHaveBeenCalled();
          });

          it('if there is no takeoff or multi-page in progress, should rest tool, but not invoke cancel', () => {
            nextTakeoff = undefined;
            currentMultiPageRunInfo = undefined;

            annotationToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(activeCanvasService.cancelRun).not.toHaveBeenCalled();
            expect(CallbackInvoker.invokeCancelRunCallback).not.toHaveBeenCalled();
            expect(Utilities.resetActiveTool).toHaveBeenCalled();
          });
        });
      });

      describe('if tool is NOT active', () => {
        beforeEach(() => {
          (tool.isActive as jasmine.Spy).and.returnValue(false);
          tool.cancelRun = jasmine.createSpy('tool.cancelRun');
        });

        it('if next takeoff is in progress, should cancel with that data', () => {
          nextTakeoff = {
            isLinkToEstimatingStep: false,
            takeoffId: 'next-takeoff-id',
            command: {
              tool: {
                name: 'takeoff-tool-name',
              },
            },
          } as NextTakeoff;

          annotationToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
          const handler = (canvas.on as jasmine.Spy).calls
            .all()
            .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

          handler({ isExternal: true });

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
          expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
            isExternal: true,
            groupId: undefined,
          });
          expect(Utilities.resetActiveTool).toHaveBeenCalled();
        });

        it('if multi-page run is in progress, should cancel with that data', () => {
          currentMultiPageRunInfo = {
            groupId: 'multi-page-group-id',
          } as MultiPageRunInfo;

          annotationToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
          const handler = (canvas.on as jasmine.Spy).calls
            .all()
            .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

          handler({ isExternal: true });

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(activeCanvasService.cancelRun).toHaveBeenCalledWith(true);
          expect(CallbackInvoker.invokeCancelRunCallback).toHaveBeenCalledWith({
            isExternal: true,
            groupId: 'multi-page-group-id',
          });
          expect(Utilities.resetActiveTool).toHaveBeenCalled();
        });

        it('if there is no takeoff or multi-page in progress, should rest tool, but not invoke cancel', () => {
          nextTakeoff = undefined;
          currentMultiPageRunInfo = undefined;

          annotationToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
          const handler = (canvas.on as jasmine.Spy).calls
            .all()
            .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

          handler({ isExternal: true });

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(activeCanvasService.cancelRun).not.toHaveBeenCalled();
          expect(CallbackInvoker.invokeCancelRunCallback).not.toHaveBeenCalled();
          expect(Utilities.resetActiveTool).toHaveBeenCalled();
        });
      });
    });
  });
});
