import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingCompareMode } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { ManualAlignStep } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { map } from 'rxjs';

@Component({
  selector: 'mep-compare-drawings-toolbar',
  templateUrl: './compare-drawings-toolbar.component.html',
  styleUrls: ['./compare-drawings-toolbar.component.scss'],
})
export class CompareDrawingsToolbarComponent {
  @Input() drawingCompareMode: DrawingCompareMode;
  @Input() isInManualAlignMode: boolean;
  @Input() manualAlignStep: ManualAlignStep;
  @Input() isNextBtnDisabled: boolean;
  @Input() canCopyAllAnnotations: boolean;

  @Output() cancelDrawingCompareMode = new EventEmitter<void>();
  @Output() activateManualAlignMode = new EventEmitter<void>();
  @Output() manualAlignCancel = new EventEmitter<void>();
  @Output() manualAlignNext = new EventEmitter<void>();
  @Output() copyAllAnnotations = new EventEmitter<void>();
  @Output() saveOverlay = new EventEmitter<void>();
  @Output() realignDrawingOverlay = new EventEmitter<void>();

  readonly originalDrawingName = this.drawingCompareFacade.drawingCompareConfig().originalDrawing.name;
  readonly revisedDrawingName = this.drawingCompareFacade.drawingCompareConfig().revisedDrawing.name;
  readonly isInRealignMode = this.drawingCompareFacade.drawingCompareConfig()?.realignMode;

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private drawingCompareFacade: DrawingCompareFacade
  ) {}

  DrawingCompareMode: any = DrawingCompareMode;
  isAutoAlignComplete$ = this.annotationsFacade.isAutoAlignComplete$;

  get showCopyAllAnnotationsButton() {
    return !this.isInManualAlignMode && !this.isInRealignMode && this.canCopyAllAnnotations
  }

  get showSaveOverlayButton() {
    return !this.isInManualAlignMode && !this.isInRealignMode;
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
    this.manualAlignNext.emit();
  }

  beginManualAlignment(): void {
    this.activateManualAlignMode.emit();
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
