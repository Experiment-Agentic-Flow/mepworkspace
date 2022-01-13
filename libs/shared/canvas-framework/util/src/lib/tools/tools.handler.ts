import { Canvas } from 'fabric/fabric-impl';
import Constants from '../config/constants';
import { AnnotationTool } from './tool.annotation';

export class AnnotationToolsHandler {
  bindTools(canvas: Canvas, tools: AnnotationTool[]) {
    tools.forEach((tool) => this.bindTool(canvas, tool));
  }

  bindTool(canvas: Canvas, tool: AnnotationTool) {
    tool.initialize(canvas);

    if (tool.onMouseDown) {
      canvas.on('mouse:down', this.createHandler(tool, 'onMouseDown'));
    }
    if (tool.onMouseUp) {
      canvas.on('mouse:up', this.createHandler(tool, 'onMouseUp'));
    }
    if (tool.onMouseMove) {
      canvas.on('mouse:move', this.createHandler(tool, 'onMouseMove'));
    }
    if (tool.onKeyDown) {
      canvas.on('key:down', this.createHandler(tool, 'onKeyDown'));
    }
    if (tool.onKeyUp) {
      canvas.on('key:up', this.createHandler(tool, 'onKeyUp'));
    }
    if (tool.endRun) {
      canvas.on(Constants.EVENTS.endRun, this.createHandler(tool, 'endRun'));
    }
    if (tool.endCurrentPageRun) {
      canvas.on(Constants.EVENTS.endCurrentPageRun, this.createHandler(tool, 'endCurrentPageRun'));
    }
    if (tool.cancelRun) {
      canvas.on(Constants.EVENTS.cancelRun, this.createHandler(tool, 'cancelRun'));
    }
    if (tool.undoInRun) {
      canvas.on(Constants.EVENTS.undoInRun, this.createHandler(tool, 'undoInRun'));
    }
    if (tool.onObjectModified) {
      canvas.on('object:modified', this.createHandler(tool, 'onObjectModified'));
    }
    if (tool.setElevation) {
      canvas.on(Constants.EVENTS.setElevation, this.createHandler(tool, 'setElevation'));
    }
    if (tool.onPathCreated) {
      canvas.on('path:created', this.createHandler(tool, 'onPathCreated'));
    }
  }

  /**
   * Creates event handler (function) for this tool.
   */
  private createHandler(tool: AnnotationTool, methodName: keyof AnnotationTool): (arg) => void {
    const conditionedHandler = (eventArg) => {
      if (tool.isActive()) {
        (tool[methodName] as (...args: any) => any)(eventArg);
      }
    };
    return conditionedHandler.bind(tool);
  }
}
