import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import { AnnotationTool } from './tool.annotation';

export default abstract class WorkspaceTool extends AnnotationTool {
  protected endWorkspaceRun(workspace) {
    this.resetToolState();

    CallbackHandler.invokeCreateWorkspaceCallback({
      workspace,
      saveCallback: () => this.save(workspace),
      cancelCallback: () => this.cancel(workspace),
    });
  }

  private save(workspace) {
    this.canvas.fire(Constants.EVENTS.newObjectAdded, workspace);
    this.canvas.requestRenderAll();
  }

  private cancel(workspace) {
    this.canvas.remove(workspace);
    this.canvas.requestRenderAll();
  }
}
