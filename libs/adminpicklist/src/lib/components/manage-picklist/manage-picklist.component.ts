import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { PickListViewModel } from '../../models/picklist.model';
import { DomSanitizer } from '@angular/platform-browser';
import { Fitting } from '@hcworkspace/persist';

@Component({
  selector: 'mep-manage-picklist',
  templateUrl: './manage-picklist.component.html',
  styleUrls: ['./manage-picklist.component.scss']
})
export class ManagePicklistComponent implements OnInit {
@Input() picklists: PickListViewModel[];
@Output() selectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
@Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();

  constructor(public sanitizer: DomSanitizer) { }

  ngOnInit() {
  //const myPicklist = this.picklists;
  }
  
  selectParts(picklist: PickListViewModel){
    this.selectedPicklist.emit(picklist);
  }

  navigateManageParts(){
    this.backButtonClicked.emit(true);
  }
}
