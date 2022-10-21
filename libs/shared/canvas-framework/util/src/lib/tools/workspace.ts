import { SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/estimating/annotations/model';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

export default abstract class WorkspaceTool extends AnnotationTool {
  constructor(protected utilities: Utilities) {
    super();
  }
  protected endWorkspaceRun(workspace) {
    this.resetToolState();

    this.utilities.moveToMainCanvas(workspace);
    CallbackInvoker.invokeCreateWorkspaceCallback(this.buildCallbackData(workspace));
  }

  private save(workspace) {
    if (workspace.detailScale?.id === SCALE_TO_BE_CALIBRATED_ID) {
      CallbackInvoker.invokeCalibrateWorkspaceCallback(this.buildCallbackData(workspace));
    } else {
      this.canvas.fire(Constants.EVENTS.newObjectAdded, workspace);
    }
    this.canvas.requestRenderAll();
  }

  private cancel(workspace) {
    const canvas = workspace.canvas;
    canvas.remove(workspace);
    canvas.requestRenderAll();
  }

  private buildCallbackData(workspace) {
    return {
      workspace,
      saveCallback: () => this.save(workspace),
      cancelCallback: () => this.cancel(workspace),
    };
  }
}
