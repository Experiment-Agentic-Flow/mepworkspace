import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { PasteManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { distinctUntilChanged } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import ActiveRun from '../+state/active-run';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { ImageAnnotationProcessor } from '../../application-services/image-annotation.processor';
import { StateService } from '../../application-services/state.service';
import Constants, { CURSORS } from '../config/constants';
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
  private lastPressedKeyCode = -1;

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
  }

  onKeyDown(e) {
    this.monitorHotkeys(e);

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
    DisconnectUtils.isDisconnectIsActive = false;
    UncountUtils.isUncountedIsActive = false;
  }

  private monitorHotkeys(e) {
    this.lastPressedKeyCode = e.keyCode;
    if (this.lastPressedKeyCode === Constants.KEY_CODES.spacebar) {
      // TODO: why reset cursor on spacebar press?
      this.utilities.resetCursorForActiveMode();
    }
  }

  private turnOffHotkeys() {
    this.lastPressedKeyCode = -1;
    if (ActiveRun.inProgress) {
      Utilities.setCursors(CURSORS.activeTool, CURSORS.activeTool);
    }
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
