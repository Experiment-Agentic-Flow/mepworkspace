import { Canvas, IEvent } from 'fabric/fabric-impl';
import { CancelRunCallBackData } from '../core/callback-handler';
import Utilities from '../core/utilities';

export abstract class AnnotationTool {
  protected canvas: Canvas;

  protected options = this.resetOptions();

  initialize(canvas: Canvas) {
    this.canvas = canvas;
  }

  onMouseDown?(ev: IEvent): void;
  onMouseUp?(ev: IEvent): void;
  onMouseMove?(ev: IEvent): void;
  onKeyDown?(ev: IEvent): void;
  onKeyUp?(ev: IEvent): void;
  endRun?(args?: { continueRun?: boolean; notify?: boolean }): void;
  cancelRun?(args: { isExternal?: boolean }): CancelRunCallBackData;
  undoInRun?(): void;
  onObjectModified?(): void;
  setElevation?(args: { elevation: number }): void;
  onPathCreated?(args: { path: fabric.Path }): void;

  abstract isActive(methodName?: string): boolean;

  protected resetOptions(options = {}) {
    return Object.assign(options, this.getDefaultOptions());
  }

  protected resetToolState() {
    this.options = this.resetOptions();

    Utilities.resetActiveTool();
  }

  protected abstract getDefaultOptions();
}
