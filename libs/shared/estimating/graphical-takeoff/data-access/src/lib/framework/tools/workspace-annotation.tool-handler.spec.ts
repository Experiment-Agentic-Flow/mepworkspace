import { signal } from '@angular/core';
import { SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/estimating/annotations/model';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { SaveWorkspaceCallbackData } from '../core/callback.data';
import Utilities from '../core/utilities';
import { WorkspaceAnnotationToolHandler } from './workspace-annotation.tool-handler';

describe('WorkspaceAnnotationToolHandler', () => {
  class BaseWorkspaceTool extends WorkspaceAnnotationToolHandler {
    isActive(): boolean {
      return false;
    }
    protected getDefaultOptions() {
      return {};
    }
  }

  let canvas: fabric.Canvas;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let utilities: Utilities;

  beforeEach(() => {
    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    canvas = FabricCanvasMock.getCanvas();

    jest.spyOn(CallbackInvoker, 'invokeCalibrateWorkspaceCallback');
    jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback');
    jest.spyOn(CallbackInvoker, 'invoke').mockImplementation();
  });

  describe('endWorkspaceRun()', () => {
    class TestTool extends BaseWorkspaceTool {
      testEndRun(obj?) {
        this.endWorkspaceRun(obj);
      }
    }

    let subject: TestTool;
    beforeEach(() => {
      subject = new TestTool(utilities, sharedGraphicalTakeoffFacade);
      subject.initialize(canvas);
    });

    it('should reset tool state', () => {
      subject.testEndRun();

      expect(sharedGraphicalTakeoffFacade.resetActiveTool).toHaveBeenCalled();
    });

    describe('create workspace callback', () => {
      it('should be invoked with given workspace', () => {
        const workspace = { id: 'workspaceId' };

        subject.testEndRun(workspace);

        expect(CallbackInvoker.invokeCreateWorkspaceCallback).toHaveBeenCalled();
        const data = jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
          .lastCall[0] as SaveWorkspaceCallbackData;
        expect(data.workspace).toBe(workspace);
      });

      describe('saveCallback', () => {
        it('should fire "custom:newObjectAdded"', () => {
          const workspace = { id: 'workspaceId' };

          subject.testEndRun(workspace);
          const data = jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
            .lastCall[0] as SaveWorkspaceCallbackData;

          data.saveCallback();

          expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, workspace);
        });

        it('should request render', () => {
          const workspace = { id: 'workspaceId', detailScale: { id: 'not' + SCALE_TO_BE_CALIBRATED_ID } };

          subject.testEndRun(workspace);
          const data = jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
            .lastCall[0] as SaveWorkspaceCallbackData;

          data.saveCallback();

          expect(canvas.requestRenderAll).toHaveBeenCalled();
        });

        describe('if the detail scale is to be calibrated', () => {
          function buildCalibrateData() {
            const workspace = { id: 'workspaceId' } as any;

            subject.testEndRun(workspace);
            const createData = jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
              .lastCall[0] as SaveWorkspaceCallbackData;

            workspace.detailScale = { id: SCALE_TO_BE_CALIBRATED_ID };
            createData.saveCallback();

            expect(CallbackInvoker.invokeCalibrateWorkspaceCallback).toHaveBeenCalled();
            return {
              workspace,
              createData,
              calibrateData: jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
                .lastCall[0] as SaveWorkspaceCallbackData,
            };
          }

          it('it should invoke calibrate workspace callback', () => {
            const { calibrateData, createData } = buildCalibrateData();
            expect(calibrateData.workspace).toBe(createData.workspace);
          });

          it('should request render', () => {
            const { calibrateData } = buildCalibrateData();
            expect(canvas.requestRenderAll).toHaveBeenCalled();
          });

          describe('after calibration, saveCallback', () => {
            it('should fire "custom:newObjectAdded"', () => {
              const { workspace, calibrateData } = buildCalibrateData();
              workspace.detailScale.id = 'not' + SCALE_TO_BE_CALIBRATED_ID;

              calibrateData.saveCallback();

              expect(canvas.fire).toHaveBeenCalledWith(Constants.EVENTS.newObjectAdded, workspace);
            });

            it('should request render', () => {
              const { workspace, calibrateData } = buildCalibrateData();
              workspace.detailScale.id = 'not' + SCALE_TO_BE_CALIBRATED_ID;

              calibrateData.saveCallback();

              expect(canvas.requestRenderAll).toHaveBeenCalled();
            });
          });
        });
        describe('if optional detail scale is to be calibrated', () => {
          function buildCalibrateData() {
            const workspace = { id: 'workspaceId' } as any;

            subject.testEndRun(workspace);
            const createData = jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
              .lastCall[0] as SaveWorkspaceCallbackData;

            workspace.detailScale = { id: 'Old Detail Scale' };
            const detailScale = { id: SCALE_TO_BE_CALIBRATED_ID };
            createData.saveCallback(detailScale);

            expect(CallbackInvoker.invokeCalibrateWorkspaceCallback).toHaveBeenCalled();
            return {
              workspace,
              createData,
              calibrateData: jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
                .lastCall[0] as SaveWorkspaceCallbackData,
            };
          }

          it('it should invoke calibrate workspace callback with the optional detail scale', () => {
            const { calibrateData, createData } = buildCalibrateData();
            expect(calibrateData.workspace).toBe(createData.workspace);
            expect(calibrateData.workspace.detailScale).toBe(createData.workspace.detailScale);
          });
        });
      });
    });
    describe('cancelCallback', () => {
      it('should remove workspace', () => {
        const workspace = { id: 'workspaceId', canvas: FabricCanvasMock.getCanvas() };

        subject.testEndRun(workspace);
        const data = jest.spyOn(CallbackInvoker, 'invokeCreateWorkspaceCallback').mock
          .lastCall[0] as SaveWorkspaceCallbackData;

        data.cancelCallback();

        expect(workspace.canvas.remove).toHaveBeenCalledWith(workspace as any);
        expect(workspace.canvas.remove).toHaveBeenCalledBefore(jest.spyOn(workspace.canvas, 'requestRenderAll'));
      });
    });
  });
});
