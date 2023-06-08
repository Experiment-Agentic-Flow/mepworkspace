import { Component, OnInit } from '@angular/core';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { LocalStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { QuantityTakeoffFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-takeoff-container',
  templateUrl: './takeoff-container.component.html',
  styleUrls: ['./takeoff-container.component.scss']
})
export class TakeoffContainerComponent implements OnInit {

  defaultCanvasSplit = 70;
  defaultBottomPanelSplit = 30;
  bottomPanelSplitSize: number;
  canvasSplitSize: number;
  splitSizeStorageKey = 'vicoNext_takeOffManager_splitSize';
  isNewTakeoffInProgress = false;
  unsubscribe$ = new Subject();

  constructor(private localStorageService: LocalStorageService, private quantityTakeoffFacade: QuantityTakeoffFacade,) { }

  ngOnInit(): void {
    this.getLatestSplitSize();

    this.quantityTakeoffFacade.quantityTakeoffStarted$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoff) => {
      this.isNewTakeoffInProgress = true;
    });

    this.quantityTakeoffFacade.quantityTakeoffFinished$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isNewTakeoffInProgress = false;
    });
  }

  onDragEnd(e: { sizes: number[] }) {
    this.localStorageService.set(this.splitSizeStorageKey, e.sizes[1]);
  }

  onCanvasCallback(e: { name: CANVAS_CALLBACK_NAME; data: any }) {
    switch (e.name) {
      case CANVAS_CALLBACK_NAME.cancelRunCallBack:
        // Checking for if the user has:
        // A. clicked either Cancel from the canvas context menu or Undo on the last count/length segment of an active run
        // B. pressed the cancel shortcut key during an active run
        // NOTE: pressing the cancel shortcut key when a run has not yet been drawn has the same callback args as re-initializing the run and cannot be handled
        const runCancelledWithContextMenuUndoCancel = e.data.isExternal === false;
        const inProgressRunCancelledWithEscapeKey = e.data.isExternal === undefined && !!e.data.groupId;
        if (runCancelledWithContextMenuUndoCancel || inProgressRunCancelledWithEscapeKey) {
          if (this.isNewTakeoffInProgress) {
            this.quantityTakeoffFacade.cancelQuantityTakeoff();
          }
        }
        break;
    }
  }

  private getLatestSplitSize() {
    const previousSplitSize = this.localStorageService.get<number>(this.splitSizeStorageKey);
    this.canvasSplitSize = previousSplitSize ? 100 - previousSplitSize : this.defaultCanvasSplit;
    this.bottomPanelSplitSize = previousSplitSize ? previousSplitSize : this.defaultBottomPanelSplit;
  }

}
