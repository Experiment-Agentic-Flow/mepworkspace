import { Canvas, IEvent } from 'fabric/fabric-impl';
import ActiveMode from '../+state/active-mode';
import { MODES } from '../config/constants';
import { CancelRunCallBackData } from '../core/callback-invoker';
import Utilities from '../core/utilities';

export abstract class AnnotationTool {
  protected canvas: Canvas;

  protected options = this.resetOptions();

  constructor(protected utilities: Utilities) {}

  initialize(canvas: Canvas) {
    this.canvas = canvas;
  }

  onMouseDown?(ev: IEvent<MouseEvent>): void;
  onMouseUp?(ev: IEvent<MouseEvent>): void;
  onMouseMove?(ev: IEvent<MouseEvent>): void;
  onKeyDown?(ev: IEvent): void;
  onKeyUp?(ev: IEvent): void;
  endRun?(args?: { continueRun?: boolean; notify?: boolean }): void;
  cancelRun?(args: { isExternal?: boolean }): CancelRunCallBackData;
  undoInRun?(): void;
  onObjectModified?(): void;
  setElevation?(args: { elevation: number }): void;
  onPathCreated?(args: { path: fabric.Path }): void;
  calculateCalibration?(): void;
  cleanupCalibration?(): void;

  isActive(methodName?: string): boolean {
    return !ActiveMode.isPanning && ActiveMode.mode.name !== MODES.pan;
  }

  protected resetOptions(options = {}) {
    return Object.assign(options, this.getDefaultOptions());
  }

  protected resetToolState() {
    this.options = this.resetOptions();

    this.utilities.resetActiveTool();
  }

  protected abstract getDefaultOptions();
}
