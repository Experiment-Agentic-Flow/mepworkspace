import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-version-drawings-link',
  templateUrl: './version-drawings-link.component.html',
  styleUrls: ['./version-drawings-link.component.scss'],
})
export class VersionDrawingsLinkComponent {
  @Output() close = new EventEmitter();
  @Input() selectedDrawings: Drawing[]; 

  workFlowStep = 0;
  drawingsSelectedQuantity: string;

  constructor() {
    //NOTE: TODO Placeholder for the selected number of drawings
    this.drawingsSelectedQuantity = "10";
  }

  cancelClicked() {
    this.close.emit();
  }
}
