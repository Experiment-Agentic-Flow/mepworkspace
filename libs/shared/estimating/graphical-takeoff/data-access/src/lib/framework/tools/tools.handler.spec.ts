import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData, TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Canvas } from 'fabric/fabric-impl';
import { MockService } from 'ng-mocks';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { CanvasToolHandler } from './tool.handler';
import { CanvasToolsHandler } from './tools.handler';

describe('CanvasToolsHandler', () => {
  let canvasToolsHandler: CanvasToolsHandler;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      takeoffInProgress: signal(undefined),
      multiPageRunInfo: signal(undefined),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    TestBed.configureTestingModule({
      imports: [],
      providers: [{ provide: SharedGraphicalTakeoffFacade, useFactory: () => sharedGraphicalTakeoffFacade }],
    });

    canvasToolsHandler = TestBed.inject(CanvasToolsHandler);
  });

  let canvas: Canvas;
  let tool: CanvasToolHandler;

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
        (tool.isActive as jasmine.Spy).and.callFake(() => isActive);
        tool[handlerName] = jasmine.createSpy(handlerName);

        // ACT
        canvasToolsHandler.bindTools(canvas, [tool]);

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
            } as CancelRunData);
          });

          it('should cancel with tool handler data', () => {
            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(sharedGraphicalTakeoffFacade.cancelRunSuccess).toHaveBeenCalledWith({
              isExternal: false,
              groupId: 'tool-group-id',
            });
            expect(tool.isActive).toHaveBeenCalledWith('cancelRun');
          });
        });

        describe('if cancel run handler is NOT defined', () => {
          beforeEach(() => {
            tool.cancelRun = undefined;
          });

          it('if takeoff is in progress, should cancel with that data', () => {
            sharedGraphicalTakeoffFacade.takeoffInProgress = signal({
              isLinkToEstimatingStep: false,
              takeoffId: 'next-takeoff-id',
              annotationGroupType: AnnotationGroupType.manualCountTakeoff,
            } as TakeoffInProgress);

            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(sharedGraphicalTakeoffFacade.cancelRunSuccess).toHaveBeenCalledWith({
              isExternal: true,
              groupId: undefined,
            });
          });

          it('if multi-page run is in progress, should cancel with that data', () => {
            sharedGraphicalTakeoffFacade.multiPageRunInfo = signal({
              groupId: 'multi-page-group-id',
            } as MultiPageRunInfo);

            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(sharedGraphicalTakeoffFacade.cancelRunSuccess).toHaveBeenCalledWith({
              isExternal: true,
              groupId: 'multi-page-group-id',
            });
          });

          it('if there is no takeoff or multi-page in progress, should NOT invoke cancel', () => {
            sharedGraphicalTakeoffFacade.takeoffInProgress = signal(undefined);
            sharedGraphicalTakeoffFacade.multiPageRunInfo = signal(undefined);

            canvasToolsHandler.bindTools(canvas, [tool]);

            expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
            const handler = (canvas.on as jasmine.Spy).calls
              .all()
              .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

            handler({ isExternal: true });

            expect(sharedGraphicalTakeoffFacade.cancelRunSuccess).not.toHaveBeenCalled();
          });
        });
      });

      describe('if tool is NOT active', () => {
        beforeEach(() => {
          (tool.isActive as jasmine.Spy).and.returnValue(false);
          tool.cancelRun = jasmine.createSpy('tool.cancelRun');
        });

        it('if takeoff is in progress, should cancel with that data', () => {
          sharedGraphicalTakeoffFacade.takeoffInProgress = signal({
            isLinkToEstimatingStep: false,
            takeoffId: 'next-takeoff-id',
            annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          } as TakeoffInProgress);

          canvasToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
          const handler = (canvas.on as jasmine.Spy).calls
            .all()
            .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

          handler({ isExternal: true });

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(sharedGraphicalTakeoffFacade.cancelRunSuccess).toHaveBeenCalledWith({
            isExternal: true,
            groupId: undefined,
          });
        });

        it('if multi-page run is in progress, should cancel with that data', () => {
          sharedGraphicalTakeoffFacade.multiPageRunInfo = signal({
            groupId: 'multi-page-group-id',
          } as MultiPageRunInfo);

          canvasToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
          const handler = (canvas.on as jasmine.Spy).calls
            .all()
            .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

          handler({ isExternal: true });

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(sharedGraphicalTakeoffFacade.cancelRunSuccess).toHaveBeenCalledWith({
            isExternal: true,
            groupId: 'multi-page-group-id',
          });
        });

        it('if there is no takeoff or multi-page in progress, should NOT invoke cancel', () => {
          sharedGraphicalTakeoffFacade.takeoffInProgress = signal(undefined);
          sharedGraphicalTakeoffFacade.multiPageRunInfo = signal(undefined);

          canvasToolsHandler.bindTools(canvas, [tool]);

          expect(canvas.on).toHaveBeenCalledWith(Constants.EVENTS.cancelRun, jasmine.anything());
          const handler = (canvas.on as jasmine.Spy).calls
            .all()
            .find((call) => call.args[0] === Constants.EVENTS.cancelRun).args[1];

          handler({ isExternal: true });

          expect(tool.cancelRun).not.toHaveBeenCalled();
          expect(sharedGraphicalTakeoffFacade.cancelRunSuccess).not.toHaveBeenCalled();
        });
      });
    });
  });
});
