import { Component, EventEmitter, Input, Output, Signal } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../drawing-compare-flags';

@Component({
  selector: 'mep-compare-drawings-toolbar',
  templateUrl: './compare-drawings-toolbar.component.html',
  styleUrls: ['./compare-drawings-toolbar.component.scss'],
  standalone: false
})
export class CompareDrawingsToolbarComponent {
  @Input() isInManualAlignMode: boolean;
  @Input() isNextBtnDisabled: boolean;
  @Input() canCopyAllAnnotations: boolean;

  @Output() cancelDrawingCompareMode = new EventEmitter<void>();
  @Output() manualAlignCancel = new EventEmitter<void>();
  @Output() copyAllAnnotations = new EventEmitter<void>();
  @Output() saveOverlay = new EventEmitter<void>();
  @Output() realignDrawingOverlay = new EventEmitter<void>();
  @Output() manualAlignDone = new EventEmitter<void>();
 

  readonly drawingCompareConfig = this.drawingCompareFacade.drawingCompareConfig;
  readonly DrawingCompareContextType = DrawingCompareContextType;
  readonly drawingCompareActiveContext = this.drawingCompareFacade.activeContext;
  readonly newManualDrawingAlignmentEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_LC_2DCanvas_ManualDrawingAlignment);
  readonly manualAlignmentInProgress = this.drawingCompareFacade.manualAlignmentInProgress;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingCompareFacade: DrawingCompareFacade,
    private featureFlagsApi: FeatureFlagsApi
  ) {}

  isAutoAlignComplete$ = this.annotationsFacade.isAutoAlignComplete$;

  get showCopyAllAnnotationsButton() {
    return !this.isInManualAlignMode && !this.drawingCompareConfig().realignMode && this.canCopyAllAnnotations;
  }

  get showSaveOverlayButton() {
    return !this.isInManualAlignMode && !this.drawingCompareConfig().realignMode;
  }

  get saveOverlayButtonIsPrimary() {
    return this.showSaveOverlayButton && !this.showCopyAllAnnotationsButton;
  }

  onCancel(): void {
    if (this.isInManualAlignMode) {
      this.manualAlignCancel.emit();
    } else {
      this.cancelDrawingCompareMode.emit();
    }
  }

  onExit(): void {
    this.cancelDrawingCompareMode.emit();
  }

  onManualAlignNext(): void {
    if (this.drawingCompareActiveContext().type === DrawingCompareContextType.AlignmentManualStep1) {
      this.drawingCompareFacade.manualAlignStep2();
    } else {
      this.drawingCompareFacade.closeContext();
    }
  }

   onManualAlignDone(): void {
    this.manualAlignDone.emit();
  }

  beginManualAlignment(): void {
     if (!this.newManualDrawingAlignmentEnabled()){
      this.drawingCompareFacade.manualAlignStep1();
    } else {
      this.drawingCompareFacade.startManualAlignment();
    }
  }

  onCopyAllAnnotations() {
    this.copyAllAnnotations.emit();
  }

  onSaveOverlay() {
    this.saveOverlay.emit();
  }

  onRealignDrawingOverlay() {
    this.realignDrawingOverlay.emit();
  }
}
