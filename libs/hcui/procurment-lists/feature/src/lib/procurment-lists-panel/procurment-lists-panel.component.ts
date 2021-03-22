import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-procurment-lists-panel',
  templateUrl: './procurment-lists-panel.component.html',
  styleUrls: ['./procurment-lists-panel.component.scss']
})
export class ProcurmentListsPanelComponent {

  @Input() isPanelOpen: boolean;
  @Output() public closeProcurmentListsPanel = new EventEmitter<any>();

  constructor() { }

  onClosePanel() {
    this.closeProcurmentListsPanel.emit('close');
  }

}
