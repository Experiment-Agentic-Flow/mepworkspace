import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Fitting, PickListViewModel, SystemViewModel, ManufacturerViewModel } from '@hcworkspace/persist';
import { AddPartModel } from '../../model/addPart.model';

@Component({
  selector: 'mep-picklist-part',
  templateUrl: './picklist-part.component.html',
  styleUrls: ['./picklist-part.component.scss']
})
export class PicklistPartComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<SystemViewModel> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
 selectedPicklist: PickListViewModel;
 showManagedParts: boolean;
 fittings: Fitting[];
 udpatedSystem: SystemViewModel;
  constructor() { }

  ngOnInit() {


  }
  
  //this metthod may be garbage..not doing anything
  onSelectedPicklist(e) {
    this.selectedPicklist = e;
    this.selectedPicklistEmit.emit(this.selectedPicklist);
    this.showManagedParts = true;//do we even need this? can show always even if empty
  }

  onBackButtonClicked(e){
    this.backButtonClicked.emit(true);
  }

  onSaveSystemWithPicklist(e){
    this.saveSystemWithPicklist.emit(e);
  }

  onAddNewBDItem(e){
    this.addNewBDItem.emit(e);
  }
 
}
