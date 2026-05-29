import { Component, EventEmitter, Input, Output, Signal } from '@angular/core';
import { DrawingCompareFacade } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { DrawingCompareContextType } from '@hcworkspace/shared/estimating/drawing-compare/model';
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
  @Output() manualAlignComplete = new EventEmitter<void>();
 

  readonly drawingCompareConfig = this.drawingCompareFacade.drawingCompareConfig;
  readonly DrawingCompareContextType = DrawingCompareContextType;
  readonly drawingCompareActiveContext = this.drawingCompareFacade.activeContext;

  constructor(
    private drawingCompareFacade: DrawingCompareFacade,
  ) {}

  isAutoAlignComplete$ = this.drawingCompareFacade.isAutoAlignComplete$;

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

  onManualAlignDoneClicked(): void {
    this.manualAlignComplete.emit();
  }

  beginManualAlignment(): void {
    this.drawingCompareFacade.startManualAlignment();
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
