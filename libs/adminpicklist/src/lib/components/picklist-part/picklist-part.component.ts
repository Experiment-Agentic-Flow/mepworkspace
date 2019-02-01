import { PickListViewModel } from './../../models/picklist.model';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SystemViewModel } from '../../models/picklist.model';
import { Fitting } from '@hcworkspace/persist';

@Component({
  selector: 'mep-picklist-part',
  templateUrl: './picklist-part.component.html',
  styleUrls: ['./picklist-part.component.scss']
})
export class PicklistPartComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  
 selectedPicklist: PickListViewModel;
 showManagedParts: boolean;
  constructor() { }

  ngOnInit() {
  }

  onSelectedPicklist(e) {
    this.selectedPicklist = e;
    this.showManagedParts = true;
  }

  onBackButtonClicked(e){
    this.backButtonClicked.emit(true);
  }
}
