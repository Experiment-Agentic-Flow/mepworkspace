import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-compare-drawings-toolbar',
  templateUrl: './compare-drawings-toolbar.component.html',
  styleUrls: ['./compare-drawings-toolbar.component.scss']
})
export class CompareDrawingsToolbarComponent implements OnInit {

  @Input() originalDrawingName: string;
  @Input() revisedDrawingName: string;
  @Input() manualAlignmentComplete: boolean; 

  @Output() deactivateDrawingCompareMode = new EventEmitter<any>();
  @Output() activateManualAlignMode = new EventEmitter<any>();

  drawingNamesText: string;

  ngOnInit() {
    if (this.originalDrawingName && this.revisedDrawingName) {
      this.drawingNamesText = `${this.originalDrawingName} vs. ${this.revisedDrawingName}`;
    }
  }

  cancelDrawingCompare(): void {
    this.deactivateDrawingCompareMode.emit();
  }

  beginManualAlignment(): void {
    this.activateManualAlignMode.emit();
  }

}
