import { SystemViewModel, Part } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Fitting, PickListViewModel } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';

class PicklistData implements PickListViewModel {
  id: string;
  context: string;
  name: string;
  imageBase64: string;
  estimateId: string;
  parts: Part[];
  used: boolean;
  createdDate: Date | string | null;
  modifiedDate: Date | string | null;
}
@Component({
  selector: 'mep-manage-picklist',
  templateUrl: './manage-picklist.component.html',
  styleUrls: ['./manage-picklist.component.scss']
})
export class ManagePicklistComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  @Output() selectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<SystemViewModel> = new EventEmitter();
  @ViewChild(DxFormComponent) newPicklistForm: DxFormComponent;
  addPicklistPopupVisible: boolean;
  importPicklistPopupVisible: boolean;
  picklistItem = { id: '', name: '' };
  newPicklist: PickListViewModel = {
    id: null,
    context: 'SEED',//todo: need to look at item module and use the determime seed or tenant
    name: null,
    used: false,
    imageBase64: null,
    estimateId: null,
    parts: null,
    // update: true, // used in app to indicate if this object is in update mode
    createdDate: null,
    modifiedDate: null
  }

  buttonOptionsCreateNewPicklist: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnSaveNewPicklist" },
    width: '100px'
  };

  constructor(public sanitizer: DomSanitizer) { }
  picklistsForSystem: PickListViewModel[];
  ngOnInit() {
    this.picklistsForSystem = this.system.pickLists;
     
    //filter out the picklists that roll up the selected system
    //as they are not valid candidates
    this.system.pickLists.forEach(systemPickListRecs=>{
      this.allpicklists = this.allpicklists.filter(pl=>pl.id !== systemPickListRecs.id)
    });

    // for debugging/testing
    const myPicklist = this.allpicklists;
    // this.system.pickLists.length=0;
  }

  selectParts(picklist: PickListViewModel) {
    this.selectedPicklist.emit(picklist);
  }

  navigateManageParts() {
    this.backButtonClicked.emit(true);
  }

  onFormSubmit(e) {
    const data: PicklistData = new PicklistData();
    data.name = this.newPicklist.name; //picklistname
    data.context = 'SEED';
    this.newPicklistForm.instance.resetValues(); //clear form for next time around
    this.addPicklistPopupVisible = false;
    this.system.pickLists.unshift(data);
    this.saveSystemWithPicklist.emit(this.system);  
  }




  validateCallBackPicklistNotTaken(e) {
    //todo: plumb this
    return true;
  }

  // onCancel() {
  //   this.addPicklistPopupVisible = false;
  // }

  onExistingPicklistFormSubmit(e) {
    const formVals = this.picklistItem;
    const picklistToImport = this.allpicklists.find(importPickList=>importPickList.id === this.picklistItem.id); //this should get the parts along with it or do we explicitly have to grab them
    //and attribute them to our pickLists
    this.system.pickLists.push(picklistToImport);
    this.saveSystemWithPicklist.emit(this.system);
    this.importPicklistPopupVisible=false;
  }
}
