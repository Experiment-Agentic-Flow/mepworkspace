import { inject } from '@angular/core';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Canvas, IEvent } from 'fabric/fabric-impl';
import ActiveMode from '../+state/active-mode';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';

export abstract class CanvasToolHandler {
  protected readonly sharedGraphicalTakeoffFacade = inject(SharedGraphicalTakeoffFacade);

  protected canvas: Canvas;

  protected options = this.resetOptions();

  initialize(canvas: Canvas) {
    this.canvas = canvas;
  }

  onMouseDown?(ev: IEvent<MouseEvent>): void;
  onMouseUp?(ev: IEvent<MouseEvent>): void;
  onMouseMove?(ev: IEvent<MouseEvent>): void;
  onKeyDown?(ev: IEvent): void;
  onKeyUp?(ev: IEvent): void;
  endRun?(args?: { continueRun?: boolean; notify?: boolean }): void;
  abstract cancelRun(args: { isExternal?: boolean }): CancelRunData;
  undoInRun?(): void;
  onObjectModified?(): void;
  setElevation?(args: { elevation: number }): void;
  onPathCreated?(args: { path: fabric.Path }): void;
  calculateCalibration?(): void;

  isActive(methodName?: string): boolean {
    return !ActiveMode.isPanning && this.sharedGraphicalTakeoffFacade.canvasMode() !== MODES.pan;
  }

  protected resetOptions(options = {}) {
    return Object.assign(options, this.getDefaultOptions());
  }

  protected resetToolState() {
    this.options = this.resetOptions();

    this.sharedGraphicalTakeoffFacade.resetActiveTool();
  }

  protected abstract getDefaultOptions();
}
