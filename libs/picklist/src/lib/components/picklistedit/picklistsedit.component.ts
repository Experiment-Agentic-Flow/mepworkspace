import { PickListSetupViewModel } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-picklistedit',
  templateUrl: './picklistedit.component.html',
  styleUrls: ['./picklistedit.component.scss']
})
export class PicklisteditComponent implements OnInit {
  @Input() tenantPicklistsForEstimate: Observable<PickListSetupViewModel[]>; //for dropdowns
  @Input() selectedPicklistId: string;
  @Input() used: boolean;
  @Input() beforeSavingPicklist: (picklistId: string) => boolean;
  @Output() removePicklistSelected: EventEmitter<string> = new EventEmitter();
  @Output() picklistSelectedChanged: EventEmitter<PickListSetupViewModel> = new EventEmitter();
  constructor(public sanitizer: DomSanitizer) { this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this); }

  ngOnInit() {
    //const tenantPicklistsForEstimatevar = this.tenantPicklistsForEstimate;
  }

  removePicklist(e) {
    this.removePicklistSelected.emit(e);
  }

  onPicklistChanged(e) {
    this.picklistSelectedChanged.emit(e);
  }

  validateCallBackPicklistNotTaken(e) {
    const result = this.beforeSavingPicklist(e.value);
    e.isValid = result;
    return e.isValid;
  }
}
