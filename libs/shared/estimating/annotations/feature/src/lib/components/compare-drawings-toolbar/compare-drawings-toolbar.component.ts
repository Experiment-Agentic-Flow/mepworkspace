import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DrawingCompareMode, ManualAlignStep } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-compare-drawings-toolbar',
  templateUrl: './compare-drawings-toolbar.component.html',
  styleUrls: ['./compare-drawings-toolbar.component.scss'],
})
export class CompareDrawingsToolbarComponent implements OnInit {
  @Input() originalDrawingName: string;
  @Input() revisedDrawingName: string;
  @Input() drawingCompareMode: DrawingCompareMode;
  @Input() isInManualAlignMode: boolean;
  @Input() manualAlignStep: ManualAlignStep;
  @Input() isNextBtnDisabled: boolean;
  @Input() showExitButton = false;
  @Input() saveOverlaysEnabled = false;

  @Output() cancelDrawingCompareMode = new EventEmitter<void>();

  @Output() activateManualAlignMode = new EventEmitter<void>();
  @Output() manualAlignCancel = new EventEmitter<void>();
  @Output() manualAlignNext = new EventEmitter<void>();
  @Output() copyAllAnnotations = new EventEmitter<void>();
  @Output() saveOverlay = new EventEmitter<void>();

  drawingNamesText: string;
  DrawingCompareMode: any = DrawingCompareMode;
  
  ngOnInit() {
    if (this.originalDrawingName && this.revisedDrawingName) {
      this.drawingNamesText = `${this.originalDrawingName} vs. ${this.revisedDrawingName}`;
    }
  }

  onCancel(): void {
    if (this.isInManualAlignMode) {
      this.manualAlignCancel.emit();
    }
    else {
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

  onSaveOverlay(){
    this.saveOverlay.emit();
  }
}
