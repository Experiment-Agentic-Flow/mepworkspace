import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PickListSetupViewModel, SystemSetupViewModel } from '@hcworkspace/persist';

@Component({
  selector: 'mep-picklisteditjobitem',
  templateUrl: './picklisteditjobitem.component.html',
  styleUrls: ['./picklisteditjobitem.component.scss']
})
export class PicklisteditjobitemComponent implements OnInit {

  @Input() picklistsForEstimate: PickListSetupViewModel[]; //for textboxes
  @Input() selectedSystem: SystemSetupViewModel;
  // @Input() used: boolean;

  @Output() removePicklistSelected: EventEmitter<string> = new EventEmitter();
  constructor() { this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this); }

  ngOnInit() {

  }

  removePicklist(index) {
    this.removePicklistSelected.emit(index);
  }


  validateCallBackPicklistNotTaken(e) {
    const recFound = this.picklistsForEstimate.find(x => x.name.toLowerCase() === e.value.toLowerCase() && x.id !== null);
    recFound ? e.isValid = false: e.isValid = false;
    return e.isValid;
  }
}
