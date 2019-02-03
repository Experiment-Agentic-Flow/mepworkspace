import { SystemViewModel } from './../../models/picklist.model';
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
@Input() system: SystemViewModel
@Output() selectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
@Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
@Output() saveSystemWithPicklist: EventEmitter<SystemViewModel> = new EventEmitter();

addPicklistVisible: boolean;

newPicklist: PickListViewModel = {
  id: null,
  context: 'SEED',//todo: need to look at item module and use the determime seed or tenant
  name: null,
  imageBase64: null,
  estimateId:  null,
  parts: null,
  update: true, // used in app to indicate if this object is in update mode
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

   // for debugging/testing
   // const myPicklist = this.picklists;
   // this.system.pickLists.length=0;
  }
  
  selectParts(picklist: PickListViewModel){
    this.selectedPicklist.emit(picklist);
  }

  navigateManageParts(){
    this.backButtonClicked.emit(true);
  }

  showFormAddNewPicklist(){
  this.addPicklistVisible=true;
}

  onFormSubmit(){
    // const sysCat: SystemCategory = { configurematerialview: null, configureitemview: null };
    // sysCat.configurematerialview = this.newSystemMaterial;
    // sysCat.configureitemview = null;
    // this.saveSystemMaterial.emit(sysCat);
    // this.newSystemForm.instance.resetValues();
    // this.popupVisible = false;

    this.system.pickLists.unshift(this.newPicklist);
    this.saveSystemWithPicklist.emit(this.system);
    this.addPicklistVisible=false;
    //do we need to reset the form..maybe we can since it's a create vs edit
  }

  validateCallBackPicklistNotTaken(){

  }

  onCancel(){
    this.addPicklistVisible=false;
  }
}
