import { AfterViewInit, Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Annotation, DrawingCompareConfig, ManualAlignStep, DrawingCompareMode, ImageName } from '@hcworkspace/shared/annotations/model';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsConfig, AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import Calculate from 'libs/shared/canvas-framework/util/src/lib/core/calculate';
import { distinct, distinctUntilChanged, last, skip, takeWhile } from 'rxjs/operators';
import { StateService } from '../../..';
import { TranslocoService } from '@ngneat/transloco';
import { filter, take } from 'rxjs/operators';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, OnDestroy {
  alive = true;
  @Output() deactivateDrawingCompareMode = new EventEmitter<any>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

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
      this.annotationsConfig.drawingCompareSettings.drawingCompareFeaturePercent
    );

    this.annotationsFacade.drawingCompareMatrix$.pipe(
      takeWhile(() => this.alive),
      skip(1)).subscribe((matrix) => {
      this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, matrix);
    });
  }

  onDeactivateDrawingCompareMode(): void {
    this.deactivateDrawingCompareMode.emit();
  }

  onActivateManualAlignMode() {
    this.resetManualAlignValues();
    this.manualAlignStep = ManualAlignStep.step1;
    this.isManualAlignModeInitialized = true;
    this.canvasManager.activateManualAlignmentMode();
    this.onToolSelected(this.toolsProvider.manualDrawingAlign);
    this.isInManualAlignMode = true;
    this.manualAlignStep = ManualAlignStep.step1;
    this.drawingCompareMode = DrawingCompareMode.manual;
    this.showAlignmentSuccessToast = false;
  }

  onCopyAllAnnotations() {
    this.annotationsFacade.drawingCompareMatrix$.pipe(
      take((1))).subscribe((matrix) => {
        //Append _OLD to original drawing name
        const { originalDrawing, revisedDrawing } = this.drawingCompareConfig;
        const originalDrawingNewName = `${originalDrawing.name}_${this.translocoService.translate('sharedAnnotations.drawingCompare.old')}`;

        if (originalDrawing.id && revisedDrawing.id && originalDrawing.name) {
          this.stateService.swapDrawings(originalDrawing.id, revisedDrawing.id, originalDrawingNewName, matrix);
          this.annotationsFacade.cloneAndUnlinkAnnotations(originalDrawing.id, revisedDrawing.id);
        }

        // // TODO: return user to graphical takeoff
        // this.annotationsFacade.isCloneAndUnlinkAnnotationsComplete$.pipe(
        //   filter(isComplete => isComplete),
        //   take(1)
        // )
        // .subscribe(isComplete => {
        //   // TODO: return user to graphical takeoff
        // });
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
