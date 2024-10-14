import { Injectable } from '@angular/core';
import { Canvas } from 'fabric/fabric-impl';
import { ActiveCanvasService } from '../+state/active.canvas.service';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { CancelRunCallBackData } from '../core/callback.data';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class CanvasToolsHandler {
  constructor(private readonly activeCanvasService: ActiveCanvasService) {}

  bindTools(canvas: Canvas, tools: CanvasToolHandler[]) {
    tools.forEach((tool) => this.bindSimpleHandlers(canvas, tool));
    this.bindCancelRunHandlers(canvas, tools);
  }

  private bindCancelRunHandlers(canvas: Canvas, tools: CanvasToolHandler[]) {
    canvas.on(Constants.EVENTS.cancelRun, (args: any) => {
      const allData: CancelRunCallBackData[] = [];
      tools.forEach((tool) => {
        if (tool.cancelRun && tool.isActive('cancelRun')) {
          const data = tool.cancelRun(args);
          allData.push(data);
        }
      });

      if (allData.length < 1) {
        const takeoffInProgress = this.activeCanvasService.takeoffInProgress;
        const multiPageRunInfo = this.activeCanvasService.currentMultiPageRunInfo;
        if (takeoffInProgress || multiPageRunInfo) {
          const data: CancelRunCallBackData = {
            isExternal: args.isExternal,
            groupId: multiPageRunInfo?.groupId,
          };
          allData.push(data);
        }
      }

      allData.forEach((data) => {
        this.activeCanvasService.cancelRun(data.isExternal);
        CallbackInvoker.invokeCancelRunCallback(data);
      });
    });
  }

  private bindSimpleHandlers(canvas: Canvas, tool: CanvasToolHandler) {
    tool.initialize(canvas);

    if (tool.onMouseDown) {
      canvas.on('mouse:down', this.createSimpleHandler(tool, 'onMouseDown'));
    }
    if (tool.onMouseUp) {
      canvas.on('mouse:up', this.createSimpleHandler(tool, 'onMouseUp'));
    }
    if (tool.onMouseMove) {
      canvas.on('mouse:move', this.createSimpleHandler(tool, 'onMouseMove'));
    }
    if (tool.onKeyDown) {
      canvas.on('key:down', this.createSimpleHandler(tool, 'onKeyDown'));
    }
    if (tool.onKeyUp) {
      canvas.on('key:up', this.createSimpleHandler(tool, 'onKeyUp'));
    }
    if (tool.endRun) {
      canvas.on(Constants.EVENTS.endRun, this.createSimpleHandler(tool, 'endRun'));
    }
    if (tool.undoInRun) {
      canvas.on(Constants.EVENTS.undoInRun, this.createSimpleHandler(tool, 'undoInRun'));
    }
    if (tool.onObjectModified) {
      canvas.on('object:modified', this.createSimpleHandler(tool, 'onObjectModified'));
    }
    if (tool.setElevation) {
      canvas.on(Constants.EVENTS.setElevation, this.createSimpleHandler(tool, 'setElevation'));
    }
    if (tool.onPathCreated) {
      canvas.on('path:created', this.createSimpleHandler(tool, 'onPathCreated'));
    }
    if (tool.calculateCalibration) {
      canvas.on(Constants.EVENTS.calculateCalibration, this.createSimpleHandler(tool, 'calculateCalibration'));
    }
    if (tool.cleanupCalibration) {
      canvas.on(Constants.EVENTS.cleanupCalibration, this.createSimpleHandler(tool, 'cleanupCalibration'));
    }
  }

  /**
   * Creates event handler (function) for this tool.
   */
  private createSimpleHandler(tool: CanvasToolHandler, methodName: keyof CanvasToolHandler): (arg) => void {
    const simpleHandler = (eventArg) => {
      if (tool.isActive(methodName)) {
        (tool[methodName] as (...args: any) => any)(eventArg);
      }
    };
    return simpleHandler.bind(tool);
  }
}
