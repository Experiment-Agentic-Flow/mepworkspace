import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'view-popup',
  templateUrl: './view-popup.component.html',
  styleUrls: ['./view-popup.component.css']
})
export class ViewPopupComponent {
  @Output() close = new EventEmitter();

  onClick(event: MouseEvent) {
    this.close.emit()
  }
}