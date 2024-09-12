import { SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricWorkspaceAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

export abstract class WorkspaceAnnotationTool extends AnnotationTool {
  constructor(sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade, utilities: Utilities) {
    super(sharedGraphicalTakeoffFacade, utilities);
  }

  protected endWorkspaceRun(workspace: FabricWorkspaceAnnotation) {
    this.resetToolState();

    this.utilities.moveToMainCanvas(workspace);
    CallbackInvoker.invokeCreateWorkspaceCallback(this.buildCallbackData(workspace));
  }

  private save(workspace: FabricWorkspaceAnnotation) {
    if (workspace.detailScale?.id === SCALE_TO_BE_CALIBRATED_ID) {
      CallbackInvoker.invokeCalibrateWorkspaceCallback(this.buildCallbackData(workspace));
    } else {
      this.canvas.fire(Constants.EVENTS.newObjectAdded, workspace);
    }
    this.canvas.requestRenderAll();
  }

  private cancel(workspace: FabricWorkspaceAnnotation) {
    const canvas = workspace.canvas;
    canvas.remove(workspace);
    canvas.requestRenderAll();

    this.canvas.requestRenderAll();
  }

  private buildCallbackData(workspace: FabricWorkspaceAnnotation) {
    return {
      workspace,
      saveCallback: () => this.save(workspace),
      cancelCallback: () => this.cancel(workspace),
    };
  }
}
