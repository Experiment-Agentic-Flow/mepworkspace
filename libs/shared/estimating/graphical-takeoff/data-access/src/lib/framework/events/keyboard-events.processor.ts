import { Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { PasteManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { distinctUntilChanged } from 'rxjs';
import ActiveCanvas from '../+state/active-canvas';
import { ActiveKeys } from '../+state/active-keys';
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

  constructor(
    private estimatesFacade: EstimatesFacade,
    private imageAnnotationProcessor: ImageAnnotationProcessor,
    private pasteManager: PasteManager,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService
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
    this.turnOffKeyboardOverrides(e);

    if (fireActiveCanvasEvents) {
      ActiveCanvas.canvas.fire('key:up', e);
      ActiveCanvas.foregroundCanvas.fire('key:up', e);
    }

    e.preventDefault();
    return true;
  }

  turnOffKeyboardOverrides(e) {
    this.turnOffHotkeys(e);

    PolarUtils.override = false;
    DisconnectUtils.isDisconnectIsActive = false;
    UncountUtils.isUncountedIsActive = false;
  }

  private monitorHotkeys(e) {
    ActiveKeys.keys.pressedKeys[e.keyCode] = 1;
    ActiveKeys.keys.active = e.key;
    ActiveKeys.keys.activeCode = e.keyCode;
    ActiveKeys.keys.shift = e.shiftKey;
    ActiveKeys.keys.ctrl = e.ctrlKey;
    ActiveKeys.keys.alt = e.altKey;
    if (ActiveKeys.keys.activeCode === Constants.KEY_CODES.spacebar) {
      Utilities.resetCursorForActiveMode();
    }
  }

  private turnOffHotkeys(e) {
    ActiveKeys.keys.pressedKeys[e.keyCode] = 0;
    ActiveKeys.keys.active = '';
    ActiveKeys.keys.activeCode = -1;
    ActiveKeys.keys.shift = false;
    ActiveKeys.keys.ctrl = false;
    ActiveKeys.keys.alt = false;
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
