import { Component, Input, OnDestroy } from '@angular/core';
import { TakeOffIdsByDrawingId } from '@hcworkspace/shared/annotations/model';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-debug-tool-panel',
  templateUrl: './debug-tools-panel.component.html',
  styleUrls: ['./debug-tools-panel.component.scss'],
})
export class DebugToolsPanelComponent implements OnDestroy {
  private unsubscribe = new Subject();

  drawingId = 'debug-drawingId';
  takeoffId = 'debug-takeoffId';
  estimateId = 'debug-estimateId';
  groupId = '';
  layerName = '';
  takeoffModes = ['Length', 'Count', 'Area'];
  takeoffMode = this.takeoffModes[0];
  accessToken = '';
  description = '';

  constructor(private stateService: StateService) {
    stateService.selectedDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe((drawing) => {
      this.drawingId = drawing?.id;
    });
    stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      this.estimateId = estimateId;
    });
  }

  @Input() isDebugToolsPanelOpen: boolean;

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  addTakeoff() {
    this.stateService.handleDebugMessage({
      action: 'addTakeoff',
      actionParams: {
        takeoffId: this.takeoffId,
        takeoffMode: this.takeoffMode,
        drawingId: this.drawingId,
        systemId: 'd969e788-1368-4227-ba06-f80a8a422f41',
        systemName: this.layerName,
      },
    });
  }

  softDeleteTakeoffsOnDrawings() {
    const drawingWithTakeOffIds: TakeOffIdsByDrawingId[] = [
      { drawingId: this.drawingId, takeoffIds: [this.takeoffId] },
    ];
    this.stateService.handleDebugMessage({
      action: 'softDeleteTakeoffsOnDrawings',
      actionParams: drawingWithTakeOffIds,
    });
  }

  setDrawingActive() {
    this.stateService.handleDebugMessage({
      action: 'setDrawingActive',
      actionParams: {
        drawingId: this.drawingId,
      },
    });
  }

  updateAccessToken() {
    this.stateService.handleDebugMessage({
      action: 'updateAccessToken',
      actionParams: {
        accessToken: this.accessToken,
      },
    });
  }

  unlinkTakeoff() {
    this.stateService.handleDebugMessage({
      action: 'unlinkTakeoff',
      actionParams: {
        takeoffId: this.takeoffId,
        groupId: this.groupId,
      },
    });
  }

  cancelTakeoff() {
    this.stateService.handleDebugMessage({
      action: 'cancelTakeoff',
      actionParams: {
        takeoffId: this.takeoffId,
      },
    });
  }

  selectObjectsByTakeoffIds() {
    this.stateService.handleDebugMessage({
      action: 'selectTakeoff',
      actionParams: {
        takeoffId: [this.takeoffId],
      },
    });
  }

  enableTakeoffEditing() {
    this.stateService.handleDebugMessage({
      action: 'enableTakeoffEditing',
      actionParams: '',
    });
  }

  disableTakeoffEditing() {
    this.stateService.handleDebugMessage({
      action: 'disableTakeoffEditing',
      actionParams: '',
    });
  }

  filterAnnotationsByTakeoffIds() {
    this.stateService.handleDebugMessage({
      action: 'filterTakeoff',
      actionParams: {
        takeoffId: [this.takeoffId],
      },
    });
  }

  updateDescriptionByTakeoffIds() {
    if (this.takeoffId) {
      this.stateService.handleDebugMessage({
        action: 'updateDescriptionsByTakeoffIds',
        actionParams: [
          {
            description: this.description,
            takeoffIds: [this.takeoffId],
          },
        ],
      });
    }
  }

  restoreDrawing() {
    this.stateService.handleDebugMessage({
      action: 'rejectDrawingDelete',
      actionParams: {
        drawingId: this.drawingId,
        deleted: true,
        message: '',
      },
    });
  }
}
