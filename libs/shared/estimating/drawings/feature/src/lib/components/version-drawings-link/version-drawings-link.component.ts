import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-version-drawings-link',
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
})
export class VersionDrawingsLinkComponent {
  @Input() drawings: Drawing[] = [];
  @Output() close = new EventEmitter();
  @Input() selectedDrawings: Drawing[]; 

  selectedDrawing: Drawing;
  drawingsSelectedQuantity: string;
  drawingsSelectedOfQuantity: string;

  constructor() {
    //NOTE: TODO Placeholder for the selected number of drawings
    this.drawingsSelectedQuantity = "1";
    this.drawingsSelectedOfQuantity = "10";
  }

  cancelClicked() {
    this.close.emit();
  }

  onDrawingSelected(drawingId: string) {
    this.selectedDrawing = this.drawings.find(d => d.id === drawingId)
  }
}
