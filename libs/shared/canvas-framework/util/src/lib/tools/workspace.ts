import Constants from '../config/constants';
import { AnnotationTool } from './tool.annotation';

export default abstract class WorkspaceTool extends AnnotationTool {
  protected endWorkspaceRun(workspace) {
    this.resetToolState();
    this.canvas.fire(Constants.EVENTS.newObjectAdded, workspace);
  }
}
