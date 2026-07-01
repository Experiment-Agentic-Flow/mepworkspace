import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActionType, SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData, WorkspaceToCreate } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import { WorkspaceAnnotationToolHandler } from './workspace-annotation.tool-handler';

describe('WorkspaceAnnotationToolHandler', () => {
  class BaseWorkspaceTool extends WorkspaceAnnotationToolHandler {
    cancelRun(args: { isExternal?: boolean }): CancelRunData {
      return {};
    }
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
  let workspaceUtil: WorkspaceUtil;
  let annotationSaveProcessor: AnnotationSaveProcessor;

  beforeEach(() => {
    annotationSaveProcessor = MockService(AnnotationSaveProcessor);
    spyOnAllFunctions(annotationSaveProcessor);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasMode() {
        return signal(MODES.select);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    utilities = MockService(Utilities);
    spyOnAllFunctions(utilities);

    workspaceUtil = MockService(WorkspaceUtil, {
      getCollidingObjects: jest.fn().mockReturnValue([]),
    });

    canvas = FabricCanvasMock.getCanvas();

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationSaveProcessor, useValue: annotationSaveProcessor },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: Utilities, useValue: utilities },
        { provide: WorkspaceUtil, useValue: workspaceUtil },
      ],
    });
  });

  describe('endWorkspaceRun()', () => {
    class TestTool extends BaseWorkspaceTool {
      testEndRun(obj?) {
        this.endWorkspaceRun(obj);
      }
    }

    let subject: TestTool;
    beforeEach(() => {
      subject = TestBed.runInInjectionContext(() => new TestTool());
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

        expect(sharedGraphicalTakeoffFacade.setWorkspaceToCreate).toHaveBeenCalled();
        const data = jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
          .lastCall[0] as WorkspaceToCreate;
        expect(data.workspace).toBe(workspace);
      });

      describe('saveCallback', () => {
        it('should save the workspace annotation objects', () => {
          const workspace = { id: 'workspaceId' };

          subject.testEndRun(workspace);
          const data = jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
            .lastCall[0] as WorkspaceToCreate;

          data.saveCallback();
          expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
          const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
          expect(saveCall[0][0]).toBe(workspace);
          expect(saveCall[1]).toEqual(
            expect.objectContaining({
              actionType: ActionType.createGroup,
            })
          );
        });

        it('should update colliding objects', () => {
          const workspace = { id: 'workspaceId' };
          jest.spyOn(workspaceUtil, 'getCollidingObjects').mockReturnValue([workspace, { id: 'collidingId' }]);

          subject.testEndRun(workspace);

          const data = jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
            .lastCall[0] as WorkspaceToCreate;

          data.saveCallback();

          expect(annotationSaveProcessor.updateAndSaveCollidingObjects).toHaveBeenCalledExactlyOnceWith(
            workspace,
            ActionType.modifyAnnotations
          );
        });

        it('should request render', () => {
          const workspace = { id: 'workspaceId', detailScale: { id: 'not' + SCALE_TO_BE_CALIBRATED_ID } };

          subject.testEndRun(workspace);
          const data = jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
            .lastCall[0] as WorkspaceToCreate;

          data.saveCallback();

          expect(canvas.requestRenderAll).toHaveBeenCalled();
        });

        describe('if the detail scale is to be calibrated', () => {
          function buildCalibrateData() {
            const workspace = { id: 'workspaceId' } as any;

            subject.testEndRun(workspace);
            const createData = jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
              .lastCall[0] as WorkspaceToCreate;

            workspace.detailScale = { id: SCALE_TO_BE_CALIBRATED_ID };
            createData.saveCallback();

            expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalled();
            return {
              workspace,
              createData,
              calibrateData: jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
                .lastCall[0] as WorkspaceToCreate,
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
            it('should save the workspace after calibration', () => {
              const { workspace, calibrateData } = buildCalibrateData();
              workspace.detailScale.id = 'not' + SCALE_TO_BE_CALIBRATED_ID;

              calibrateData.saveCallback();
              expect(annotationSaveProcessor.saveAnnotationObjects).toHaveBeenCalledTimes(1);
              const saveCall = (annotationSaveProcessor.saveAnnotationObjects as jest.Mock).mock.calls[0];
              expect(saveCall[0][0]).toBe(workspace);
              expect(saveCall[1]).toEqual(
                expect.objectContaining({
                  actionType: ActionType.createGroup,
                })
              );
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
            const createData = jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
              .lastCall[0] as WorkspaceToCreate;

            workspace.detailScale = { id: 'Old Detail Scale' };
            const detailScale = { id: SCALE_TO_BE_CALIBRATED_ID };
            createData.saveCallback(detailScale);

            expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalled();
            return {
              workspace,
              createData,
              calibrateData: jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
                .lastCall[0] as WorkspaceToCreate,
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
        const data = jest.spyOn(sharedGraphicalTakeoffFacade, 'setWorkspaceToCreate').mock
          .lastCall[0] as WorkspaceToCreate;

        data.cancelCallback();

        expect(workspace.canvas.remove).toHaveBeenCalledWith(workspace as any);
        expect(workspace.canvas.remove).toHaveBeenCalledBefore(jest.spyOn(workspace.canvas, 'requestRenderAll'));
      });
    });
  });
});
