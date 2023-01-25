import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-drawing-compare-side-panel',
  templateUrl: './compare-drawing-side-panel.component.html',
  styleUrls: ['./compare-drawing-side-panel.component.scss'],
})
export class DrawingCompareSidePanelComponent implements OnInit, OnDestroy {
  @Input() isOpen: boolean;

  @Output() drawingComparePanelCancelled = new EventEmitter();
  @Output() compareDrawingClicked = new EventEmitter();

  private readonly unsubscribe = new Subject();
  savedOverlays = false;

  constructor() {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onPanelClosed() {
    this.drawingComparePanelCancelled.emit();
  }

  onCompareDrawingsButtonClicked() {
    this.compareDrawingClicked.emit();
  }
}
