import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-direct-costs-panel',
  templateUrl: './direct-costs-panel.component.html',
  styleUrls: ['./direct-costs-panel.component.scss'],
})
export class DirectCostsPanelComponent implements OnInit {
  @Input() isPanelOpened: boolean;
  @Output() closeDirectCostsPanel = new EventEmitter<any>();

  isFormSubmitted = false;

  constructor() {}

  ngOnInit(): void {}

  onClosePanel() {
    this.closeDirectCostsPanel.emit('close');
  }

  onSubmit() {
    this.isFormSubmitted = true;
  }
}
