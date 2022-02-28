import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Annotation, DrawingCompareConfig, ManualAlignStep, TransformValues, DrawingCompareMode, ImageName } from '@hcworkspace/shared/annotations/model';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import Calculate from 'libs/shared/canvas-framework/util/src/lib/core/calculate';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../..';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy {
  alive = true;
  @Output() deactivateDrawingCompareMode = new EventEmitter<any>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

  revisedImageTransformValues: TransformValues;
  activeCommand: CanvasCommand = null;
  manualAlignStep1Annotations: Annotation[] = [];
  manualAlignStep2Annotations: Annotation[] = [];
  isInManualAlignMode = false;
  isManualAlignModeInitialized = false;
  manualAlignStep: ManualAlignStep = null;
  isNextBtnEnabledStep1 = false;
  isNextBtnEnabledStep2 = false;
  showAlignmentSuccessToast = true;
  drawingCompareMode: DrawingCompareMode = null; 

  constructor(
    private canvasManager: CanvasManager,
    private annotationsFacade: AnnotationsFacade,
    private toolsProvider: ToolsProvider,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  ngOnInit(): void {

    // hardcoding the transformation values
    this.revisedImageTransformValues = {
      a: 1.451984,
      b: -0.034095,
      c: 0.035646,
      d: 1.448919,
      tx: 42.748760,
      ty: 43.631375
    };

    this.drawingCompareMode = DrawingCompareMode.auto;

    this.annotationsFacade.manuallyAlignDrawing([]);

    this.annotationsFacade.drawingCompareMatrix$.pipe(takeWhile(() => this.alive)).subscribe((matrix) => {
      this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, matrix);
    });
  }

  onDeactivateDrawingCompareMode(): void {
    this.deactivateDrawingCompareMode.emit();
  }

  onActivateManualAlignMode() {
    // This hides top toolbar and resizes canvas, which triggers code in onCanvasResized()
    this.resetManualAlignValues();
    this.isInManualAlignMode = true;
    this.manualAlignStep = ManualAlignStep.step1;
    this.drawingCompareMode = DrawingCompareMode.manual;
    this.showAlignmentSuccessToast = false;
  }

  onCopyAllAnnotations() {   
    //Append _OLD to original drawing name
    const originalDrawingNewName = `${this.drawingCompareConfig.originalDrawing.name}_${this.translocoService.translate('sharedAnnotations.drawingCompare.old')}`;
    this.stateService.swapDrawings(this.drawingCompareConfig.originalDrawing.id,this.drawingCompareConfig.revisedDrawing.id, originalDrawingNewName);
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

     this.annotationsFacade.manuallyAlignDrawing(points);
  }

  onCanvasResized() {
    // If we started manual alignment from onActivateManualAlignMode()
    if (this.isInManualAlignMode && !this.isManualAlignModeInitialized) {
      this.manualAlignStep = ManualAlignStep.step1;
      this.isManualAlignModeInitialized = true;
      this.canvasManager.activateManualAlignmentMode();
      this.onToolSelected(this.toolsProvider.manualDrawingAlign);
    }
  }

  onActivateStep2ManualAlignMode() {
    this.manualAlignStep = ManualAlignStep.step2;
    this.canvasManager.activateStep2ManualAlignmentMode();
  }

  onDeactivateManualAlignMode() {
    this.resetManualAlignValues();
    this.onDeactivateDrawingCompareMode();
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

  /* Note this resets all values for manual alignment but also removes all images and annotations on canvas */
  private resetManualAlignValues() {
    this.isInManualAlignMode = false;
    this.isManualAlignModeInitialized = false;
    this.manualAlignStep1Annotations = [];
    this.manualAlignStep2Annotations = [];
    this.isNextBtnEnabledStep1 = false;
    this.isNextBtnEnabledStep2 = false;
    this.manualAlignStep = null;   
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
