import {
  ActionType,
  SCALE_TO_BE_CALIBRATED_ID,
  WorkspaceAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { WorkspaceToCreate } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricWorkspaceAnnotation,
  scaleCalibrationToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Utilities from '../core/utilities';
import { CanvasToolHandler } from './tool.handler';

export abstract class WorkspaceAnnotationToolHandler extends CanvasToolHandler {
  constructor(
    protected annotationSaveProcessor: AnnotationSaveProcessor,
    protected utilities: Utilities,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  protected endWorkspaceRun(workspace: FabricWorkspaceAnnotation) {
    this.resetToolState();

    this.utilities.moveToMainCanvas(workspace);
    this.sharedGraphicalTakeoffFacade.setWorkspaceToCreate(this.buildCallbackData(workspace));
  }

  private save(workspace: FabricWorkspaceAnnotation, detailScale?: WorkspaceAnnotation['detailScale']) {
    if (detailScale) {
      workspace.detailScale = detailScale;
    }
    if (workspace.detailScale?.id === SCALE_TO_BE_CALIBRATED_ID) {
      const { saveCallback, cancelCallback } = this.buildCallbackData(workspace);
      this.sharedGraphicalTakeoffFacade.setCanvasTool(
        {
          name: scaleCalibrationToolName,
          pendingCalibration: {
            saveCallback,
            cancelCallback,
            scale: undefined,
          },
        },
        false
      );
    } else {
      this.annotationSaveProcessor.saveAnnotationObjects([workspace], {
        isNew: true,
        notify: true,
        context: null,
        actionType: ActionType.createGroup,
      });
    }
    this.canvas.requestRenderAll();
  }

  private cancel(workspace: FabricWorkspaceAnnotation) {
    const canvas = workspace.canvas;
    canvas.remove(workspace);
    canvas.requestRenderAll();

    this.canvas.requestRenderAll();
  }

  private buildCallbackData(workspace: FabricWorkspaceAnnotation): WorkspaceToCreate {
    return {
      workspace,
      saveCallback: (detailScale?: WorkspaceAnnotation['detailScale']) => this.save(workspace, detailScale),
      cancelCallback: () => this.cancel(workspace),
    };
  }
}
