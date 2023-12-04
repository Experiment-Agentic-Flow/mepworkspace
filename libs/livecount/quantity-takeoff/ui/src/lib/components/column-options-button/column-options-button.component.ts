import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-column-options-button',
  templateUrl: './column-options-button.component.html',
  styleUrls: ['./column-options-button.component.scss'],
})
export class ColumnOptionsButtonComponent {

  @Output() columnOptionsPanelClosed = new EventEmitter<void>();
  showColumnOptionsModal = false;

  constructor(){}

  showColumnOptionsPopup() {
    this.showColumnOptionsModal = true;
  }

  onColumnOptionsPanelClose(){
    this.showColumnOptionsModal = false;
  }
}
