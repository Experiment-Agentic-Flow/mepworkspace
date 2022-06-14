import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AnnotationsConfig, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Annotation, DrawingCompareConfig, DrawingCompareMode, ImageName, ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { TransformMatrix } from '@hcworkspace/shared/drawings/model';
import { SnackbarConfig, SnackbarEvents } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { TranslocoService } from '@ngneat/transloco';
import Calculate from 'libs/shared/canvas-framework/util/src/lib/core/calculate';
import { combineLatest, Subject } from 'rxjs';
import { filter, skip, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../..';
import { DrawingCompareSnackbarDefinition } from '../configuration/drawing-compare-snackbar-definition';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy {
  @Output() deactivateDrawingCompare = new EventEmitter<string>();
  @Output() toggleSpinner = new EventEmitter<boolean>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

  activeCommand: CanvasCommand = null;
  manualAlignStep1Annotations: Annotation[] = [];
  manualAlignStep2Annotations: Annotation[] = [];
  isInManualAlignMode = false;
  isManualAlignModeInitialized = false;
  manualAlignStep: ManualAlignStep = null;
  drawingCompareMode: DrawingCompareMode = null;
  currentMatrix: TransformMatrix = null;
  unsubscribe = new Subject();

  isNextBtnDisabled = true;
  snackbarConfig: SnackbarConfig = null;

  constructor(
    private canvasManager: CanvasManager,
    private annotationsFacade: AnnotationsFacade,
    private annotationsConfig: AnnotationsConfig,
    private toolsProvider: ToolsProvider,
    private stateService: StateService,
    private translocoService: TranslocoService,
    private snackbarDefinition: DrawingCompareSnackbarDefinition
  ) {
    this.annotationsFacade.resetDrawingCompareMatrix();
    this.drawingCompareMode = DrawingCompareMode.auto;
  }

  ngOnInit(): void {
    this.annotationsFacade.automaticallyAlignDrawings(
      this.drawingCompareConfig.originalDrawing.pngPath,
      this.drawingCompareConfig.revisedDrawing.pngPath,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeatureCount,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeaturePercent,
      this.getBaseMatrix(this.drawingCompareConfig.originalDrawing.transformMatrix),
      -this.drawingCompareConfig.originalDrawing.rotation
    );

    this.annotationsFacade.drawingCompareMatrix$.pipe(
      takeUntil(this.unsubscribe),
      skip(1)
    )
    .subscribe((matrix: any) => {
      let returnedMatrix = matrix;
      if (matrix && Object.keys(matrix).length === 0){
        returnedMatrix = null;
      }
      this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, returnedMatrix);
      this.currentMatrix = returnedMatrix;

      if (this.drawingCompareMode === DrawingCompareMode.auto) {
        this.snackbarConfig = this.snackbarDefinition.getAutoAlignSuccess();
      }
      else if (this.drawingCompareMode === DrawingCompareMode.manual) {
        this.snackbarConfig = this.snackbarDefinition.getManualAlignSuccess();
      }
    });
  }

  getBaseMatrix(matrix: TransformMatrix): string {
    if(!matrix) {
      return null;
    }
    // return the matrix in the specific order needed by the service
    return [
      matrix.a,
      matrix.c,
      matrix.tx,
      matrix.b,
      matrix.d,
      matrix.ty,
      0,
      0,
      1
    ].join(',');
  }

  onCancelDrawingCompareMode() {
    this.deactivateDrawingCompareMode(false);
  }

  deactivateDrawingCompareMode(isComplete: boolean): void {
    const successMessage = isComplete ? this.translocoService.translate('sharedAnnotations.drawingCompare.completeMsg') : null;
    this.deactivateDrawingCompare.emit(successMessage);
    this.snackbarConfig = null;
  }

  onActivateManualAlignMode() {
    this.resetManualAlignValues();
    this.isInManualAlignMode = true;
  }

  onCopyAllAnnotations() {
    //Append _OLD to original drawing name
    const { originalDrawing, revisedDrawing } = this.drawingCompareConfig;
    const originalDrawingNewName = `${originalDrawing.name}_${this.translocoService.translate('sharedAnnotations.drawingCompare.old')}`;

    if (originalDrawing.id && revisedDrawing.id && originalDrawing.name && this.currentMatrix) {
      this.toggleSpinner.emit(true);
      this.stateService.swapDrawings(originalDrawing.id, revisedDrawing.id, originalDrawingNewName, this.currentMatrix);
      this.annotationsFacade.cloneAndUnlinkAnnotations(originalDrawing.id, revisedDrawing.id);
    }

    combineLatest([this.annotationsFacade.isCloneAndUnlinkAnnotationsComplete$, this.stateService.isDrawingsLoaded$]).pipe(
      filter(([cloneUnlinkDone, drawingsLoaded]) => cloneUnlinkDone && drawingsLoaded),
      take(1)
    )
    .subscribe(() => {
      this.stateService.selectDrawing(originalDrawing.id);
      this.deactivateDrawingCompareMode(true);
    });
  }

  onManualAlignmentComplete() {
    this.toggleSpinner.emit(true);
    this.isInManualAlignMode = false;
    this.isManualAlignModeInitialized = false;
    this.canvasManager.endRun(false);

    const points = [];

    const originalDrawingCoordsPoint1 = Calculate.getCoordinatesWithOriginTopLeft(this.manualAlignStep1Annotations[0].left,this.manualAlignStep1Annotations[0].top,ImageName.original)
    const originalDrawingCoordsPoint2 = Calculate.getCoordinatesWithOriginTopLeft(this.manualAlignStep1Annotations[1].left,this.manualAlignStep1Annotations[1].top,ImageName.original);
    const revisedDrawingCoordsPoint1 = Calculate.getCoordinatesWithOriginTopLeft(this.manualAlignStep2Annotations[0].left,this.manualAlignStep2Annotations[0].top,ImageName.revised);
    const revisedDrawingCoordsPoint2 = Calculate.getCoordinatesWithOriginTopLeft(this.manualAlignStep2Annotations[1].left,this.manualAlignStep2Annotations[1].top,ImageName.revised);

    points.push({key: "a",value: originalDrawingCoordsPoint1.x});
    points.push({key: "b",value: originalDrawingCoordsPoint1.y});
    points.push({key: "c",value: originalDrawingCoordsPoint2.x});
    points.push({key: "d",value: originalDrawingCoordsPoint2.y});
    points.push({key: "e",value: revisedDrawingCoordsPoint1.x});
    points.push({key: "f",value: revisedDrawingCoordsPoint1.y});
    points.push({key: "g",value: revisedDrawingCoordsPoint2.x});
    points.push({key: "h",value: revisedDrawingCoordsPoint2.y});

    this.annotationsFacade.manuallyAlignDrawings(points);
  }

  onCanvasResized() {
    // Runs after we start manual alignment from onActivateManualAlignMode()
    if (this.isInManualAlignMode && !this.isManualAlignModeInitialized) {
      this.snackbarConfig = this.snackbarDefinition.getManualAlignStepOne();
      this.drawingCompareMode = DrawingCompareMode.manual;
      this.manualAlignStep = ManualAlignStep.step1;
      this.canvasManager.activateManualAlignmentMode();
      this.onToolSelected(this.toolsProvider.manualDrawingAlign);
      this.isManualAlignModeInitialized = true;
    }
  }

  onActivateStep2ManualAlignMode() {
    this.manualAlignStep = ManualAlignStep.step2;
    this.snackbarConfig = this.snackbarDefinition.getManualAlignStepTwo();
    this.isNextBtnDisabled = true;
    this.canvasManager.activateStep2ManualAlignmentMode();
  }

  onDeactivateManualAlignMode() {
    this.resetManualAlignValues();
    this.onCancelDrawingCompareMode();
  }

  onToolSelected(command: CanvasCommand): void {
    if (!command) {
      return;
    }
    this.activeCommand = command;
    this.annotationsFacade.setActiveCanvasCommand(command);
  }

  onNotifyUser(event): void {
    if (event?.data) {
      //Only update if the notify event is a manualAlignStep
      if (event.data.manualAlignStep === ManualAlignStep.step1) {
        this.manualAlignStep1Annotations = event.data.currentRun || [];
        this.isNextBtnDisabled = this.manualAlignStep1Annotations.length !== 2;
      }
      if (event.data.manualAlignStep === ManualAlignStep.step2) {
        this.manualAlignStep2Annotations = event.data.currentRun || [];
        this.isNextBtnDisabled = this.manualAlignStep2Annotations.length !== 2;
      }
    }

    if (event?.name === CANVAS_CALLBACK_NAME.drawingsLoadedForCompareCallBack) {
      this.toggleSpinner.emit(false);
    }

    if (event?.name === CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack) {
      this.onCancelDrawingCompareMode();
    }
  }

  private resetManualAlignValues() {
    this.isInManualAlignMode = false;
    this.isManualAlignModeInitialized = false;
    this.manualAlignStep1Annotations = [];
    this.manualAlignStep2Annotations = [];
    this.isNextBtnDisabled = true;
    this.manualAlignStep = null;
    this.snackbarConfig = null;
  }

  onSnackbarOk(event) {
    switch (event) {
      case SnackbarEvents.ManualAlignStepOneOk:
        this.onActivateStep2ManualAlignMode();
        break;
      case SnackbarEvents.ManualAlignStepTwoOk:
        this.onManualAlignmentComplete();
        break;
    }
  }

  onSnackbarCancel(event) {
    switch (event) {
      case SnackbarEvents.ManualAlignStepOneCancel:
      case SnackbarEvents.ManualAlignStepTwoCancel:
        this.onDeactivateManualAlignMode();
        break;
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

}
