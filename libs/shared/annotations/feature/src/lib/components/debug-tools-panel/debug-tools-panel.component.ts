import { Component, Input } from '@angular/core';
import { TakeOffIdsByDrawingId } from '@hcworkspace/shared/annotations/model';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-debug-tool-panel',
  templateUrl: './debug-tools-panel.component.html',
  styleUrls: ['./debug-tools-panel.component.scss'],
})
export class DebugToolsPanelComponent {
  drawingId = 'debug-drawingId';
  takeoffId = 'debug-takeoffId';
  groupId = '';
  layerName = '';
  takeoffModes = ['Length', 'Count', 'Area'];
  takeoffMode = this.takeoffModes[0];
  accessToken = '';

  constructor(private stateService: StateService) {
    stateService.selectedDrawing$.pipe().subscribe((drawing) => {
      this.drawingId = drawing.id;
    });
  }

  @Input() isDebugToolsPanelOpen: boolean;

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
}
