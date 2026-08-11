import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { TakeOffIdsByDrawingId } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { fromEvent, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

type DrawingClassification = {
  discipline?: string;
  subcategories?: string[];
  documentTypes?: string[];
};

@Component({
  selector: 'mep-debug-tool-panel',
  templateUrl: './debug-tools-panel.component.html',
  styleUrls: ['./debug-tools-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DebugToolsPanelComponent implements OnDestroy {
  unsubscribe = new Subject<void>();

  drawingId = 'debug-drawingId';
  takeoffId = 'debug-takeoffId';
  classification: DrawingClassification | null = null;
  estimateId = 'debug-estimateId';
  groupId = '';
  multiPageId = '';
  layerName = '';
  takeoffModes = ['Length', 'Count', 'Area'];
  takeoffMode = this.takeoffModes[0];
  accessToken = '';
  description = '';
  subJobId = '';
  subJobName = '';

  get subcategoryDisplay(): string {
    return (this.classification?.subcategories ?? []).join(', ');
  }

  get documentTypeDisplay(): string {
    return (this.classification?.documentTypes ?? []).join(', ');
  }

  readingMouseOffset = false;
  canvasMouseX = -1;
  canvasMouseY = -1;

  readonly disconnected = this.stateService.disconnected;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private estimatesApi: EstimatesApi,
    private stateService: StateService
  ) {
    stateService.selectedDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe((drawing) => {
      this.drawingId = drawing?.id;
      this.classification = drawing
        ? {
            discipline: drawing.discipline,
            subcategories: drawing.subcategories,
            documentTypes: drawing.documentTypes,
          }
        : null;
    });
    stateService.selectedEstimateId$.pipe(take(1)).subscribe((estimateId) => {
      this.estimateId = estimateId;
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  readSelectedAnnotation() {
    this.annotationsFacade.selectedAnnotationGroup$.pipe(take(1)).subscribe((group) => {
      if (!group) {
        return;
      }

      this.drawingId = group.drawingId;
      this.takeoffId = 'estimateLineItemId' in group ? group.estimateLineItemId : '';
      this.estimateId = group.estimateId;
      this.groupId = group.id;
      this.multiPageId = 'multiPageId' in group ? group.multiPageId : '';
      this.description = 'description' in group ? group.description : '';
      this.subJobId = group.subJobId;
    });

    this.estimatesApi.selectedSubJob$.pipe(take(1)).subscribe((subJob) => {
      this.subJobName = subJob?.name;
    });
  }

  readMouseOffset() {
    if (this.readingMouseOffset) {
      return;
    }

    const canvasContainer = document.getElementById('canvasContainer');
    if (!canvasContainer) {
      alert('canvasContainer is not present');
      return;
    }

    fromEvent(canvasContainer, 'mousemove')
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e: MouseEvent) => {
        this.canvasMouseX = e.offsetX;
        this.canvasMouseY = e.offsetY;
      });
    this.readingMouseOffset = true;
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

  /**
   * This can be used to do add takeoff from the drawing list (press the button, then navigate to Drawings).
   */
  addTakeoffAfterSeconds(seconds: number) {
    const actionParams = {
      takeoffId: this.takeoffId,
      takeoffMode: this.takeoffMode,
      drawingId: this.drawingId,
      systemName: this.layerName,
    };
    setTimeout(() => {
      this.stateService.handleDebugMessage({
        action: 'addTakeoff',
        actionParams,
      });
    }, seconds * 1000);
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

  restoreTakeoffsOnDrawings() {
    const drawingWithTakeOffIds: TakeOffIdsByDrawingId[] = [
      { drawingId: this.drawingId, takeoffIds: [this.takeoffId] },
    ];
    this.stateService.handleDebugMessage({
      action: 'restoreTakeoffsOnDrawings',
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
        measurementId: this.multiPageId || this.groupId,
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
        drawingId: this.drawingId,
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
        message: 'This drawing cannot be deleted',
      },
    });
  }
}
