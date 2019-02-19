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
  @Input() allpicklists: PickListViewModel[];
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickListViewModel[]> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() deleteSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() picklistNameUniqueEmit: EventEmitter<{picklistName: string, id: string}> = new EventEmitter();
  @Output() BDPartUniqueEmit: EventEmitter<{fittingEntryIdVal: string}> = new EventEmitter();

 selectedPicklist: PickListViewModel;
 showManagedParts: boolean;
 fittings: Fitting[];
 udpatedSystem: SystemViewModel;
  constructor() { }

  ngOnInit() {
    
    //for debugging
    //const picklists = this.allpicklists;
  }
  
  onSelectedPicklistEmit(e) {
    this.selectedPicklist = e;
    this.selectedPicklistEmit.emit(e);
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

  onEditSelectedPicklist(e: PickListViewModel)
  {
    this.editSelectedPicklist.emit(e);
  }

  onDeleteSelectedPicklist(e: PickListViewModel){
  this.deleteSelectedPicklist.emit(e);
  }

  onPicklistNameUniqueEmit(e)//pickListUniqueModel
  {
    this.picklistNameUniqueEmit.emit(e);
  }

  onBDPartUniqueEmit(e)//partUniqueModel
  {
    this.BDPartUniqueEmit.emit(e);
  }

}
