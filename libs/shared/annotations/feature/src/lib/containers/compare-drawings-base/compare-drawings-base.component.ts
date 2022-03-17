import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Annotation, DrawingCompareConfig, ManualAlignStep, DrawingCompareMode, ImageName } from '@hcworkspace/shared/annotations/model';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConfig, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import Calculate from 'libs/shared/canvas-framework/util/src/lib/core/calculate';
import { filter, skip, takeUntil } from 'rxjs/operators';
import { StateService } from '../../..';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { TransformMatrix } from '@hcworkspace/shared/drawings/data-access';
import { combineLatest, Subject } from 'rxjs';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy {
  @Output() deactivateDrawingCompare = new EventEmitter<string>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

  activeCommand: CanvasCommand = null;
  manualAlignStep1Annotations: Annotation[] = [];
  manualAlignStep2Annotations: Annotation[] = [];
  isInManualAlignMode = false;
  manualAlignStep: ManualAlignStep = null;
  isNextBtnEnabledStep1 = false;
  isNextBtnEnabledStep2 = false;
  showAlignmentSuccessToast = true;
  drawingCompareMode: DrawingCompareMode = null;
  currentMatrix: TransformMatrix = null;
  unsubscribe = new Subject();

  constructor(
    private canvasManager: CanvasManager,
    private annotationsFacade: AnnotationsFacade,
    private annotationsConfig: AnnotationsConfig,
    private toolsProvider: ToolsProvider,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {
    this.annotationsFacade.resetDrawingCompareMatrix();
  }

  ngOnInit(): void {
    this.drawingCompareMode = DrawingCompareMode.auto;

    this.annotationsFacade.automaticallyAlignDrawings(
      this.drawingCompareConfig.originalDrawing.pngPath,
      this.drawingCompareConfig.revisedDrawing.pngPath,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeatureCount,
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeaturePercent,
      this.getMatrixAsString(this.drawingCompareConfig.originalDrawing.transformMatrix),
      (-this.getRotation(this.drawingCompareConfig.originalDrawing)).toString()     
    );

    this.annotationsFacade.drawingCompareMatrix$.pipe(
      takeUntil(this.unsubscribe),
      skip(1)
    )
    .subscribe((matrix) => {
      this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, matrix);
      this.currentMatrix = matrix;
    });
  }

  private getRotation(drawing){
    const rotation = drawing.rotation % 360;
    if (rotation === 270 ){
      return -90;
    }
    else if(rotation === -270){
      return 90;
    }
    return rotation;
  }

  getMatrixAsString(transformMatrix: TransformMatrix){
    
    if (!transformMatrix){
      return null;
    }
    
    const matrixAsArray = [
      transformMatrix.a,
      transformMatrix.b,
      transformMatrix.tx,
      transformMatrix.c,
      transformMatrix.d,
      transformMatrix.ty,
      0.0,
      0.0,
      1.0     
    ];

    return matrixAsArray.toString();

  }

  onCancelDrawingCompareMode() {
    this.deactivateDrawingCompareMode(false);
  }

  deactivateDrawingCompareMode(isComplete: boolean): void {
    const successMessage = isComplete ? this.translocoService.translate('sharedAnnotations.drawingCompare.completeMsg') : null;
    this.deactivateDrawingCompare.emit(successMessage);
  }

  onActivateManualAlignMode() {
    this.resetManualAlignValues();
    this.manualAlignStep = ManualAlignStep.step1;
    this.canvasManager.activateManualAlignmentMode();
    this.onToolSelected(this.toolsProvider.manualDrawingAlign);
    this.isInManualAlignMode = true;
    this.drawingCompareMode = DrawingCompareMode.manual;
    this.showAlignmentSuccessToast = false;
  }

  onCopyAllAnnotations() {
    //Append _OLD to original drawing name
    const { originalDrawing, revisedDrawing } = this.drawingCompareConfig;
    const originalDrawingNewName = `${originalDrawing.name}_${this.translocoService.translate('sharedAnnotations.drawingCompare.old')}`;

    if (originalDrawing.id && revisedDrawing.id && originalDrawing.name && this.currentMatrix) {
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
    this.showAlignmentSuccessToast = true;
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

  onCanvasResized() {
  }

  onActivateStep2ManualAlignMode() {
    this.manualAlignStep = ManualAlignStep.step2;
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
        this.isNextBtnEnabledStep1 = this.manualAlignStep1Annotations.length === 2;
      }
      if (event.data.manualAlignStep === ManualAlignStep.step2) {
        this.manualAlignStep2Annotations = event.data.currentRun || [];
        this.isNextBtnEnabledStep2 = this.manualAlignStep2Annotations.length === 2;
      }
    }
  }

  private resetManualAlignValues() {
    this.isInManualAlignMode = false;
    this.manualAlignStep1Annotations = [];
    this.manualAlignStep2Annotations = [];
    this.isNextBtnEnabledStep1 = false;
    this.isNextBtnEnabledStep2 = false;
    this.manualAlignStep = null;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

}
