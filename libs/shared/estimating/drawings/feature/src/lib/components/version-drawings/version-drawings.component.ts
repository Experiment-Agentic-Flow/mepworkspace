import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-version-drawings',
  templateUrl: './version-drawings.component.html',
  styleUrls: ['./version-drawings.component.scss'],
})
export class VersionDrawingsComponent {
  @Output() close = new EventEmitter();
  @Output() continueToLink = new EventEmitter();

  drawingsSelectedQuantity: string;

  constructor() {
    //NOTE: TODO Placeholder for the selected number of drawings
    this.drawingsSelectedQuantity = "10";
  }

  cancelClicked() {
    this.close.emit();
  }

  continueClicked() {
    this.continueToLink.emit();
  }
}
