import { Component, OnInit, Input, Output, EventEmitter, ViewChild, OnDestroy } from '@angular/core';
import { PickListViewModel, ManufacturerViewModel, SystemViewModel, ItemService, Hardware } from '@hcworkspace/persist';
import { AddPartModel } from '../../model/addPart.model';
import { DxFormComponent } from 'devextreme-angular';
import { DomSanitizer } from '@angular/platform-browser';
import { takeWhile } from 'rxjs/operators';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-manage-parts',
  templateUrl: './manage-parts.component.html',
  styleUrls: ['./manage-parts.component.scss']
})
export class ManagePartsComponent implements OnInit, OnDestroy {
  @Input() selectedPicklist: PickListViewModel;
  @Input() selectedPicklistCopy: PickListViewModel;
  @Input() system: SystemViewModel;
  @Input() manufacturers: ManufacturerViewModel[];
  @Input() allpicklists: PickListViewModel[];
  @Output() deleteSelectedFitting: EventEmitter<Hardware> = new EventEmitter();
  @Output() addNewBDItem: EventEmitter<AddPartModel> = new EventEmitter();
  @Output() editSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() reorderParts: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() deleteSelectedPicklist: EventEmitter<PickListViewModel> = new EventEmitter();
  @Output() BDPartUniqueEmit: EventEmitter<{ fittingEntryIdVal: string }> = new EventEmitter();
  @Output() picklistNameUniqueEmit: EventEmitter<{ picklistName: string, id: string, systemId: string }> = new EventEmitter();
  @ViewChild(DxFormComponent) editPicklistForm: DxFormComponent;
  pickListUniqueModel = { picklistName: '', id: '', systemId: '' };
  alive = true;
  showButtonsId = null;
  searchVisible: boolean;
  searchFilterVisible: boolean;
  systempicklists: PickListViewModel[];
  editPicklistPopupVisible: boolean;
  editPicklist = { name: null };
  newPart: Hardware;
  buttonOptionsEditPicklist: any = {
    text: 'Save',
    type: 'default',
    useSubmitBehavior: true,
    elementAttr: { id: "btnEditNewPicklist" },
    width: '100px'
  };
  itemService: any;
  partsDataSource: DataSource;
  allowReorder: true;
   
  constructor(private picklistService: ItemService, public sanitizer: DomSanitizer) {
    this.initSystemUpdate = this.initSystemUpdate.bind(this);
    this.validateCallBackPicklistNotTaken = this.validateCallBackPicklistNotTaken.bind(this);
  }


  ngOnInit() {
    //this.selectedPicklistCopy = {...this.selectedPicklist};
    this.setDataSource();
    // MFW
    // this.systempicklists = this.allpicklists.filter(x => x.systems.indexOf(this.system.id) !== -1);
    //this.systempicklists = this.allpicklists.filter( x => x.systemOrder.filter(z => z.systemId === this.system.id));
    this.systempicklists = this.allpicklists.filter(x => x.systemOrder.some(y => y.systemId === this.system.id));
    //start the stream to listen for updates to the parts that roll up to a picklist
    //fired from parent call after we add a BD item via behavior subject
    this.initSystemUpdate();
    this.initPicklistDeleted();
  }

  setDataSource(){
    this.partsDataSource = new DataSource({
      store: new ArrayStore({
        data: this.selectedPicklist.parts,
      })
    });
  }

  initSystemUpdate() {
    //beh subject that wakes up when picklist is updated
    this.picklistService.onPicklistToUpdate.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      if (picklist) {
        this.selectedPicklist = picklist;
        this.setDataSource();
        // this.searchVisible = false;//we want to keep the bd search open while picking so commented out here
      }
    });
  }

  deletePicklist() {

    //devnote: take the system id out of the Picklist's collection of systems and save it.

    // MFW
    // const systemDelete = this.selectedPicklist.systems.filter((str) => str !== this.system.id);
    // this.selectedPicklist.systems = systemDelete;

    const systemDelete = this.selectedPicklist.systemOrder.filter( x => x.systemId !== this.system.id );
    this.selectedPicklist.systemOrder = systemDelete;



    //emit the udpated selectedPicklist that now has the deleted 
    //system filered out of the picklist's systems string array
    this.deleteSelectedPicklist.emit(this.selectedPicklist);

  }

  editPicklistSelect(){
    this.selectedPicklistCopy = {...this.selectedPicklist};
    this.editPicklistPopupVisible=true; 
  }


  //beh subject that wakes up when picklist is deleted
  initPicklistDeleted() {
    this.picklistService.onPicklistToDelete.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      if (picklist) {
        this.selectedPicklist = null;
        this.setDataSource();
      }
    });
  }

  onFormSubmit() {
    //const picklistEdited = this.selectedPicklistCopy;
    //picklistEdited.name = this.editPicklist.name;
    this.editSelectedPicklist.emit(this.selectedPicklistCopy);
    this.editPicklistPopupVisible = false;
  }

  cancelEditPicklistName(e) {
    this.selectedPicklistCopy = {...this.selectedPicklist}; 
    this.editPicklistPopupVisible = false;
  }

  validateCallBackPicklistNotTaken(e) {
    let result: boolean;
    this.pickListUniqueModel = { picklistName: e.value, id: this.selectedPicklist.id, systemId: this.system.id };
    this.picklistNameUniqueEmit.emit(this.pickListUniqueModel);
    this.picklistService.onPicklistNameUnique.pipe(takeWhile(() => this.alive)).subscribe(picklist => {
      result = picklist;
      e.isValid = result;
    });
    return e.isValid;
  }

  showButtons(id) {
    this.showButtonsId = id;
  }

  hideButtons() {
    this.showButtonsId = null;
  }


  deleteItem(data: Hardware) {
    //we have the hardware
    //find it in the selected picklikst, splice it out
    //and save picklist
    const hardwareIndex = this.selectedPicklist.parts.findIndex(x => x.id === data.id);
    this.selectedPicklist.parts.splice(hardwareIndex, 1);
    this.editSelectedPicklist.emit(this.selectedPicklist);
  }

  addItem(e) {
    this.searchVisible = true;
  }


  onAddNewBDItem(e) {
    this.addNewBDItem.emit(e);
  }

  onBDPartUniqueEmit(e)//partUniqueModel
  {
    this.BDPartUniqueEmit.emit(e);
  }

  onCancelNewItem(e) {
    this.searchVisible = false;
  }

  itemReordered(e: { fromIndex: number, toIndex: number }) {
    const originalParts = this.selectedPicklist.parts;
    this.selectedPicklist.parts =  this.reorderPartsArray(e, originalParts);
    this.reorderParts.emit(this.selectedPicklist);
    this.setDataSource();
  }

  //devnote: https://medium.com/kevin-salters-blog/reordering-a-javascript-array-based-on-a-drag-and-drop-interface-e3ca39ca25c
  reorderPartsArray(e, originalArray: Hardware[] ){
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
