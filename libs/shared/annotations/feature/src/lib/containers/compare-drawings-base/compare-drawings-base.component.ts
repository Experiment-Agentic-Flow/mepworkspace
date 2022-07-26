import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { AnnotationsConfig, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Annotation, DrawingCompareConfig, DrawingCompareMode, ImageName, ManualAlignStep } from '@hcworkspace/shared/annotations/model';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { CanvasCommand, CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { TransformMatrix } from '@hcworkspace/shared/drawings/model';
import { TranslocoService } from '@ngneat/transloco';
import Calculate from 'libs/shared/canvas-framework/util/src/lib/core/calculate';
import { combineLatest, Subject } from 'rxjs';
import { filter, skip, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../..';
import { DrawingCompareSnackbarService } from '../../services/drawing-compare-snackbar-service';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy {
  @Output() deactivateDrawingCompare = new EventEmitter<any>();
  @Output() toggleSpinner = new EventEmitter<boolean>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

  activeCommand: CanvasCommand = null;
  manualAlignStep1Annotations: Annotation[] = [];
  manualAlignStep2Annotations: Annotation[] = [];
  isInManualAlignMode = false;
  manualAlignStep: ManualAlignStep = null;
  drawingCompareMode: DrawingCompareMode = null;


  /// See below, currentMatrix is temporary for testing ///
  currentMatrix: TransformMatrix = null;


  unsubscribe = new Subject();
  transformationIsOnlyXandY = false;
  isNextBtnDisabled = true;

  constructor(
    private canvasManager: CanvasManager,
    private annotationsFacade: AnnotationsFacade,
    private annotationsConfig: AnnotationsConfig,
    private toolsProvider: ToolsProvider,
    private stateService: StateService,
    private translocoService: TranslocoService,
    public snackbarService: DrawingCompareSnackbarService
  ) {
    this.annotationsFacade.resetDrawingCompareMatrix();
    this.drawingCompareMode = DrawingCompareMode.auto;
  }

  ngOnInit(): void {
    this.snackbarService.hideAllSnackbars();

    this.automaticallyAlignDrawings();

    this.annotationsFacade.drawingCompareMatrix$.pipe(
      takeUntil(this.unsubscribe),
      skip(1)
    )
    .subscribe((matrix: any) => {
      let returnedMatrix = matrix;
      if (matrix && Object.keys(matrix).length === 0){
        returnedMatrix = null;
      }

      // For "translation only" alignments in manual alignment https://jira.trimble.tools/browse/HON-17182
      this.transformationIsOnlyXandY = this.determineIfTransformationIsOnlyTranslations(returnedMatrix);

      this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, returnedMatrix, this.drawingCompareMode, this.transformationIsOnlyXandY);
      this.currentMatrix = returnedMatrix;

      if (this.drawingCompareMode === DrawingCompareMode.auto) {
        this.snackbarService.toggleAutoAlignSuccess(true);
      }
      else if (this.drawingCompareMode === DrawingCompareMode.manual) {
        this.snackbarService.toggleManualAlignSuccess(true);
      }
    });
  }

  determineIfTransformationIsOnlyTranslations(matrix: TransformMatrix): boolean {
    if (!matrix) {
      return false;
    }
    const { a, b, c, d, tx, ty } = matrix;

    return (
      Math.abs(a).toFixed(1) === "1.0" && 
      Math.abs(d).toFixed(1) === "1.0" && 
      Math.abs(b).toFixed(1) === "0.0" &&
      Math.abs(c).toFixed(1) === "0.0" &&
      Math.abs(tx).toFixed(1) !== "0.0" && 
      Math.abs(ty).toFixed(1) !== "0.0"
    );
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

  automaticallyAlignDrawings() {
    this.annotationsFacade.automaticallyAlignDrawings(
      this.drawingCompareConfig.originalDrawing.pngPath,
      this.drawingCompareConfig.revisedDrawing.pngPath,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeatureCount,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeaturePercent,
      this.getBaseMatrix(this.drawingCompareConfig.originalDrawing.transformMatrix),
      -this.drawingCompareConfig.originalDrawing.rotation
    );
  }

  onCancelDrawingCompareMode() {
    this.deactivateDrawingCompareMode(false);
  }

  deactivateDrawingCompareMode(isComplete: boolean): void {
    const successMessage = isComplete ? this.translocoService.translate('sharedAnnotations.drawingCompare.completeMsg') : null;


    /// The use of matrix and currentMatrix is just temporary for this ticket in order to test with repositioning annotations ///
    /// We would actualy not include matrix when emitting to graphical takeoff ///
    /// and instead we'd include tx and ty when calling the annotations service to use when we copy annotations ///
    const matrix = isComplete ? this.currentMatrix : null;


    this.deactivateDrawingCompare.emit({successMessage, matrix});
    this.snackbarService.hideAllSnackbars();
  }

  onActivateManualAlignMode() {
    this.resetManualAlignValues();
    this.isInManualAlignMode = true;
    this.snackbarService.hideAllSnackbars();
    this.snackbarService.toggleManualAlignStepOne(true);
    this.drawingCompareMode = DrawingCompareMode.manual;
    this.manualAlignStep = ManualAlignStep.step1;
    this.canvasManager.activateManualAlignmentMode();
    this.onToolSelected(this.toolsProvider.manualDrawingAlign);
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
    this.snackbarService.hideAllSnackbars();
    this.toggleSpinner.emit(true);
    this.isInManualAlignMode = false;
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

  onActivateStep2ManualAlignMode() {
    this.manualAlignStep = ManualAlignStep.step2;
    this.snackbarService.toggleManualAlignStepOne(false);
    this.snackbarService.toggleManualAlignStepTwo(true);
    this.isNextBtnDisabled = true;
    this.canvasManager.activateStep2ManualAlignmentMode();
  }

  onDeactivateManualAlignMode() {
    this.toggleSpinner.emit(true);
    this.snackbarService.hideAllSnackbars();
    this.canvasManager.resetDrawingCompare();
    this.resetManualAlignValues();
    this.drawingCompareMode = DrawingCompareMode.auto;
    this.automaticallyAlignDrawings();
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
    this.manualAlignStep1Annotations = [];
    this.manualAlignStep2Annotations = [];
    this.isNextBtnDisabled = true;
    this.manualAlignStep = null;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

}
