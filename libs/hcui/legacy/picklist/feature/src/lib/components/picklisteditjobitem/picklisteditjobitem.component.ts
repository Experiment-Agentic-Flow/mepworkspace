import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PickListSetupViewModel, SystemSetupViewModel } from '@hcworkspace/hcui/legacy/picklist/data-access';

@Component({
  selector: 'mep-picklisteditjobitem',
  templateUrl: './picklisteditjobitem.component.html',
  styleUrls: ['./picklisteditjobitem.component.scss'],
})
export class PicklisteditjobitemComponent implements OnInit {
  @Input() picklistsForEstimate: PickListSetupViewModel[]; //for textboxes
  @Input() selectedSystem: SystemSetupViewModel;

  @Output() removePicklistSelected: EventEmitter<string> = new EventEmitter();
  constructor() {
    this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this);
  }

  ngOnInit() {}

  removePicklist(index) {
    this.removePicklistSelected.emit(index);
  }

  validateCallBackPicklistNotTaken(e) {
    e.isValid = false;
    const recFound = this.picklistsForEstimate.findIndex(
      (x) => x.name.toLowerCase().trim() === e.value.toLowerCase().trim() && x.id !== null
    );
    if (recFound === -1) {
      e.isValid = true;
    }
    return e.isValid;
  }
}
