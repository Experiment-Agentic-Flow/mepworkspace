import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-procurement-lists-panel',
  templateUrl: './procurement-lists-panel.component.html',
  styleUrls: ['./procurement-lists-panel.component.scss']
})
export class ProcurementListsPanelComponent {

  @Input() isPanelOpen: boolean;
  @Output() public closeProcurementListsPanel = new EventEmitter<any>();

  constructor() { }

  onClosePanel() {
    this.closeProcurementListsPanel.emit('close');
  }

}
