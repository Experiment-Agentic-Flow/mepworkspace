import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-wbs-extended-selection',
  templateUrl: './wbs-extended-selection.component.html',
  styleUrls: ['./wbs-extended-selection.component.scss'],
})
export class WbsExtendedSelectionComponent implements OnInit {
  @Output() onManageWbsOptionClicked = new EventEmitter();
  constructor() {}

  ngOnInit(): void {}
  
  onManageWbsClicked() {
    this.onManageWbsOptionClicked.emit();
  }
}
