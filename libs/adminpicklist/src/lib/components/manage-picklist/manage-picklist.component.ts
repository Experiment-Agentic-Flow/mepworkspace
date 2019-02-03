import { SystemViewModel, Part } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Fitting, PickListViewModel } from '@hcworkspace/persist';

class PicklistData implements PickListViewModel {
    id: string;
    context: string;
    name: string;
    imageBase64: string;
    estimateId: string;
    parts: Part[];
    //update: boolean; // used in app to indicate if this object is in update mode
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
}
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

addPicklistPopupVisible: boolean;

newPicklist: PickListViewModel = {
  id: null,
  context: 'SEED',//todo: need to look at item module and use the determime seed or tenant
  name: null,
  used: false,
  imageBase64: null,
  estimateId:  null,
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

  onFormSubmit(e){
    // const sysCat: SystemCategory = { configurematerialview: null, configureitemview: null };
    // sysCat.configurematerialview = this.newSystemMaterial;
    // sysCat.configureitemview = null;
    // this.saveSystemMaterial.emit(sysCat);
    // this.newSystemForm.instance.resetValues();
    // this.popupVisible = false;

    const data: PicklistData = new PicklistData();
    data.name =  this.newPicklist.name; //picklistname
    data.context = 'SEED';
    this.newPicklist.name = ''; //clear from for next time around..maybe better to use form.reset()
    this.addPicklistPopupVisible=false;
    this.system.pickLists.unshift(data);
    this.saveSystemWithPicklist.emit(this.system);
  
    //do we need to reset the form..maybe we can since it's a create vs edit
  }


 

  validateCallBackPicklistNotTaken(e){
    //todo: plumb this
   return true;
  }

  onCancel(){
    this.addPicklistPopupVisible=false;
  }
}
