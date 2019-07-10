import { SystemViewModel, Hardware, ItemService, ContextSetting, MeasurementSystem, SystemOrder } from '@hcworkspace/persist';
import { Component, OnInit, Input, Output, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { PickListViewModel, PickListViewModelClass } from '@hcworkspace/persist';
import { DxFormComponent } from 'devextreme-angular';
import { takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

// class PicklistData implements PickListViewModel {
//   id: string;
//   context: ContextSetting;
//   name: string;
//   used: boolean;
//   imageBase64: string;
//   estimateId: string;
//   tid: string;
//   parts: Hardware[];
//   systemOrder: SystemOrder[];
//   createdDate: Date | string | null;
//   modifiedDate: Date | string | null;
//   jobItem: boolean;

// }
@Component({
  selector: 'mep-manage-picklist',
  templateUrl: './manage-picklist.component.html',
  styleUrls: ['./manage-picklist.component.scss']
})
export class ManagePicklistComponent implements OnInit, OnDestroy {
  @Input() system: SystemViewModel;
  @Input() allpicklists: PickListViewModel[];
  @Input() beforeSavingSystem: (systemName: string, id: string) => boolean;
  @Output() picklistNameUniqueEmit: EventEmitter<{ picklistName: string, id: string, systemId: string }> = new EventEmitter();
  @Output() selectedPicklistEmit: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() backButtonClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() saveSystemWithPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() editSingleSystem: EventEmitter<SystemViewModel> = new EventEmitter();
  @Output() reorderPicklists: EventEmitter<PickListViewModel[]> = new EventEmitter();
  @ViewChild(DxFormComponent) newPicklistForm: DxFormComponent;
  @ViewChild(DxFormComponent) importPicklistForm: DxFormComponent;
  pickListUniqueModel = { picklistName: '', id: '', systemId: '' };
  addPicklistPopupVisible: boolean;
  importPicklistPopupVisible: boolean;
  picklistsForImport: PickListViewModel[];
  picklistsForSystem: PickListViewModel[];
  picklistItem = { id: null, name: null };
  newPicklist: PickListViewModelClass;
  isEditSystemPopupVisible: boolean;
  alive = true;
  systemCopy: SystemViewModel;
  colorCopy: string;
  uoms: string[] = [...Object.values(MeasurementSystem)];
  selectedPicklist: PickListViewModel;
  picklistsDataSource: DataSource;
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

  buttonOptionsEditSystem: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnEditNewSystem" },
    width: '100px'
  };

  constructor(public sanitizer: DomSanitizer, private picklistService: ItemService) {
    this.initSystemUpdate = this.initSystemUpdate.bind(this);
    this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this);
    this.validateCallBackSystemNotTaken = this.validateCallBackSystemNotTaken.bind(this);
    this.itemReordered = this.itemReordered.bind(this);
  }

  ngOnInit() {
    this.systemCopy = { ...this.system };
    this.colorCopy = this.system.color;
    this.initSystemUpdate();
    this.initPicklistDeleted();
    //get the picklists that are found for the selected system

    if (this.allpicklists) {
      // MFW
      // this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);//this.system.pickLists;
      //this.picklistsForSystem = this.allpicklists.filter(x => x.systemOrder.filter(z => z.systemId === this.system.id));
      // this.picklistsForSystem = new Array<PickListViewModel>();
      // this.allpicklists.forEach(y => {
      //   if(y.systemOrder.find(z => z.systemId === this.system.id)) {
      //     this.picklistsForSystem.push(y);//devnote: todo: need to now put these in the order that corresponds to the systemOrder.order..find the index and push onto copy of this.picklistForSystem
      //   }
      // });

      //filters our allpicklists to just the ones that roll up to the system
      this.picklistsForSystem = this.allpicklists.filter(x => x.systemOrder.some(y => y.systemId === this.system.id));
      //we sort our picklists by the models systemOrder.sort
      this.picklistsForSystem.sort( (a, b) => this.compare(a, b) );
      //get the picklist that don't already roll to the selected system and match selected system.jobItem boolean
      //so we don't mix jobitem true/false within a system
       //this.picklistsForImport = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) === -1 && x.jobItem === this.system.jobItem);
       this.picklistsForImport = this.allpicklists.filter(x => x.systemOrder.some(z => z.systemId !== this.system.id && x.jobItem === this.system.jobItem));
      //this.picklistsForImport = this.allpicklists.filter(x => x.systemOrder.some(z => z.systemId === this.system.id && x.jobItem === this.system.jobItem));
    }
    this.setDataSource();

  }

  compare(a: PickListViewModel, b: PickListViewModel) {
    const targetA = a.systemOrder.find( x => x.systemId === this.system.id);
    const targetB = b.systemOrder.find( x => x.systemId === this.system.id);
    if (targetA.order < targetB.order) {
      return -1;
    }
    if (targetA.order > targetB.order) {
      return 1;
    }
    return 0;
  }
  setDataSource() {
    this.picklistsDataSource = new DataSource({
      store: new ArrayStore({
        data: this.picklistsForSystem
      }),
      sort: [
        { getter: "systemOrder.order", desc: false }
      ]
    });
  }

  //make sure we get the parts as they are added to picklists
  initSystemUpdate() {
    this.picklistService.onPicklistToUpdate.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      if (picklist) {
        this.selectedPicklist = picklist;
        //this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);
        //this.picklistsForSystem = this.allpicklists.filter(x => x.systemOrder.filter(z => z.systemId === this.system.id));
        this.picklistsForSystem = this.allpicklists.filter(x => x.systemOrder.some(y => y.systemId === this.system.id));
        this.setDataSource();
      }
    });
  }

  //beh subject that wakes up when picklist is deleted
  initPicklistDeleted() {
    this.picklistService.onPicklistToDelete.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      if (picklist) {
        const index = this.picklistsForSystem.findIndex(x => x.id === picklist.id);
        if (index !== -1) {
          //remove picklist  that was deleted
          this.picklistsForSystem.splice(index, 1);
          this.setDataSource();
          //make removed picklist available for import
          this.picklistsForImport.push(picklist);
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

  showAddPicklistPopup() {
    //from ui, when you add a picklist, you have to add the systemid to the picklists>systems string array
    //so create a new picklist and put the system.id in the picklist.systems array
    const systemOrders: SystemOrder[] = [];
    // const stringOfSystem: string[] = [];
    //stringOfSystem.push(this.system.id);
    systemOrders.push({ systemId: this.system.id });
    this.newPicklist = new PickListViewModelClass();
    //note: ContextSetting.Seed; was set in PickListViewModelClass constructor
    // this.newPicklist.systems = stringOfSystem;
    this.newPicklist.systemOrder = systemOrders;
    this.addPicklistPopupVisible = true;
  }

  onNewPicklistFormSubmit(e) {
    //for saving new back to database
    const clone = { ...this.newPicklist };
    this.saveSystemWithPicklist.emit(clone);
    this.picklistsForSystem.push(clone); //show it on UI
    // this.picklistsForSystem = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);
    //this.picklistsForSystem = this.allpicklists.filter(x => x.systemOrder.filter(z => z.systemId === this.system.id));
    this.picklistsForSystem = this.allpicklists.filter(x => x.systemOrder.some(y => y.systemId === this.system.id));
    this.setDataSource();
    this.addPicklistPopupVisible = false;
    this.newPicklistForm.instance.resetValues(); //clear form for next time around
  }

  validateCallBackPicklistNotTaken(e) {
    let result: boolean;
    this.pickListUniqueModel = { picklistName: e.value, id: this.newPicklist.id, systemId: this.system.id };
    this.picklistNameUniqueEmit.emit(this.pickListUniqueModel);
    this.picklistService.onPicklistNameUnique.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      result = picklist;
      e.isValid = result;
    });
    return e.isValid;
  }

  onCancel(e) {
    this.newPicklistForm.instance.resetValues(); //clear form for next time around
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
    //picklistToImport.systems.push(this.system.id);
    picklistToImport.systemOrder.push({ systemId: this.system.id });
    this.saveSystemWithPicklist.emit(picklistToImport);
    this.importPicklistPopupVisible = false;

  }

  validateCallBackSystemNotTaken(e) {
    const result = this.beforeSavingSystem(e.value, this.system.id);
    e.isValid = result;
    return e.isValid;
  }


  onColorChange(e) {
    this.systemCopy.color = e;
  }

  onCancelEditSystem(e) {
    //this.system = this.systemCopy;
    this.systemCopy = this.system;
    this.isEditSystemPopupVisible = false;
  }
  
  onFormSubmit(e) {
    this.isEditSystemPopupVisible = false;
    this.colorCopy = this.systemCopy.color;
    this.system.name = this.systemCopy.name;
    this.editSingleSystem.emit(this.systemCopy);
    
  }

  itemReordered(e: { fromIndex: number, toIndex: number }) {
     
    this.picklistsForSystem = this.reorderPartsArray(e, this.picklistsForSystem);//these are the picklists from our dxlist as ordered..truth of ordering we want
    this.picklistsForSystem.forEach(y => {
      const systemOrderTarget = y.systemOrder.find(z => z.systemId === this.system.id);
      const indexOfDxListSystem = this.picklistsForSystem.findIndex(g => g.id === y.id);
      systemOrderTarget.order = indexOfDxListSystem;
    });

    this.reorderPicklists.emit(this.picklistsForSystem);
    this.setDataSource();
  }

  //devnote: https://medium.com/kevin-salters-blog/reordering-a-javascript-array-based-on-a-drag-and-drop-interface-e3ca39ca25c
  reorderPartsArray(e, originalArray: PickListViewModel[]) {
    const movedItem = originalArray.find((item, index) => index === e.fromIndex);
    const remainingItems = originalArray.filter((item, index) => index !== e.fromIndex);

    const reorderedItems = [
      ...remainingItems.slice(0, e.toIndex),
      movedItem,
      ...remainingItems.slice(e.toIndex)
    ];
    return reorderedItems;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
