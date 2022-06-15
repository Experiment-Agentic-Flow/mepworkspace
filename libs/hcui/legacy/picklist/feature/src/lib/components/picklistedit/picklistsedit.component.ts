import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PickListSetupViewModel } from '@hcworkspace/hcui/legacy/picklist/data-access';

@Component({
  selector: 'mep-picklistedit',
  templateUrl: './picklistedit.component.html',
  styleUrls: ['./picklistedit.component.scss'],
})
export class PicklisteditComponent implements OnInit {
  @Input() tenantPicklistsForEstimate: PickListSetupViewModel[];
  @Input() selectedPicklistId: string;
  @Input() used: boolean;
  @Input() beforeSavingPicklist: (picklistId: string) => boolean;
  @Output() removePicklistSelected: EventEmitter<string> = new EventEmitter();
  @Output() picklistSelectedChanged: EventEmitter<PickListSetupViewModel> = new EventEmitter();

  constructor() {
    this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this);
  }

  ngOnInit() {}

  removePicklist(e) {
    this.removePicklistSelected.emit(e);
  }

  onPicklistChanged(e) {
    const copyPicklistIndex = this.tenantPicklistsForEstimate.findIndex((x) => x.id === e.id);
    this.picklistSelectedChanged.emit(this.tenantPicklistsForEstimate[copyPicklistIndex]);
  }

  validateCallBackPicklistNotTaken(e) {
    e.isValid = true;
    if (this.beforeSavingPicklist) {
      const result = this.beforeSavingPicklist(e.value);
      e.isValid = result;
    }
    return e.isValid;
  }
}
