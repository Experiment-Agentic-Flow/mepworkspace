import { effect, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { distinctUntilChanged } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { ImageAnnotationProcessor } from '../../application-services/image-annotation.processor';
import { StateService } from '../../application-services/state.service';
import { PasteManager } from '../core/paste-manager';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';

@Injectable({
  providedIn: 'root',
})
export class KeyboardEventsProcessor {
  private enableTrimbleConnectProjects: boolean;
  private isEstimateLinkedToProject: boolean;

  constructor(
    private estimatesFacade: EstimatesFacade,
    private imageAnnotationProcessor: ImageAnnotationProcessor,
    private pasteManager: PasteManager,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private utilities: Utilities
  ) {
    this.stateService.enableTrimbleConnectProjects$
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((enableTrimbleConnectProjects) => {
        this.enableTrimbleConnectProjects = enableTrimbleConnectProjects;
      });

    this.estimatesFacade.isEstimateLinkedToProject$
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((isEstimateLinkedToProject) => {
        this.isEstimateLinkedToProject = isEstimateLinkedToProject;
      });

    effect(() => {
      const canvasTool = this.sharedGraphicalTakeoffFacade.canvasTool();
      if (!canvasTool) {
        UncountUtils.toggle = false;
        DisconnectUtils.toggle = false;
      }
    });
  }

  onKeyDown(e) {
    ActiveCanvas.canvas.fire('key:down', e);
    ActiveCanvas.foregroundCanvas.fire('key:down', e);

    return true;
  }

  onKeyUp(e, fireActiveCanvasEvents = true) {
    this.turnOffKeyboardOverrides();

    if (fireActiveCanvasEvents) {
      ActiveCanvas.canvas.fire('key:up', e);
      ActiveCanvas.foregroundCanvas.fire('key:up', e);
    }

    e.preventDefault();
    return true;
  }

  turnOffKeyboardOverrides() {
    this.turnOffHotkeys();

    PolarUtils.override = false;
    UncountUtils.override = false;
    DisconnectUtils.override = false;
  }

  private turnOffHotkeys() {
    this.utilities.resetCursorForActiveMode();
  }

  onPaste(e: ClipboardEvent) {
    if (!this.enableTrimbleConnectProjects) {
      return;
    }

    const clipboardItem = e.clipboardData.items[0];
    if (clipboardItem?.kind !== 'file') {
      return;
    }

    if (!this.isEstimateLinkedToProject) {
      this.sharedGraphicalTakeoffFacade.toggleAddImageNoProjectPopup(true);
      return;
    }

    const file = clipboardItem.getAsFile();

    this.pasteManager.queuePasteExecution(() => {
      this.imageAnnotationProcessor.createImageAnnotation(file);
    }, 'image');
  }
}
