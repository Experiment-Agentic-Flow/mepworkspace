import { SystemViewModel, Hardware, ItemService } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Fitting, PickListViewModel } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';

class PicklistData implements PickListViewModel {
  id: string;
  context: string;
  name: string;
  used: boolean;
  imageBase64: string;
  estimateId: string;
  parts: Hardware[];
  systems: string[];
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
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickListViewModel[]> = new EventEmitter();
  @ViewChild(DxFormComponent) newPicklistForm: DxFormComponent;
  addPicklistPopupVisible: boolean;
  importPicklistPopupVisible: boolean;
  systempicklists: PickListViewModel[];
  picklistsForImport: PickListViewModel[];
  picklistsForSystem: PickListViewModel[];
  picklistItem = { id: null, name: null };
  newPicklist: PickListViewModel = {
    id: null,
    context: 'SEED',//todo: need to look at item module and use the determime seed or tenant
    name: null,
    used: false,
    imageBase64: null,
    estimateId: null,
    parts: null,
    systems: null,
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

  buttonOptionsImportNewPicklist: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnImportNewPicklist" },
    width: '100px'
  };
  constructor(public sanitizer: DomSanitizer, private picklistService: ItemService) { this.initSystemUpdate = this.initSystemUpdate.bind(this); }

  ngOnInit() {

    this.initSystemUpdate();
    // for debugging/testing
    //const myPicklist = this.allpicklists;
    //get the picklists that are found for the selected system
    this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);//this.system.pickLists;

    //filter out the picklists that roll up the selected system
    //as they are not valid candidates
    // this.allpicklists.forEach(systemPickListRecs=>{
    //   this.allpicklists = this.allpicklists.filter(pl=>pl.id !== systemPickListRecs.id)
    // });

    //get the picklist that don't already roll to the selected system
    this.picklistsForImport = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) === -1);
  }

  //make sure we get the parts as they are added to picklists
  initSystemUpdate() {
    this.picklistService.onPicklistToUpdate.subscribe(picklist => {
      if (picklist) {
        if (picklist) {
          this.picklistsForSystem.forEach(x => {
            if (x.name === picklist.name && x.id === null) { //todo: gotta do better than name here but it's not avialalbe yet
              x.parts = picklist.parts;
            }
          });
        }
      }
    });
  }


  selectParts(picklist: PickListViewModel) {
    this.selectedPicklistEmit.emit(picklist);
  }

  navigateManageParts(e) {
    this.backButtonClicked.emit(true);
  }

  onFormSubmit(e) {
    const data: PicklistData = new PicklistData();
    data.name = this.newPicklist.name; //picklistname
    data.context = 'SEED';
    this.newPicklistForm.instance.resetValues(); //clear form for next time around
    this.addPicklistPopupVisible = false;
    //from ui, when you add a picklist, you have to add the systemid to the picklists>systems string array
    //so create a new picklist and put the system.id in the picklist.systems array

    const stringOfSystem: string[] = [];
    stringOfSystem.push(this.system.id);
    const newPicklist: PickListViewModel = {
      id: null,
      context: 'SEED',
      name: data.name,
      used: false,
      imageBase64: null,
      estimateId: null,
      parts: null,
      systems: stringOfSystem,
      createdDate: null,
      modifiedDate: null
    }
    this.allpicklists.push(newPicklist); //for saving new back to database
    this.saveSystemWithPicklist.emit(this.allpicklists);
    this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1)
  }

  validateCallBackPicklistNotTaken(e) {
    //todo: plumb this
    return true;
  }


  onExistingPicklistFormSubmit(e) {
    //for debugging
    //const formVals = this.picklistItem;
    const picklistToImport = this.allpicklists.find(importPickList => importPickList.id === this.picklistItem.id); //this will get the parts collection already belonging to the system
    this.picklistsForSystem.push(picklistToImport);//for the UI to show
    this.allpicklists.push(picklistToImport); //for saving new back to database
    this.saveSystemWithPicklist.emit(this.allpicklists);
    this.importPicklistPopupVisible = false;
  }


}
