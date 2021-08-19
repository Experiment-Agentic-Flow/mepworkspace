import { SCALE_TO_BE_CALIBRATED_ID } from '@hcworkspace/shared/annotations/model';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import { AnnotationTool } from './tool.annotation';

export default abstract class WorkspaceTool extends AnnotationTool {
  protected endWorkspaceRun(workspace) {
    this.resetToolState();

    CallbackHandler.invokeCreateWorkspaceCallback(this.buildCallbackData(workspace));
  }

  private save(workspace) {
    if (workspace.detailScale?.id === SCALE_TO_BE_CALIBRATED_ID) {
      CallbackHandler.invokeCalibrateWorkspaceCallback(this.buildCallbackData(workspace));
    } else {
      this.canvas.fire(Constants.EVENTS.newObjectAdded, workspace);
    }
    this.canvas.requestRenderAll();
  }

  private cancel(workspace) {
    this.canvas.remove(workspace);
    this.canvas.requestRenderAll();
  }

  private buildCallbackData(workspace) {
    return {
      workspace,
      saveCallback: () => this.save(workspace),
      cancelCallback: () => this.cancel(workspace),
    };
  }
}
