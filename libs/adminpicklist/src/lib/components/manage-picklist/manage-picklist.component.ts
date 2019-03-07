import { SystemViewModel, Hardware, ItemService, ContextSetting } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PickListViewModel } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';


class PicklistData implements PickListViewModel {
  id: string;
  context: ContextSetting;
  name: string;
  used: boolean;
  imageBase64: string;
  estimateId: string;
  parts: Hardware[];
  systems: string[];
  createdDate: Date | string | null;
  modifiedDate: Date | string | null;
  jobItem: boolean;
}
@Component({
  selector: 'mep-manage-picklist',
  templateUrl: './manage-picklist.component.html',
  styleUrls: ['./manage-picklist.component.scss']
})
export class ManagePicklistComponent implements OnInit {
  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  @Output() picklistNameUniqueEmit: EventEmitter<{ picklistName: string, id: string, systemId: string }> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @ViewChild(DxFormComponent) newPicklistForm: DxFormComponent;
  @ViewChild(DxFormComponent) importPicklistForm: DxFormComponent;
  pickListUniqueModel = { picklistName: '', id: '', systemId: '' };
  addPicklistPopupVisible: boolean;
  importPicklistPopupVisible: boolean;
  picklistsForImport: PickListViewModel[];
  picklistsForSystem: PickListViewModel[];
  picklistItem = { id: null, name: null };
  newPicklist: PickListViewModel = {
    id: null,
    context: ContextSetting.Seed,//'SEED',//todo: need to look at item module and use the determime seed or tenant
    name: null,
    used: false,
    imageBase64: null,
    estimateId: null,
    parts: null,
    systems: null,
    createdDate: null,
    modifiedDate: null,
    jobItem: false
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
  selectedPicklist: PickListViewModel;
  constructor(public sanitizer: DomSanitizer, private picklistService: ItemService) {
    this.initSystemUpdate = this.initSystemUpdate.bind(this);
    this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this);
  }

  ngOnInit() {
    this.initSystemUpdate();
    this.initPicklistDeleted();
    //get the picklists that are found for the selected system

    if (this.allpicklists) {
      this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);//this.system.pickLists;

      //get the picklist that don't already roll to the selected system and match selected system.jobItem boolean
      //so we don't mix jobitem true/false within a system
      this.picklistsForImport = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) === -1 && x.jobItem === this.system.jobItem);
    }
  }

  //make sure we get the parts as they are added to picklists
  initSystemUpdate() {
    this.picklistService.onPicklistToUpdate.subscribe(picklist => {
      if (picklist) {
        this.selectedPicklist = picklist;
        this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);//this.system.pickLists;
      }
    });
  }

 //beh subject that wakes up when picklist is deleted
 initPicklistDeleted(){
  this.picklistService.onPicklistToDelete.subscribe(picklist => {
    if (picklist) {
      //if  picklist has been deleted from a system (in manageparts component), ensure
      //the list of picklists here reflects this picklist as no long rolling up to the system
      const systemIndexInPicklist = this.selectedPicklist.systems.indexOf(this.system.id);
      if (systemIndexInPicklist === -1) {
        //remove picklists that don't have the selected system in their system's collection
        this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);
        this.picklistsForImport.push(picklist);//make it available for import immediately
      }
    }
  });
  }

  selectParts(picklist: PickListViewModel) {
    picklist = this.allpicklists.find(x => x.name === picklist.name);
    this.allpicklists.forEach(x => {
      if (x.id === picklist.id) {
        if (picklist.parts.length > 0) {
          picklist.parts = x.parts;
        }
      }
    });

    this.selectedPicklistEmit.emit(picklist);

  }

  navigateManageParts(e) {
    this.backButtonClicked.emit(true);
  }

  onFormSubmit(e) {
    const data: PicklistData = new PicklistData();
    data.name = this.newPicklist.name; //picklistname
    data.context = ContextSetting.Seed;
    this.newPicklistForm.instance.resetValues(); //clear form for next time around
    this.addPicklistPopupVisible = false;
    //from ui, when you add a picklist, you have to add the systemid to the picklists>systems string array
    //so create a new picklist and put the system.id in the picklist.systems array

    const stringOfSystem: string[] = [];
    stringOfSystem.push(this.system.id);
    const newPicklist: PickListViewModel = {
      id: null,
      context: data.context,
      name: data.name,
      used: false,
      imageBase64: null,
      estimateId: null,
      parts: null,
      systems: stringOfSystem,
      createdDate: null,
      modifiedDate: null,
      jobItem: this.system.jobItem ? true : false
    }

    //for saving new back to database
    this.saveSystemWithPicklist.emit(newPicklist);
    this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1)
  }

  validateCallBackPicklistNotTaken(e) {
    let result: boolean;
    this.pickListUniqueModel = { picklistName: e.value, id: this.newPicklist.id, systemId: this.system.id };
    this.picklistNameUniqueEmit.emit(this.pickListUniqueModel);
    this.picklistService.onPicklistNameUnique.subscribe(picklist => {
      result = picklist;
      e.isValid = result;
    });
    return e.isValid;
  }

  onCancel(e) {
    this.newPicklistForm.instance.resetValues();
    this.addPicklistPopupVisible = false;
  }

  onCancelImport(e) {
    this.importPicklistForm.instance.resetValues();
    this.importPicklistPopupVisible = false;
  }

  //for importing a picklist
  onExistingPicklistFormSubmit(e) {

    //best way to handle is opposite of what we do for delete..add the 
    //selected system.id to the picklist's (which was  selected from the import picklist dropdown) 
    //system string array
    const picklistToImport = this.allpicklists.find(importPickList => importPickList.id === this.picklistItem.id); //this will get the parts collection already belonging to the system
    //for saving new back to database
    picklistToImport.systems.push(this.system.id);
    this.saveSystemWithPicklist.emit(picklistToImport);
    this.importPicklistPopupVisible = false;


    


  }


}
