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

  @Output() cancelDrawingCompareMode = new EventEmitter<any>();
  @Output() activateManualAlignMode = new EventEmitter<any>();
  @Output() copyAllAnnotations = new EventEmitter<any>();

  drawingNamesText: string;
  DrawingCompareMode: any = DrawingCompareMode;

  ngOnInit() {
    if (this.originalDrawingName && this.revisedDrawingName) {
      this.drawingNamesText = `${this.originalDrawingName} vs. ${this.revisedDrawingName}`;
    }
  }

  cancelDrawingCompare(): void {
    this.cancelDrawingCompareMode.emit();
  }

  beginManualAlignment(): void {
    this.activateManualAlignMode.emit();
  }

  onCopyAllAnnotations() {
    this.copyAllAnnotations.emit();
  }
}
