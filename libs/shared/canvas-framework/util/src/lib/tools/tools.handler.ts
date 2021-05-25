import { Canvas } from 'fabric/fabric-impl';
import Constants from '../config/constants';
import { AnnotationTool } from './tool.annotation';

export class AnnotationToolsHandler {
  bindTools(canvas: Canvas, tools: AnnotationTool[]) {
    tools.forEach((tool) => this.bindTool(canvas, tool));
  }

  bindTool(canvas: Canvas, tool: AnnotationTool) {
    tool.initialize(canvas);

    if (tool.onMouseUp) {
      canvas.on('mouse:up', tool.createHandler('onMouseUp'));
    }
    if (tool.onMouseMove) {
      canvas.on('mouse:move', tool.createHandler('onMouseMove'));
    }
    if (tool.onKeyDown) {
      canvas.on('key:down', tool.createHandler('onKeyDown'));
    }
    if (tool.endRun) {
      canvas.on(Constants.EVENTS.endRun, tool.createHandler('endRun'));
    }
    if (tool.cancelRun) {
      canvas.on(Constants.EVENTS.cancelRun, tool.createHandler('cancelRun'));
    }
  }
}
