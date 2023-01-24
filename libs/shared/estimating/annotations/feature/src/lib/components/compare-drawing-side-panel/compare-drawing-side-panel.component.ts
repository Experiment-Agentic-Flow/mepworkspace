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
  savedOverlays = [
    {id: "1", name: "Test 1", useAsBackground: false},
    {id: "2", name: "Test 2", useAsBackground: false},
    {id: "3", name: "Test 3", useAsBackground: false},
    {id: "4", name: "Test 4", useAsBackground: false}

  ];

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
