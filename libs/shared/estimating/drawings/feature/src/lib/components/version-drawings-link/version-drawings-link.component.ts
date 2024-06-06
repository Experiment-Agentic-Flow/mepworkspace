import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Drawing, LinkedDrawingItem } from '@hcworkspace/shared/estimating/drawings/model';
import { add } from 'date-fns';

@Component({
  selector: 'mep-version-drawings-link',
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
})
export class VersionDrawingsLinkComponent {
  @Output() close = new EventEmitter();
  @Input() selectedDrawings: Drawing[]; 
  
  selectedDrawing: Drawing;
  newDrawingSelected: Drawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;
  selectedLinkedDrawings: LinkedDrawingItem[] = [];

  constructor() {
    //NOTE: TODO Placeholder for the selected number of drawings
    this.drawingsSelectedQuantity = "1";
    this.drawingsSelectedOfQuantity = "10";
  }

  cancelClicked() {
    this.close.emit();
  }

  onDrawingSelected(e: Drawing) {
    this.selectedDrawing = e;
    this.addLinkedDrawingItem();
  }

  onNewDrawingSelected(e: Drawing) {
    this.newDrawingSelected = e;
    this.addLinkedDrawingItem();
  }

  addLinkedDrawingItem(){
    if (this.selectedDrawing && this.newDrawingSelected) {
      this.selectedLinkedDrawings.push({
        currentDrawing: this.selectedDrawing,
        newDrawing: this.newDrawingSelected,
      });
      this.selectedDrawing = null;
      this.newDrawingSelected = null;
    }
  }
}
