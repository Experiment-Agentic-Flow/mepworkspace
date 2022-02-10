import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CanvasManager } from '@hcworkspace/shared/canvas-framework/util';
import { Annotation, DrawingCompareConfig, ManualAlignStep, TransformValues } from '@hcworkspace/shared/annotations/model';
import { CanvasCommand } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';

@Component({
  selector: 'mep-compare-drawings-base',
  templateUrl: './compare-drawings-base.component.html',
  styleUrls: ['./compare-drawings-base.component.scss']
})
export class CompareDrawingsBaseComponent implements OnInit, AfterViewInit {

  @Output() deactivateDrawingCompareMode = new EventEmitter<any>();

  @Input() drawingCompareConfig: DrawingCompareConfig;

  revisedImageTransformValues: TransformValues;
  activeCommand: CanvasCommand = null;
  manualAlignStep1Annotations: Annotation[] = [];
  manualAlignStep2Annotations: Annotation[] = [];
  isInManualAlignMode = false;
  manualAlignStep: ManualAlignStep = null;
  isNextBtnEnabledStep1 = false;
  isNextBtnEnabledStep2 = false;
  isManualAlignmentEnded = false;

  constructor(
    private canvasManager: CanvasManager,
    private annotationsFacade: AnnotationsFacade,
    private toolsProvider: ToolsProvider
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
  }

  ngAfterViewInit() {
    this.canvasManager.loadDrawingsForCompare(this.drawingCompareConfig, this.revisedImageTransformValues);
  }

  onDeactivateDrawingCompareMode(): void {
    this.deactivateDrawingCompareMode.emit();
  }

  onActivateManualAlignMode() {
    this.isInManualAlignMode = true;
    this.manualAlignStep = ManualAlignStep.step1;
    // Setting isInManualAlignMode hides the toolbar but also changes size of the canvas. Need to wait for canvas component onCanvasResize() to run.
    setTimeout(() => this.canvasManager.activateManualAlignmentMode(), 150);
    this.onToolSelected(this.toolsProvider.manualDrawingAlign);
  }

  onActivateStep2ManualAlignMode() {
    this.manualAlignStep = ManualAlignStep.step2;
    this.canvasManager.activateStep2ManualAlignmentMode();
  }

  onRunManualAlignment(): void {
    this.isInManualAlignMode = false;
    this.isManualAlignmentEnded = true;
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
      if (this.manualAlignStep === ManualAlignStep.step1) {
        this.manualAlignStep1Annotations = event.data.currentRun || [];
        this.isNextBtnEnabledStep1 = this.manualAlignStep1Annotations.length === 2;
      }
      if (this.manualAlignStep === ManualAlignStep.step2) {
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
    this.canvasManager.setManualAlignStep(null);
  }

}
