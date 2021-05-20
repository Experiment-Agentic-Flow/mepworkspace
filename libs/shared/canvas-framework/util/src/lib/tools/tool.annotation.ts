import { Canvas, IEvent } from 'fabric/fabric-impl';
import Utilities from '../core/utilities';

export abstract class AnnotationTool {
  protected canvas: Canvas;

  protected options = this.resetOptions();

  initialize(canvas: Canvas) {
    this.canvas = canvas;
  }

  onMouseUp?(ev: IEvent): void;
  onMouseMove?(ev: IEvent): void;
  onKeyDown?(ev: IEvent): void;
  endRun?(): void;
  cancelRun?(external?: boolean): void;

  /**
   * Creates event handler (function) for this tool.
   */
  createHandler(methodName: keyof AnnotationTool) {
    const conditionedHandler = (eventArg) => {
      if (this.shouldHandleEvents()) {
        (this[methodName] as (...args: any) => any)(eventArg);
      }
    };
    return conditionedHandler.bind(this);
  }

  protected abstract shouldHandleEvents(): boolean;

  protected resetOptions(options = {}) {
    return Object.assign(options, this.getDefaultOptions());
  }

  protected resetToolState() {
    this.resetOptions(this.options);
    Utilities.resetActiveTool();
  }

  protected abstract getDefaultOptions();
}
